/* Rahu kalam / Emagandam / Kuligai pages: 7-day table for the chosen city (panchangam.js) */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var out = $('#kOut'), selCity = $('#kCity'), inDate = $('#kDate');
  if (!out || !selCity || !inDate || !window.Panchangam) return;
  // same city list as assets/js/panchangam-page.js
  var CITIES = [
    ['chennai', 'சென்னை', 13.0827, 80.2707, 5.5], ['madurai', 'மதுரை', 9.9252, 78.1198, 5.5], ['coimbatore', 'கோயம்புத்தூர்', 11.0168, 76.9558, 5.5],
    ['trichy', 'திருச்சி', 10.7905, 78.7047, 5.5], ['salem', 'சேலம்', 11.6643, 78.146, 5.5], ['tirunelveli', 'திருநெல்வேலி', 8.7139, 77.7567, 5.5],
    ['thanjavur', 'தஞ்சாவூர்', 10.787, 79.1378, 5.5], ['vellore', 'வேலூர்', 12.9165, 79.1325, 5.5], ['erode', 'ஈரோடு', 11.341, 77.7172, 5.5],
    ['nagercoil', 'நாகர்கோவில்', 8.1833, 77.4119, 5.5], ['puducherry', 'புதுச்சேரி', 11.9416, 79.8083, 5.5], ['bengaluru', 'பெங்களூரு', 12.9716, 77.5946, 5.5],
    ['hyderabad', 'ஹைதராபாத்', 17.385, 78.4867, 5.5], ['mumbai', 'மும்பை', 19.076, 72.8777, 5.5], ['delhi', 'டெல்லி', 28.6139, 77.209, 5.5],
    ['colombo', 'கொழும்பு', 6.9271, 79.8612, 5.5], ['jaffna', 'யாழ்ப்பாணம்', 9.6615, 80.0255, 5.5], ['singapore', 'சிங்கப்பூர்', 1.3521, 103.8198, 8],
    ['kualalumpur', 'கோலாலம்பூர்', 3.139, 101.6869, 8], ['dubai', 'துபாய்', 25.2048, 55.2708, 4]
  ].map(function (c) { return { id: c[0], ta: c[1], lat: c[2], lon: c[3], tz: c[4] }; });
  var KINDS = [['rahu', 'ராகு காலம்'], ['yamagandam', 'எமகண்டம்'], ['kuligai', 'குளிகை']];
  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  var main = out.getAttribute('data-kind');
  var order = KINDS.filter(function (k) { return k[0] === main; }).concat(KINDS.filter(function (k) { return k[0] !== main; }));

  selCity.innerHTML = CITIES.map(function (c) { return '<option value="' + c.id + '">' + c.ta + '</option>'; }).join('');
  function city() { return CITIES.filter(function (c) { return c.id === selCity.value; })[0] || CITIES[0]; }
  function todayIn(tz) { return new Date(Date.now() + tz * 3600000).toISOString().slice(0, 10); }
  function addDays(ds, n) { var d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function part(h) { return h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு'; }
  function hm(ms, tz) { var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes(); return { h: h, s: (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m }; }
  function range(r, tz) { var a = hm(r[0], tz), b = hm(r[1], tz); return part(a.h) + ' ' + a.s + ' – ' + (part(b.h) === part(a.h) ? '' : part(b.h) + ' ') + b.s; }

  var saved = null;
  try { saved = localStorage.getItem('pc_city'); } catch (e) {}
  selCity.value = saved && CITIES.some(function (c) { return c.id === saved; }) ? saved : 'chennai';
  inDate.value = todayIn(city().tz);

  function render() {
    var c = city(), tz = c.tz, start = /^\d{4}-\d{2}-\d{2}$/.test(inDate.value) ? inDate.value : todayIn(tz), today = todayIn(tz);
    try { localStorage.setItem('pc_city', c.id); } catch (e) {}
    var rows = [];
    for (var i = 0; i < 7; i++) {
      var ds = addDays(start, i), r = window.Panchangam.compute(ds, c), d = new Date(ds + 'T00:00:00Z');
      rows.push('<tr' + (ds === today ? ' class="great"' : '') + '><td><b>' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + '</b><br><small>' + r.weekdayTa + (ds === today ? ' · இன்று' : '') + '</small></td>' +
        order.map(function (k, j) { return '<td>' + (j === 0 ? '<b>' + range(r[k[0]], tz) + '</b>' : range(r[k[0]], tz)) + '</td>'; }).join('') + '</tr>');
    }
    out.innerHTML = '<div class="tt-wrap"><table class="tt"><thead><tr><th>தேதி</th>' + order.map(function (k) { return '<th>' + k[1] + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  selCity.addEventListener('change', render);
  inDate.addEventListener('change', render);
  try { render(); } catch (e) { out.innerHTML = '<p class="pc-loading">கணக்கிட முடியவில்லை. பக்கத்தை மீண்டும் திறக்கவும்.</p>'; }
})();
