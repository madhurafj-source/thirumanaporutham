/*
 * Rahu kalam / Emagandam / Kuligai pages (/rahu-kalam/, /emagandam/, /kuligai/) – used by tools/build-star-pages.js.
 * Every time on these pages comes from assets/js/panchangam.js (Panchangam.compute): the weekday → 1/8-part rule is
 * read back from the engine (and the build fails if it is not one whole eighth of the day), the 6 AM – 6 PM table
 * is that rule applied to a 12-hour day, and the Chennai 2027 + city tables are computed for real dates.
 * The "this week" table is filled in the browser by assets/js/kalam-page.js (also panchangam.js), inside data-nosnippet.
 * Traditional notes (what is avoided, kuligai "repeats", Durga worship in Rahu kalam) were checked on 2026-12-22 in
 * hindutone.com and astroved.com (see SOURCES); weekday parts and 6 AM tables in both sources match the engine.
 * /rahu-kalam/ is linked from the footer; /emagandam/ and /kuligai/ only contextually from it (and each other).
 */
'use strict';
const fs = require('fs');
const path = require('path');

const YEAR = 2027;
const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
const CITIES = [['சென்னை', 13.0827, 80.2707], ['மதுரை', 9.9252, 78.1198], ['கோயம்புத்தூர்', 11.0168, 76.9558], ['திருச்சி', 10.7905, 78.7047],
  ['நாகர்கோவில்', 8.1833, 77.4119], ['பெங்களூரு', 12.9716, 77.5946], ['மும்பை', 19.076, 72.8777], ['டெல்லி', 28.6139, 77.209]]
  .map(([ta, lat, lon]) => ({ ta, lat, lon, tz: 5.5 }));
const WD = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
const M = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
const OFF = 5.5 * 3600000;
const SOURCES = [
  ['hindutone.com – Rahu Kalam, Yamagandam, Gulika', 'https://hindutone.com/astrology/rahu-kalam-yamagandam-gulika-kalam-explained/'],
  ['astroved.com – Rahukalam & Yamagandam timings', 'https://www.astroved.com/astropedia/en/sunday-rahukalam-and-yamagandam-timings']
];
const SRC_DURGA = ['astroved.com – செவ்வாய் துர்க்கை வழிபாடு', 'https://www.astroved.com/tamil/blog/thai-chevvai-durgai-pariharam/'];

module.exports = function buildKalam({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema }) {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const PC = globalThis.Panchangam;
  const cache = {};
  const pc = (d, c = CHENNAI) => { const k = d + c.lat; return cache[k] || (cache[k] = PC.compute(d, c)); };
  const hm = ms => { const x = new Date(ms + OFF); return `${x.getUTCHours() % 12 || 12}:${String(x.getUTCMinutes()).padStart(2, '0')}`; };
  const part = ms => { const h = new Date(ms + OFF).getUTCHours(); return h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு'; };
  const full = r => `${part(r[0])} ${hm(r[0])} – ${part(r[1]) === part(r[0]) ? '' : part(r[1]) + ' '}${hm(r[1])}`;
  const short = r => `${hm(r[0])}–${hm(r[1])}`;
  const mins = ms => Math.round(ms / 60000);
  const iso = (y, m, d) => `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const KINDS = {
    rahu: { key: 'rahu', slug: 'rahu-kalam', ta: 'ராகு காலம்', en: 'Rahu Kalam' },
    yamagandam: { key: 'yamagandam', slug: 'emagandam', ta: 'எமகண்டம்', en: 'Yamagandam (Emagandam)' },
    kuligai: { key: 'kuligai', slug: 'kuligai', ta: 'குளிகை', en: 'Kuligai (Gulika Kalam)' }
  };
  const ORDER = ['rahu', 'yamagandam', 'kuligai'];

  // weekday → which eighth of the day, read back from the engine for one week of Chennai dates
  const PART = {};
  ORDER.forEach(k => { PART[k] = []; });
  for (let i = 0; i < 7; i++) {
    const d = iso(YEAR, 1, 3 + i), r = pc(d), len = (r.sunset - r.sunrise) / 8;
    ORDER.forEach(k => {
      const n = (r[k][0] - r.sunrise) / len + 1;
      if (Math.abs(n - Math.round(n)) > 1e-6 || Math.abs(r[k][1] - r[k][0] - len) > 1000) throw new Error(k + ' is not a whole eighth on ' + d);
      PART[k][r.weekday] = Math.round(n);
    });
  }
  // 6 AM – 6 PM (12-hour day) clock table from the same rule
  const sixAm = (k, w) => { const s = 6 * 60 + (PART[k][w] - 1) * 90; return [s, s + 90]; };
  const sixText = (k, w) => { const [s, e] = sixAm(k, w), f = t => `${Math.floor(t / 60) % 12 || 12}:${String(t % 60).padStart(2, '0')}`, p = t => t < 720 ? 'காலை' : t < 960 ? 'மதியம்' : 'மாலை'; return `${p(s)} ${f(s)} – ${p(e) === p(s) ? '' : p(e) + ' '}${f(e)}`; };
  // check against the commonly printed table (hindutone / astroved, 6 AM sunrise)
  const PRINTED = { rahu: ['16:30', '7:30', '15:00', '12:00', '13:30', '10:30', '9:00'], yamagandam: ['12:00', '10:30', '9:00', '7:30', '6:00', '15:00', '13:30'], kuligai: ['15:00', '13:30', '12:00', '10:30', '9:00', '7:30', '6:00'] };
  ORDER.forEach(k => WD.forEach((_, w) => { const [h, m] = PRINTED[k][w].split(':').map(Number); if (sixAm(k, w)[0] !== h * 60 + m) throw new Error('6 AM table mismatch ' + k + ' ' + w); }));

  // first date of each weekday in each month of YEAR (Chennai)
  const firstDates = m => { const out = []; for (let d = 1; d <= 7; d++) { const ds = iso(YEAR, m, d); out[new Date(ds + 'T00:00:00Z').getUTCDay()] = d; } return out; };
  const MONTH_ROWS = M.map((name, i) => ({ name, m: i + 1, days: firstDates(i + 1) }));

  // Chennai earliest / latest start of one kalam on one weekday over the year (first such weekday of each month)
  const yearSpan = (k, w) => {
    let lo = null, hi = null;
    MONTH_ROWS.forEach(row => { const r = pc(iso(YEAR, row.m, row.days[w]))[k], t = (r[0] + OFF) % 86400000; if (!lo || t < lo.t) lo = { t, r, m: row.name }; if (!hi || t > hi.t) hi = { t, r, m: row.name }; });
    return { lo, hi };
  };
  const dayLens = MONTH_ROWS.map(row => { const r = pc(iso(YEAR, row.m, 15)); return r.sunset - r.sunrise; });
  const minLen = Math.min(...dayLens) / 8, maxLen = Math.max(...dayLens) / 8;

  const chips = (prefix, cur) => '<div class="star-chips">' + ORDER.map(k => `<a href="${prefix}${KINDS[k].slug}/"${k === cur ? ' aria-current="page"' : ''}>${KINDS[k].ta}</a>`).join('') +
    `<a href="${prefix}gowri-panchangam/">கௌரி நல்ல நேரம்</a><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம் – நல்ல நேரம்</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}calendar/">மாதக் காலண்டர்</a></div>`;

  const TEXT = {
    rahu: {
      lead: 'ராகு காலம் என்பது ஒவ்வொரு நாளும் சுமார் ஒன்றரை மணி நேரம் வரும், புதிய காரியங்களைத் தொடங்கத் தவிர்க்கப்படும் நேரம். சூரிய உதயம் முதல் அஸ்தமனம் வரையிலான பகலை 8 சம பாகங்களாகப் பிரித்து, கிழமைக்கு ஏற்ற ஒரு பாகமே ராகு காலம்.',
      about: `<p>தமிழ் வீடுகளில் ராகு காலம் பார்க்காமல் பெண் பார்த்தல், நிச்சயதார்த்தம், புதுமனை புகுதல், புதிய தொழில் தொடக்கம், வாகனம் வாங்குதல், நீண்ட பயணம் புறப்படுதல் போன்றவை செய்யப்படுவதில்லை. ராகு காலத்தில் <b>தொடங்கும்</b> காரியத்தையே தவிர்க்கிறார்கள்; ஏற்கனவே நடந்துகொண்டிருக்கும் வேலை, அன்றாடப் பணிகளுக்கு இது பொருந்தாது என்று பொதுவாகக் கூறப்படுகிறது.</p>
  <p>அதே நேரம், ராகு காலம் வழிபாட்டுக்கு உகந்த நேரமாகவும் கருதப்படுகிறது. குறிப்பாக <b>செவ்வாய், வெள்ளிக்கிழமைகளில் ராகு காலத்தில் துர்க்கை அம்மனுக்கு விளக்கேற்றி வழிபடுவது</b> தமிழ்நாட்டில் பரவலான வழக்கம்.</p>`,
      faqExtra: [['ராகு காலத்தில் கோயிலுக்குச் செல்லலாமா?', 'ஆம். ராகு காலம் புதிய காரியங்களைத் தொடங்குவதற்கே தவிர்க்கப்படுகிறது; வழிபாட்டுக்குத் தடை இல்லை. செவ்வாய், வெள்ளிக்கிழமைகளில் ராகு காலத்தில் துர்க்கை அம்மனுக்கு விளக்கேற்றி வழிபடுவது பரவலான வழக்கம்.']],
      sources: SOURCES.concat([SRC_DURGA])
    },
    yamagandam: {
      lead: 'எமகண்டம் (யமகண்டம்) ராகு காலம் போலவே தினமும் சுமார் ஒன்றரை மணி நேரம் வரும் நேரம். எமனுடன் தொடர்புடையதாகக் கருதப்படுவதால், இந்த நேரத்தில் சுப காரியங்களையும் பணம், பயணம் தொடர்பான புதிய தொடக்கங்களையும் தவிர்ப்பது வழக்கம்.',
      about: `<p>எமகண்டம் என்ற பெயரே மரண தேவனான எமனைக் குறிக்கிறது. அதனால் திருமணம், நிச்சயதார்த்தம், புதுமனை புகுதல், புதிய தொழில், பயணம் போன்றவற்றை எமகண்ட நேரத்தில் தொடங்குவதில்லை. ராகு காலத்தைப் போலவே இதுவும் <b>தொடக்கத்திற்கு</b> மட்டுமே – நடந்துகொண்டிருக்கும் வேலைக்கு அல்ல.</p>
  <p>பல தமிழ் பஞ்சாங்கங்களும் நல்ல நேரம் பார்க்கும்போது ராகு காலத்தையும் எமகண்டத்தையும் சேர்த்தே நீக்குகின்றன. எங்கள் <a href="../panchangam/">இன்றைய பஞ்சாங்கம்</a> பக்கத்தில் உள்ள நல்ல நேரத்திலும் இவை இரண்டும் நீக்கப்பட்டுள்ளன.</p>`,
      faqExtra: [['எமகண்டம், ராகு காலம் – எது அதிகம் தவிர்க்கப்படுகிறது?', 'இரண்டுமே சுப காரியங்களைத் தொடங்கத் தவிர்க்கப்படும் நேரங்கள். பெரும்பாலான குடும்பங்கள் இரண்டையும் ஒரே அளவில் தவிர்க்கின்றன; அதனால் முகூர்த்த நேரம் குறிக்கும்போது இரண்டையும் விலக்கி நேரம் பார்க்கிறார்கள்.']],
      sources: SOURCES
    },
    kuligai: {
      lead: 'குளிகை (குளிகன், Gulika) காலம் சனியின் மகனான குளிகனுக்குரிய நேரம். இந்த நேரத்தில் செய்யும் காரியம் மீண்டும் மீண்டும் நடக்கும் என்பது நம்பிக்கை. அதனால் திரும்ப நடக்கக் கூடாத காரியங்களை இந்த நேரத்தில் தவிர்க்கிறார்கள்.',
      about: `<p>குளிகையில் செய்வது "திரும்பத் திரும்ப நடக்கும்" என்பதால், இறுதிச் சடங்கு போன்ற துக்க காரியங்கள், கடன் வாங்குதல் போன்றவற்றை இந்த நேரத்தில் செய்வதில்லை. மறுபக்கம், மீண்டும் நடக்க வேண்டும் என்று விரும்பும் நல்ல காரியங்களுக்கு குளிகை நேரம் தடையல்ல என்று கருதுபவர்களும் உண்டு – இதில் குடும்பத்துக்குக் குடும்பம் வழக்கம் மாறுகிறது.</p>
  <p>பல பஞ்சாங்கங்கள் குளிகையை ராகு காலம், எமகண்டம் போல "கெட்ட நேரம்" பட்டியலில் தருகின்றன. முக்கியமான காரியத்துக்கு உங்கள் குடும்ப ஜோதிடரின் வழக்கத்தைப் பின்பற்றுங்கள்.</p>`,
      faqExtra: [['குளிகை நேரத்தில் நல்ல காரியம் செய்யலாமா?', 'குளிகையில் செய்வது மீண்டும் நடக்கும் என்ற நம்பிக்கையால், சிலர் மீண்டும் நடக்க வேண்டிய நல்ல காரியங்களுக்கு இதைத் தடையாகக் கருதுவதில்லை. ஆனால் பல பஞ்சாங்கங்கள் இதைத் தவிர்க்க வேண்டிய நேரமாகவே குறிக்கின்றன; இறுதிச் சடங்கு, கடன் வாங்குதல் போன்றவற்றை இந்த நேரத்தில் பொதுவாகச் செய்வதில்லை.']],
      sources: SOURCES
    }
  };

  function page(k) {
    const K = KINDS[k], T = TEXT[k], prefix = '../', url = `${SITE}/${K.slug}/`;
    const others = ORDER.filter(o => o !== k);
    const span = yearSpan(k, 0);

    const ruleTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>கிழமை</th><th>பகலின் எத்தனையாவது பாகம்</th><th>6 மணி உதயம் என்றால் ${K.ta}</th>${others.map(o => `<th>${KINDS[o].ta} <small>(6 மணி கணக்கு)</small></th>`).join('')}</tr></thead><tbody>` +
      WD.map((w, i) => `<tr><td><b>${w}</b></td><td>${PART[k][i]}ஆம் பாகம்</td><td><b>${sixText(k, i)}</b></td>${others.map(o => `<td>${sixText(o, i)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';

    const yearTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>மாதம் ${YEAR}</th>${WD.map(w => `<th>${w}</th>`).join('')}</tr></thead><tbody>` +
      MONTH_ROWS.map(row => `<tr><td><b>${row.name}</b></td>${row.days.map(d => `<td>${short(pc(iso(YEAR, row.m, d))[k])} <small>(${d})</small></td>`).join('')}</tr>`).join('') + '</tbody></table></div>';

    // city comparison on the first Monday of January YEAR
    const cmpDate = iso(YEAR, 1, firstDates(1)[1]);
    const cmpWd = new Date(cmpDate + 'T00:00:00Z').getUTCDay();
    const cityRows = CITIES.map(c => ({ c, r: pc(cmpDate, c) }));
    const cityTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>ஊர்</th><th>சூரிய உதயம்</th><th>அஸ்தமனம்</th><th>${K.ta}</th></tr></thead><tbody>` +
      cityRows.map(({ c, r }) => `<tr><td>${c.ta}</td><td>காலை ${hm(r.sunrise)}</td><td>மாலை ${hm(r.sunset)}</td><td><b>${full(r[k])}</b></td></tr>`).join('') + '</tbody></table></div>';
    const cityMin = cityRows.reduce((a, b) => (b.r[k][0] < a.r[k][0] ? b : a)), cityMax = cityRows.reduce((a, b) => (b.r[k][0] > a.r[k][0] ? b : a));
    const cityDiff = mins(cityMax.r[k][0] - cityMin.r[k][0]);

    const d1 = new Date(cmpDate + 'T00:00:00Z');
    const faq = [
      [`${K.ta} எப்படிக் கணக்கிடப்படுகிறது?`, `அன்றைய சூரிய உதயம் முதல் அஸ்தமனம் வரையிலான நேரத்தை 8 சம பாகங்களாகப் பிரிக்க வேண்டும். கிழமைக்கு ஏற்ப ஒரு பாகம் ${K.ta}: ${WD.map((w, i) => w + ' ' + PART[k][i]).join(', ')}ஆம் பாகம். பகல் 12 மணி நேரமாக இருந்தால் ஒரு பாகம் சரியாக 1½ மணி நேரம்.`],
      [`திங்கட்கிழமை ${K.ta} எப்போது?`, `சூரியன் காலை 6 மணிக்கு உதித்தால் திங்கள் ${K.ta} ${sixText(k, 1)}. சென்னையில் ${YEAR} முழுவதும் திங்கள் ${K.ta} உண்மையில் இதிலிருந்து சில நிமிடங்கள் முன்னும் பின்னும் மாறும் – மேலே உள்ள மாத அட்டவணையைப் பாருங்கள்.`],
      [`${K.ta} எல்லா ஊருக்கும் ஒரே நேரமா?`, `இல்லை. சூரிய உதயம், அஸ்தமனம் ஊருக்கு ஊர் மாறுவதால் ${K.ta} நேரமும் மாறும். உதாரணமாக ${d1.getUTCDate()} ${M[d1.getUTCMonth()]} ${YEAR} (${WD[cmpWd]}) அன்று ${cityMin.c.ta}, ${cityMax.c.ta} ஆகிய ஊர்களுக்கு இடையே ${K.ta} தொடங்கும் நேரத்தில் சுமார் ${cityDiff} நிமிட வேறுபாடு உள்ளது.`],
      [`${K.ta} எவ்வளவு நேரம் இருக்கும்?`, `பகல் நேரத்தின் எட்டில் ஒரு பங்கு. சென்னையில் ${YEAR}-இல் இது சுமார் ${mins(minLen)} நிமிடம் (குளிர்காலம்) முதல் ${mins(maxLen)} நிமிடம் (கோடைக்காலம்) வரை இருக்கும்; எப்போதும் சரியாக 90 நிமிடம் அல்ல.`]
    ].concat(T.faqExtra);

    const schema = [crumbSchema(k === 'rahu' ? [[BRAND, SITE + '/'], [K.ta, url]] : [[BRAND, SITE + '/'], ['ராகு காலம்', SITE + '/rahu-kalam/'], [K.ta, url]]), faqSchema(faq)];
    const crumbs = k === 'rahu' ? `<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › ராகு காலம்</nav>`
      : `<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}rahu-kalam/">ராகு காலம்</a> › ${K.ta}</nav>`;

    const body = `
${crumbs}
<article class="star-page">
  <h1 class="sp-title">${K.ta} – இந்த வார நேரம் & கிழமை அட்டவணை<small>${K.en} Today · Weekly Timings</small></h1>
  <p class="sp-lead">${T.lead}</p>

  <div class="sp-facts">
    <div><span>கணக்கு</span><b>பகலை 8 பாகமாக்கி கிழமைக்கு ஒரு பாகம்</b></div>
    <div><span>கால அளவு</span><b>பகலின் 1/8 (சுமார் ${mins(minLen)}–${mins(maxLen)} நிமிடம்)</b></div>
    <div><span>ஞாயிறு (6 மணி கணக்கு)</span><b>${sixText(k, 0)}</b></div>
    <div><span>திங்கள் (6 மணி கணக்கு)</span><b>${sixText(k, 1)}</b></div>
  </div>

  <h2 class="sp-h">இந்த வார ${K.ta} – உங்கள் ஊருக்கு</h2>
  <div class="pc-controls" data-nosnippet>
    <label>ஊர்<select id="kCity"></select></label>
    <label>தொடக்கத் தேதி<input type="date" id="kDate"></label>
  </div>
  <div id="kOut" data-kind="${k}" aria-live="polite" data-nosnippet><p class="pc-loading">கணக்கிடுகிறது…</p></div>
  <p class="pc-note">உங்கள் ஊரின் சூரிய உதயம், அஸ்தமனத்தைக் கொண்டு கணக்கிடப்படுகிறது. இந்த வாரத்தின் ${others.map(o => KINDS[o].ta).join(', ')} நேரமும் அட்டவணையில் உள்ளது.</p>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">${K.ta} என்றால் என்ன?</h2>
  ${T.about}

  <h2 class="sp-h">கிழமை வாரியாக ${K.ta} அட்டவணை</h2>
  <p>பலரும் நினைவில் வைத்திருக்கும் அட்டவணை சூரியன் <b>காலை 6 மணிக்கு உதித்து மாலை 6 மணிக்கு மறைவதாக</b> வைத்துக் கணக்கிட்டது. உண்மையான நேரம் உங்கள் ஊரின் சூரிய உதயத்தைப் பொறுத்து சில நிமிடங்கள் மாறும்.</p>
  ${ruleTable}

  <div class="sp-cta"><div><b>திருமணப் பொருத்தம் பார்க்கிறீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">சென்னை ${K.ta} ${YEAR} – மாத வாரியாக</h2>
  <p class="muted-note">ஒவ்வொரு மாதத்தின் முதல் ஞாயிறு … சனிக்கு சென்னை நேரம் (12 மணி நேர முறை; அடைப்பில் தேதி). அதே மாதத்தின் மற்ற வாரங்களில் இதிலிருந்து ஓரிரு நிமிடங்களே மாறும்.</p>
  <div data-nosnippet>${yearTable}</div>
  <p>உதாரணமாக, சென்னையில் ${YEAR}-இல் ஞாயிற்றுக்கிழமை ${K.ta} ${span.lo.m} மாதத்தில் மிக முன்னதாக (${full(span.lo.r)}), ${span.hi.m} மாதத்தில் மிகத் தாமதமாக (${full(span.hi.r)}) வருகிறது. குளிர்காலத்தில் பகல் குறுகியதால் ஒவ்வொரு பாகமும் சுமார் ${mins(minLen)} நிமிடம்; கோடையில் சுமார் ${mins(maxLen)} நிமிடம்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">ஊருக்கு ஊர் ${K.ta} எப்படி மாறுகிறது?</h2>
  <p class="muted-note">${d1.getUTCDate()} ${M[d1.getUTCMonth()]} ${YEAR} (${WD[cmpWd]}) அன்று சில ஊர்களில் (இந்திய நேரம்):</p>
  <div data-nosnippet>${cityTable}</div>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  ${chips(prefix, k)}
  <p class="pc-note">கணக்கீடு: எங்கள் பஞ்சாங்கக் கணிப்பான் (சூரிய உதயம்/அஸ்தமனம் – Astronomy Engine). பாரம்பரிய பஞ்சாங்கங்களுடன் ஓரிரு நிமிட வேறுபாடு இருக்கலாம்.</p>
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${T.sources.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`).join(' · ')}</div>
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/vendor/astronomy.browser.min.js"></script>
<script src="${prefix}assets/js/panchangam.js?v=${VER}"></script>
<script src="${prefix}assets/js/kalam-page.js?v=${VER}"></script>`;

    const TITLES = {
      rahu: ['ராகு காலம் இன்று & வார அட்டவணை – கிழமை வாரியாக சரியான நேரம் | Rahu Kalam Today',
        '✓ இந்த வார ராகு காலம் உங்கள் ஊருக்கு ✓ கிழமை வாரியான அட்டவணை + சென்னை 2027 நேரங்கள் ✓ முழு விளக்கம் தமிழில், இலவசம். Rahu kalam timings.'],
      yamagandam: ['எமகண்டம் இன்று & வார அட்டவணை – கிழமை வாரியாக சரியான நேரம் | Yamagandam Today',
        '✓ இந்த வார எமகண்டம் உங்கள் ஊருக்கு ✓ கிழமை வாரியான அட்டவணை + சென்னை 2027 நேரங்கள் ✓ முழு விளக்கம் தமிழில், இலவசம். Emagandam timings.'],
      kuligai: ['குளிகை நேரம் இன்று & வார அட்டவணை – கிழமை வாரியாக | Kuligai Time Today',
        '✓ இந்த வார குளிகை நேரம் உங்கள் ஊருக்கு ✓ கிழமை வாரியான அட்டவணை + சென்னை 2027 நேரங்கள் ✓ முழு விளக்கம் தமிழில், இலவசம். Gulika kalam timings.']
    };
    return layout({ prefix, title: TITLES[k][0], desc: TITLES[k][1], canonical: url, body, schema });
  }

  ORDER.forEach(k => {
    const d = path.join(ROOT, KINDS[k].slug);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'index.html'), page(k));
  });
  return ORDER.map(k => ['/' + KINDS[k].slug + '/', '0.8', 'weekly']);
};
