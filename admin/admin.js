/* Porutham admin – edits config/site-config.json and ads.txt through the GitHub Contents API */
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var CFG_PATH = 'config/site-config.json', ADS_PATH = 'ads.txt';
  var SLOTS = {
    top: 'Below the intro, above the form',
    after_result: 'Right after the result & share buttons (best performing)',
    in_guide: 'Inside the "10 poruthams" guide',
    in_table: 'Above the star compatibility table',
    bottom: 'Before the footer'
  };
  var state = { cfg: null, cfgSha: null, ads: '', adsSha: null };

  // ---- storage ----
  var saved = JSON.parse(localStorage.getItem('pa_repo') || '{}');
  ['owner', 'repo', 'branch'].forEach(function (k) { if (saved[k]) $(k).value = saved[k]; });
  var tok = sessionStorage.getItem('pa_tok') || localStorage.getItem('pa_tok');
  if (tok) { $('token').value = tok; $('remember').checked = !!localStorage.getItem('pa_tok'); }

  function status(msg, kind) { var s = $('status'); s.textContent = msg; s.className = 'status ' + (kind || 'info'); }

  // ---- base64 utf8 ----
  function b64enc(str) { var bytes = new TextEncoder().encode(str), bin = ''; bytes.forEach(function (b) { bin += String.fromCharCode(b); }); return btoa(bin); }
  function b64dec(b64) { var bin = atob(b64.replace(/\n/g, '')), arr = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return new TextDecoder().decode(arr); }

  // ---- GitHub API ----
  function gh(path, opts) {
    var o = opts || {};
    var url = 'https://api.github.com/repos/' + $('owner').value.trim() + '/' + $('repo').value.trim() + '/contents/' + path +
      (o.method ? '' : '?ref=' + encodeURIComponent($('branch').value.trim()));
    return fetch(url, {
      method: o.method || 'GET',
      headers: { 'Authorization': 'Bearer ' + $('token').value.trim(), 'Accept': 'application/vnd.github+json', 'X-GitHub-Api-Version': '2022-11-28' },
      body: o.body ? JSON.stringify(o.body) : undefined,
      cache: 'no-store'
    }).then(function (r) {
      if (r.status === 404 && !o.method) return null;
      if (!r.ok) return r.json().catch(function () { return {}; }).then(function (j) { throw new Error((j.message || 'HTTP ' + r.status)); });
      return r.json();
    });
  }
  function put(path, content, sha, msg) {
    var body = { message: msg, content: b64enc(content), branch: $('branch').value.trim() };
    if (sha) body.sha = sha;
    return gh(path, { method: 'PUT', body: body });
  }

  // ---- connect ----
  $('connectBtn').onclick = function () {
    var t = $('token').value.trim();
    if (!$('owner').value.trim() || !$('repo').value.trim() || !t) { status('Fill username, repository and token.', 'err'); return; }
    localStorage.setItem('pa_repo', JSON.stringify({ owner: $('owner').value.trim(), repo: $('repo').value.trim(), branch: $('branch').value.trim() }));
    sessionStorage.setItem('pa_tok', t);
    if ($('remember').checked) localStorage.setItem('pa_tok', t); else localStorage.removeItem('pa_tok');
    status('Loading…');
    var owner = $('owner').value.trim(), repo = $('repo').value.trim(), branch = $('branch').value.trim();
    var hdr = { 'Authorization': 'Bearer ' + t, 'Accept': 'application/vnd.github+json' };
    // Check the token and repo access first, so the error message is clear
    fetch('https://api.github.com/repos/' + owner + '/' + repo, { headers: hdr, cache: 'no-store' }).then(function (r) {
      if (r.status === 401) throw new Error('The token is invalid or expired. Create a new token and paste it again.');
      if (r.status === 404) throw new Error('Repository "' + owner + '/' + repo + '" not found for this token. Check the spelling, and make sure the token\'s "Repository access" includes this repository.');
      if (!r.ok) throw new Error('GitHub error ' + r.status);
      return r.json();
    }).then(function (info) {
      if (info.permissions && !info.permissions.push) throw new Error('The token can read but not save. Set "Contents" to "Read and write" in the token\'s permissions.');
      return Promise.all([gh(CFG_PATH), gh(ADS_PATH)]);
    }).then(function (res) {
      if (!res[0]) throw new Error(CFG_PATH + ' not found on branch "' + branch + '". Check the branch name (usually main).');
      state.cfgSha = res[0].sha; state.cfg = JSON.parse(b64dec(res[0].content));
      state.adsSha = res[1] ? res[1].sha : null; state.ads = res[1] ? b64dec(res[1].content) : '';
      fill();
      $('editor').hidden = false; $('savebar').hidden = false;
      status('Connected ✓ – settings loaded from ' + $('owner').value + '/' + $('repo').value, 'ok');
    }).catch(function (e) { status('Could not connect: ' + e.message, 'err'); });
  };
  $('logoutBtn').onclick = function () { sessionStorage.removeItem('pa_tok'); localStorage.removeItem('pa_tok'); $('token').value = ''; status('Token removed from this browser.', 'info'); };

  // ---- form <-> config ----
  function d(obj, path, def) { return path.split('.').reduce(function (o, k) { return o && o[k] !== undefined ? o[k] : undefined; }, obj) ?? def; }

  function fill() {
    var c = state.cfg;
    $('ga4Id').value = d(c, 'analytics.ga4Id', '');
    $('metaPixelId').value = d(c, 'analytics.metaPixelId', '');
    $('pubId').value = d(c, 'adsense.publisherId', '');
    $('autoScript').checked = d(c, 'adsense.autoScript', true) !== false;
    $('adsTxt').value = state.ads;
    $('adsEnabled').checked = !!d(c, 'ads.enabled', false);
    $('lazyLoad').checked = d(c, 'ads.lazyLoad', true) !== false;
    $('slots').innerHTML = Object.keys(SLOTS).map(function (k) {
      var s = d(c, 'ads.slots.' + k, {}) || {};
      return '<div class="slot" data-k="' + k + '"><h3><span><code>' + k + '</code> ' + SLOTS[k] + '</span>' +
        '<label class="sw" style="margin:0"><input type="checkbox" class="s-en"' + (s.enabled ? ' checked' : '') + '> On</label></h3>' +
        '<div class="grid"><label>Show on<select class="s-on"><option value="all">All devices</option><option value="mobile">Mobile only</option><option value="desktop">Desktop only</option></select></label>' +
        '<label>AdSense ad-unit slot ID <small>(e.g. 1234567890)</small><input type="text" class="s-as" value="' + attr(s.adsenseSlot || '') + '"></label></div>' +
        '<label>…or custom ad code <small>(overrides slot ID – any network\'s HTML/JS)</small><textarea class="s-code" spellcheck="false">' + html(s.code || '') + '</textarea></label></div>';
    }).join('');
    Object.keys(SLOTS).forEach(function (k) { var el = document.querySelector('.slot[data-k="' + k + '"] .s-on'); el.value = d(c, 'ads.slots.' + k + '.showOn', 'all'); });
    $('heads').innerHTML = '';
    (c.headScripts || []).forEach(addHead);
    $('prEnabled').checked = !!d(c, 'premium.enabled', false);
    $('prTitle').value = d(c, 'premium.title', ''); $('prPrice').value = d(c, 'premium.price', '');
    $('prText').value = d(c, 'premium.text', ''); $('prBtn').value = d(c, 'premium.buttonText', '');
    $('prLink').value = d(c, 'premium.link', '');
    $('locEnabled').checked = !!d(c, 'location.enabled', false); $('locEndpoint').value = d(c, 'location.endpoint', '');
    $('anEnabled').checked = !!d(c, 'site.announcement.enabled', false);
    $('anText').value = d(c, 'site.announcement.text', '');
    $('email').value = d(c, 'site.contactEmail', '');
    gaPreview();
    markClean();
  }
  function attr(s) { return String(s).replace(/"/g, '&quot;'); }
  function html(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;'); }

  function addHead(h) {
    h = h || { name: '', enabled: true, code: '' };
    var div = document.createElement('div'); div.className = 'hs';
    div.innerHTML = '<div class="grid"><label>Name<input type="text" class="h-name" value="' + attr(h.name || '') + '"></label>' +
      '<label class="sw"><input type="checkbox" class="h-en"' + (h.enabled ? ' checked' : '') + '> Enabled</label></div>' +
      '<label>Code<textarea class="h-code" spellcheck="false">' + html(h.code || '') + '</textarea></label>' +
      '<button class="sm h-del" type="button">Remove</button>';
    div.querySelector('.h-del').onclick = function () { div.remove(); markDirty(); };
    $('heads').appendChild(div);
  }
  $('addHead').onclick = function () { addHead(); markDirty(); };

  function collect() {
    var c = JSON.parse(JSON.stringify(state.cfg));
    c.analytics = Object.assign({}, c.analytics || {}, { ga4Id: $('ga4Id').value.trim(), metaPixelId: $('metaPixelId').value.trim() });
    c.adsense = Object.assign({}, c.adsense || {}, { publisherId: $('pubId').value.trim(), autoScript: $('autoScript').checked });
    c.ads = c.ads || {};
    c.ads.enabled = $('adsEnabled').checked;
    c.ads.lazyLoad = $('lazyLoad').checked;
    c.ads.slots = {};
    Object.keys(SLOTS).forEach(function (k) {
      var el = document.querySelector('.slot[data-k="' + k + '"]');
      c.ads.slots[k] = { enabled: el.querySelector('.s-en').checked, showOn: el.querySelector('.s-on').value, adsenseSlot: el.querySelector('.s-as').value.trim(), code: el.querySelector('.s-code').value.trim(), note: SLOTS[k] };
    });
    c.headScripts = Array.prototype.map.call(document.querySelectorAll('.hs'), function (el) {
      return { name: el.querySelector('.h-name').value.trim(), enabled: el.querySelector('.h-en').checked, code: el.querySelector('.h-code').value.trim() };
    }).filter(function (h) { return h.code; });
    c.premium = Object.assign({}, c.premium || {}, { enabled: $('prEnabled').checked, title: $('prTitle').value, text: $('prText').value, price: $('prPrice').value, buttonText: $('prBtn').value, link: $('prLink').value.trim() });
    c.location = Object.assign({}, c.location || {}, { enabled: $('locEnabled').checked, endpoint: $('locEndpoint').value.trim() });
    c.site = c.site || {};
    c.site.announcement = { enabled: $('anEnabled').checked, text: $('anText').value };
    c.site.contactEmail = $('email').value.trim();
    return c;
  }

  function validate(c) {
    var errs = [];
    if (c.analytics.ga4Id && !/^G-[A-Z0-9]+$/i.test(c.analytics.ga4Id)) errs.push('GA4 ID should look like G-XXXXXXXXXX');
    if (c.analytics.metaPixelId && !/^\d+$/.test(c.analytics.metaPixelId)) errs.push('Meta Pixel ID should be digits only');
    if (c.adsense.publisherId && !/^ca-pub-\d+$/.test(c.adsense.publisherId)) errs.push('Publisher ID should look like ca-pub-1234567890123456');
    Object.keys(c.ads.slots).forEach(function (k) { var s = c.ads.slots[k]; if (s.adsenseSlot && !/^\d+$/.test(s.adsenseSlot)) errs.push('Slot "' + k + '": AdSense slot ID should be digits'); });
    return errs;
  }

  // ---- GA code preview ----
  function gaSnippet(id) {
    id = id || 'G-XXXXXXXXXX';
    return '<!-- Google tag (gtag.js) -->\n<script async src="https://www.googletagmanager.com/gtag/js?id=' + id + '"></script>\n<script>\n  window.dataLayer = window.dataLayer || [];\n  function gtag(){dataLayer.push(arguments);}\n  gtag(\'js\', new Date());\n  gtag(\'config\', \'' + id + '\');\n</script>';
  }
  function gaPreview() { $('gaCode').textContent = gaSnippet($('ga4Id').value.trim()); }
  $('ga4Id').addEventListener('input', gaPreview);
  $('copyGa').onclick = function () { navigator.clipboard.writeText($('gaCode').textContent); this.textContent = 'Copied ✓'; };

  $('genAdsTxt').onclick = function () {
    var pub = $('pubId').value.trim();
    if (!/^ca-pub-\d+$/.test(pub)) { alert('Enter a valid Publisher ID first (ca-pub-…)'); return; }
    var line = 'google.com, ' + pub.replace('ca-', '') + ', DIRECT, f08c47fec0942fa0';
    var cur = $('adsTxt').value.split('\n').filter(function (l) { return l.trim() && l.indexOf('google.com,') !== 0; });
    $('adsTxt').value = [line].concat(cur).join('\n') + '\n';
    markDirty();
  };

  $('backup').onclick = function () {
    var blob = new Blob([JSON.stringify(collect(), null, 2)], { type: 'application/json' });
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'site-config-backup.json'; a.click();
  };

  // ---- dirty tracking ----
  function markDirty() { $('dirty').textContent = '● Unsaved changes'; }
  function markClean() { $('dirty').textContent = ''; }
  document.addEventListener('input', function (e) { if (e.target.closest('#editor')) markDirty(); });
  document.addEventListener('change', function (e) { if (e.target.closest('#editor')) markDirty(); });
  window.addEventListener('beforeunload', function (e) { if ($('dirty').textContent) { e.preventDefault(); e.returnValue = ''; } });

  // ---- save ----
  $('saveBtn').onclick = function () {
    var c = collect(), errs = validate(c);
    if (errs.length) { status('Please fix: ' + errs.join(' · '), 'err'); window.scrollTo(0, 0); return; }
    var btn = this; btn.disabled = true; status('Saving…');
    var json = JSON.stringify(c, null, 2) + '\n';
    put(CFG_PATH, json, state.cfgSha, 'Admin: update site settings').then(function (r) {
      state.cfgSha = r.content.sha; state.cfg = c;
      var ads = $('adsTxt').value;
      if (ads === state.ads) return null;
      return put(ADS_PATH, ads, state.adsSha, 'Admin: update ads.txt').then(function (r2) { state.adsSha = r2.content.sha; state.ads = ads; });
    }).then(function () {
      markClean();
      status('Saved ✓ – the live site will update in about 1–2 minutes (visitors may see the old settings for up to 5 more minutes).', 'ok');
      window.scrollTo(0, 0);
    }).catch(function (e) {
      status('Save failed: ' + e.message + (/sha/i.test(e.message) ? ' – settings changed elsewhere; click Connect to reload.' : ''), 'err');
      window.scrollTo(0, 0);
    }).then(function () { btn.disabled = false; });
  };
})();
