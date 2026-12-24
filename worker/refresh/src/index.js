// tg-refresh - keeps the static pages on teachgrant.tech fresh.
//
// GitHub's own schedule for the "Update sitemap" workflow fires about once a
// day instead of every 30 minutes (six scheduled runs in five days, gaps of
// 18-31 hours), so the crawler-facing layer only refreshed when someone
// pushed. This Worker runs on a Cloudflare cron, compares what is live in
// Supabase with the snapshot the site is serving, and dispatches the workflow
// only when the data actually differs - or when no successful run has
// happened for six hours, so a quiet period cannot hide a stuck pipeline.

const SUPABASE = 'https://dutpuwqybdzhjbiwrvcc.supabase.co/rest/v1';
const SITE = 'https://teachgrant.tech';
const GH_API = 'https://api.github.com';
const STALE_HOURS = 6;

export default {
  async scheduled(event, env, ctx) {
    ctx.waitUntil(run(env, 'cron'));
  },
  // Manual run, for testing: needs ?key= to match MANUAL_KEY. Without a key
  // the endpoint answers 404 so nobody can use it as a free dispatch button.
  async fetch(request, env) {
    const url = new URL(request.url);
    if (!env.MANUAL_KEY || url.searchParams.get('key') !== env.MANUAL_KEY) {
      return new Response('Not found', { status: 404 });
    }
    // ?force=1 dispatches even when nothing changed, so the dispatch path can
    // be proved after a deploy instead of assumed.
    const force = url.searchParams.get('force') === '1';
    return new Response(await run(env, force ? 'manual force' : 'manual', force) + '\n', {
      headers: { 'content-type': 'text/plain; charset=utf-8' },
    });
  },
};

async function run(env, trigger, force) {
  const lines = [];
  try {
    const [live, snap] = await Promise.all([liveSignature(env), snapshotSignature()]);

    if (live.jobs !== snap.jobs) {
      lines.push('jobs changed: live ' + live.jobsCount + ' rows, snapshot ' + snap.jobsCount);
    }
    if (live.scholarships !== snap.scholarships) {
      lines.push('public scholarships changed: live ' + live.scholarshipsCount + ', snapshot ' + snap.scholarshipsCount);
    }

    const gh = await githubState(env);
    if (gh.busy) {
      lines.push('workflow already ' + gh.busy + ', not dispatching');
      return lines.join('; ');
    }
    if (!force && !lines.length && gh.lastSuccessAgeHours !== null && gh.lastSuccessAgeHours < STALE_HOURS) {
      lines.push('no change, last success ' + gh.lastSuccessAgeHours.toFixed(1) + 'h ago, nothing to do');
      return lines.join('; ');
    }
    if (force && !lines.length) lines.push('forced');
    if (!lines.length) {
      lines.push(gh.lastSuccessAgeHours === null
        ? 'no successful run on record, dispatching'
        : 'heartbeat: last success ' + gh.lastSuccessAgeHours.toFixed(1) + 'h ago');
    }

    await dispatch(env);
    lines.push('dispatched ' + env.GH_WORKFLOW + ' (' + trigger + ')');
    return lines.join('; ');
  } catch (err) {
    // A failure here is visible in the Worker logs and in the cron history.
    return 'error: ' + (err && err.message ? err.message : String(err));
  }
}

// Signatures are order-independent on purpose: the snapshot is written in a
// different row order than the API returns, and comparing raw order would
// report a change on every single run.
function byId(a, b) { return Number(a.id) - Number(b.id); }
function jobSignature(rows) {
  return rows.slice().sort(byId).map((j) => j.id + '|' + (j.deadline || '')).join(',');
}
function idSignature(rows) {
  return rows.map((r) => r.id).sort((a, b) => Number(a) - Number(b)).join(',');
}

// What the database says right now. Only the columns the comparison needs, so
// the response stays a few kilobytes.
async function liveSignature(env) {
  const [jobs, scholarships] = await Promise.all([
    supabase(env, 'jobs?select=id,deadline&order=id.asc'),
    supabase(env, 'scholarships?select=id,is_verified,eligibility_confirmed,status&order=id.asc'),
  ]);
  const publicScholarships = scholarships.filter(
    (s) => s.is_verified === true && s.eligibility_confirmed === true && s.status === 'open'
  );
  return {
    jobs: jobSignature(jobs),
    jobsCount: jobs.length,
    scholarships: idSignature(publicScholarships),
    scholarshipsCount: publicScholarships.length,
  };
}

// What the site is actually serving: the snapshot the generators committed.
async function snapshotSignature() {
  const [jobsFile, schFile] = await Promise.all([
    getJson(SITE + '/data/jobs.json'),
    getJson(SITE + '/data/scholarships.json'),
  ]);
  const jobs = jobsFile.rows || [];
  const scholarships = schFile.rows || [];
  return {
    jobs: jobSignature(jobs),
    jobsCount: jobs.length,
    scholarships: idSignature(scholarships),
    scholarshipsCount: scholarships.length,
  };
}

async function githubState(env) {
  const url = GH_API + '/repos/' + env.GH_OWNER + '/' + env.GH_REPO +
    '/actions/workflows/' + encodeURIComponent(env.GH_WORKFLOW) + '/runs?per_page=10';
  const res = await fetch(url, { headers: githubHeaders(env) });
  if (!res.ok) throw new Error('GitHub runs lookup failed: ' + res.status);
  const data = await res.json();
  const runs = data.workflow_runs || [];
  const active = runs.find((r) => r.status === 'in_progress' || r.status === 'queued');
  const lastSuccess = runs.find((r) => r.conclusion === 'success');
  const ageHours = lastSuccess
    ? (Date.now() - Date.parse(lastSuccess.created_at)) / 3600000
    : null;
  return { busy: active ? active.status : null, lastSuccessAgeHours: ageHours };
}

async function dispatch(env) {
  const url = GH_API + '/repos/' + env.GH_OWNER + '/' + env.GH_REPO +
    '/actions/workflows/' + encodeURIComponent(env.GH_WORKFLOW) + '/dispatches';
  const res = await fetch(url, {
    method: 'POST',
    headers: githubHeaders(env),
    body: JSON.stringify({ ref: env.GH_REF || 'main' }),
  });
  if (res.status !== 204) {
    throw new Error('dispatch failed: ' + res.status + ' ' + (await res.text()).slice(0, 200));
  }
}

function githubHeaders(env) {
  return {
    authorization: 'Bearer ' + env.GH_TOKEN,
    accept: 'application/vnd.github+json',
    'x-github-api-version': '2022-11-28',
    'user-agent': 'tg-refresh-worker',
  };
}

async function supabase(env, path) {
  const res = await fetch(SUPABASE + '/' + path, {
    headers: {
      apikey: env.SUPABASE_KEY,
      authorization: 'Bearer ' + env.SUPABASE_KEY,
    },
  });
  if (!res.ok) throw new Error('Supabase ' + path + ' failed: ' + res.status);
  return res.json();
}

async function getJson(url) {
  const res = await fetch(url, { cf: { cacheTtl: 0, cacheEverything: false } });
  if (!res.ok) throw new Error(url + ' returned ' + res.status);
  return res.json();
}
