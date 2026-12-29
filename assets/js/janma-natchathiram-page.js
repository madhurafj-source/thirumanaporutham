/* Janma nakshatram calculator (article page): birth date + time + time zone -> star, pada, rasi.
   Maths: Panchangam.birthStar() in panchangam.js (Moon sidereal longitude, Lahiri ayanamsa).
   Time left blank -> shows the stars covering that whole local day and the changeover time. */
(function () {
  'use strict';
  var TZ = [['5.5', 'இந்தியா / இலங்கை (IST +5:30)'], ['5.75', 'நேபாளம் (+5:45)'], ['8', 'சிங்கப்பூர் / மலேசியா (+8)'], ['4', 'UAE / ஓமன் (+4)'], ['3', 'சவுதி / கத்தார் / குவைத் (+3)'],
    ['0', 'UK – GMT (0)'], ['1', 'UK கோடை / ஐரோப்பா (+1)'], ['2', 'ஐரோப்பா கோடை (+2)'], ['-5', 'USA Eastern (−5)'], ['-4', 'USA Eastern கோடை (−4)'], ['-8', 'USA Pacific (−8)'], ['-7', 'USA Pacific கோடை (−7)'],
    ['-6', 'USA Central (−6)'], ['10', 'ஆஸ்திரேலியா – சிட்னி (+10)'], ['11', 'சிட்னி கோடை (+11)'], ['-3', 'கனடா / பிரேசில் (−3)'], ['6.5', 'மியான்மர் (+6:30)'], ['12', 'நியூசிலாந்து (+12)']];
  var dateEl = document.getElementById('jnDate'), timeEl = document.getElementById('jnTime'),
      tzEl = document.getElementById('jnTz'), out = document.getElementById('jnOut');
  if (!dateEl || !out) return;
  tzEl.innerHTML = TZ.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join('');

  function fmtTime(ms, tz, refMs) {
    var nextDay = refMs && Math.floor((ms + tz * 3600000) / 86400000) > Math.floor((refMs + tz * 3600000) / 86400000);
    var d = new Date(ms + tz * 3600000);
    var h = d.getUTCHours(), m = d.getUTCMinutes();
    var ap = h < 12 ? 'காலை' : h < 17 ? 'மதியம்' : h < 20 ? 'மாலை' : 'இரவு';
    var h12 = h % 12 === 0 ? 12 : h % 12;
    return (nextDay ? 'மறுநாள் ' : '') + ap + ' ' + h12 + ':' + (m < 10 ? '0' : '') + m;
  }
  function starLine(r) {
    return '<span class="found-star">⭐ ' + r.star + ' நட்சத்திரம் · ' + r.pada + 'ஆம் பாதம் · ' + r.rasi + ' ராசி</span>';
  }

  function calc() {
    var d = dateEl.value, tm = timeEl.value, tz = parseFloat(tzEl.value);
    if (!d) { out.className = 'calc-out'; out.textContent = 'பிறந்த தேதியைக் கொடுங்கள் – நட்சத்திரம் தானாக வரும்.'; return; }
    var p = d.split('-').map(Number);
    var dayStartUtc = Date.UTC(p[0], p[1] - 1, p[2]) - tz * 3600000;
    if (tm) {
      var t = tm.split(':').map(Number);
      var r = Panchangam.birthStar(dayStartUtc + (t[0] * 60 + t[1]) * 60000);
      out.className = 'calc-out found' + (r.edge ? ' warn' : '');
      out.innerHTML = starLine(r) +
        '<br>' + r.star + ' நட்சத்திரம் ' + fmtTime(r.end, tz, dayStartUtc) + ' வரை, அதன் பிறகு ' + r.nextStar + '.' +
        (r.edge ? '<br>⚠ பிறந்த நேரம் நட்சத்திரம் மாறும் நேரத்திற்கு மிக அருகில் இருக்கிறது – ஜாதகத்துடன் சரிபார்க்கவும்.' : '') +
        '<br><a href="../../?b=' + r.starId + '.' + r.rasiId + '#check">இந்த நட்சத்திரத்துக்குப் பொருத்தம் பார் →</a>';
    } else {
      // No birth time: star at local midnight and just before next midnight.
      var a = Panchangam.birthStar(dayStartUtc + 60000);
      var b = Panchangam.birthStar(dayStartUtc + 24 * 3600000 - 60000);
      out.className = 'calc-out found warn';
      if (a.starId === b.starId) {
        out.innerHTML = 'அந்த நாள் முழுவதும் <span class="found-star">⭐ ' + a.star + ' நட்சத்திரம்</span> தான்.' +
          '<br>⚠ நேரம் தெரிந்தால் பாதமும் ராசியும் உறுதியாகும் (பாதம் சுமார் 6 மணி நேரத்துக்கு ஒருமுறை மாறும்).';
      } else {
        out.innerHTML = 'அந்த நாளில் இரண்டு நட்சத்திரங்கள் வருகின்றன:' +
          '<br>⭐ ' + a.star + ' – ' + fmtTime(a.end, tz, dayStartUtc) + ' வரை' +
          '<br>⭐ ' + b.star + ' – அதன் பிறகு' +
          '<br>⚠ பிறந்த நேரம் (காலை / மாலை என்பதாவது) தெரிந்தால் எந்த நட்சத்திரம் என்று உறுதி செய்யலாம்.';
      }
    }
    if (window.SiteConfig) window.SiteConfig.track('janma_star_calc');
  }
  [dateEl, timeEl, tzEl].forEach(function (el) { el.addEventListener('change', calc); el.addEventListener('input', calc); });
  calc();
})();
