#!/usr/bin/env node
/*
 * Generates the 27 SEO star pages (natchathiram/<slug>/index.html), the hub page
 * (natchathiram/index.html) and sitemap.xml from the porutham engine.
 * Run after changing rules or text:   node tools/build-star-pages.js
 */
'use strict';
const fs = require('fs');
const path = require('path');
const ROOT = path.join(__dirname, '..');
require(path.join(ROOT, 'assets/js/porutham.js'));
const P = globalThis.Porutham;

const SITE = 'https://madhuraporutham.com';
const BRAND = 'மதுரா திருமணப் பொருத்தம்';
const VER = (fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').match(/\?v=([0-9a-z]+)/) || [, '1'])[1];
const TODAY = new Date().toISOString().slice(0, 10);

const SLUGS = ['ashwini', 'bharani', 'krithigai', 'rohini', 'mirugasirisham', 'thiruvathirai', 'punarpoosam', 'poosam', 'ayilyam',
  'magam', 'pooram', 'uthiram', 'hastham', 'chithirai', 'swathi', 'visakam', 'anusham', 'kettai', 'moolam', 'pooradam',
  'uthiradam', 'thiruvonam', 'avittam', 'sathayam', 'poorattathi', 'uthirattathi', 'revathi'];
const LORDS = ['கேது', 'சுக்கிரன்', 'சூரியன்', 'சந்திரன்', 'செவ்வாய்', 'ராகு', 'குரு', 'சனி', 'புதன்'];
const LORDS_EN = ['Ketu', 'Venus', 'Sun', 'Moon', 'Mars', 'Rahu', 'Jupiter', 'Saturn', 'Mercury'];

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const S = id => P.STARS[id - 1];
const R = id => P.RASIS[id - 1];

function padaGroups(star) {
  const g = [];
  for (let p = 1; p <= 4; p++) {
    const r = P.rasiFor(star, p);
    if (g.length && g[g.length - 1].rasi === r) g[g.length - 1].to = p; else g.push({ rasi: r, from: p, to: p });
  }
  return g;
}
const padaLabel = x => x.from === x.to ? x.from + 'ஆம் பாதம்' : x.from + '–' + x.to + ' பாதங்கள்';

function matchesFor(star, rasi, asBride) {
  const rows = [];
  P.STARS.forEach(o => P.rasisForStar(o.id).forEach(or => {
    const me = { star, rasi }, other = { star: o.id, rasi: or };
    const res = asBride ? P.match(me, other) : P.match(other, me);
    rows.push({ o, or, res });
  }));
  return rows.filter(r => r.res.rajjuOk && r.res.vedhaiOk)
    .sort((a, b) => b.res.score - a.res.score || b.res.matched - a.res.matched);
}

function layout({ prefix, title, desc, canonical, body, schema }) {
  return `<!DOCTYPE html>
<html lang="ta">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="article">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/img/og-image.png">
<meta name="theme-color" content="#7a1020">
<link rel="icon" href="${prefix}assets/img/favicon.svg" type="image/svg+xml">
<link rel="manifest" href="/manifest.webmanifest">
<link rel="apple-touch-icon" href="/assets/img/app/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<meta name="apple-mobile-web-app-title" content="மதுரா">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Catamaran:wght@400;600;800&family=Noto+Serif+Tamil:wght@600;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${prefix}assets/css/style.css?v=${VER}">
<script src="${prefix}assets/js/site-config.js?v=${VER}"></script>
<script type="application/ld+json">${JSON.stringify(schema)}</script>
</head>
<body>
<div id="announce" class="announce" hidden></div>
<div class="thoranam" aria-hidden="true"></div>
<header class="site-head"><div class="wrap head-row">
  <a href="${prefix}" class="brand"><img src="${prefix}assets/img/favicon.svg" alt="" width="40" height="40"><span><b>${BRAND}</b><small>Madhura Thirumana Porutham</small></span></a>
  <nav class="nav" aria-label="Main"><a href="${prefix}#check">பொருத்தம் பார்</a><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}#faq">கேள்விகள்</a></nav>
</div></header>
<main class="wrap">
${body}
<div class="ad-slot" data-place="bottom"></div>
</main>
<footer class="site-foot"><div class="kolam" aria-hidden="true"></div><div class="wrap">
  <p class="foot-brand">${BRAND} · <span>மங்களம் உண்டாகட்டும்</span></p>
  <nav class="foot-nav"><a href="${prefix}">முகப்பு</a><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}natchathiram/">நட்சத்திரப் பொருத்தம் பட்டியல்</a><a href="${prefix}about.html">எங்களைப் பற்றி</a><a href="${prefix}privacy.html">Privacy Policy</a><a href="${prefix}terms.html">Terms</a></nav>
  <p class="disclaimer">இந்தப் பொருத்தங்கள் பாரம்பரிய ஜோதிட விதிகளின் அடிப்படையில் தகவலுக்காக மட்டுமே. திருமண முடிவுக்கு முன் முழு ஜாதகத்தை அனுபவமுள்ள ஜோதிடரிடம் காட்டவும்.</p>
  <p class="copy">© Madhura Thirumana Porutham</p>
</div></footer>
</body>
</html>
`;
}

function starChips(prefix, current) {
  return '<div class="star-chips">' + P.STARS.map(s =>
    `<a href="${prefix}natchathiram/${SLUGS[s.id - 1]}/"${s.id === current ? ' aria-current="page"' : ''}>${s.ta}</a>`).join('') + '</div>';
}

function matchTable(rows, prefix, star, rasi, asBride, limit) {
  return `<div class="tt-wrap"><table class="tt"><thead><tr><th>${asBride ? 'மணமகன்' : 'மணமகள்'} நட்சத்திரம்</th><th>ராசி</th><th>மதிப்பெண்</th><th>பொருத்தம்</th><th></th></tr></thead><tbody>` +
    rows.slice(0, limit).map(r => {
      const q = asBride ? `b=${star}.${rasi}&g=${r.o.id}.${r.or}` : `b=${r.o.id}.${r.or}&g=${star}.${rasi}`;
      return `<tr class="${r.res.score >= 75 ? 'great' : ''}"><td><a href="${prefix}natchathiram/${SLUGS[r.o.id - 1]}/">${r.o.ta}</a> <small>${r.o.en}</small></td><td>${R(r.or).ta}</td>` +
        `<td class="sc"><b>${r.res.score}</b><span class="bar" style="width:${Math.round(r.res.score * 0.6)}px"></span></td><td>${r.res.matched}/10</td>` +
        `<td><a class="mini-btn" href="${prefix}?${q}#result">விவரம் →</a></td></tr>`;
    }).join('') + '</tbody></table></div>';
}

function starPage(star) {
  const s = S(star), slug = SLUGS[star - 1], prefix = '../../';
  const url = `${SITE}/natchathiram/${slug}/`;
  const groups = padaGroups(star);
  const rasiText = groups.map(g => `${padaLabel(g)} – ${R(g.rasi).ta}`).join('; ');
  const rasiShort = groups.map(g => R(g.rasi).ta).join(' / ');
  const gana = P.GANA_NAME[P.GANA[star - 1]];
  const yoni = P.YONI[star - 1];
  const rajju = P.rajjuOf(star);
  const sameRajju = P.STARS.filter(o => P.rajjuOf(o.id) === rajju && o.id !== star);
  const vedhai = P.STARS.filter(o => o.id !== star && P.match({ star, rasi: groups[0].rasi }, { star: o.id, rasi: P.rasisForStar(o.id)[0] }).items[9].status === 'none');
  const same = P.match({ star, rasi: groups[0].rasi }, { star, rasi: groups[0].rasi }).items[0].status;
  const sameText = { uthamam: 'உத்தமம் (நல்லது)', madhyamam: 'மத்திமம் (பரவாயில்லை)', none: 'பொருத்தமில்லை' }[same];
  const lord = LORDS[(star - 1) % 9], lordEn = LORDS_EN[(star - 1) % 9];

  const femaleTop = matchesFor(star, groups[0].rasi, true);
  const maleTop = matchesFor(star, groups[0].rasi, false);
  const uniq = rows => { const seen = new Set(); return rows.filter(r => !seen.has(r.o.id) && seen.add(r.o.id)).slice(0, 6).map(r => r.o.ta); };

  const sections = (asBride) => groups.map(g => {
    const rows = matchesFor(star, g.rasi, asBride);
    return (groups.length > 1 ? `<h3 class="sub-h">${s.ta} ${padaLabel(g)} (${R(g.rasi).ta} ராசி)</h3>` : '') + matchTable(rows, prefix, star, g.rasi, asBride, 12);
  }).join('');

  const title = `${s.ta} நட்சத்திரம் திருமணப் பொருத்தம் | ${s.en} Natchathiram Porutham`;
  const desc = `${s.ta} நட்சத்திரத்திற்குப் பொருந்தும் நட்சத்திரங்கள், தவிர்க்க வேண்டியவை, ராசி, கணம், யோனி, ரஜ்ஜு விவரம். ${s.en} natchathiram marriage matching list – free.`;

  const faq = [
    [`${s.ta} நட்சத்திரப் பெண்ணுக்கு எந்த நட்சத்திரம் பொருந்தும்?`, `நட்சத்திரப் பொருத்தப்படி ${uniq(femaleTop).join(', ')} போன்ற நட்சத்திர ஆண்கள் அதிக மதிப்பெண் பெறுகின்றனர் (ரஜ்ஜு, வேதை இரண்டும் சரி).`],
    [`${s.ta} நட்சத்திர ஆணுக்கு எந்த நட்சத்திரம் பொருந்தும்?`, `${uniq(maleTop).join(', ')} போன்ற நட்சத்திரப் பெண்கள் அதிக மதிப்பெண் பெறுகின்றனர்.`],
    [`${s.ta} நட்சத்திரத்திற்கு எந்த நட்சத்திரங்கள் பொருந்தாது?`, `ஒரே ரஜ்ஜு (${P.RAJJU_NAME[rajju].ta}) உள்ள ${sameRajju.map(x => x.ta).join(', ')}${vedhai.length ? ' மற்றும் வேதை நட்சத்திரம் ' + vedhai.map(x => x.ta).join(', ') : ''} ஆகியவை பொதுவாகத் தவிர்க்கப்படுகின்றன.`],
    [`${s.ta} நட்சத்திரம் எந்த ராசி?`, `${s.ta} நட்சத்திரம்: ${rasiText}. நட்சத்திர அதிபதி ${lord}.`],
    [`இருவருக்கும் ${s.ta} நட்சத்திரம் என்றால் திருமணம் செய்யலாமா?`, `ஏக நட்சத்திர விதிப்படி ${s.ta} நட்சத்திரத்திற்கு ஒரே நட்சத்திரம் ${sameText} எனக் கருதப்படுகிறது. ஆனால் ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றாகும் என்பதால், முழு ஜாதகத்துடன் ஜோதிடரிடம் ஆலோசிக்கவும்.`]
  ];

  const schema = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: 'நட்சத்திரப் பொருத்தம்', item: SITE + '/natchathiram/' },
      { '@type': 'ListItem', position: 3, name: s.ta + ' நட்சத்திரம்', item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];

  const prev = star === 1 ? 27 : star - 1, next = star === 27 ? 1 : star + 1;
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}natchathiram/">நட்சத்திரப் பொருத்தம்</a> › ${s.ta}</nav>
<article class="star-page">
  <h1 class="sp-title">${s.ta} நட்சத்திரம் – திருமணப் பொருத்தம்<small>${s.en} Natchathiram Porutham</small></h1>
  <p class="sp-lead">${s.ta} 27 நட்சத்திரங்களில் ${star}வது நட்சத்திரம். இதன் அதிபதி <b>${lord}</b>. ${rasiText}. ${s.ta} நட்சத்திரக்காரர்களுக்குப் பொருந்தும் நட்சத்திரங்களும் தவிர்க்க வேண்டியவையும் கீழே 10 பொருத்த விதிகளின்படி கணக்கிடப்பட்டுள்ளன.</p>

  <div class="sp-facts">
    <div><span>நட்சத்திர எண்</span><b>${star} / 27</b></div>
    <div><span>அதிபதி</span><b>${lord} <small>${lordEn}</small></b></div>
    <div><span>ராசி</span><b>${rasiShort}</b></div>
    <div><span>கணம்</span><b>${gana.ta}</b></div>
    <div><span>யோனி</span><b>${P.YONI_NAME[yoni[0]][0]} (${yoni[1] === 'M' ? 'ஆண்' : 'பெண்'})</b></div>
    <div><span>ரஜ்ஜு</span><b>${P.RAJJU_NAME[rajju].ta}</b></div>
    <div><span>வேதை நட்சத்திரம்</span><b>${vedhai.map(x => x.ta).join(', ') || '–'}</b></div>
    <div><span>ஒரே நட்சத்திரத் திருமணம்</span><b>${sameText}</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்குப் பொருத்தம் பார்க்க</b><br><span>${s.ta} நட்சத்திரத்துடன் மற்றவரின் நட்சத்திரத்தைக் கொடுத்து முழு 10 பொருத்த விவரம் பெறுங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">${s.ta} நட்சத்திரப் பெண்ணுக்குப் பொருந்தும் ஆண் நட்சத்திரங்கள்</h2>
  <p class="muted-note">ரஜ்ஜு, வேதை இரண்டும் சரியாக உள்ளவை மட்டும், அதிக மதிப்பெண் வரிசையில் (முதல் 12).</p>
  ${sections(true)}

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">${s.ta} நட்சத்திர ஆணுக்குப் பொருந்தும் பெண் நட்சத்திரங்கள்</h2>
  <p class="muted-note">ரஜ்ஜு, வேதை இரண்டும் சரியாக உள்ளவை மட்டும், அதிக மதிப்பெண் வரிசையில் (முதல் 12).</p>
  ${sections(false)}

  <h2 class="sp-h">${s.ta} நட்சத்திரத்திற்குப் பொருந்தாத நட்சத்திரங்கள்</h2>
  <div class="avoid">
    <div><h3>ஒரே ரஜ்ஜு – ${P.RAJJU_NAME[rajju].ta}</h3><p>${sameRajju.map(x => `<a href="${prefix}natchathiram/${SLUGS[x.id - 1]}/">${x.ta}</a>`).join(', ')}</p><small>ஒரே ரஜ்ஜுவில் உள்ள நட்சத்திரங்களுக்கு ரஜ்ஜு பொருத்தம் இல்லை; ${P.RAJJU_NAME[rajju].eff}.</small></div>
    <div><h3>வேதை நட்சத்திரம்</h3><p>${vedhai.map(x => `<a href="${prefix}natchathiram/${SLUGS[x.id - 1]}/">${x.ta}</a>`).join(', ') || '–'}</p><small>வேதை நட்சத்திரங்கள் ஒன்றையொன்று பாதிப்பதாகக் கருதப்படுகிறது.</small></div>
  </div>

  <h2 class="sp-h">அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>
  <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>

  <div class="sp-nav"><a href="${prefix}natchathiram/${SLUGS[prev - 1]}/">← ${S(prev).ta}</a><a href="${prefix}natchathiram/${SLUGS[next - 1]}/">${S(next).ta} →</a></div>
  <h2 class="sp-h">மற்ற நட்சத்திரங்கள்</h2>
  ${starChips(prefix, star)}
</article>`;
  return layout({ prefix, title, desc, canonical: url, body, schema });
}

function hubPage() {
  const prefix = '../';
  const url = SITE + '/natchathiram/';
  const cards = P.STARS.map(s => {
    const g = padaGroups(s.id).map(x => R(x.rasi).ta).join(' / ');
    return `<a class="hub-card" href="${prefix}natchathiram/${SLUGS[s.id - 1]}/"><span class="g-num">${s.id}</span><b>${s.ta}</b><small>${s.en}</small><span>${g} · ${P.RAJJU_NAME[P.rajjuOf(s.id)].ta}</span></a>`;
  }).join('');
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › நட்சத்திரப் பொருத்தம்</nav>
<article class="star-page">
  <h1 class="sp-title">27 நட்சத்திரப் பொருத்தம் பட்டியல்<small>Natchathira Porutham List for Marriage</small></h1>
  <p class="sp-lead">உங்கள் நட்சத்திரத்தைத் தேர்ந்தெடுத்தால், அதற்குப் பொருந்தும் நட்சத்திரங்கள், தவிர்க்க வேண்டிய நட்சத்திரங்கள், ராசி, கணம், யோனி, ரஜ்ஜு விவரங்கள் அனைத்தும் கிடைக்கும். எல்லாம் தமிழ் மரபின் 10 பொருத்த விதிகளின்படி கணக்கிடப்பட்டவை.</p>
  <div class="hub-grid">${cards}</div>
  <div class="sp-cta"><div><b>இருவரின் நட்சத்திரமும் தெரியுமா?</b><br><span>நேரடியாக 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
</article>`;
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '27 நட்சத்திரப் பொருத்தம் பட்டியல்', url,
    hasPart: P.STARS.map(s => ({ '@type': 'WebPage', name: s.ta + ' நட்சத்திரம் பொருத்தம்', url: `${SITE}/natchathiram/${SLUGS[s.id - 1]}/` })) };
  return layout({ prefix, title: '27 நட்சத்திரப் பொருத்தம் பட்டியல் | Natchathira Porutham List – ' + BRAND,
    desc: 'அசுவினி முதல் ரேவதி வரை 27 நட்சத்திரங்களுக்கும் திருமணப் பொருத்தம் – பொருந்தும், பொருந்தாத நட்சத்திரங்கள், ரஜ்ஜு, கணம், யோனி விவரம். Natchathira porutham list in Tamil.',
    canonical: url, body, schema });
}


// ---------- 2027 muhurtham dates page ----------
// Valarpirai subha muhurtham dates as published in Tamil calendars (Tamil date as printed there).
const MUHURTHAM_2027 = `2027-01-20 தை 6|2027-02-08 தை 25|2027-02-10 தை 27|2027-02-11 தை 28|2027-02-18 மாசி 6|2027-03-10 மாசி 26|2027-03-11 மாசி 27|2027-03-17 பங்குனி 3|2027-03-18 பங்குனி 4|2027-04-11 பங்குனி 28|2027-04-12 பங்குனி 29|2027-04-18 சித்திரை 5|2027-05-09 சித்திரை 26|2027-05-12 சித்திரை 29|2027-05-16 வைகாசி 2|2027-05-17 வைகாசி 3|2027-05-19 வைகாசி 5|2027-06-07 வைகாசி 24|2027-06-10 வைகாசி 27|2027-06-13 வைகாசி 30|2027-06-17 ஆனி 2|2027-07-05 ஆனி 20|2027-07-09 ஆனி 24|2027-07-14 ஆனி 29|2027-09-03 ஆவணி 17|2027-09-05 ஆவணி 19|2027-09-12 ஆவணி 26|2027-09-13 ஆவணி 27|2027-11-01 ஐப்பசி 15|2027-11-05 ஐப்பசி 19|2027-11-10 ஐப்பசி 24|2027-11-11 ஐப்பசி 25|2027-12-02 கார்த்திகை 16|2027-12-08 கார்த்திகை 22|2027-12-09 கார்த்திகை 23`.split('|');
const MONTHS_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

function muhurthamPage() {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const prefix = '../../', url = SITE + '/muhurtham/2027/';
  const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
  const rows = MUHURTHAM_2027.map(l => {
    const [d, tm, td] = l.split(' ');
    const r = globalThis.Panchangam.compute(d, CHENNAI);
    return { d, tm, td, m: +d.slice(5, 7) - 1, day: +d.slice(8), wd: r.weekdayTa, tithi: r.tithi.name, nak: r.nakshatram.name };
  });
  const byMonth = {};
  rows.forEach(r => (byMonth[r.m] = byMonth[r.m] || []).push(r));
  const noDates = { 7: 'ஆடி மாதம் – திருமணங்கள் நடத்துவது வழக்கமில்லை', 9: 'புரட்டாசி மாதம் – திருமணங்கள் நடத்துவது வழக்கமில்லை' };
  const months = MONTHS_TA.map((mn, i) => {
    const list = byMonth[i];
    return `<section class="mu-month"><h2>${mn} 2027 <small>${list ? list.length + ' நாட்கள்' : '–'}</small></h2>` +
      (list ? '<div class="mu-grid">' + list.map(r =>
        `<a class="mu-day" href="${prefix}panchangam/?date=${r.d}&city=chennai"><span class="mu-num">${r.day}</span><span class="mu-info"><b>${mn} ${r.day}, ${r.wd}</b><span>${r.tm} ${r.td} · வளர்பிறை</span><small>${r.tithi} · ${r.nak}</small></span></a>`).join('') + '</div>'
        : `<p class="mu-none">${noDates[i] || 'இம்மாதம் வளர்பிறை முகூர்த்த நாட்கள் இல்லை'}</p>`) + '</section>';
  }).join('');

  const counts = MONTHS_TA.map((mn, i) => byMonth[i] ? mn + ' ' + byMonth[i].map(r => r.day).join(', ') : null).filter(Boolean);
  const share = '💍 *2027 திருமண முகூர்த்த நாட்கள் (வளர்பிறை)*\n\n' + counts.join('\n') + '\n\nமுழு விவரம் 👇\n' + url;

  const faq = [
    ['2027-இல் எத்தனை வளர்பிறை முகூர்த்த நாட்கள் உள்ளன?', `2027-இல் மொத்தம் ${rows.length} வளர்பிறை சுப முகூர்த்த நாட்கள் உள்ளன. மே, ஜூன் மாதங்களில் அதிக நாட்கள் உள்ளன.`],
    ['எந்த மாதங்களில் திருமணம் நடத்துவதில்லை?', 'தமிழ் மரபில் ஆடி, புரட்டாசி, மார்கழி மாதங்களில் பொதுவாகத் திருமணங்கள் நடத்தப்படுவதில்லை. அதனால் 2027 ஆகஸ்ட், அக்டோபர் மாதங்களில் முகூர்த்த நாட்கள் இல்லை.'],
    ['வளர்பிறை முகூர்த்தம் ஏன் சிறந்தது?', 'சந்திரன் வளரும் வளர்பிறை காலம் புதிய தொடக்கங்களுக்கு உகந்தது என்று கருதப்படுவதால், திருமணத்திற்கு வளர்பிறை முகூர்த்தமே முதல் தேர்வாக உள்ளது.'],
    ['முகூர்த்த நேரம் (லக்னம்) எப்படித் தெரிந்துகொள்வது?', 'நாள் முடிவான பின், மணமக்களின் ஜாதகத்தைக் கொண்டு குடும்ப ஜோதிடர் சரியான லக்ன நேரத்தைக் குறித்துக் கொடுப்பார். ராகு காலம், எமகண்டம் தவிர்க்கப்பட வேண்டும்.']
  ];
  const schema = [
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' },
      { '@type': 'ListItem', position: 2, name: '2027 திருமண முகூர்த்த நாட்கள்', item: url }] },
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
  ];
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › 2027 முகூர்த்த நாட்கள்</nav>
<article class="star-page">
  <h1 class="sp-title">2027 திருமண முகூர்த்த நாட்கள்<small>Tamil Marriage Muhurtham Dates 2027 · Valarpirai</small></h1>
  <p class="sp-lead">2027-ஆம் ஆண்டின் ${rows.length} வளர்பிறை சுப முகூர்த்த நாட்கள் – தமிழ்த் தேதி, கிழமை, திதி, நட்சத்திரத்துடன். ஒரு நாளைத் தொட்டால் அன்றைய முழு பஞ்சாங்கமும் (ராகு காலம், நல்ல நேரம்) கிடைக்கும்.</p>
  <div class="mu-jump">${MONTHS_TA.map((mn, i) => byMonth[i] ? `<a href="#m${i + 1}">${mn} <b>${byMonth[i].length}</b></a>` : '').join('')}</div>
  <div class="pc-share"><a class="btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}">📲 2027 முகூர்த்த நாட்களை WhatsApp-இல் பகிர்</a></div>
  <div class="ad-slot" data-place="top"></div>
  ${months.replace(/<section class="mu-month"><h2>(\S+) 2027/g, (m0, mn) => m0.replace('<section class="mu-month">', `<section class="mu-month" id="m${MONTHS_TA.indexOf(mn) + 1}">`))}
  <div class="ad-slot" data-place="in_guide"></div>
  <div class="sp-cta"><div><b>நாள் குறிக்கும் முன் பொருத்தம் பார்த்தீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
  <h2 class="sp-h">அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>
  <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>
  <p class="pc-note">தேதிகள் தமிழ்ப் பஞ்சாங்கக் காலண்டர்களில் வெளியிடப்பட்டவை; திதி, நட்சத்திரம் சென்னை சூரிய உதயத்தின்படி. ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப மாறுபடலாம் – இறுதி முடிவுக்கு ஜோதிடரை அணுகவும். தேய்பிறை முகூர்த்த நாட்கள் விரைவில் சேர்க்கப்படும்.</p>
</article>`;
  return layout({ prefix, title: '2027 திருமண முகூர்த்த நாட்கள் | Tamil Marriage Muhurtham Dates 2027 – ' + BRAND,
    desc: `2027 வளர்பிறை சுப முகூர்த்த நாட்கள் – ${rows.length} திருமண நாட்கள், தமிழ்த் தேதி, கிழமை, திதி, நட்சத்திரத்துடன். Tamil marriage muhurtham dates 2027 list.`,
    canonical: url, body, schema });
}

// ---- write ----
const outDir = path.join(ROOT, 'natchathiram');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(path.join(outDir, 'index.html'), hubPage());
fs.mkdirSync(path.join(ROOT, 'muhurtham/2027'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'muhurtham/2027/index.html'), muhurthamPage());
P.STARS.forEach(s => {
  const d = path.join(outDir, SLUGS[s.id - 1]);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), starPage(s.id));
});
const urls = [['/', '1.0', 'weekly'], ['/panchangam/', '0.9', 'daily'], ['/muhurtham/2027/', '0.9', 'weekly'], ['/natchathiram/', '0.9', 'monthly']]
  .concat(SLUGS.map(sl => ['/natchathiram/' + sl + '/', '0.8', 'monthly']))
  .concat([['/about.html', '0.3', 'yearly'], ['/privacy.html', '0.2', 'yearly'], ['/terms.html', '0.2', 'yearly']]);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(([u, p, c]) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><changefreq>${c}</changefreq><priority>${p}</priority></url>`).join('\n') + '\n</urlset>\n');
console.log('Built hub + ' + SLUGS.length + ' star pages + sitemap (' + urls.length + ' URLs)');
