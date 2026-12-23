/*
 * Chandrashtamam page (/chandrashtamam/) – used by tools/build-star-pages.js.
 * All periods come from assets/js/chandrashtamam.js, which reads the Moon's rasi changes from assets/js/panchangam.js.
 * The build fails if the computed periods differ by more than 3 minutes from the times printed by
 * panchangbodh.com/chandrashtama-annual/2027 (checked 2026-12-24 for Mesham + Mithunam, Jan & Dec 2027).
 * Meaning / traditional advice checked in panchangbodh.com and astroved.com (Tamil) – both say: Moon in the
 * 8th rasi from the janma rasi, about 2¼–2½ days a month; avoid starting new work, long journeys, big decisions.
 * The live month table is filled in the browser by the same assets/js/chandrashtamam.js (data-nosnippet).
 * Linked from the footer ("சந்திராஷ்டமம்"), the 12 rasi pages and the monthly muhurtham pages.
 */
'use strict';
const path = require('path');
const fs = require('fs');

const YEAR = 2027;
const OFF = 5.5 * 3600000;
const M = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
const SOURCES = [
  ['panchangbodh.com – Chandrashtama 2027', 'https://panchangbodh.com/chandrashtama-annual/2027'],
  ['astroved.com – சந்திராஷ்டமம் நாட்கள்', 'https://www.astroved.com/tamil/?p=5148']
];
// IST times printed by panchangbodh (rasi id, from, to)
const PRINTED = [
  [1, '2027-01-03T15:00', '2027-01-06T03:07'], [1, '2027-12-24T18:39', '2027-12-27T03:14'],
  [3, '2027-01-08T15:59', '2027-01-11T04:35'], [3, '2027-12-02T06:24', '2027-12-04T19:07'], [3, '2027-12-29T14:03', '2028-01-01T02:40']
];

module.exports = function buildChandrashtamam({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema, rasiSlugs, starSlugs }) {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  require(path.join(ROOT, 'assets/js/chandrashtamam.js'));
  const P = globalThis.Porutham, CH = globalThis.Chandrashtamam;
  const R = id => P.RASIS[id - 1];
  const loc = ms => new Date(ms + OFF);
  const hm = ms => { const x = loc(ms); return `${x.getUTCHours() % 12 || 12}:${String(x.getUTCMinutes()).padStart(2, '0')}`; };
  const part = ms => { const h = loc(ms).getUTCHours(); return h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு'; };
  const day = ms => { const x = loc(ms); return `${x.getUTCDate()} ${M[x.getUTCMonth()]}`; };
  const when = ms => `<b>${day(ms)}</b> <small>${WD[loc(ms).getUTCDay()]}</small> ${part(ms)} ${hm(ms)}`;
  const whenTxt = ms => `${day(ms)} ${part(ms)} ${hm(ms)}`;
  const hours = ms => Math.round(ms / 3600000 * 10) / 10;
  const eighth = rasi => ((rasi + 6) % 12) + 1;
  const starsIn = rasi => P.STARS.filter(s => P.rasisForStar(s.id).includes(rasi));

  // ---- periods overlapping YEAR (IST) ----
  const yLo = Date.UTC(YEAR, 0, 1) - OFF, yHi = Date.UTC(YEAR + 1, 0, 1) - OFF;
  const all = CH.periods(`${YEAR}-01-01`, `${YEAR}-12-31`).filter(p => p.to > yLo && p.from < yHi);
  // check against the printed times (±3 min)
  const wide = CH.periods(`${YEAR}-01-01`, `${YEAR + 1}-01-02`);
  PRINTED.forEach(([rasi, f, t]) => {
    const fm = Date.parse(f + ':00Z') - OFF, tm = Date.parse(t + ':00Z') - OFF;
    const hit = wide.find(p => p.rasi === rasi && Math.abs(p.from - fm) < 3 * 60000 && Math.abs(p.to - tm) < 3 * 60000);
    if (!hit) throw new Error(`chandrashtamam ${R(rasi).ta} ${f}–${t} not matched by the engine`);
  });
  all.forEach(p => { if (p.rasi !== ((p.moon + 4) % 12) + 1) throw new Error('chandrashtama rasi is not 8th from the moon rasi'); });
  const byRasi = P.RASIS.map(r => all.filter(p => p.rasi === r.id));
  const lens = all.map(p => p.to - p.from), lMin = hours(Math.min(...lens)), lMax = hours(Math.max(...lens));
  const avg = hours(lens.reduce((a, b) => a + b, 0) / lens.length);
  const counts = byRasi.map(l => l.length), cMin = Math.min(...counts), cMax = Math.max(...counts);
  const crossYear = byRasi.map(l => l.filter(p => p.from < yLo || p.to > yHi).length).reduce((a, b) => a + b, 0);

  const prefix = '../', url = `${SITE}/chandrashtamam/`;
  const first = byRasi[0][0], jan = all.filter(p => p.from < Date.UTC(YEAR, 1, 1) - OFF);

  const keyTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>உங்கள் ராசி</th><th>சந்திரன் இந்த ராசியில் இருக்கும்போது சந்திராஷ்டமம்</th><th>அந்த ராசியின் நட்சத்திரங்கள்</th></tr></thead><tbody>` +
    P.RASIS.map(r => `<tr><td><a href="#${rasiSlugs[r.id - 1]}">${r.ta}</a></td><td>${R(eighth(r.id)).ta}</td><td style="white-space:normal">${starsIn(eighth(r.id)).map(s => `<a href="${prefix}natchathiram/${starSlugs[s.id - 1]}/">${s.ta}</a>`).join(', ')}</td></tr>`).join('') +
    '</tbody></table></div>';

  const janTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>ராசி</th><th>ஜனவரி ${YEAR} சந்திராஷ்டமம் (தொடக்கம் → முடிவு)</th></tr></thead><tbody>` +
    P.RASIS.map(r => `<tr><td><a href="#${rasiSlugs[r.id - 1]}"><b>${r.ta}</b></a></td><td>${jan.filter(p => p.rasi === r.id).map(p => `${when(p.from)}${p.from < yLo ? ` <small>(${YEAR - 1})</small>` : ''} → ${when(p.to)}`).join('<br>') || '–'}</td></tr>`).join('') +
    '</tbody></table></div>';

  const rasiBlocks = P.RASIS.map(r => {
    const l = byRasi[r.id - 1];
    return `<details id="${rasiSlugs[r.id - 1]}"><summary>${r.ta} ராசி சந்திராஷ்டமம் ${YEAR} <small>(${l.length} முறை · சந்திரன் ${R(eighth(r.id)).ta} ராசியில்)</small></summary>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>தொடங்கும் நேரம்</th><th>முடியும் நேரம்</th></tr></thead><tbody>${l.map((p, i) => `<tr><td>${i + 1}</td><td>${when(p.from)}${p.from < yLo ? ` <small>(${YEAR - 1})</small>` : ''}</td><td>${when(p.to)}${p.to > yHi ? ` <small>(${YEAR + 1})</small>` : ''}</td></tr>`).join('')}</tbody></table></div>
  <p><a href="${prefix}rasi/${rasiSlugs[r.id - 1]}/">${r.ta} ராசி திருமணப் பொருத்தம் →</a></p></details>`;
  }).join('\n  ');

  const faq = [
    ['சந்திராஷ்டமம் என்றால் என்ன?', `உங்கள் ஜென்ம ராசியிலிருந்து (பிறந்தபோது சந்திரன் இருந்த ராசி) எண்ணும்போது 8ஆம் ராசியில் சந்திரன் பயணிக்கும் காலமே சந்திராஷ்டமம் (சந்திரன் + அஷ்டமம் = எட்டு). சந்திரன் ஒரு ராசியைக் கடக்க சுமார் இரண்டே கால் நாள் ஆவதால், ஒவ்வொரு ராசிக்கும் மாதம் ஒருமுறை இந்தக் காலம் வருகிறது.`],
    ['என் ராசிக்கு சந்திராஷ்டமம் எப்போது என்று எப்படிக் கண்டுபிடிப்பது?', `உங்கள் ராசியை 1 என்று வைத்து 8 ராசிகள் எண்ணுங்கள். சந்திரன் அந்த 8ஆம் ராசியில் இருக்கும் நேரமே உங்கள் சந்திராஷ்டமம். உதாரணம்: ${R(1).ta} ராசிக்கு 8ஆம் ராசி ${R(8).ta} – சந்திரன் ${R(8).ta} ராசியில் (${starsIn(8).map(s => s.ta).join(', ')} நட்சத்திர நாட்கள்) இருக்கும்போது ${R(1).ta} ராசிக்கு சந்திராஷ்டமம். ${YEAR}-இல் முதல் முறை ${whenTxt(first.from)} முதல் ${whenTxt(first.to)} வரை.`],
    ['சந்திராஷ்டமம் எத்தனை நாள் இருக்கும்?', `ஒவ்வொரு முறையும் சுமார் இரண்டே கால் நாள். சந்திரனின் வேகம் மாறுவதால் ${YEAR}-இல் இது ${lMin} மணி நேரம் முதல் ${lMax} மணி நேரம் வரை (சராசரி ${avg} மணி நேரம்) இருக்கிறது. ஒரு ஆண்டில் ஒவ்வொரு ராசிக்கும் ${cMin === cMax ? cMin : cMin + '–' + cMax} முறை சந்திராஷ்டமம் வருகிறது.`],
    ['சந்திராஷ்டம நாளில் என்ன செய்யக்கூடாது?', 'பாரம்பரியமாக அந்த ராசிக்காரர்கள் புதிய வேலை அல்லது தொழில் தொடங்குவது, நீண்ட பயணம், பெரிய பண முடிவுகள், சுப காரியங்கள் ஆகியவற்றைத் தவிர்க்கச் சொல்கிறார்கள்; அமைதியாக இருந்து, இஷ்ட தெய்வம் / குலதெய்வத்தை வழிபடுவதும் வழக்கம். திருமணம், நிச்சயதார்த்தம் போன்றவற்றுக்கு நாள் குறிக்கும்போது மணமக்கள் இருவரின் ராசிக்கும் அந்த நாள் சந்திராஷ்டமமா என்று ஜோதிடரிடம் கேட்டுக் கொள்ளுங்கள்.'],
    ['சந்திராஷ்டம நேரம் எல்லா ஊருக்கும் ஒன்றா?', `ஆம். சந்திரன் ராசி மாறும் கணம் உலகம் முழுவதும் ஒன்றுதான்; கடிகார நேரம் மட்டும் நேர மண்டலத்தைப் பொறுத்து மாறும். இந்தியா, இலங்கை முழுவதும் இந்தப் பக்கத்தின் நேரமே பொருந்தும். சிங்கப்பூர், மலேசியா, துபாய் நேரத்துக்கு மேலே உள்ள கணிப்பானில் நேர மண்டலத்தை மாற்றுங்கள்.`]
  ];
  const schema = [crumbSchema([[BRAND, SITE + '/'], ['சந்திராஷ்டமம்', url]]), faqSchema(faq)];

  const chips = `<div class="star-chips"><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}rasi/">ராசிப் பொருத்தம்</a><a href="${prefix}gowri-panchangam/">கௌரி நல்ல நேரம்</a><a href="${prefix}rahu-kalam/">ராகு காலம்</a><a href="${prefix}calendar/">மாதக் காலண்டர்</a></div>`;

  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › சந்திராஷ்டமம்</nav>
<article class="star-page">
  <h1 class="sp-title">சந்திராஷ்டமம் – இந்த மாதம் 12 ராசிக்கும் தேதி & நேரம்<small>Chandrashtamam Dates ${YEAR} · All 12 Rasis</small></h1>
  <p class="sp-lead">சந்திராஷ்டமம் என்பது சந்திரன் உங்கள் ராசிக்கு 8ஆம் ராசியில் இருக்கும் சுமார் இரண்டே கால் நாள் காலம். புதிய காரியம், பயணம், சுப நிகழ்ச்சிக்கு நாள் பார்க்கும்போது தமிழ் குடும்பங்களில் இதைக் கவனிப்பது வழக்கம். கீழே இந்த மாதத்துக்கும் ${YEAR} முழு ஆண்டுக்கும் 12 ராசிகளுக்கான சந்திராஷ்டம தொடக்க, முடிவு நேரங்கள் உள்ளன.</p>

  <div class="sp-facts">
    <div><span>எப்போது</span><b>சந்திரன் உங்கள் ராசிக்கு 8ஆம் ராசியில்</b></div>
    <div><span>ஒருமுறை நீளம் (${YEAR})</span><b>${lMin}–${lMax} மணி நேரம்</b></div>
    <div><span>ஆண்டுக்கு</span><b>ஒவ்வொரு ராசிக்கும் ${cMin === cMax ? cMin : cMin + '–' + cMax} முறை</b></div>
    <div><span>நேரம்</span><b>இந்திய நேரம் (IST)</b></div>
  </div>

  <h2 class="sp-h">இந்த மாத சந்திராஷ்டமம் – 12 ராசிகள்</h2>
  <div class="pc-controls" data-nosnippet>
    <label>மாதம்<input type="month" id="chMonth"></label>
    <label>நேர மண்டலம்<select id="chTz"><option value="5.5">இந்தியா / இலங்கை (IST)</option><option value="8">சிங்கப்பூர் / மலேசியா</option><option value="4">துபாய் (UAE)</option></select></label>
  </div>
  <div id="chNow" data-nosnippet></div>
  <div id="chOut" aria-live="polite" data-nosnippet><p class="pc-loading">கணக்கிடுகிறது…</p></div>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">எந்த ராசிக்கு எப்போது சந்திராஷ்டமம்?</h2>
  <p>உங்கள் ராசியை 1 என்று வைத்து 8ஆம் ராசியை எண்ணுங்கள். சந்திரன் அந்த ராசியில் இருக்கும் நாட்களில் – அதாவது கீழே உள்ள நட்சத்திரங்கள் நடக்கும் நாட்களில் – உங்களுக்கு சந்திராஷ்டமம். தினசரி சந்திரன் இருக்கும் ராசியை <a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a> பக்கத்தில் பார்க்கலாம்.</p>
  ${keyTable}

  <div class="sp-cta"><div><b>திருமணப் பொருத்தம் பார்க்கிறீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">ஜனவரி ${YEAR} சந்திராஷ்டம நாட்கள்</h2>
  ${janTable}

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">${YEAR} சந்திராஷ்டம நாட்கள் – ராசி வாரியாக</h2>
  <p class="muted-note">ஒவ்வொரு ராசியையும் தொட்டுத் திறந்து ${YEAR} முழுவதற்குமான தொடக்க, முடிவு நேரங்களைப் பாருங்கள் (இந்திய நேரம்). ஆண்டின் தொடக்கத்திலோ முடிவிலோ ஆண்டைத் தாண்டும் ${crossYear} காலங்களுக்கு ஆண்டு அடைப்பில் உள்ளது.</p>
  <div class="faq">
  ${rasiBlocks}
  </div>

  <h2 class="sp-h">திருமண நாள் குறிக்கும்போது சந்திராஷ்டமம்</h2>
  <p>முகூர்த்த நாள் பொதுவாக எல்லோருக்கும் நல்லதாக இருந்தாலும், அந்த நாள் மணமகன் அல்லது மணமகளின் ராசிக்கு சந்திராஷ்டமமாக இருந்தால் பலர் அந்த நாளைத் தவிர்க்கிறார்கள். அதனால்தான் எங்கள் <a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a> மாதப் பக்கங்களில் ஒவ்வொரு முகூர்த்த நாளுக்கும் சந்திராஷ்டம ராசியும் கொடுக்கப்பட்டுள்ளது. இறுதி முடிவை உங்கள் குடும்ப ஜோதிடரிடம் கேட்டு எடுங்கள்.</p>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  ${chips}
  <p class="pc-note">கணக்கீடு: எங்கள் பஞ்சாங்கக் கணிப்பான் (சந்திரனின் நிராயண நிலை – லாஹிரி அயனாம்சம், Astronomy Engine). சில நேரங்கள் கீழே உள்ள முதல் ஆதாரத்தின் அட்டவணையுடன் ஒப்பிட்டுச் சரிபார்க்கப்பட்டன (ஒரு நிமிடத்துக்குள் ஒத்துப்போகின்றன). வேறு பஞ்சாங்கங்களுடன் சிறிய நேர வேறுபாடு இருக்கலாம்.</p>
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${SOURCES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`).join(' · ')}</div>
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/vendor/astronomy.browser.min.js"></script>
<script src="${prefix}assets/js/panchangam.js?v=${VER}"></script>
<script src="${prefix}assets/js/chandrashtamam.js?v=${VER}"></script>`;

  const d = path.join(ROOT, 'chandrashtamam');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), layout({ prefix,
    title: `சந்திராஷ்டமம் இந்த மாதம் – 12 ராசி தேதி & நேரம் ${YEAR} | Chandrashtamam Dates`,
    desc: `✓ இந்த மாத சந்திராஷ்டமம் 12 ராசிக்கும் தொடக்க–முடிவு நேரத்துடன் ✓ ${YEAR} முழு ஆண்டு ராசி வாரியாக ✓ முழு விளக்கம் தமிழில், இலவசம். Chandrashtamam ${YEAR}.`,
    canonical: url, body, schema }));
  return [['/chandrashtamam/', '0.8', 'weekly']];
};
