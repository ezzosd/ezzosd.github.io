// Read-only: compares the live Supabase signature with the snapshot the site
// serves right now, using the same rules as src/index.js. Never dispatches.
const SUPABASE = 'https://dutpuwqybdzhjbiwrvcc.supabase.co/rest/v1';
const KEY = 'sb_publishable_oB9EVKpBUfRJMKMtF60D4Q_cDFKwtFk';

async function sb(path) {
  const r = await fetch(SUPABASE + '/' + path, { headers: { apikey: KEY, authorization: 'Bearer ' + KEY } });
  if (!r.ok) throw new Error(path + ' ' + r.status);
  return r.json();
}
async function snap(url) {
  const r = await fetch(url + '?cb=' + Date.now());
  if (!r.ok) throw new Error(url + ' ' + r.status);
  return r.json();
}

const [jobs, sch] = await Promise.all([
  sb('jobs?select=id,deadline&order=id.asc'),
  sb('scholarships?select=id,is_verified,eligibility_confirmed,status&order=id.asc'),
]);
const [jobsFile, schFile] = await Promise.all([
  snap('https://teachgrant.tech/data/jobs.json'),
  snap('https://teachgrant.tech/data/scholarships.json'),
]);

const pub = sch.filter((s) => s.is_verified === true && s.eligibility_confirmed === true && s.status === 'open');
const sig = (rows) => rows.slice().sort((a,b)=>Number(a.id)-Number(b.id)).map((j) => j.id + '|' + (j.deadline || '')).join(',');
const liveJobs = sig(jobs);
const snapJobs = sig(jobsFile.rows || []);
const idsig = (rows) => rows.map((r) => r.id).sort((a,b)=>Number(a)-Number(b)).join(',');
const liveSch = idsig(pub);
const snapSch = idsig(schFile.rows || []);

const gh = await fetch('https://api.github.com/repos/ezzosd/ezzosd.github.io/actions/workflows/update-sitemap.yml/runs?per_page=5',
  { headers: { accept: 'application/vnd.github+json', 'user-agent': 'check' } }).then((r) => r.json());
const lastSuccess = (gh.workflow_runs || []).find((r) => r.conclusion === 'success');

console.log('jobs: live ' + jobs.length + ' rows, snapshot ' + (jobsFile.rows || []).length + ', identical: ' + (liveJobs === snapJobs));
console.log('public scholarships: live ' + pub.length + ', snapshot ' + (schFile.rows || []).length + ', identical: ' + (liveSch === snapSch));
console.log('snapshot generated at: ' + jobsFile.generated + ' / ' + schFile.generated);
console.log('last successful run: ' + (lastSuccess ? lastSuccess.created_at + ' (' + ((Date.now() - Date.parse(lastSuccess.created_at)) / 3600000).toFixed(1) + 'h ago)' : 'none'));
if (liveJobs !== snapJobs) {
  const l = new Set(liveJobs.split(',')), s = new Set(snapJobs.split(','));
  console.log('  only live: ' + [...l].filter((x) => !s.has(x)).slice(0, 5).join(' '));
  console.log('  only snapshot: ' + [...s].filter((x) => !l.has(x)).slice(0, 5).join(' '));
}
if (liveSch !== snapSch) {
  const l = new Set(liveSch.split(',')), s = new Set(snapSch.split(','));
  console.log('  only live ids: ' + [...l].filter((x) => !s.has(x)).join(' '));
  console.log('  only snapshot ids: ' + [...s].filter((x) => !l.has(x)).join(' '));
}
