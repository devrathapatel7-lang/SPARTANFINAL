/* Spartan Roofing live Google review feed (row 312, Jeff 2026-11-17 "Our own free build").
   Reads https://bloomviewgrowth.com/feeds/spartan-reviews.json (refreshed daily on Bloomview's Hostinger from
   DataForSEO, ~/spartan-reviews-feed/refresh.php). Shows the 3 newest written reviews as written, with the
   source and date. Static selected reviews above stay as the fallback. No Review schema on purpose. */
(function () {
  var box = document.querySelector('.rev-live[data-feed]');
  if (!box || !window.fetch) return;
  /* 2026-12-17: newest reviews join the selected cards in ONE grid (sheet: one review grid); the box keeps the
     live note, and the static cards stay as the fallback when the feed is down. */
  var sec = box.closest('section') || document;
  var grid = [].filter.call(sec.querySelectorAll('.rev-grid'), function (g) { return !box.contains(g); })[0] || box.querySelector('.rev-grid');
  var note = box.querySelector('.rev-live-note');
  var tpl = document.querySelector('.review-card .stars .star');
  var shown = {};
  /* 2026-12-19 (/website-sprint batch 2, Niño): the cards baked into the page (data-review-source="google-snapshot")
     are the same feed as of the last deploy, so the copy reads without JavaScript; they are swapped for the live list
     below. On a town page (data-town) a review that names another town is skipped. A job line is shown only when the
     review itself names the job. */
  var town = box.getAttribute('data-town') || '';
  var TOWNS = ['Somerset', 'Bridgewater', 'Franklin', 'Hillsborough', 'Flemington', 'Manville', 'Bound Brook', 'Basking Ridge',
    'Somerville', 'Branchburg', 'Green Brook', 'Morristown', 'Skillman', 'North Brunswick', 'Piscataway', 'South Plainfield',
    'Chester', 'Mendham', 'Warren', 'Martinsville', 'Watchung', 'Bedminster', 'Raritan', 'Edison', 'New Brunswick', 'Princeton'];
  var JOBS = [['roof replacement', /roof replacement|replace(d|ment)? (the |our |my )?roof|new roof/i], ['gutters', /gutter/i],
    ['skylight', /skylight/i], ['chimney', /chimney/i], ['siding', /siding/i], ['soffits and ventilation', /soffit|ventilation/i],
    ['flat roof', /flat roof/i], ['roof repair', /repair|leak/i], ['roof assessment', /assessment|inspect/i]];
  function jobOf(t) { for (var i = 0; i < JOBS.length; i++) if (JOBS[i][1].test(t)) return JOBS[i][0]; return ''; }
  function otherTown(t) {
    if (!town) return false;
    for (var i = 0; i < TOWNS.length; i++) if (TOWNS[i] !== town && new RegExp('\\b' + TOWNS[i] + '\\b', 'i').test(t)) return true;
    return false;
  }
  document.querySelectorAll('.review-card:not([data-review-source="google-snapshot"]) figcaption').forEach(function (f) {
    shown[(f.firstChild && f.firstChild.textContent || '').trim()] = 1;
  });
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt) e.textContent = txt; return e; }
  function fmt(d) {
    var p = (d || '').split('-'); if (p.length < 3) return d || '';
    var m = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'][+p[1] - 1];
    return m + ' ' + (+p[2]) + ', ' + p[0];
  }
  fetch(box.getAttribute('data-feed'), { credentials: 'omit' }).then(function (r) { return r.ok ? r.json() : null; }).then(function (j) {
    if (!j || !j.reviews || !j.reviews.length) return;
    var list = j.reviews.filter(function (x) { return x.text && !shown[x.name] && !otherTown(x.text); }).slice(0, 3);
    if (!list.length) return;
    [].forEach.call(document.querySelectorAll('[data-review-source="google-snapshot"]'), function (n) { n.remove(); });
    list.forEach(function (x, i) {
      var fig = el('figure', 'review-card');
      fig.setAttribute('data-review-source', 'google-live');
      fig.setAttribute('role', 'group');
      fig.setAttribute('aria-label', 'Newest Google review ' + (i + 1) + ' of ' + list.length);
      var st = el('span', 'stars');
      st.setAttribute('role', 'img');
      st.setAttribute('aria-label', x.rating + ' out of 5 stars');
      for (var k = 0; k < (x.rating || 0) && tpl; k++) st.appendChild(tpl.cloneNode(true));
      fig.appendChild(st);
      fig.appendChild(el('blockquote', '', x.text));
      var cap = el('figcaption', '', x.name);
      cap.appendChild(el('span', 'muted', ' · Google review · ' + fmt(x.date)));
      var jb = jobOf(x.text); if (jb) cap.appendChild(el('span', 'rev-job', jb));
      fig.appendChild(cap);
      grid.appendChild(fig);
    });
    /* 2026-12-19 (Niño ruling 1): the visible note is static text baked into the page HTML, so the copy reads
       without JavaScript; the feed date moves to the note's hover title. */
    if (note) {
      if (!note.textContent) note.textContent = 'Live from Google · the newest written reviews, shown word for word.';
      note.title = 'Feed updated ' + fmt((j.updated_at || '').slice(0, 10));
    }
    box.hidden = false;
  }).catch(function () {});
})();
