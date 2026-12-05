// Offline test of the Worker's decisions. Network calls are intercepted, so
// nothing is dispatched and nothing leaves this machine.
import worker from './src/index.js';

const env = {
  GH_OWNER: 'ezzosd', GH_REPO: 'ezzosd.github.io', GH_WORKFLOW: 'update-sitemap.yml',
  GH_REF: 'main', GH_TOKEN: 'test-token', MANUAL_KEY: 'k',
  SUPABASE_KEY: 'test-key',
};

const baseJobs = [{ id: 1, deadline: '2027-01-01' }, { id: 2, deadline: '2027-02-01' }];
const baseSch = [
  { id: 10, is_verified: true, eligibility_confirmed: true, status: 'open' },
  { id: 11, is_verified: true, eligibility_confirmed: true, status: 'closed' },
];
const snapJobs = { rows: [{ id: 1, deadline: '2027-01-01' }, { id: 2, deadline: '2027-02-01' }] };
const snapSch = { rows: [{ id: 10 }] };

function installFetch({ jobs = baseJobs, sch = baseSch, lastSuccessHoursAgo = 2, busy = null } = {}) {
  const seen = { dispatched: 0 };
  globalThis.fetch = async (url, init = {}) => {
    const u = String(url);
    if (u.includes('/rest/v1/jobs')) return json(jobs);
    if (u.includes('/rest/v1/scholarships')) return json(sch);
    if (u.endsWith('/data/jobs.json')) return json(snapJobs);
    if (u.endsWith('/data/scholarships.json')) return json(snapSch);
    if (u.includes('/actions/workflows/') && u.includes('/runs')) {
      const created = new Date(Date.now() - lastSuccessHoursAgo * 3600000).toISOString();
      const runs = [{ status: busy || 'completed', conclusion: busy ? null : 'success', created_at: created }];
      return json({ workflow_runs: runs });
    }
    if (u.includes('/dispatches') && init.method === 'POST') { seen.dispatched++; return new Response(null, { status: 204 }); }
    throw new Error('unexpected fetch: ' + u);
  };
  return seen;
}

function json(obj) { return new Response(JSON.stringify(obj), { status: 200, headers: { 'content-type': 'application/json' } }); }

async function call() {
  const res = await worker.fetch(new Request('https://w.example/?key=k'), env);
  return (await res.text()).trim();
}

const results = [];
function check(name, got, want) {
  const ok = got.includes(want);
  results.push((ok ? 'PASS ' : 'FAIL ') + name + ' -> ' + got);
  if (!ok) results.push('     expected to contain: ' + want);
}

let seen = installFetch();
check('no change and a recent success does nothing', await call(), 'nothing to do');
if (seen.dispatched) results.push('FAIL no-change case dispatched');

seen = installFetch({ jobs: [...baseJobs, { id: 3, deadline: '2027-03-01' }] });
check('a new job row dispatches', await call(), 'jobs changed');
if (seen.dispatched !== 1) results.push('FAIL new-job case dispatched ' + seen.dispatched + ' times');

seen = installFetch({ jobs: [{ id: 1, deadline: '2027-05-05' }, { id: 2, deadline: '2027-02-01' }] });
check('an edited deadline dispatches', await call(), 'jobs changed');

seen = installFetch({ sch: [...baseSch, { id: 12, is_verified: true, eligibility_confirmed: true, status: 'open' }] });
check('a new public scholarship dispatches', await call(), 'public scholarships changed');

seen = installFetch({ sch: [...baseSch, { id: 13, is_verified: false, eligibility_confirmed: true, status: 'open' }] });
check('an unverified scholarship does not dispatch', await call(), 'nothing to do');

seen = installFetch({ jobs: [{ id: 2, deadline: '2027-02-01' }, { id: 1, deadline: '2027-01-01' }] });
check('a different row order is not a change', await call(), 'nothing to do');
if (seen.dispatched) results.push('FAIL row-order case dispatched');

seen = installFetch({ lastSuccessHoursAgo: 7 });
check('a stale pipeline dispatches on the heartbeat', await call(), 'heartbeat');

seen = installFetch({ busy: 'in_progress', lastSuccessHoursAgo: 7 });
check('an in-flight run is left alone', await call(), 'not dispatching');
if (seen.dispatched) results.push('FAIL busy case dispatched');

const res = await worker.fetch(new Request('https://w.example/'), env);
results.push((res.status === 404 ? 'PASS ' : 'FAIL ') + 'the endpoint answers 404 without the key -> ' + res.status);

console.log(results.join('\n'));
process.exit(results.some((r) => r.startsWith('FAIL')) ? 1 : 0);
