/* Minimal Supabase-compatible reader for the public listing pages.
   Serves listings from the static snapshot in /data/ (built by scripts/generate-listings.mjs)
   so the first paint does not wait on a database round trip, then re-checks the live
   table after the page has loaded and re-runs the page callback if anything changed.
   Supports the calls these pages use: from().select().or().order().limit() with then/await. */
(function (w) {
  var SNAP = { jobs: '/data/jobs.json', scholarships: '/data/scholarships.json' };
  var memo = {};
  function cairoToday() {
    try { return new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Cairo' }); } catch (e) { return new Date().toISOString().slice(0, 10); }
  }
  var mergedJobsPromise = null;
  function mergedJobIds() {
    if (!mergedJobsPromise) {
      mergedJobsPromise = fetch('/data/redirects.json').then(function (r) {
        if (!r.ok) throw new Error('redirect map');
        return r.json();
      }).then(function (j) {
        return new Set(Object.keys((j && j.jobs) || {}).map(String));
      }).catch(function () { return new Set(); });
    }
    return mergedJobsPromise;
  }
  function publicRows(table, rows) {
    rows = rows || [];
    if (table === 'jobs') return rows;
    if (table === 'scholarships') return rows.filter(function (row) {
      return row.is_verified === true && row.eligibility_confirmed === true && row.status === 'open';
    });
    return rows;
  }
  function sig(rows) {
    return (rows || []).map(function (x) {
      return [x.id, x.title, x.deadline, x.company, x.location, String(x.description || '').length].join('|');
    }).join('~');
  }
  function snapshot(t) {
    if (!memo[t]) memo[t] = fetch(SNAP[t]).then(function (r) { if (!r.ok) throw new Error('snapshot'); return r.json(); }).then(function (j) { if (!j || !Array.isArray(j.rows)) throw new Error('snapshot'); return j.rows; });
    return memo[t];
  }
  function createClient(url, key) {
    return {
      from: function (t) {
        var q = { cols: '*', or: '', ord: '', lim: '' };
        function live() {
          var cols = q.cols;
          if (t === 'jobs' && !/(^|,)location(,|$)/.test(cols)) cols += ',location';
          var u = url + '/rest/v1/' + t + '?select=' + encodeURIComponent(cols) + q.or + q.ord + q.lim;
          return fetch(u, { headers: { apikey: key, Authorization: 'Bearer ' + key } }).then(function (r) {
            return r.json().then(function (j) {
              if (!r.ok) return { data: null, error: j };
              if (t === 'jobs') return mergedJobIds().then(function (ids) {
                return { data: publicRows(t, j).filter(function (row) { return !ids.has(String(row.id)); }), error: null };
              });
              return { data: publicRows(t, j), error: null };
            });
          }).catch(function (e) { return { data: null, error: e }; });
        }
        function fromSnapshot() {
          var m = /^deadline\.is\.null,deadline\.gte\.(\d{4}-\d{2}-\d{2})$/.exec(q.orExpr || '');
          if (!SNAP[t] || !m || (q.ordCol && q.ordCol !== 'created_at.desc')) return Promise.reject(new Error('unsupported'));
          var today = cairoToday();
          return snapshot(t).then(function (rows) {
            var out = publicRows(t, rows).filter(function (r) { var d = String(r.deadline || '').slice(0, 10); return !d || d >= today; });
            if (q.limN) out = out.slice(0, q.limN);
            return { data: out, error: null };
          });
        }
        /* Freshness check without the egress bill: the live table is compared on
           id, deadline and title only (a few kilobytes) instead of downloading every
           column of every row on each visit. The full table is fetched only when that
           small signature really differs from the snapshot the page is already showing. */
        function sigQuery() {
          var cols = t === 'jobs' ? 'id,deadline,title' : 'id,is_verified,eligibility_confirmed,status';
          return url + '/rest/v1/' + t + '?select=' + encodeURIComponent(cols) + q.or + q.lim;
        }
        function liveSignature() {
          return fetch(sigQuery(), { headers: { apikey: key, Authorization: 'Bearer ' + key } })
            .then(function (r) { return r.json().then(function (j) { return (r.ok && Array.isArray(j)) ? j : null; }); })
            .catch(function () { return null; });
        }
        function sigOf(rows) {
          return (rows || []).map(function (x) {
            return String(x.id) + '|' + String(x.deadline || '') + '|' + String(x.title || '');
          }).sort().join(',');
        }
        function withoutMerged(rows) {
          if (t !== 'jobs') return Promise.resolve(rows);
          return mergedJobIds().then(function (ids) {
            return rows.filter(function (row) { return !ids.has(String(row.id)); });
          }).catch(function () { return rows; });
        }
        var api = {
          select: function (c) { q.cols = String(c || '*').replace(/\s+/g, ''); return api; },
          or: function (expr) { q.orExpr = expr; q.or = '&or=' + encodeURIComponent('(' + expr + ')'); return api; },
          order: function (col, o) { var dir = (o && o.ascending === false) ? 'desc' : 'asc'; q.ordCol = col + '.' + dir; q.ord = '&order=' + encodeURIComponent(col) + '.' + dir; return api; },
          limit: function (n) { q.limN = n; q.lim = '&limit=' + n; return api; },
          then: function (ok, bad) {
            var first = null;
            var p = fromSnapshot().then(function (r) { first = r; return r; }, function () { return live(); });
            var out = p.then(ok, bad);
            p.then(function () {
              if (!first) return;
              var run = function () {
                liveSignature().then(function (rows) {
                  if (!rows) return;
                  withoutMerged(publicRows(t, rows)).then(function (liveRows) {
                    withoutMerged(first.data).then(function (snapRows) {
                      if (sigOf(liveRows) === sigOf(snapRows)) return;
                      live().then(function (r) {
                        if (r && !r.error && Array.isArray(r.data) && sig(r.data) !== sig(first.data)) { try { ok(r); } catch (e) { console.error(e); } }
                      });
                    });
                  });
                });
              };
              if (document.readyState === 'complete') setTimeout(run, 1500);
              else w.addEventListener('load', function () { setTimeout(run, 1500); });
            });
            return out;
          }
        };
        return api;
      }
    };
  }
  w.supabase = { createClient: createClient };

  /* Keeps a hub page's H1 count equal to the number of listings the page is showing,
     whichever data source answered (static snapshot or live table). */
  w.tgSetHubCount = function (n) {
    var h = document.querySelector('h1[data-hub-label]');
    if (!h) return;
    var p = n === 0 ? '\u0644\u0627 \u0648\u0638\u0627\u0626\u0641 \u0645\u0641\u062a\u0648\u062d\u0629 \u0627\u0644\u0622\u0646'
      : n === 1 ? '\u0648\u0638\u064a\u0641\u0629 \u0648\u0627\u062d\u062f\u0629'
      : n === 2 ? '\u0648\u0638\u064a\u0641\u062a\u0627\u0646'
      : (n >= 3 && n <= 10 ? n + ' \u0648\u0638\u0627\u0626\u0641' : n + ' \u0648\u0638\u064a\u0641\u0629');
    h.textContent = h.getAttribute('data-hub-label') + ': ' + p;
  };
})(window);
