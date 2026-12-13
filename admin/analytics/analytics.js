/* Private analytics dashboard: reads GA4 (Analytics Data API) and Search Console directly
   from Google with the owner's own Google sign-in. Nothing is stored on the website. */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var SCOPES = 'https://www.googleapis.com/auth/analytics.readonly https://www.googleapis.com/auth/webmasters.readonly';
  var GOAL_EVENTS = ['porutham_check', 'share_whatsapp', 'share_image', 'share_copy', 'share_panchangam', 'app_installed'];
  var S = { token: null, tokenClient: null, days: 7, from: null, to: null, charts: {}, rtTimer: null };

  // ---------- settings ----------
  var store = { get: function (k) { try { return localStorage.getItem('an_' + k) || ''; } catch (e) { return ''; } },
                set: function (k, v) { try { localStorage.setItem('an_' + k, v); } catch (e) {} } };
  $('propId').value = store.get('prop');
  $('clientId').value = store.get('client');
  if (store.get('sc')) $('scSite').value = store.get('sc');
  fetch('/config/site-config.json?x=' + Date.now()).then(function (r) { return r.json(); }).then(function (c) {
    var a = c.analytics || {};
    if (!$('propId').value && a.ga4PropertyId) $('propId').value = a.ga4PropertyId;
    if (!$('clientId').value && a.oauthClientId) $('clientId').value = a.oauthClientId;
  }).catch(function () {});

  function msg(t, err) { var s = $('status'); s.textContent = t || ''; s.className = 'status' + (err ? ' err' : ''); }

  // ---------- Google sign-in ----------
  $('signIn').onclick = function () {
    var cid = $('clientId').value.trim(), pid = $('propId').value.trim();
    if (!/^\d+$/.test(pid)) { $('gateMsg').textContent = 'Enter the numeric GA4 Property ID.'; return; }
    if (!/\.apps\.googleusercontent\.com$/.test(cid)) { $('gateMsg').textContent = 'Enter the OAuth Client ID (ends with .apps.googleusercontent.com).'; return; }
    store.set('prop', pid); store.set('client', cid); store.set('sc', $('scSite').value.trim());
    if (S.token) { start(); return; }
    if (!window.google || !google.accounts || !google.accounts.oauth2) { $('gateMsg').textContent = 'Google sign-in is still loading – try again in a second.'; return; }
    S.tokenClient = google.accounts.oauth2.initTokenClient({
      client_id: cid, scope: SCOPES,
      callback: function (resp) {
        if (resp.error) { $('gateMsg').textContent = 'Sign-in failed: ' + resp.error; return; }
        S.token = resp.access_token;
        try { sessionStorage.setItem('an_tok', S.token); sessionStorage.setItem('an_exp', String(Date.now() + (resp.expires_in - 60) * 1000)); } catch (e) {}
        start();
      }
    });
    S.tokenClient.requestAccessToken({ prompt: '' });
  };
  $('settingsBtn').onclick = function () {
    $('gate').hidden = false; $('dash').hidden = true;
    $('signIn').textContent = 'Save & reload data';
    $('gateMsg').textContent = 'Change the Property ID, then click the button.';
    window.scrollTo(0, 0);
  };
  $('signOut').onclick = function () {
    try { sessionStorage.removeItem('an_tok'); } catch (e) {}
    if (S.token && window.google) google.accounts.oauth2.revoke(S.token, function () {});
    location.reload();
  };
  try {
    var t = sessionStorage.getItem('an_tok'), exp = +sessionStorage.getItem('an_exp');
    if (t && exp > Date.now() && store.get('prop')) { S.token = t; setTimeout(start, 0); }
  } catch (e) {}

  function start() {
    $('gate').hidden = true; $('dash').hidden = false; $('signOut').hidden = false; $('settingsBtn').hidden = false;
    loadAll(); realtime();
    clearInterval(S.rtTimer); S.rtTimer = setInterval(realtime, 60000);
  }

  // ---------- API helpers ----------
  function api(url, body) {
    return fetch(url, { method: 'POST', headers: { 'Authorization': 'Bearer ' + S.token, 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
      .then(function (r) {
        return r.json().catch(function () { return {}; }).then(function (j) {
          if (r.status === 401) { reauth(); throw new Error('Session expired – signing in again…'); }
          if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
          return j;
        });
      });
  }
  function reauth() { try { sessionStorage.removeItem('an_tok'); } catch (e) {} if (S.tokenClient) S.tokenClient.requestAccessToken({ prompt: '' }); else location.reload(); }
  function ga(body) { return api('https://analyticsdata.googleapis.com/v1beta/properties/' + store.get('prop') + ':runReport', body); }
  function gaRT(body) { return api('https://analyticsdata.googleapis.com/v1beta/properties/' + store.get('prop') + ':runRealtimeReport', body); }
  function sc(body) { return api('https://www.googleapis.com/webmasters/v3/sites/' + encodeURIComponent(store.get('sc') || 'sc-domain:madhuraporutham.com') + '/searchAnalytics/query', body); }
  function rows(resp) {
    var dh = resp.dimensionHeaders || [], mh = resp.metricHeaders || [];
    return (resp.rows || []).map(function (r) {
      var o = {};
      dh.forEach(function (h, i) { o[h.name] = r.dimensionValues[i].value; });
      mh.forEach(function (h, i) { o[h.name] = +r.metricValues[i].value; });
      return o;
    });
  }
  function eventFilter(names) { return { filter: { fieldName: 'eventName', inListFilter: { values: names } } }; }

  // ---------- date ranges ----------
  function iso(d) { return d.toISOString().slice(0, 10); }
  function ranges() {
    if (S.from && S.to) {
      var f = new Date(S.from), t = new Date(S.to), n = Math.round((t - f) / 864e5) + 1;
      var pf = new Date(f.getTime() - n * 864e5), pt = new Date(f.getTime() - 864e5);
      return { cur: { startDate: S.from, endDate: S.to, name: 'cur' }, prev: { startDate: iso(pf), endDate: iso(pt), name: 'prev' }, n: n };
    }
    var d = S.days;
    if (d === 1) return { cur: { startDate: 'today', endDate: 'today', name: 'cur' }, prev: { startDate: 'yesterday', endDate: 'yesterday', name: 'prev' }, n: 1 };
    return { cur: { startDate: (d - 1) + 'daysAgo', endDate: 'today', name: 'cur' }, prev: { startDate: (2 * d - 1) + 'daysAgo', endDate: d + 'daysAgo', name: 'prev' }, n: d };
  }
  $('ranges').addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    S.days = +b.dataset.d; S.from = S.to = null;
    Array.prototype.forEach.call(this.children, function (x) { x.classList.toggle('on', x === b); });
    loadAll();
  });
  $('applyCustom').onclick = function () {
    if (!$('dFrom').value || !$('dTo').value) return;
    S.from = $('dFrom').value; S.to = $('dTo').value;
    Array.prototype.forEach.call($('ranges').children, function (x) { x.classList.remove('on'); });
    loadAll();
  };

  // ---------- formatting ----------
  var nf = new Intl.NumberFormat('en-IN');
  function num(v) { return nf.format(Math.round(v || 0)); }
  function pct(v) { return (Math.round((v || 0) * 1000) / 10) + '%'; }
  function dur(s) { s = Math.round(s || 0); return s >= 60 ? Math.floor(s / 60) + 'm ' + (s % 60) + 's' : s + 's'; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function delta(cur, prev) {
    if (!prev) return cur ? '<i class="up">new</i>' : '';
    var d = (cur - prev) / prev; return '<i class="' + (d >= 0 ? 'up' : 'down') + '">' + (d >= 0 ? '▲ ' : '▼ ') + Math.abs(Math.round(d * 100)) + '%</i>';
  }
  function table(el, cols, data, opts) {
    opts = opts || {};
    if (!data.length) { $(el).innerHTML = '<p class="empty">' + (opts.empty || 'No data yet for this period.') + '</p>'; return; }
    var max = opts.barCol ? Math.max.apply(null, data.map(function (r) { return r[opts.barCol] || 0; })) || 1 : 0;
    $(el).innerHTML = '<table><thead><tr>' + cols.map(function (c) { return '<th>' + c[0] + '</th>'; }).join('') + '</tr></thead><tbody>' +
      data.slice(0, opts.limit || 15).map(function (r) {
        return '<tr>' + cols.map(function (c, i) {
          var v = typeof c[1] === 'function' ? c[1](r) : r[c[1]];
          if (i === 1 && opts.barCol) v = '<span class="bar" style="width:' + Math.max(2, Math.round(50 * (r[opts.barCol] || 0) / max)) + 'px"></span>' + v;
          return '<td>' + v + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
  }
  function chart(id, cfg) { if (S.charts[id]) S.charts[id].destroy(); S.charts[id] = new Chart($(id), cfg); }

  // ---------- load everything ----------
  function loadAll() {
    var R = ranges(); msg('Loading…');
    var dr2 = [R.cur, R.prev], dr1 = [R.cur];
    var jobs = [
      ga({ dateRanges: dr2, metrics: ['activeUsers', 'newUsers', 'sessions', 'screenPageViews', 'engagementRate', 'averageSessionDuration'].map(function (m) { return { name: m }; }) }).then(renderKpis),
      ga({ dateRanges: dr2, dimensions: [{ name: 'eventName' }], metrics: [{ name: 'eventCount' }, { name: 'totalUsers' }], limit: 50 }).then(renderEvents),
      Promise.all([
        ga({ dateRanges: dr1, dimensions: [{ name: 'date' }], metrics: [{ name: 'activeUsers' }], orderBys: [{ dimension: { dimensionName: 'date' } }] }),
        ga({ dateRanges: dr1, dimensions: [{ name: 'date' }, { name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: eventFilter(['porutham_check', 'share_whatsapp', 'share_image']) })
      ]).then(renderTrend),
      Promise.all([
        ga({ dateRanges: dr1, dimensions: [{ name: 'sessionSourceMedium' }], metrics: [{ name: 'sessions' }, { name: 'activeUsers' }, { name: 'engagementRate' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 25 }),
        ga({ dateRanges: dr1, dimensions: [{ name: 'sessionSourceMedium' }, { name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: eventFilter(['porutham_check', 'share_whatsapp', 'share_image']) })
      ]).then(renderSources),
      Promise.all([
        ga({ dateRanges: dr1, dimensions: [{ name: 'sessionManualAdContent' }, { name: 'sessionSource' }], metrics: [{ name: 'sessions' }, { name: 'engagementRate' }], dimensionFilter: { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'CONTAINS', value: 'facebook', caseSensitive: false } } } }),
        ga({ dateRanges: dr1, dimensions: [{ name: 'sessionManualAdContent' }, { name: 'eventName' }], metrics: [{ name: 'eventCount' }], dimensionFilter: { andGroup: { expressions: [eventFilter(['porutham_check', 'share_whatsapp', 'share_image']), { filter: { fieldName: 'sessionSource', stringFilter: { matchType: 'CONTAINS', value: 'facebook', caseSensitive: false } } }] } } })
      ]).then(renderAds),
      ga({ dateRanges: dr1, dimensions: [{ name: 'pagePath' }], metrics: [{ name: 'screenPageViews' }, { name: 'activeUsers' }, { name: 'userEngagementDuration' }], orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }], limit: 30 }).then(renderPages),
      ga({ dateRanges: dr1, dimensions: [{ name: 'landingPage' }], metrics: [{ name: 'sessions' }, { name: 'engagementRate' }, { name: 'averageSessionDuration' }], orderBys: [{ metric: { metricName: 'sessions' }, desc: true }], limit: 20 }).then(renderLanding),
      ga({ dateRanges: dr1, dimensions: [{ name: 'city' }], metrics: [{ name: 'activeUsers' }, { name: 'sessions' }], orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 20 }).then(renderCities),
      Promise.all([
        ga({ dateRanges: dr1, dimensions: [{ name: 'deviceCategory' }], metrics: [{ name: 'activeUsers' }] }),
        ga({ dateRanges: dr1, dimensions: [{ name: 'operatingSystem' }], metrics: [{ name: 'activeUsers' }], orderBys: [{ metric: { metricName: 'activeUsers' }, desc: true }], limit: 6 })
      ]).then(renderDevices),
      ga({ dateRanges: dr1, dimensions: [{ name: 'dayOfWeek' }, { name: 'hour' }], metrics: [{ name: 'sessions' }], limit: 200 }).then(renderHeat),
      custom(dr1, 'customEvent:verdict', 'porutham_check', 'verdicts', 'Verdict'),
      custom(dr1, 'customEvent:b_star', 'porutham_check', 'bstars', 'Star'),
      custom(dr1, 'customEvent:g_star', 'porutham_check', 'gstars', 'Star'),
      custom(dr1, 'customEvent:city', 'panchangam_view', 'pcities', 'City'),
      loadSC(R)
    ];
    Promise.all(jobs.map(function (p) { return p.then(function () { return null; }, function (e) { return e; }); })).then(function (errs) {
      var bad = errs.filter(Boolean);
      if (bad.length) msg('Some reports could not load: ' + bad[0].message, true);
      else msg('Updated ' + new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
      insights();
    });
  }

  // ---------- renderers ----------
  var D = {}; // collected numbers for insights
  function renderKpis(resp) {
    var r = rows(resp), cur = r.filter(function (x) { return x.dateRange === 'cur'; })[0] || {}, prev = r.filter(function (x) { return x.dateRange === 'prev'; })[0] || {};
    D.users = cur.activeUsers || 0; D.prevUsers = prev.activeUsers || 0; D.sessions = cur.sessions || 0;
    var k = [['Visitors', 'activeUsers', num], ['New visitors', 'newUsers', num], ['Visits', 'sessions', num], ['Page views', 'screenPageViews', num],
      ['Engaged visits', 'engagementRate', pct], ['Avg. visit time', 'averageSessionDuration', dur]];
    D.kpiHtml = k.map(function (x) { return '<div class="kpi"><span>' + x[0] + '</span><b>' + x[2](cur[x[1]]) + '</b>' + delta(cur[x[1]] || 0, prev[x[1]] || 0) + '</div>'; }).join('');
    paintKpis(); paintFunnel();
  }
  function paintKpis() {
    var extra = '';
    if (D.checks != null) {
      extra = '<div class="kpi hl"><span>Porutham checks</span><b>' + num(D.checks) + '</b>' + delta(D.checks, D.prevChecks || 0) + '</div>' +
        '<div class="kpi hl"><span>Shares (WA + image)</span><b>' + num(D.shares) + '</b>' + delta(D.shares, D.prevShares || 0) + '</div>' +
        '<div class="kpi hl"><span>Check rate</span><b>' + (D.users ? pct(D.checkUsers / D.users) : '–') + '</b><i class="muted">visitors who checked</i></div>';
    }
    $('kpis').innerHTML = (D.kpiHtml || '') + extra;
  }
  function renderEvents(resp) {
    var r = rows(resp), cur = {}, prev = {}, users = {};
    r.forEach(function (x) { if (x.dateRange === 'cur') { cur[x.eventName] = x.eventCount; users[x.eventName] = x.totalUsers; } else prev[x.eventName] = x.eventCount; });
    D.ev = cur; D.evUsers = users;
    D.checks = cur.porutham_check || 0; D.prevChecks = prev.porutham_check || 0;
    D.checkUsers = users.porutham_check || 0;
    D.shares = (cur.share_whatsapp || 0) + (cur.share_image || 0); D.prevShares = (prev.share_whatsapp || 0) + (prev.share_image || 0);
    paintKpis();
    var labels = { porutham_check: 'பொருத்தம் பார்த்தவை', share_whatsapp: 'WhatsApp share', share_image: 'Image card share', share_copy: 'Link copied', share_panchangam: 'Panchangam share',
      shared_link_open: 'Opened a shared link', star_from_birth: 'Star from birth details', print: 'Print / PDF', panchangam_view: 'Panchangam views', app_installed: 'App installed', app_open: 'Opened as app',
      install_offer_shown: 'Install offer shown', premium_click: 'Paid report click', star_selected: 'Started choosing a star', ad_landing: 'Ad visitor taken to form', page_view: 'Page views', session_start: 'Visits', first_visit: 'First visits', user_engagement: 'Engagement pings', scroll: 'Scrolled 90%', click: 'Outbound clicks', form_start: 'Form started' };
    var list = Object.keys(cur).map(function (k) { return { name: labels[k] ? labels[k] + ' <small class="muted">' + k + '</small>' : k, c: cur[k], u: users[k], p: prev[k] || 0 }; })
      .sort(function (a, b) { return b.c - a.c; });
    table('events', [['Action', 'name'], ['Count', function (r) { return num(r.c); }], ['Users', function (r) { return num(r.u); }], ['vs prev', function (r) { return delta(r.c, r.p); }]], list, { limit: 30, barCol: 'c' });
    D.funnelUsers = users;
    paintFunnel();
  }
  function paintFunnel() {
    var users = D.funnelUsers; if (!users) return;
    var base = D.users || users.session_start || 0;
    var steps = [['Visitors', base], ['Started choosing a star', users.star_selected || 0], ['Checked a porutham', users.porutham_check || 0], ['Shared (WhatsApp / image)', (users.share_whatsapp || 0) + (users.share_image || 0)],
      ['Opened a shared link', users.shared_link_open || 0], ['Installed the app', users.app_installed || 0]];
    $('funnel').innerHTML = steps.map(function (s) {
      var p = base ? s[1] / base : 0;
      return '<div class="funnel-row"><div class="lbl"><span>' + s[0] + '</span><span>' + num(s[1]) + (base && s !== steps[0] ? ' · ' + pct(p) : '') + '</span></div><div class="track"><div class="fill" style="width:' + Math.max(1, Math.min(100, p * 100)) + '%"></div></div></div>';
    }).join('');
  }
  function renderTrend(res) {
    var u = rows(res[0]), e = rows(res[1]), days = u.map(function (x) { return x.date; });
    var byEv = function (name) { return days.map(function (d) { var m = e.filter(function (x) { return x.date === d && x.eventName === name; })[0]; return m ? m.eventCount : 0; }); };
    var lab = days.map(function (d) { return d.slice(6) + '/' + d.slice(4, 6); });
    chart('trend', { type: 'line', data: { labels: lab, datasets: [
      { label: 'Visitors', data: u.map(function (x) { return x.activeUsers; }), borderColor: '#7a1020', backgroundColor: 'rgba(122,16,32,.08)', fill: true, tension: .3 },
      { label: 'Porutham checks', data: byEv('porutham_check'), borderColor: '#d99a14', tension: .3 },
      { label: 'WhatsApp shares', data: byEv('share_whatsapp'), borderColor: '#25a55f', tension: .3 },
      { label: 'Image shares', data: byEv('share_image'), borderColor: '#5b6bd6', tension: .3 }] },
      options: { maintainAspectRatio: false, interaction: { mode: 'index', intersect: false }, plugins: { legend: { position: 'bottom', labels: { boxWidth: 12 } } }, scales: { y: { beginAtZero: true, ticks: { precision: 0 } } } } });
  }
  function conv(evRows, key, val) {
    var o = { porutham_check: 0, share_whatsapp: 0, share_image: 0 };
    evRows.forEach(function (x) { if (x[key] === val) o[x.eventName] = x.eventCount; });
    return o;
  }
  function renderSources(res) {
    var s = rows(res[0]), e = rows(res[1]);
    var data = s.map(function (x) { var c = conv(e, 'sessionSourceMedium', x.sessionSourceMedium); return Object.assign({}, x, c, { rate: x.sessions ? c.porutham_check / x.sessions : 0 }); });
    D.sources = data;
    table('sources', [['Source / medium', function (r) { return esc(r.sessionSourceMedium); }], ['Visits', function (r) { return num(r.sessions); }], ['Visitors', function (r) { return num(r.activeUsers); }],
      ['Engaged', function (r) { return pct(r.engagementRate); }], ['Checks', function (r) { return num(r.porutham_check); }], ['Checks / visit', function (r) { return pct(r.rate); }],
      ['WA shares', function (r) { return num(r.share_whatsapp); }], ['Image shares', function (r) { return num(r.share_image); }]], data, { barCol: 'sessions', limit: 20 });
  }
  function renderAds(res) {
    var s = rows(res[0]), e = rows(res[1]), agg = {};
    s.forEach(function (x) { var k = x.sessionManualAdContent; agg[k] = agg[k] || { ad: k, sessions: 0, eng: 0 }; agg[k].sessions += x.sessions; agg[k].eng += x.engagementRate * x.sessions; });
    var data = Object.keys(agg).map(function (k) { var c = conv(e, 'sessionManualAdContent', k); return Object.assign(agg[k], c, { engagementRate: agg[k].sessions ? agg[k].eng / agg[k].sessions : 0 }); })
      .sort(function (a, b) { return b.sessions - a.sessions; });
    D.ads = data;
    table('ads', [['Ad', function (r) { return esc(r.ad === '(not set)' ? 'Facebook / Instagram (no utm)' : r.ad); }], ['Visits', function (r) { return num(r.sessions); }], ['Engaged', function (r) { return pct(r.engagementRate); }],
      ['Checks', function (r) { return num(r.porutham_check); }], ['Checks / visit', function (r) { return r.sessions ? pct(r.porutham_check / r.sessions) : '–'; }], ['Shares', function (r) { return num(r.share_whatsapp + r.share_image); }]], data,
      { empty: 'No visits from Facebook/Instagram ads in this period.', barCol: 'sessions' });
  }
  function renderPages(resp) {
    var r = rows(resp); D.pages = r;
    table('pages', [['Page', function (x) { return esc(x.pagePath); }], ['Views', function (x) { return num(x.screenPageViews); }], ['Visitors', function (x) { return num(x.activeUsers); }],
      ['Avg time', function (x) { return dur(x.activeUsers ? x.userEngagementDuration / x.activeUsers : 0); }]], r, { barCol: 'screenPageViews', limit: 20 });
  }
  function renderLanding(resp) {
    var r = rows(resp);
    table('landing', [['Landing page', function (x) { return esc(x.landingPage); }], ['Visits', function (x) { return num(x.sessions); }], ['Engaged', function (x) { return pct(x.engagementRate); }],
      ['Avg visit', function (x) { return dur(x.averageSessionDuration); }]], r, { barCol: 'sessions' });
  }
  function renderCities(resp) {
    var r = rows(resp); D.cities = r;
    table('cities', [['City', function (x) { return esc(x.city); }], ['Visitors', function (x) { return num(x.activeUsers); }], ['Visits', function (x) { return num(x.sessions); }]], r, { barCol: 'activeUsers' });
  }
  function renderDevices(res) {
    var d = rows(res[0]), o = rows(res[1]);
    var tot = d.reduce(function (s, x) { return s + x.activeUsers; }, 0); D.mobileShare = tot ? (d.filter(function (x) { return x.deviceCategory === 'mobile'; })[0] || { activeUsers: 0 }).activeUsers / tot : 0;
    chart('devices', { type: 'doughnut', data: { labels: d.map(function (x) { return x.deviceCategory; }), datasets: [{ data: d.map(function (x) { return x.activeUsers; }), backgroundColor: ['#7a1020', '#d99a14', '#5b6bd6', '#25a55f'] }] },
      options: { maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 12 } } } } });
    table('os', [['System', 'operatingSystem'], ['Visitors', function (x) { return num(x.activeUsers); }]], o);
  }
  function renderHeat(resp) {
    var r = rows(resp), grid = {}, max = 0, days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    r.forEach(function (x) { var k = x.dayOfWeek + '_' + (+x.hour); grid[k] = x.sessions; if (x.sessions > max) max = x.sessions; });
    var best = r.slice().sort(function (a, b) { return b.sessions - a.sessions; })[0]; D.bestTime = best ? days[+best.dayOfWeek] + ' ' + (+best.hour) + ':00' : null;
    var h = '<table><tr><th></th>' + Array.apply(null, Array(24)).map(function (_, i) { return '<th>' + i + '</th>'; }).join('') + '</tr>';
    days.forEach(function (dn, d) {
      h += '<tr><td>' + dn + '</td>';
      for (var i = 0; i < 24; i++) { var v = grid[d + '_' + i] || 0, a = max ? v / max : 0; h += '<td title="' + dn + ' ' + i + ':00 – ' + v + ' visits" style="background:rgba(122,16,32,' + (a ? .08 + a * .85 : 0) + ');color:' + (a > .5 ? '#fff' : '#6e5a4c') + '">' + (v || '') + '</td>'; }
      h += '</tr>';
    });
    $('heat').innerHTML = h + '</table>';
  }
  function custom(dr, dim, ev, el, label) {
    return ga({ dateRanges: dr, dimensions: [{ name: dim }], metrics: [{ name: 'eventCount' }], dimensionFilter: eventFilter([ev]), orderBys: [{ metric: { metricName: 'eventCount' }, desc: true }], limit: 27 })
      .then(function (resp) {
        var r = rows(resp).filter(function (x) { return x[dim] && x[dim] !== '(not set)'; });
        if (el === 'bstars' || el === 'gstars') D[el] = r;
        table(el, [[label, function (x) { return esc(x[dim]); }], ['Count', function (x) { return num(x.eventCount); }]], r, { barCol: 'eventCount', empty: 'No data yet.' });
      }, function (e) {
        if (/not a valid dimension|Field .* is not a valid|did not match/i.test(e.message)) {
          $(el).innerHTML = '<p class="empty">Register the custom dimension <code>' + dim.replace('customEvent:', '') + '</code> in GA (setup step 7).</p>';
          return;
        }
        throw e;
      });
  }
  function loadSC(R) {
    var end = new Date(Date.now() - 2 * 864e5), n = Math.max(R.n, 7), start = new Date(end.getTime() - (n - 1) * 864e5);
    if (S.from && S.to) { start = new Date(S.from); end = new Date(S.to); }
    var b = { startDate: iso(start), endDate: iso(end) };
    return Promise.all([
      sc(Object.assign({ dimensions: [] }, b)),
      sc(Object.assign({ dimensions: ['query'], rowLimit: 250 }, b)),
      sc(Object.assign({ dimensions: ['page'], rowLimit: 50 }, b))
    ]).then(function (res) {
      var t = (res[0].rows || [])[0] || { clicks: 0, impressions: 0, ctr: 0, position: 0 };
      D.sc = t;
      $('scKpis').innerHTML = [['Clicks from Google', num(t.clicks)], ['Times shown in Google', num(t.impressions)], ['Click rate', pct(t.ctr)], ['Avg. position', t.position ? (Math.round(t.position * 10) / 10) : '–']]
        .map(function (x) { return '<div class="kpi"><span>' + x[0] + '</span><b>' + x[1] + '</b></div>'; }).join('') +
        '<p class="muted" style="grid-column:1/-1;margin:0">' + b.startDate + ' → ' + b.endDate + '</p>';
      var q = (res[1].rows || []).map(function (r) { return { q: r.keys[0], c: r.clicks, i: r.impressions, ctr: r.ctr, p: r.position }; });
      D.scQueries = q;
      var cols = [['Search', function (x) { return esc(x.q); }], ['Clicks', function (x) { return num(x.c); }], ['Shown', function (x) { return num(x.i); }], ['CTR', function (x) { return pct(x.ctr); }], ['Pos.', function (x) { return Math.round(x.p * 10) / 10; }]];
      table('scQueries', cols, q, { barCol: 'i', limit: 25, empty: 'No search data yet – Search Console needs a few days.' });
      var wins = q.filter(function (x) { return x.i >= 20 && x.p >= 4 && x.p <= 20; }).sort(function (a, b) { return b.i - a.i; });
      D.scWins = wins;
      table('scWins', cols, wins, { limit: 15, empty: 'No quick wins yet – check back when there are more impressions.' });
      var pg = (res[2].rows || []).map(function (r) { return { u: r.keys[0].replace(/^https?:\/\/[^/]+/, ''), c: r.clicks, i: r.impressions, ctr: r.ctr, p: r.position }; });
      table('scPages', [['Page', function (x) { return esc(x.u || '/'); }], ['Clicks', function (x) { return num(x.c); }], ['Shown', function (x) { return num(x.i); }], ['Pos.', function (x) { return Math.round(x.p * 10) / 10; }]], pg, { barCol: 'i', empty: 'No pages shown in Google yet.' });
    }, function (e) {
      $('scKpis').innerHTML = '<p class="empty">Search Console: ' + esc(e.message) + ' — check that this Google account owns the Search Console property "' + esc(store.get('sc')) + '" and that the Search Console API is enabled.</p>';
    });
  }
  function realtime() {
    gaRT({ metrics: [{ name: 'activeUsers' }] }).then(function (resp) {
      var r = rows(resp); $('rtUsers').textContent = r.length ? num(r[0].activeUsers) : '0';
    }).catch(function () { $('rtUsers').textContent = '–'; });
  }

  // ---------- automatic insights ----------
  function insights() {
    var out = [];
    if (D.users) {
      var cr = D.checkUsers / D.users;
      out.push((cr >= .3 ? '✅ ' : cr >= .15 ? '🟡 ' : '🔴 ') + '<b>' + pct(cr) + '</b> of visitors checked a porutham' + (cr < .15 ? ' – low: make the form easier to reach for ad visitors.' : cr >= .3 ? ' – healthy.' : '.'));
      if (D.checks) out.push('📤 Shares per check: <b>' + (Math.round(D.shares / D.checks * 100) / 100) + '</b>' + (D.shares / D.checks >= .2 ? ' – people like sharing results.' : ' – consider a stronger share prompt after the result.'));
      if (D.prevUsers) { var g = (D.users - D.prevUsers) / D.prevUsers; out.push((g >= 0 ? '📈 ' : '📉 ') + 'Visitors ' + (g >= 0 ? 'up' : 'down') + ' <b>' + Math.abs(Math.round(g * 100)) + '%</b> vs the previous period.'); }
    }
    if (D.sources && D.sources.length) {
      var good = D.sources.filter(function (s) { return s.sessions >= 5; }).sort(function (a, b) { return b.rate - a.rate; });
      if (good.length) out.push('🏆 Best converting source: <b>' + esc(good[0].sessionSourceMedium) + '</b> (' + pct(good[0].rate) + ' checks per visit).');
      var wa = D.sources.filter(function (s) { return /whatsapp|wa\.me|direct/i.test(s.sessionSourceMedium); }).reduce(function (s, x) { return s + x.sessions; }, 0);
      if (wa && D.sessions) out.push('💬 About <b>' + pct(wa / D.sessions) + '</b> of visits are direct / WhatsApp (mostly shared links).');
    }
    if (D.ads && D.ads.length > 1) {
      var ads = D.ads.filter(function (a) { return a.sessions >= 10; }).sort(function (a, b) { return (b.porutham_check / b.sessions) - (a.porutham_check / a.sessions); });
      if (ads.length > 1) out.push('🎯 Ad <b>' + esc(ads[0].ad) + '</b> brings the most engaged visitors – give it more budget.');
    }
    if (D.mobileShare) out.push('📱 <b>' + pct(D.mobileShare) + '</b> of visitors use mobile.');
    if (D.cities && D.cities[0]) out.push('📍 Top city: <b>' + esc(D.cities[0].city) + '</b>' + (D.cities[1] ? ', then ' + esc(D.cities[1].city) : '') + '.');
    if (D.bestTime) out.push('⏰ Busiest time: <b>' + D.bestTime + '</b> – schedule WhatsApp posts / ad boosts around this.');
    if (D.bstars && D.bstars[0]) out.push('⭐ Most checked bride star: <b>' + esc(D.bstars[0]['customEvent:b_star']) + '</b>.');
    if (D.sc) {
      if (D.sc.impressions) out.push('🔎 Google showed the site <b>' + num(D.sc.impressions) + '</b> times, average position <b>' + (Math.round(D.sc.position * 10) / 10) + '</b>, <b>' + num(D.sc.clicks) + '</b> clicks.');
      if (D.scWins && D.scWins[0]) out.push('🚀 Quick win: "<b>' + esc(D.scWins[0].q) + '</b>" is shown ' + num(D.scWins[0].i) + ' times at position ' + (Math.round(D.scWins[0].p * 10) / 10) + ' – improving that page could bring it to the top 3.');
    }
    $('insights').innerHTML = out.length ? out.map(function (x) { return '<li>' + x + '</li>'; }).join('') : '<li>Not enough data yet – check back after a day of traffic.</li>';
  }
})();
