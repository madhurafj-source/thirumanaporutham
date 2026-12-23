/*!
 * Chandrashtamam periods from panchangam.js. The Moon's rasi changes are read from Panchangam.compute()
 * (moonRasi at sunrise + the time it ends), day by day, so the times are the same as the panchangam page.
 * Chandrashtamam for rasi X = the Moon is in the 8th rasi counted from X (X itself = 1).
 * Used by tools/chandrashtamam-pages.js (build) and by the /chandrashtamam/ page (live month table).
 */
(function (root) {
  'use strict';
  var D = 86400000, CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
  function iso(ms) { return new Date(ms).toISOString().slice(0, 10); }
  function rasiIdx(name) { return root.Porutham.RASIS.map(function (r) { return r.ta; }).indexOf(name) + 1; }

  // All Moon-rasi spans that overlap [fromDate, toDate] (YYYY-MM-DD, inclusive).
  // Each: { moon: rasi id the Moon is in, rasi: rasi id that has chandrashtamam, from, to (UTC ms) }
  function periods(fromDate, toDate) {
    var PC = root.Panchangam, start = Date.parse(fromDate + 'T00:00:00Z') - 4 * D, end = Date.parse(toDate + 'T00:00:00Z') + 4 * D;
    var cuts = [];
    for (var t = start; t <= end; t += D) {
      var r = PC.compute(iso(t), CHENNAI), m = r.moonRasi;
      if (!m.end) continue; // engine searches 60 h ahead; a long rasi stay is picked up from the next sunrise
      var last = cuts[cuts.length - 1];
      if (!last || Math.abs(last.at - m.end) > 600000) {
        if (last && m.end < last.at) throw new Error('moon rasi changes out of order near ' + iso(t));
        cuts.push({ at: m.end, from: rasiIdx(m.name), to: rasiIdx(m.next) });
      }
    }
    var out = [], lo = Date.parse(fromDate + 'T00:00:00Z') - 6 * 3600000, hi = Date.parse(toDate + 'T00:00:00Z') + D + 6 * 3600000;
    for (var i = 0; i + 1 < cuts.length; i++) {
      var a = cuts[i], b = cuts[i + 1];
      if (b.from !== a.to || a.to !== (a.from % 12) + 1) throw new Error('moon rasi sequence broken at ' + iso(a.at));
      if (b.at > lo && a.at < hi) out.push({ moon: a.to, rasi: ((a.to - 1 - 7 + 12) % 12) + 1, from: a.at, to: b.at });
    }
    return out;
  }

  root.Chandrashtamam = { periods: periods };

  // ---------- browser: live month table on /chandrashtamam/ ----------
  if (typeof document === 'undefined') return;
  var $ = function (s) { return document.querySelector(s); };
  // open the rasi block named in the URL (#mesham …)
  function openHash() {
    var id = (location.hash || '').slice(1), el = id && /^[a-z]+$/.test(id) ? document.getElementById(id) : null;
    if (el && el.tagName === 'DETAILS') { el.open = true; el.scrollIntoView(); }
  }
  window.addEventListener('hashchange', openHash);
  openHash();
  var out = $('#chOut'), now = $('#chNow'), inMonth = $('#chMonth'), selTz = $('#chTz');
  if (!out || !inMonth || !selTz || !root.Panchangam) return;
  var P = root.Porutham;
  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  var WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
  var SLUG = P.RASIS.map(function (r) { return r.en.toLowerCase(); });
  function starsIn(rasi) { return P.STARS.filter(function (s) { return P.rasisForStar(s.id).indexOf(rasi) > -1; }).map(function (s) { return s.ta; }); }
  function t(ms, tz) {
    var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes();
    var part = h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    return '<b>' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()].slice(0, 3) + '</b> <small>' + WD[d.getUTCDay()] + '</small> ' + part + ' ' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  var cur = new Date(Date.now() + 5.5 * 3600000);
  inMonth.value = cur.toISOString().slice(0, 7);

  function render() {
    var tz = parseFloat(selTz.value) || 5.5, ym = /^\d{4}-\d{2}$/.test(inMonth.value) ? inMonth.value : cur.toISOString().slice(0, 7);
    var y = +ym.slice(0, 4), mo = +ym.slice(5, 7), last = new Date(Date.UTC(y, mo, 0)).getUTCDate();
    var a = Date.UTC(y, mo - 1, 1) - tz * 3600000, b = Date.UTC(y, mo - 1, last + 1) - tz * 3600000;
    var list = periods(ym + '-01', ym + '-' + (last < 10 ? '0' : '') + last).filter(function (p) { return p.to > a && p.from < b; });
    var ms = Date.now(), live = periods(iso(ms), iso(ms)).filter(function (p) { return ms >= p.from && ms < p.to; })[0];
    if (now) now.innerHTML = live ? '<p class="muted-note">🌙 இப்போது சந்திராஷ்டமம்: <a href="#' + SLUG[live.rasi - 1] + '"><b>' + P.RASIS[live.rasi - 1].ta + ' ராசி</b></a> (சந்திரன் ' + P.RASIS[live.moon - 1].ta + ' ராசியில்) – ' + t(live.to, tz) + ' வரை</p>' : '';
    out.innerHTML = '<div class="tt-wrap"><table class="tt"><thead><tr><th>ராசி</th><th>' + MONTHS[mo - 1] + ' ' + y + ' சந்திராஷ்டமம் (தொடக்கம் → முடிவு)</th><th>அப்போது சந்திரன்</th></tr></thead><tbody>' +
      P.RASIS.map(function (r) {
        var mine = list.filter(function (p) { return p.rasi === r.id; });
        var on = live && live.rasi === r.id;
        return '<tr' + (on ? ' class="great"' : '') + '><td><b>' + r.ta + '</b><br><small>' + r.en + '</small></td><td>' +
          (mine.map(function (p) { return t(p.from, tz) + ' → ' + t(p.to, tz); }).join('<br>') || '–') + '</td><td>' + P.RASIS[(r.id + 6) % 12].ta + '<br><small>' + starsIn((r.id + 6) % 12 + 1).join(', ') + '</small></td></tr>';
      }).join('') + '</tbody></table></div>';
  }
  inMonth.addEventListener('change', function () { try { render(); } catch (e) { out.innerHTML = '<p class="pc-loading">கணக்கிட முடியவில்லை.</p>'; } });
  selTz.addEventListener('change', function () { try { render(); } catch (e) { out.innerHTML = '<p class="pc-loading">கணக்கிட முடியவில்லை.</p>'; } });
  try { render(); } catch (e) { out.innerHTML = '<p class="pc-loading">கணக்கிட முடியவில்லை. பக்கத்தை மீண்டும் திறக்கவும்.</p>'; }
})(typeof window !== 'undefined' ? window : globalThis);
