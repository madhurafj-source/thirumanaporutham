/* Gowri panchangam page: day/night Gowri for the chosen city + date, and a 7-day nalla neram table (panchangam.js) */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var out = $('#gOut'), week = $('#gWeek'), selCity = $('#gCity'), inDate = $('#gDate');
  if (!out || !week || !selCity || !inDate || !window.Panchangam) return;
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
  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

  selCity.innerHTML = CITIES.map(function (c) { return '<option value="' + c.id + '">' + c.ta + '</option>'; }).join('');
  function city() { return CITIES.filter(function (c) { return c.id === selCity.value; })[0] || CITIES[0]; }
  function todayIn(tz) { return new Date(Date.now() + tz * 3600000).toISOString().slice(0, 10); }
  function addDays(ds, n) { var d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function t(ms, tz, ref) {
    var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes();
    var part = h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    var s = part + ' ' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
    if (ref && d.toISOString().slice(0, 10) !== ref) s += ' <small>(' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ')</small>';
    return s;
  }
  function range(a, b, tz, ref) { return t(a, tz, ref) + ' – ' + t(b, tz, ref); }
  function overlaps(g, r) { return g.from < r[1] && g.to > r[0]; }
  // same rule as the panchangam page: good day Gowri outside Rahu kalam & Emagandam, plus good Gowri in the first 3 night parts
  function nalla(r) {
    return {
      day: r.gowriDay.filter(function (g) { return g.good && !overlaps(g, r.rahu) && !overlaps(g, r.yamagandam); }),
      eve: r.gowriNight.slice(0, 3).filter(function (g) { return g.good; })
    };
  }

  var saved = null;
  try { saved = localStorage.getItem('pc_city'); } catch (e) {}
  selCity.value = saved && CITIES.some(function (c) { return c.id === saved; }) ? saved : 'chennai';
  inDate.value = todayIn(city().tz);

  function render() {
    var c = city(), tz = c.tz, ds = /^\d{4}-\d{2}-\d{2}$/.test(inDate.value) ? inDate.value : todayIn(tz), today = todayIn(tz), now = Date.now();
    try { localStorage.setItem('pc_city', c.id); } catch (e) {}
    var r = window.Panchangam.compute(ds, c), d = new Date(ds + 'T00:00:00Z');
    var row = function (g) {
      var note = overlaps(g, r.rahu) ? ' <em>ராகு காலம்</em>' : overlaps(g, r.yamagandam) ? ' <em>எமகண்டம்</em>' : '';
      var cls = (g.good ? 'g-good' : 'g-bad') + (g.best ? ' g-best' : '') + (now >= g.from && now < g.to ? ' g-live' : '');
      return '<li class="' + cls + '"><span>' + g.name + note + '</span><span>' + range(g.from, g.to, tz, ds) + '</span></li>';
    };
    out.innerHTML = '<p class="muted-note"><b>' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ' ' + d.getUTCFullYear() + ', ' + r.weekdayTa + '</b> · ' + c.ta +
      ' · சூரிய உதயம் ' + t(r.sunrise, tz) + ' · அஸ்தமனம் ' + t(r.sunset, tz) + '</p>' +
      '<div class="pc-gowri"><div><h3>☀ பகல் கௌரி</h3><ul>' + r.gowriDay.map(row).join('') + '</ul></div>' +
      '<div><h3>🌙 இரவு கௌரி</h3><ul>' + r.gowriNight.map(row).join('') + '</ul></div></div>' +
      '<p class="pc-note">பச்சை = நல்ல நேரம் (அமிர்தம், உத்தி, லாபம், தனம், சுகம்) · சிவப்பு = தவிர்க்கவும் (ரோகம், சோரம், விஷம்)</p>';

    var rows = [];
    for (var i = 0; i < 7; i++) {
      var di = addDays(ds, i), ri = window.Panchangam.compute(di, c), dd = new Date(di + 'T00:00:00Z'), n = nalla(ri);
      var list = function (a) { return a.map(function (g) { return range(g.from, g.to, tz, di) + ' <small>' + g.name + '</small>'; }).join('<br>') || '–'; };
      rows.push('<tr' + (di === today ? ' class="great"' : '') + '><td><b>' + dd.getUTCDate() + ' ' + MONTHS[dd.getUTCMonth()] + '</b><br><small>' + ri.weekdayTa + (di === today ? ' · இன்று' : '') + '</small></td>' +
        '<td>' + list(n.day) + '</td><td>' + list(n.eve) + '</td></tr>');
    }
    week.innerHTML = '<div class="tt-wrap"><table class="tt"><thead><tr><th>தேதி</th><th>பகல் நல்ல நேரம்</th><th>மாலை / இரவு நல்ல நேரம்</th></tr></thead><tbody>' + rows.join('') + '</tbody></table></div>';
  }
  selCity.addEventListener('change', render);
  inDate.addEventListener('change', render);
  try { render(); } catch (e) { out.innerHTML = '<p class="pc-loading">கணக்கிட முடியவில்லை. பக்கத்தை மீண்டும் திறக்கவும்.</p>'; }
})();
