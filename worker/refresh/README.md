# tg-refresh

Cloudflare Worker on a 15-minute cron that keeps the static pages on
teachgrant.tech fresh.

## Why it exists

The "Update sitemap" workflow asks GitHub for a run every 30 minutes
(`0,30 * * * *`). GitHub treats scheduled runs on public repositories as
best effort and drops most of them: the run history on 5 December 2026 showed
six scheduled runs in five days, with gaps of 31.5, 29.3, 27.1, 18.6 and 5.7
hours. Nothing was broken; the fires simply never happened. Because the same
workflow also runs on every push, the site only looked current while someone
was pushing.

Visitors never saw stale data - the listing script reads Supabase in the
browser. What went stale was the crawler-facing layer: the static job and
scholarship pages, `sitemap.xml`, and `data/*.json`.

## What it does

Every 15 minutes the Worker:

1. reads `id` and `deadline` for every job, and the public scholarships
   (`is_verified`, `eligibility_confirmed`, `status = open`), from Supabase;
2. reads the snapshot the site is actually serving, `data/jobs.json` and
   `data/scholarships.json`;
3. compares them. If anything differs, it dispatches the workflow through the
   GitHub API (`workflow_dispatch`), and the existing workflow does the rest.
4. If nothing differs, it stays quiet - unless no successful run has happened
   for six hours, in which case it dispatches anyway so a stuck pipeline
   cannot hide behind unchanged data.
5. If a run is already queued or in progress, it leaves it alone.

Comparisons are order-independent: the snapshot is committed in a different
row order than the API returns, and comparing raw order would dispatch on
every single run.

The heavy work stays in GitHub Actions. The Worker only decides when to ask.

## Deploy

The values below are already in `wrangler.toml`. Only the token is secret.

1. GitHub token: fine-grained, owner `ezzosd`, repository access limited to
   `ezzosd/ezzosd.github.io`, permission **Actions: Read and write** (that is
   what `workflow_dispatch` needs). Nothing else.
2. Create the Worker and its secret, either from a terminal:

   ```sh
   cd worker/refresh
   npx wrangler deploy
   npx wrangler secret put GH_TOKEN          # paste the token
   npx wrangler secret put MANUAL_KEY        # optional, for the test URL
   ```

   or in the Cloudflare dashboard: Workers & Pages -> Create -> Worker named
   `tg-refresh`, paste `src/index.js`, add the variables from `wrangler.toml`
   under Settings -> Variables, add `GH_TOKEN` as a secret, then add the cron
   trigger `*/15 * * * *` under Settings -> Triggers.
3. Test without waiting for the cron: open
   `https://tg-refresh.<your-subdomain>.workers.dev/?key=<MANUAL_KEY>`.
   Add `&force=1` to dispatch even when nothing changed, which is how the
   dispatch path is proved after a deploy. It answers with one line, for example
   `no change, last success 0.1h ago, nothing to do`, or
   `jobs changed: live 340 rows, snapshot 339; dispatched update-sitemap.yml (manual)`.
   Without the key the URL answers 404, so it cannot be used as a free
   dispatch button by anyone who finds it.

## Local checks

```sh
node test-local.mjs   # nine cases, network intercepted, nothing dispatched
node check-live.mjs   # read-only: are the live data and the snapshot equal right now?
```

`check-live.mjs` is the one to run after a deploy. If it reports the two sides
as different while the site is actually current, the Worker would dispatch on
every run, so fix that before trusting the cron.
