/*!
 * Rahu–Ketu (sarpa / naga) dosham counting rule – shared by tools/katturai.js (build) and the calculator on
 * /katturai/rahu-ketu-dosham/. Pure counting, no astronomy. Rasi ids 1..12 as in porutham.js (1 = Mesham).
 * Rule checked 2026-12-26: Rahu or Ketu in house 1 (lagna), 2, 7 or 8 counted from lagna – astroved.com (Tamil
 * article + blog), maalaimalar.com, nakkheeran.in all give these four houses. Rahu and Ketu are always exactly
 * opposite (Ketu = 7th rasi from Rahu), so the four houses come in two pairs: 1–7 and 2–8.
 * Exceptions differ between sources (exalted/friendly sign, Jupiter's aspect, dasa) – NOT applied here,
 * only described on the page.
 * In the browser, also wires the calculator when #rkOut exists (needs porutham.js for rasi names).
 */
(function (root) {
  'use strict';
  var HOUSES = [1, 2, 7, 8];
  function house(from, planet) { return ((planet - from + 12) % 12) + 1; }
  function ketuOf(rahu) { return ((rahu - 1 + 6) % 12) + 1; }
  // -> { rahu, ketu, rahuHouse, ketuHouse, dosham, pair: '1-7' | '2-8' | '' }
  function check(lagna, rahu) {
    var k = ketuOf(rahu), rh = house(lagna, rahu), kh = house(lagna, k);
    var d = HOUSES.indexOf(rh) > -1;
    if (d !== (HOUSES.indexOf(kh) > -1)) throw new Error('rahu-ketu: pair rule broken');
    return { rahu: rahu, ketu: k, rahuHouse: rh, ketuHouse: kh, dosham: d,
      pair: d ? ((rh === 1 || rh === 7) ? '1-7' : '2-8') : '' };
  }
  var RK = { HOUSES: HOUSES, house: house, ketuOf: ketuOf, check: check };
  root.RahuKetuDosham = RK;

  // ---------- browser calculator ----------
  if (typeof document === 'undefined') return;
  function init() {
    var P = root.Porutham, out = document.getElementById('rkOut');
    var sL = document.getElementById('rkLagna'), sR = document.getElementById('rkRahu');
    if (!P || !out || !sL || !sR) return;
    var opts = P.RASIS.map(function (r) { return '<option value="' + r.id + '">' + r.ta + '</option>'; }).join('');
    sL.innerHTML = '<option value="">– லக்னம் –</option>' + opts;
    sR.innerHTML = '<option value="">– ராகு ராசி –</option>' + opts;
    function draw() {
      var l = +sL.value, r = +sR.value;
      if (!l || !r) { out.innerHTML = '<p class="pc-note">உங்கள் ஜாதகக் கட்டத்தில் லக்னம் (ல) உள்ள ராசியையும், ராகு (ரா) உள்ள ராசியையும் தேர்வு செய்யுங்கள். கேது தானாகவே எதிர் ராசியில் கணக்கிடப்படும்.</p>'; return; }
      var c = check(l, r), n = function (id) { return P.RASIS[id - 1].ta; };
      var rows = '<tr><td>ராகு</td><td>' + n(c.rahu) + '</td><td><b>' + c.rahuHouse + '</b>ஆம் இடம்</td></tr>' +
        '<tr><td>கேது</td><td>' + n(c.ketu) + '</td><td><b>' + c.ketuHouse + '</b>ஆம் இடம்</td></tr>';
      var sum = c.dosham
        ? '<span class="no">அடிப்படை விதிப்படி ராகு கேது தோஷம் உண்டு</span> – ராகு ' + c.rahuHouse + 'ஆம் இடத்திலும் கேது ' + c.ketuHouse + 'ஆம் இடத்திலும் (' + c.pair + ' அச்சு). பொருத்தம் பார்க்கும்போது இதே அமைப்பு (' + c.pair + ' அச்சில் ராகு / கேது) உள்ள ஜாதகத்தைச் சேர்ப்பது வழக்கம். விதிவிலக்குகள் ஜோதிடருக்கு ஜோதிடர் வேறுபடுவதால் முழு ஜாதகத்தையும் காட்டி உறுதி செய்யுங்கள்.'
        : '<span class="yes">அடிப்படை விதிப்படி ராகு கேது தோஷம் இல்லை</span> – ராகு, கேது இருவரும் 1, 2, 7, 8 ஆகிய இடங்களுக்கு வெளியே உள்ளனர்.';
      out.innerHTML = '<div class="tt-wrap"><table class="tt"><thead><tr><th>கிரகம்</th><th>ராசி</th><th>' + n(l) + ' லக்னத்திலிருந்து</th></tr></thead><tbody>' + rows + '</tbody></table></div><p>' + sum + '</p>';
    }
    sL.addEventListener('change', draw); sR.addEventListener('change', draw);
    draw();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})(typeof window !== 'undefined' ? window : globalThis);
