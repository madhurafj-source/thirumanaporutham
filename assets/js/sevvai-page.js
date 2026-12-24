/* Sevvai dosham calculator on /katturai/sevvai-dosham/ (needs porutham.js + sevvai-dosham.js) */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var P = window.Porutham, SD = window.SevvaiDosham, out = $('#sdOut');
  if (!P || !SD || !out) return;
  var sels = { mars: $('#sdMars'), lagna: $('#sdLagna'), moon: $('#sdMoon'), venus: $('#sdVenus') }, guru = $('#sdGuru');
  var opts = P.RASIS.map(function (r) { return '<option value="' + r.id + '">' + r.ta + '</option>'; }).join('');
  Object.keys(sels).forEach(function (k) {
    if (!sels[k]) return;
    sels[k].innerHTML = '<option value="">' + (k === 'mars' ? '– தேர்வு செய்க –' : 'தெரியாது') + '</option>' + opts;
    sels[k].addEventListener('change', draw);
  });
  if (guru) guru.addEventListener('change', draw);

  var REFS = [['lagna', 'லக்னத்திலிருந்து'], ['moon', 'ஜென்ம ராசியிலிருந்து'], ['venus', 'சுக்கிரனிலிருந்து']];
  var LABEL = { none: '<span class="yes">தோஷம் இல்லை</span>', dosham: '<span class="no">தோஷம் உண்டு</span>', cancelled: '<span class="yes">விதிவிலக்கு – தோஷம் இல்லை</span>', varies: 'ஜோதிடர்களிடையே கருத்து வேறுபாடு' };

  function draw() {
    var mars = +sels.mars.value;
    if (!mars) { out.innerHTML = '<p class="pc-note">முதலில் உங்கள் ஜாதகத்தில் செவ்வாய் (செவ்) இருக்கும் ராசியைத் தேர்வு செய்யுங்கள்.</p>'; return; }
    var rows = [], any = 0, dosh = 0, vary = 0;
    REFS.forEach(function (ref) {
      var from = +sels[ref[0]].value;
      if (!from) return;
      any++;
      var c = SD.check(from, mars);
      if (c.status === 'dosham') dosh++;
      if (c.status === 'varies') vary++;
      rows.push('<tr><td>' + ref[1] + ' <small>(' + P.RASIS[from - 1].ta + ')</small></td><td><b>' + c.house + '</b>ஆம் இடம்</td><td>' + LABEL[c.status] +
        (c.why ? '<br><small>' + c.why + '</small>' : '') + '</td></tr>');
    });
    if (!any) { out.innerHTML = '<p class="pc-note">லக்னம், ராசி, சுக்கிரன் – இவற்றில் குறைந்தது ஒன்றைத் தேர்வு செய்யுங்கள். லக்னமே முதன்மையானது.</p>'; return; }
    var sum;
    if (!dosh && vary) sum = 'இந்த நிலைக்கு விதிவிலக்கு உண்டா என்பதில் ஆதாரங்கள் வேறுபடுகின்றன – உங்கள் ஜோதிடரின் வழக்கப்படி முடிவு செய்யுங்கள்.';
    else if (!dosh) sum = 'நீங்கள் கொடுத்த இடங்களிலிருந்து எண்ணும்போது, இந்த அடிப்படை விதிகளின்படி செவ்வாய் தோஷம் <b>இல்லை</b>.';
    else sum = 'நீங்கள் கொடுத்தவற்றில் ' + dosh + ' இடத்திலிருந்து எண்ணும்போது செவ்வாய் 2, 4, 7, 8, 12 ஆகிய இடங்களில் ஒன்றில் உள்ளது; நாங்கள் சேர்த்த விதிவிலக்குகள் பொருந்தவில்லை.' +
      (guru && guru.checked ? ' நீங்கள் குறித்தபடி குரு செவ்வாயுடன் சேர்ந்தோ செவ்வாயைப் பார்த்தோ இருந்தால் தோஷம் குறையும் / நீங்கும் என்று பல ஜோதிடர்கள் கருதுகிறார்கள்.' : '') +
      ' முழு ஜாதகத்தையும் ஜோதிடரிடம் காட்டி உறுதி செய்யுங்கள்.';
    out.innerHTML = '<div class="tt-wrap"><table class="tt"><thead><tr><th>எண்ணும் இடம்</th><th>செவ்வாய் (' + P.RASIS[mars - 1].ta + ')</th><th>முடிவு</th></tr></thead><tbody>' +
      rows.join('') + '</tbody></table></div><p>' + sum + '</p>';
  }
  draw();
})();
