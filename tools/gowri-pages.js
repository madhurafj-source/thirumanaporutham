/*
 * Gowri panchangam page (/gowri-panchangam/) – used by tools/build-star-pages.js.
 * Every name and time comes from assets/js/panchangam.js (Panchangam.compute): the weekday → 8 day + 8 night Gowri order
 * is read back from the engine for one Chennai week (the build fails if a part is not one whole eighth of the day / night),
 * and it is checked against the weekly table printed by epanchang.com and astroved.com (checked 2026-12-23; both agree).
 * That check found engine bug: Saturday night part 8 was Soram instead of Rogam – fixed in panchangam.js the same day.
 * The live day/night lists and 7-day nalla neram table are filled in the browser by assets/js/gowri-page.js (data-nosnippet).
 * Linked from the footer ("கௌரி நல்ல நேரம்") and from the Rahu kalam / Emagandam / Kuligai chip row.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const YEAR = 2027;
const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
const CITIES = [['சென்னை', 13.0827, 80.2707], ['மதுரை', 9.9252, 78.1198], ['கோயம்புத்தூர்', 11.0168, 76.9558],
  ['நாகர்கோவில்', 8.1833, 77.4119], ['பெங்களூரு', 12.9716, 77.5946], ['டெல்லி', 28.6139, 77.209]]
  .map(([ta, lat, lon]) => ({ ta, lat, lon, tz: 5.5 }));
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
const M = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
const OFF = 5.5 * 3600000;
const SOURCES = [
  ['epanchang.com – Gowri Panchangam', 'https://www.epanchang.com/gowri-panchangam'],
  ['astroved.com – கௌரி பஞ்சாங்கம்', 'https://www.astroved.com/tamil/daily-calendar/gowripanchangam/']
];
// weekly table as printed by both sources (6 AM / 6 PM start). A=அமிர்தம் U=உத்தி L=லாபம் D=தனம் S=சுகம் R=ரோகம் O=சோரம் V=விஷம்
const PRINTED_DAY = ['UARLDSOV', 'AVRLDSOU', 'RLDSOUVA', 'LDSOVUAR', 'DSOUAVRL', 'SOUVARLD', 'OUVARLDS'];
const PRINTED_NIGHT = ['DSOVUARL', 'SOUAVRLD', 'OUVARLDS', 'UARLDSOV', 'AVRLDSOU', 'RLDSOUVA', 'LDSOUVAR'];
const LETTER = { அமிர்தம்: 'A', உத்தி: 'U', லாபம்: 'L', தனம்: 'D', சுகம்: 'S', ரோகம்: 'R', சோரம்: 'O', விஷம்: 'V' };

module.exports = function buildGowri({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema }) {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const PC = globalThis.Panchangam;
  const hm = ms => { const x = new Date(ms + OFF); return `${x.getUTCHours() % 12 || 12}:${String(x.getUTCMinutes()).padStart(2, '0')}`; };
  const part = ms => { const h = new Date(ms + OFF).getUTCHours(); return h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு'; };
  const full = (a, b) => `${part(a)} ${hm(a)} – ${part(b) === part(a) ? '' : part(b) + ' '}${hm(b)}`;
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const mins = ms => Math.round(ms / 60000);

  // ---- read the weekly order back from the engine (Chennai, 3–9 Jan YEAR = Sun..Sat) ----
  const DAY = [], NIGHT = [], WEEK = [];
  for (let i = 0; i < 7; i++) {
    const d = iso(YEAR, 1, 3 + i), r = PC.compute(d, CHENNAI);
    const chk = (list, start, len, what) => list.forEach((g, j) => {
      if (Math.abs(g.from - (start + j * len / 8)) > 1000 || Math.abs(g.to - g.from - len / 8) > 1000) throw new Error(`gowri ${what} part ${j + 1} not a whole eighth on ${d}`);
    });
    chk(r.gowriDay, r.sunrise, r.sunset - r.sunrise, 'day');
    chk(r.gowriNight, r.sunset, r.nextSunrise - r.sunset, 'night');
    DAY[r.weekday] = r.gowriDay.map(g => ({ name: g.name, good: g.good, best: g.best }));
    NIGHT[r.weekday] = r.gowriNight.map(g => ({ name: g.name, good: g.good, best: g.best }));
    WEEK[r.weekday] = { d, r };
  }
  WD.forEach((w, i) => {
    const day = DAY[i].map(g => LETTER[g.name]).join(''), night = NIGHT[i].map(g => LETTER[g.name]).join('');
    if (day !== PRINTED_DAY[i]) throw new Error(`gowri day order for ${w} (${day}) differs from the printed table (${PRINTED_DAY[i]})`);
    if (night !== PRINTED_NIGHT[i]) throw new Error(`gowri night order for ${w} (${night}) differs from the printed table (${PRINTED_NIGHT[i]})`);
  });

  // which day part is Rahu kalam / Emagandam on each weekday (read back from the engine) → the Gowri under it
  const partOf = (r, k) => Math.round((r[k][0] - r.sunrise) / ((r.sunset - r.sunrise) / 8)) + 1;
  const UNDER = WD.map((_, w) => { const r = WEEK[w].r, rp = partOf(r, 'rahu'), yp = partOf(r, 'yamagandam'); return { rp, yp, rg: DAY[w][rp - 1], yg: DAY[w][yp - 1] }; });
  const goodLeft = WD.map((_, w) => DAY[w].filter((g, j) => g.good && j + 1 !== UNDER[w].rp && j + 1 !== UNDER[w].yp).length);
  const goodUnderRahu = UNDER.map((u, w) => u.rg.good ? w : -1).filter(w => w >= 0);
  const rahuNames = [...new Set(UNDER.map(u => u.rg.name))], yamaNames = [...new Set(UNDER.map(u => u.yg.name))];
  const yamaAllGood = UNDER.every(u => u.yg.good);
  const UNDER_TEXT = (rahuNames.length === 1 ? `கிழமை எதுவானாலும் ராகு காலம் எப்போதும் <b>${rahuNames[0]}</b> கௌரியோடுதான் ஒன்றுகிறது. ` : '') +
    (yamaAllGood ? `ஆனால் எமகண்டம் ஒவ்வொரு கிழமையிலும் நல்ல கௌரியோடு (${yamaNames.join(' அல்லது ')}) வருகிறது – அதனால் கௌரியை மட்டும் பார்த்தால் எமகண்ட நேரமும் "நல்ல நேரம்" போலத் தெரியும். ` : '');
  const amirdhaDay = WD.map((_, w) => DAY[w].findIndex(g => g.best) + 1);
  const amirdhaNight = WD.map((_, w) => NIGHT[w].findIndex(g => g.best) + 1);
  const goodDayCount = DAY.map(l => l.filter(g => g.good).length), goodNightCount = NIGHT.map(l => l.filter(g => g.good).length);
  if (new Set(goodDayCount.concat(goodNightCount)).size !== 1) throw new Error('good gowri count differs between weekdays');
  const GOOD_N = goodDayCount[0];

  // 6 AM / 6 PM clock labels
  const clock = (startH, j) => { const t = startH * 60 + j * 90, h = Math.floor(t / 60) % 24, m = t % 60; return `${h % 12 || 12}:${String(m).padStart(2, '0')}`; };
  const cell = g => `<td class="${g.good ? 'g-ok' : 'g-no'}">${g.best ? '<b>' + g.name + '</b>' : g.name}</td>`;
  const weekTable = (list, startH) => `<div class="tt-wrap"><table class="tt gw"><thead><tr><th>கிழமை</th>${[0, 1, 2, 3, 4, 5, 6, 7].map(j => `<th>${clock(startH, j)}–${clock(startH, j + 1)}</th>`).join('')}</tr></thead><tbody>` +
    WD.map((w, i) => `<tr><td><b>${w}</b></td>${list[i].map(cell).join('')}</tr>`).join('') + '</tbody></table></div>';

  const underTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>கிழமை</th><th>ராகு காலம் (பகலின் பாகம்)</th><th>அப்போது கௌரி</th><th>எமகண்டம் (பாகம்)</th><th>அப்போது கௌரி</th><th>மீதமுள்ள நல்ல பகல் கௌரி</th></tr></thead><tbody>` +
    WD.map((w, i) => { const u = UNDER[i]; return `<tr><td><b>${w}</b></td><td>${u.rp}ஆம் பாகம்</td><td class="${u.rg.good ? 'g-ok' : 'g-no'}">${u.rg.name}</td><td>${u.yp}ஆம் பாகம்</td><td class="${u.yg.good ? 'g-ok' : 'g-no'}">${u.yg.name}</td><td>${goodLeft[i]} / ${GOOD_N}</td></tr>`; }).join('') +
    '</tbody></table></div>';

  // city comparison: first Monday of January YEAR, Amirdham in the day
  const cmp = WEEK[1].d, d1 = new Date(cmp + 'T00:00:00Z');
  const cityRows = CITIES.map(c => { const r = PC.compute(cmp, c), a = r.gowriDay.find(g => g.best); return { c, r, a }; });
  const cityTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>ஊர்</th><th>சூரிய உதயம்</th><th>அமிர்த கௌரி (பகல்)</th></tr></thead><tbody>` +
    cityRows.map(({ c, r, a }) => `<tr><td>${c.ta}</td><td>காலை ${hm(r.sunrise)}</td><td><b>${full(a.from, a.to)}</b></td></tr>`).join('') + '</tbody></table></div>';
  const cMin = cityRows.reduce((a, b) => (b.a.from < a.a.from ? b : a)), cMax = cityRows.reduce((a, b) => (b.a.from > a.a.from ? b : a));

  // Chennai: day / night part length over the year (15th of each month)
  const lens = M.map((_, i) => PC.compute(iso(YEAR, i + 1, 15), CHENNAI)).map(r => ({ day: (r.sunset - r.sunrise) / 8, night: (r.nextSunrise - r.sunset) / 8 }));
  const dMin = mins(Math.min(...lens.map(l => l.day))), dMax = mins(Math.max(...lens.map(l => l.day)));
  const nMin = mins(Math.min(...lens.map(l => l.night))), nMax = mins(Math.max(...lens.map(l => l.night)));

  const prefix = '../', url = `${SITE}/gowri-panchangam/`;
  const listNames = arr => arr.map(w => WD[w]).join(', ');
  const faq = [
    ['கௌரி பஞ்சாங்கம் என்றால் என்ன?', `ஒரு நாளின் பகலையும் (சூரிய உதயம் – அஸ்தமனம்) இரவையும் (அஸ்தமனம் – மறுநாள் உதயம்) தனித்தனியாக 8 சம பாகங்களாகப் பிரித்து, ஒவ்வொரு பாகத்துக்கும் அமிர்தம், உத்தி, லாபம், தனம், சுகம், ரோகம், சோரம், விஷம் என்ற 8 பெயர்களில் ஒன்றைக் கொடுக்கும் முறை. கிழமைக்குக் கிழமை இந்த வரிசை மாறும். நல்ல காரியம் தொடங்க "கௌரி நல்ல நேரம்" பார்க்க இது பயன்படுகிறது.`],
    ['கௌரி பஞ்சாங்கத்தில் நல்ல நேரம் எவை?', `அமிர்தம், உத்தி, லாபம், தனம், சுகம் – இந்த ${GOOD_N}-ம் நல்ல நேரங்கள்; ரோகம், சோரம், விஷம் – இந்த 3-ம் தவிர்க்க வேண்டியவை. ஒவ்வொரு கிழமையிலும் பகலில் ${GOOD_N}, இரவில் ${GOOD_N} நல்ல பாகங்கள் வருகின்றன. இவற்றில் அமிர்தம் மிகச் சிறந்ததாகக் கருதப்படுகிறது.`],
    ['கௌரி நேரம் எப்படிக் கணக்கிடப்படுகிறது?', `பகல் நேரத்தை 8 ஆல் வகுத்தால் ஒரு பகல் பாகம் கிடைக்கும்; இரவு நேரத்தை 8 ஆல் வகுத்தால் ஒரு இரவு பாகம். சூரியன் காலை 6 மணிக்கு உதித்து மாலை 6 மணிக்கு மறைந்தால் ஒவ்வொரு பாகமும் சரியாக 1½ மணி நேரம். சென்னையில் ${YEAR}-இல் ஒரு பகல் பாகம் சுமார் ${dMin}–${dMax} நிமிடம், ஒரு இரவு பாகம் சுமார் ${nMin}–${nMax} நிமிடம் வரை மாறுகிறது.`],
    ['ராகு காலம், எமகண்டத்தில் வரும் கௌரி நல்ல நேரமா?', `ராகு காலமும் எமகண்டமும் பகலின் 8 பாகங்களில் ஒன்றாகவே வருவதால், அவை எப்போதும் ஏதோ ஒரு கௌரி பாகத்தோடு முழுமையாக ஒன்றுகின்றன. ${UNDER_TEXT.replace(/<[^>]+>/g, '')}${goodUnderRahu.length ? listNames(goodUnderRahu) + ' கிழமைகளில் ராகு காலத்தில் நல்ல கௌரி வருகிறது. ' : ''}எங்கள் பஞ்சாங்கத்தில் "நல்ல நேரம்" பட்டியலிடும்போது ராகு காலம், எமகண்டம் உள்ள பாகங்களை நீக்கியே காட்டுகிறோம். உங்கள் குடும்ப ஜோதிடரின் வழக்கத்தையும் கேட்டுக்கொள்ளுங்கள்.`],
    ['கௌரி நல்ல நேரம் எல்லா ஊருக்கும் ஒரே நேரமா?', `இல்லை. ஒவ்வொரு ஊரின் சூரிய உதயம், அஸ்தமனத்தைப் பொறுத்து நேரம் மாறும். உதாரணமாக ${d1.getUTCDate()} ${M[d1.getUTCMonth()]} ${YEAR} (திங்கள்) அன்று பகல் அமிர்த கௌரி ${cMin.c.ta}: ${full(cMin.a.from, cMin.a.to)}; ${cMax.c.ta}: ${full(cMax.a.from, cMax.a.to)} – சுமார் ${mins(cMax.a.from - cMin.a.from)} நிமிட வேறுபாடு.`]
  ];
  const schema = [crumbSchema([[BRAND, SITE + '/'], ['கௌரி பஞ்சாங்கம்', url]]), faqSchema(faq)];

  const NAMES = [
    ['அமிர்தம்', true, 'அமுதம் – மிகச் சிறந்த நேரமாகக் கருதப்படுகிறது'], ['உத்தி', true, 'நல்ல நேரம்'], ['லாபம்', true, 'லாபம் (ஆதாயம்) – நல்ல நேரம்'],
    ['தனம்', true, 'தனம் (செல்வம்) – நல்ல நேரம்'], ['சுகம்', true, 'சுகம் (நலம்) – நல்ல நேரம்'],
    ['ரோகம்', false, 'ரோகம் (நோய்) – தவிர்க்கவும்'], ['சோரம்', false, 'சோரம் (திருட்டு) – தவிர்க்கவும்'], ['விஷம்', false, 'விஷம் – தவிர்க்கவும்']
  ];
  const namesTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>கௌரி</th><th>வகை</th><th>பெயரின் பொருள் / குறிப்பு</th></tr></thead><tbody>` +
    NAMES.map(([n, g, t]) => `<tr><td class="${g ? 'g-ok' : 'g-no'}"><b>${n}</b></td><td>${g ? 'நல்லது' : 'தவிர்க்க'}</td><td>${t}</td></tr>`).join('') + '</tbody></table></div>';

  const chips = `<div class="star-chips"><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம் – நல்ல நேரம்</a><a href="${prefix}rahu-kalam/">ராகு காலம்</a><a href="${prefix}emagandam/">எமகண்டம்</a><a href="${prefix}kuligai/">குளிகை</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}calendar/">மாதக் காலண்டர்</a></div>`;

  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › கௌரி பஞ்சாங்கம்</nav>
<article class="star-page">
  <h1 class="sp-title">கௌரி பஞ்சாங்கம் – இன்றைய கௌரி நல்ல நேரம் & வார அட்டவணை<small>Gowri Panchangam Today · Gowri Nalla Neram</small></h1>
  <p class="sp-lead">கௌரி பஞ்சாங்கம் (கௌரி நல்ல நேரம்) என்பது பகலையும் இரவையும் தலா 8 பாகங்களாகப் பிரித்து, ஒவ்வொரு பாகமும் நல்லதா, தவிர்க்க வேண்டியதா என்று சொல்லும் எளிய முறை. பெண் பார்க்க, நிச்சயதார்த்தம், பயணம், புதிய வேலை தொடங்க நல்ல நேரம் பார்க்க தமிழ் வீடுகளில் இது பரவலாகப் பயன்படுகிறது.</p>

  <div class="sp-facts">
    <div><span>பாகங்கள்</span><b>பகல் 8 + இரவு 8</b></div>
    <div><span>நல்ல நேரம் (${GOOD_N})</span><b>அமிர்தம், உத்தி, லாபம், தனம், சுகம்</b></div>
    <div><span>தவிர்க்க (3)</span><b>ரோகம், சோரம், விஷம்</b></div>
    <div><span>ஒரு பாகம் (சென்னை ${YEAR})</span><b>பகல் ${dMin}–${dMax} நிமி · இரவு ${nMin}–${nMax} நிமி</b></div>
  </div>

  <h2 class="sp-h">இன்றைய கௌரி பஞ்சாங்கம் – உங்கள் ஊருக்கு</h2>
  <div class="pc-controls" data-nosnippet>
    <label>ஊர்<select id="gCity"></select></label>
    <label>தேதி<input type="date" id="gDate"></label>
  </div>
  <div id="gOut" aria-live="polite" data-nosnippet><p class="pc-loading">கணக்கிடுகிறது…</p></div>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">அடுத்த 7 நாள் கௌரி நல்ல நேரம்</h2>
  <p class="muted-note">பகலில் ராகு காலம், எமகண்டம் வரும் பாகங்கள் நீக்கப்பட்டுள்ளன; மாலை / இரவு பகுதியில் அஸ்தமனத்துக்குப் பின் முதல் 3 பாகங்களில் வரும் நல்ல கௌரி மட்டும் (எங்கள் <a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a> பக்கத்தின் அதே முறை).</p>
  <div id="gWeek" data-nosnippet></div>

  <h2 class="sp-h">கௌரியின் 8 பெயர்கள் – எது நல்லது?</h2>
  ${namesTable}
  <p>ஒவ்வொரு கிழமையிலும் பகலின் 8 பாகங்களில் ${GOOD_N} நல்லவை, 3 தவிர்க்க வேண்டியவை; இரவிலும் அதே எண்ணிக்கை. ஆனால் எந்தப் பாகத்தில் எது வரும் என்ற வரிசை கிழமைக்குக் கிழமை மாறுகிறது. உதாரணமாக பகல் அமிர்தம் ${WD.map((w, i) => w + ' ' + amirdhaDay[i]).join(', ')}ஆம் பாகத்தில் வருகிறது.</p>

  <h2 class="sp-h">பகல் கௌரி பஞ்சாங்கம் – கிழமை வாரியாக (காலை 6 முதல் மாலை 6 வரை)</h2>
  <p class="muted-note">சூரியன் காலை 6 மணிக்கு உதித்து மாலை 6 மணிக்கு மறைவதாக வைத்த அட்டவணை. பச்சை = நல்ல நேரம், சிவப்பு = தவிர்க்கவும், தடித்த எழுத்து = அமிர்தம். உண்மையான நேரம் உங்கள் ஊரின் உதயத்தைப் பொறுத்து மாறும் – மேலே உள்ள கணிப்பானைப் பாருங்கள்.</p>
  ${weekTable(DAY, 6)}

  <div class="sp-cta"><div><b>திருமணப் பொருத்தம் பார்க்கிறீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">இரவு கௌரி பஞ்சாங்கம் – கிழமை வாரியாக (மாலை 6 முதல் மறுநாள் காலை 6 வரை)</h2>
  <p class="muted-note">இரவு கௌரி அந்தக் கிழமையின் அஸ்தமனம் முதல் மறுநாள் சூரிய உதயம் வரை. உதாரணமாக "ஞாயிறு இரவு" என்பது ஞாயிறு மாலை முதல் திங்கள் அதிகாலை வரை.</p>
  ${weekTable(NIGHT, 18)}

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">ராகு காலம், எமகண்டத்தில் வரும் கௌரி</h2>
  <p>ராகு காலமும் <a href="${prefix}emagandam/">எமகண்டமும்</a> பகலின் 8 பாகங்களில் ஒவ்வொன்றாகவே வருகின்றன; கௌரியும் அதே 8 பாகங்கள். அதனால் ஒவ்வொரு கிழமையிலும் ராகு காலம் ஒரு முழு கௌரி பாகத்தோடு ஒன்றுகிறது. ${UNDER_TEXT}${goodUnderRahu.length ? `${listNames(goodUnderRahu)} கிழமைகளில் <a href="${prefix}rahu-kalam/">ராகு காலத்தில்</a> நல்ல கௌரியே வருகிறது – அதனால் கௌரியை மட்டும் பார்க்காமல் ராகு காலத்தையும் சேர்த்துப் பாருங்கள்.` : ''}</p>
  ${underTable}

  <h2 class="sp-h">ஊருக்கு ஊர் கௌரி நேரம் மாறுமா?</h2>
  <p class="muted-note">${d1.getUTCDate()} ${M[d1.getUTCMonth()]} ${YEAR} (திங்கள்) அன்று பகல் அமிர்த கௌரி (இந்திய நேரம்):</p>
  <div data-nosnippet>${cityTable}</div>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  ${chips}
  <p class="pc-note">கணக்கீடு: எங்கள் பஞ்சாங்கக் கணிப்பான் (சூரிய உதயம்/அஸ்தமனம் – Astronomy Engine). கிழமை வாரியான கௌரி வரிசை கீழே உள்ள இரண்டு ஆதாரங்களின் அட்டவணையுடன் ஒப்பிட்டுச் சரிபார்க்கப்பட்டது. பாரம்பரிய பஞ்சாங்கங்களுடன் ஓரிரு நிமிட வேறுபாடு இருக்கலாம்.</p>
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${SOURCES.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`).join(' · ')}</div>
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/vendor/astronomy.browser.min.js"></script>
<script src="${prefix}assets/js/panchangam.js?v=${VER}"></script>
<script src="${prefix}assets/js/gowri-page.js?v=${VER}"></script>`;

  const d = path.join(ROOT, 'gowri-panchangam');
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), layout({ prefix,
    title: 'கௌரி பஞ்சாங்கம் இன்று – கௌரி நல்ல நேரம் & கிழமை அட்டவணை | Gowri Panchangam Today',
    desc: '✓ இன்றைய கௌரி நல்ல நேரம் உங்கள் ஊருக்கு ✓ பகல், இரவு கிழமை வாரியான அட்டவணை + 7 நாள் நல்ல நேரம் ✓ முழு விளக்கம் தமிழில், இலவசம். Gowri nalla neram.',
    canonical: url, body, schema }));
  return [['/gowri-panchangam/', '0.8', 'weekly']];
};
