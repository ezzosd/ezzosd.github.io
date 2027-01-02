#!/usr/bin/env python3
"""Daily Indexing API batch for teachgrant.tech, run from GitHub Actions.

Only JobPosting pages can go through the Indexing API. Google's documentation
states that the API accepts pages carrying JobPosting (or BroadcastEvent)
structured data, so this submits /job/ URLs only. Scholarships, guides, school
pages and the original hubs are not eligible for this API and belong in Search
Console requests instead.

Priority (owner instruction, 24 Dec 2026): the newest open job pages go first,
so a fresh listing is submitted before older ones. A 30-day history of what was
already sent keeps a URL from being submitted twice and lets the pool rotate on
to older open jobs once the new ones are done.

Every candidate is checked before it is submitted: the page must answer 200,
carry a parsable JobPosting JSON-LD block with datePosted, title and
hiringOrganization, and must not be an expired listing.

Credentials come from the INDEXING_SA_JSON secret (or --key-file). When no key
is present the script exits 0 with a notice, so the workflow stays green until
the secret is added.

Usage: python3 scripts/indexing-batch.py [--dry-run] [--check-only N] [--limit N] [--key-file PATH]
"""
import base64
import datetime as dt
import json
import os
import re
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HISTORY_FILE = os.path.join(ROOT, "data", "indexing-submitted.txt")
SITE = "https://teachgrant.tech"
LIMIT = 200
LOOKBACK_DAYS = 30
UA = "Mozilla/5.0 (compatible; TeachGrantIndexingBot/1.0)"


def b64u(b):
    return base64.urlsafe_b64encode(b).rstrip(b"=")


def service_account(path=None):
    raw = os.environ.get("INDEXING_SA_JSON", "").strip()
    if raw:
        return json.loads(raw)
    path = path or os.environ.get("INDEXING_SA_FILE", "")
    if path and os.path.exists(path):
        return json.load(open(path, encoding="utf-8"))
    return None


def access_token(sa):
    header = {"alg": "RS256", "typ": "JWT"}
    claims = {
        "iss": sa["client_email"],
        "scope": "https://www.googleapis.com/auth/indexing",
        "aud": sa["token_uri"],
        "iat": int(time.time()),
        "exp": int(time.time()) + 3600,
    }
    msg = b64u(json.dumps(header, separators=(",", ":")).encode()) + b"." + b64u(
        json.dumps(claims, separators=(",", ":")).encode()
    )
    key_path, msg_path, sig_path = "/tmp/.sa_key.pem", "/tmp/.jwt_msg", "/tmp/.jwt_sig"
    with open(key_path, "w") as f:
        f.write(sa["private_key"])
    os.chmod(key_path, 0o600)
    with open(msg_path, "wb") as f:
        f.write(msg)
    subprocess.run(
        ["openssl", "dgst", "-sha256", "-sign", key_path, "-out", sig_path, msg_path],
        check=True,
    )
    with open(sig_path, "rb") as f:
        sig = f.read()
    jwt = msg + b"." + b64u(sig)
    for p in (key_path, msg_path, sig_path):
        try:
            os.remove(p)
        except OSError:
            pass
    body = urllib.parse.urlencode(
        {
            "grant_type": "urn:ietf:params:oauth:grant-type:jwt-bearer",
            "assertion": jwt.decode(),
        }
    ).encode()
    with urllib.request.urlopen(urllib.request.Request(sa["token_uri"], data=body), timeout=30) as r:
        return json.load(r)["access_token"]


def history():
    """Return (recent_urls, kept_lines). Keeps only the last LOOKBACK_DAYS."""
    cutoff = dt.date.today() - dt.timedelta(days=LOOKBACK_DAYS)
    recent, kept = set(), []
    if not os.path.exists(HISTORY_FILE):
        return recent, kept
    for line in open(HISTORY_FILE, encoding="utf-8", errors="replace"):
        parts = line.strip().split(" ", 1)
        if len(parts) != 2:
            continue
        try:
            day = dt.date.fromisoformat(parts[0])
        except ValueError:
            continue
        if day < cutoff:
            continue
        kept.append(line if line.endswith("\n") else line + "\n")
        recent.add(parts[1].strip())
    return recent, kept


def sitemap_job_urls():
    """Job pages from the sitemap, newest lastmod first."""
    with urllib.request.urlopen(f"{SITE}/sitemap-jobs.xml", timeout=30) as r:
        xml = r.read().decode("utf-8", "replace")
    items = re.findall(
        r"<url>\s*<loc>([^<]+)</loc>\s*(?:<lastmod>([^<]+)</lastmod>)?", xml
    )
    items.sort(key=lambda x: x[1] or "", reverse=True)
    return [u for u, _ in items]


def job_urls():
    """Open job pages, newest posting first, then anything else in the sitemap.

    data/jobs.json is the open-listings snapshot the sitemap workflow rebuilds
    several times a day, so its ids are the jobs a visitor can actually apply
    to. The sitemap then adds any page the snapshot has not picked up yet.
    """
    urls, seen = [], set()
    snapshot = os.path.join(ROOT, "data", "jobs.json")
    if os.path.exists(snapshot):
        rows = json.load(open(snapshot, encoding="utf-8")).get("rows", [])
        # data/jobs.json is the whole table (closed listings included), so the pool is filtered
        # here: an expired page must not take one of the 200 daily submissions.
        today = dt.date.today().isoformat()
        rows = [r for r in rows if not str(r.get("deadline") or "")[:10] or str(r.get("deadline"))[:10] >= today]
        rows.sort(key=lambda r: str(r.get("created_at") or ""), reverse=True)
        for row in rows:
            url = f"{SITE}/job/{row['id']}/"
            if url not in seen:
                seen.add(url)
                urls.append(url)
    for url in sitemap_job_urls():
        if url not in seen:
            seen.add(url)
            urls.append(url)
    return urls


def fetch_page(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=30) as r:
        return r.status, r.read().decode("utf-8", "replace")


def robots_indexable(html):
    """False when the page carries a noindex robots meta (thin listing pages do)."""
    m = re.search(r'<meta[^>]+name=["\']robots["\'][^>]*content=["\']([^"\']+)', html, re.I)
    if not m:
        return True
    return "noindex" not in m.group(1).lower()


def job_posting(html):
    """The JobPosting node from the page's JSON-LD, or None."""
    blocks = re.findall(
        r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', html, re.S
    )
    for raw in blocks:
        try:
            data = json.loads(raw)
        except json.JSONDecodeError:
            continue
        stack = data if isinstance(data, list) else [data]
        while stack:
            node = stack.pop()
            if isinstance(node, list):
                stack.extend(node)
                continue
            if not isinstance(node, dict):
                continue
            if node.get("@graph"):
                stack.extend(node["@graph"])
            if node.get("@type") in ("JobPosting", ["JobPosting"]):
                return node
    return None


def eligibility(url):
    """Return (ok, reason).

    ok=True only for a live, indexable page whose JobPosting is still open.
    Expiry comes from the JobPosting's own validThrough, never from the words
    "انتهى التقديم" in the HTML: every job page carries that string inside its
    client-side deadline script, so matching the text would reject open jobs.
    """
    try:
        status, html = fetch_page(url)
    except urllib.error.HTTPError as e:
        return False, f"http {e.code}"
    except Exception as e:  # noqa: BLE001
        return False, f"fetch error {type(e).__name__}"
    if status != 200:
        return False, f"http {status}"
    if not robots_indexable(html):
        return False, "noindex page"
    node = job_posting(html)
    if node is None:
        return False, "no JobPosting JSON-LD"
    missing = [k for k in ("datePosted", "title", "hiringOrganization") if not node.get(k)]
    if missing:
        return False, "JobPosting missing " + ",".join(missing)
    valid_through = str(node.get("validThrough") or "")[:10]
    if valid_through:
        try:
            if dt.date.fromisoformat(valid_through) < dt.date.today():
                return False, "expired validThrough=" + valid_through
        except ValueError:
            pass
    return True, "ok datePosted=" + str(node.get("datePosted"))


def publish(token, url):
    body = json.dumps({"url": url, "type": "URL_UPDATED"}).encode()
    req = urllib.request.Request(
        "https://indexing.googleapis.com/v3/urlNotifications:publish",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
    )
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            return r.status, ""
    except urllib.error.HTTPError as e:
        detail = ""
        try:
            detail = json.load(e).get("error", {}).get("status", "")
        except Exception:  # noqa: BLE001
            detail = ""
        return e.code, detail or str(e.reason)


def summarize(lines):
    text = "\n".join(lines) + "\n"
    print(text)
    path = os.environ.get("GITHUB_STEP_SUMMARY")
    if path:
        with open(path, "a", encoding="utf-8") as f:
            f.write("### Indexing batch\n\n```\n" + text + "```\n")


def main():
    args = sys.argv[1:]
    dry = "--dry-run" in args
    limit = int(args[args.index("--limit") + 1]) if "--limit" in args else LIMIT
    check_only = int(args[args.index("--check-only") + 1]) if "--check-only" in args else 0
    key_file = args[args.index("--key-file") + 1] if "--key-file" in args else None

    skip, kept = history()
    pool = [u for u in job_urls() if u not in skip]
    print(f"job candidates after 30-day filter: {len(pool)} (skipped {len(skip)} recent)")

    if check_only:
        ok = bad = 0
        for u in pool[:check_only]:
            good, why = eligibility(u)
            print(("PASS " if good else "FAIL ") + u + " :: " + why)
            ok += good
            bad += not good
        print(f"eligible={ok} ineligible={bad}")
        return 0

    if dry:
        for u in pool[:10]:
            print(" ", u)
        return 0

    sa = service_account(key_file)
    if not sa:
        summarize(
            [
                "Indexing skipped: the INDEXING_SA_JSON secret is not set.",
                "Add the teachgrant-indexing service account key JSON as a repository secret to start the daily batch.",
            ]
        )
        return 0

    token = access_token(sa)
    today = dt.date.today().isoformat()
    ok = fail = checked = 0
    stop_reason = ""
    sent = []
    with open(HISTORY_FILE, "w", encoding="utf-8") as out:
        out.writelines(kept)
        for url in pool:
            good, why = eligibility(url)
            checked += 1
            if not good:
                continue
            code, detail = publish(token, url)
            if code == 200:
                out.write(f"{today} {url}\n")
                out.flush()
                ok += 1
                if len(sent) < 3:
                    sent.append(url)
                if ok >= limit:
                    break
                continue
            fail += 1
            if code in (401, 403) or code == 429:
                stop_reason = f"{code} {detail}"
                break

    lines = [f"checked={checked} accepted={ok} rejected={fail}"]
    if stop_reason:
        lines.append(f"STOPPED: {stop_reason}")
    if sent:
        lines.append("first accepted: " + ", ".join(sent))
    summarize(lines)
    return 1 if stop_reason.startswith(("401", "403")) else 0


if __name__ == "__main__":
    sys.exit(main())
