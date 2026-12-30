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
<meta property="og:site_name" content="மதுரா திருமணப் பொருத்தம்">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE}/assets/img/og-image.png">
<meta name="theme-color" content="#7a1020">
<link rel="icon" href="/favicon.ico" sizes="48x48">
<link rel="icon" type="image/png" sizes="96x96" href="/assets/img/app/icon-96.png">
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
  <nav class="foot-nav"><a href="${prefix}">முகப்பு</a><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}natchathiram/">நட்சத்திரப் பொருத்தம் பட்டியல்</a><a href="${prefix}rasi/">ராசிப் பொருத்தம்</a><a href="${prefix}porutham/">10 பொருத்தங்கள் விளக்கம்</a><a href="${prefix}kovil/">கோயில்கள்</a><a href="${prefix}calendar/">மாதக் காலண்டர்</a><a href="${prefix}rahu-kalam/">ராகு காலம் அட்டவணை</a><a href="${prefix}gowri-panchangam/">கௌரி நல்ல நேரம்</a><a href="${prefix}chandrashtamam/">சந்திராஷ்டமம்</a><a href="${prefix}katturai/">திருமண ஜோதிடக் கட்டுரைகள்</a><a href="${prefix}natchathiram-jodi/">நட்சத்திர ஜோடிப் பொருத்தம்</a><a href="${prefix}about.html">எங்களைப் பற்றி</a><a href="${prefix}privacy.html">Privacy Policy</a><a href="${prefix}terms.html">Terms</a></nav>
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
  const rasiShort = groups.map(g => g.rasi <= RASI_BUILT ? `<a href="${prefix}rasi/${RASI_SLUGS[g.rasi - 1]}/">${R(g.rasi).ta}</a>` : R(g.rasi).ta).join(' / ');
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

  const title = `${s.ta} நட்சத்திரம் பொருத்தம் – பொருந்தும் நட்சத்திரங்கள் பட்டியல் | ${s.en} Porutham`;
  const desc = `✓ ${s.ta} நட்சத்திரத்திற்குப் பொருந்தும் & பொருந்தாத நட்சத்திரங்கள் – ஆண், பெண் இருவருக்கும் மதிப்பெண்ணுடன் ✓ ரஜ்ஜு, கணம், யோனி முழு விவரம் தமிழில் ✓ முற்றிலும் இலவசம். ${s.en} natchathiram porutham.`;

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
    <div><span>கணம்</span><b><a href="${prefix}porutham/ganam/">${gana.ta}</a></b></div>
    <div><span>யோனி</span><b><a href="${prefix}porutham/yoni/">${P.YONI_NAME[yoni[0]][0]} (${yoni[1] === 'M' ? 'ஆண்' : 'பெண்'})</a></b></div>
    <div><span>ரஜ்ஜு</span><b>${P.RAJJU_NAME[rajju].ta}</b></div>
    <div><span>வேதை நட்சத்திரம்</span><b>${vedhai.map(x => x.ta).join(', ') || '–'}</b></div>
    <div><span>ஒரே நட்சத்திரத் திருமணம்</span><b><a href="${prefix}porutham/dinam/#same-star">${sameText}</a></b></div>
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
    <div><h3>ஒரே ரஜ்ஜு – ${P.RAJJU_NAME[rajju].ta}</h3><p>${sameRajju.map(x => `<a href="${prefix}natchathiram/${SLUGS[x.id - 1]}/">${x.ta}</a>`).join(', ')}</p><small>ஒரே ரஜ்ஜுவில் உள்ள நட்சத்திரங்களுக்கு ரஜ்ஜு பொருத்தம் இல்லை; ${P.RAJJU_NAME[rajju].eff}. <a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம் முழு விளக்கம் →</a></small></div>
    <div><h3>வேதை நட்சத்திரம்</h3><p>${vedhai.map(x => `<a href="${prefix}natchathiram/${SLUGS[x.id - 1]}/">${x.ta}</a>`).join(', ') || '–'}</p><small>வேதை நட்சத்திரங்கள் ஒன்றையொன்று பாதிப்பதாகக் கருதப்படுகிறது. <a href="${prefix}porutham/vedhai/">வேதைப் பொருத்தம் முழு விளக்கம் →</a></small></div>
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
  <p class="star-link"><a href="${prefix}porutham/rajju/">ஒவ்வொரு நட்சத்திரத்தின் ரஜ்ஜு – ரஜ்ஜு பொருத்தம் அட்டவணை →</a> · <a href="${prefix}porutham/vedhai/">வேதை நட்சத்திரங்கள் →</a> · <a href="${prefix}porutham/ganam/">கணப் பொருத்தம் →</a> · <a href="${prefix}porutham/yoni/">யோனிப் பொருத்தம் →</a> · <a href="${prefix}porutham/dinam/">தினப் பொருத்தம் →</a> · <a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம் விதிகள் →</a> · <a href="${prefix}porutham/rasi-athipathi/">ராசி அதிபதிப் பொருத்தம் →</a> · <a href="${prefix}porutham/mahendram/">மகேந்திரம் →</a> · <a href="${prefix}porutham/stree-deergham/">ஸ்திரீ தீர்க்கம் →</a> · <a href="${prefix}porutham/vasiyam/">வசியம் →</a> · <a href="${prefix}porutham/">10 பொருத்தங்கள் – அனைத்தும் →</a></p>
  <div class="sp-cta"><div><b>இருவரின் நட்சத்திரமும் தெரியுமா?</b><br><span>நேரடியாக 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
</article>`;
  const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '27 நட்சத்திரப் பொருத்தம் பட்டியல்', url,
    hasPart: P.STARS.map(s => ({ '@type': 'WebPage', name: s.ta + ' நட்சத்திரம் பொருத்தம்', url: `${SITE}/natchathiram/${SLUGS[s.id - 1]}/` })) };
  return layout({ prefix, title: '27 நட்சத்திரப் பொருத்தம் பட்டியல் – உங்கள் நட்சத்திரத்திற்கு எது பொருந்தும்? | Natchathira Porutham',
    desc: '✓ அசுவினி முதல் ரேவதி வரை 27 நட்சத்திரங்களுக்கும் பொருந்தும், பொருந்தாத நட்சத்திரங்கள் ✓ ரஜ்ஜு, கணம், யோனி முழு விவரம் தமிழில் ✓ முற்றிலும் இலவசம். Natchathira porutham list.',
    canonical: url, body, schema });
}


// ---------- 2027 muhurtham dates page ----------
// Valarpirai subha muhurtham dates as published in Tamil calendars (Tamil date as printed there).
const MUHURTHAM_2027 = `2027-01-20 தை 6|2027-02-08 தை 25|2027-02-10 தை 27|2027-02-11 தை 28|2027-02-18 மாசி 6|2027-03-10 மாசி 26|2027-03-11 மாசி 27|2027-03-17 பங்குனி 3|2027-03-18 பங்குனி 4|2027-04-11 பங்குனி 28|2027-04-12 பங்குனி 29|2027-04-18 சித்திரை 5|2027-05-09 சித்திரை 26|2027-05-12 சித்திரை 29|2027-05-16 வைகாசி 2|2027-05-17 வைகாசி 3|2027-05-19 வைகாசி 5|2027-06-07 வைகாசி 24|2027-06-10 வைகாசி 27|2027-06-13 வைகாசி 30|2027-06-17 ஆனி 2|2027-07-05 ஆனி 20|2027-07-09 ஆனி 24|2027-07-14 ஆனி 29|2027-09-03 ஆவணி 17|2027-09-05 ஆவணி 19|2027-09-12 ஆவணி 26|2027-09-13 ஆவணி 27|2027-11-01 ஐப்பசி 15|2027-11-05 ஐப்பசி 19|2027-11-10 ஐப்பசி 24|2027-11-11 ஐப்பசி 25|2027-12-02 கார்த்திகை 16|2027-12-08 கார்த்திகை 22|2027-12-09 கார்த்திகை 23`.split('|');
const MONTHS_TA = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

const MU_MONTHS = require('./muhurtham-months.js'); // monthly pages /muhurtham/2027/<month>/

function muhurthamPage() {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const prefix = '../../', url = SITE + '/muhurtham/2027/';
  const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
  const rows = MUHURTHAM_2027.map(l => {
    const [d, tm, td] = l.split(' ');
    const r = globalThis.Panchangam.compute(d, CHENNAI);
    // tm/td are the published (Vakya) Tamil date; ct is the computed (Thirukanitha) one – they differ in Aavani 2027
    return { d, tm, td, ct: r.tamil.month + ' ' + r.tamil.day, m: +d.slice(5, 7) - 1, day: +d.slice(8), wd: r.weekdayTa, tithi: r.tithi.name, nak: r.nakshatram.name };
  });
  const byMonth = {};
  rows.forEach(r => (byMonth[r.m] = byMonth[r.m] || []).push(r));
  const noDates = { 7: 'வளர்பிறை முகூர்த்தம் இல்லை – முதல் பாதி ஆடி மாதம். ஆவணி பிறந்த பின் தேய்பிறையில் ஆகஸ்ட் 20, 29 ஆகிய நாட்கள் உள்ளன', 9: 'வளர்பிறை முகூர்த்தம் இல்லை – முதல் பாதி புரட்டாசி மாதம். ஐப்பசி பிறந்த பின் தேய்பிறையில் அக்டோபர் 20, 22, 27, 28 ஆகிய நாட்கள் உள்ளன' };
  const months = MONTHS_TA.map((mn, i) => {
    const list = byMonth[i];
    return `<section class="mu-month"><h2>${mn} 2027 <small>${list ? list.length + ' நாட்கள்' : '–'}</small></h2>` +
      (list ? '<div class="mu-grid">' + list.map(r =>
        `<a class="mu-day" href="${prefix}panchangam/?date=${r.d}&city=chennai"><span class="mu-num">${r.day}</span><span class="mu-info"><b>${mn} ${r.day}, ${r.wd}</b><span>${r.ct} · வளர்பிறை</span>${r.ct !== r.tm + ' ' + r.td ? `<small>வாக்கியக் காலண்டரில் ${r.tm} ${r.td}</small>` : ''}<small>${r.tithi} · ${r.nak}</small></span></a>`).join('') + '</div>'
        : `<p class="mu-none">${noDates[i] || 'இம்மாதம் வளர்பிறை முகூர்த்த நாட்கள் இல்லை'}</p>`) + (MU_MONTHS.BUILT.includes(i + 1) ? `<p><a href="${MU_MONTHS.SLUG[i]}/">${mn} 2027 – தேய்பிறை நாட்கள், நல்ல நேரம், சந்திராஷ்டமம் உட்பட முழு விவரம் →</a></p>` : '') + '</section>';
  }).join('');

  const counts = MONTHS_TA.map((mn, i) => byMonth[i] ? mn + ' ' + byMonth[i].map(r => r.day).join(', ') : null).filter(Boolean);
  const share = '💍 *2027 திருமண முகூர்த்த நாட்கள் (வளர்பிறை)*\n\n' + counts.join('\n') + '\n\nமுழு விவரம் 👇\n' + url;

  const most = Math.max(...Object.values(byMonth).map(l => l.length));
  const faq = [
    ['2027-இல் எத்தனை வளர்பிறை முகூர்த்த நாட்கள் உள்ளன?', `2027-இல் மொத்தம் ${rows.length} வளர்பிறை சுப முகூர்த்த நாட்கள் உள்ளன. அதிகபட்சமாக ${MONTHS_TA.filter((mn, i) => (byMonth[i] || []).length === most).join(', ')} மாதத்தில் ${most} நாட்கள் உள்ளன.`],
    ['எந்த மாதங்களில் திருமணம் நடத்துவதில்லை?', 'தமிழ் மரபில் ஆடி, புரட்டாசி, மார்கழி மாதங்களில் பொதுவாகத் திருமணங்கள் நடத்தப்படுவதில்லை. 2027 ஆகஸ்ட், அக்டோபர் மாதங்களில் வளர்பிறை முகூர்த்த நாட்கள் இல்லை; ஆகஸ்டில் ஆடி முடிந்த பின் ஆகஸ்ட் 20, 29, அக்டோபரில் புரட்டாசி முடிந்த பின் அக்டோபர் 20, 22, 27, 28 ஆகிய தேய்பிறை முகூர்த்தங்கள் உள்ளன.'],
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
  <p class="pc-note">தேதிகள் தமிழ்ப் பஞ்சாங்கக் காலண்டர்களில் வெளியிடப்பட்டவை; திதி, நட்சத்திரம், தமிழ்த் தேதி சென்னைக்குத் திருக்கணித முறையில்; ஆவணி மாதத் தேதிகள் வாக்கியக் காலண்டரில் ஒரு நாள் குறைவாக இருக்கும் (ஆவணி 1: திருக்கணிதம் ஆகஸ்ட் 17, வாக்கியம் ஆகஸ்ட் 18). ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப மாறுபடலாம் – இறுதி முடிவுக்கு ஜோதிடரை அணுகவும். தேய்பிறை முகூர்த்த நாட்கள் ${MU_MONTHS.BUILT.map(m => `<a href="${MU_MONTHS.SLUG[m - 1]}/">${MONTHS_TA[m - 1]}</a>`).join(', ')} மாதப் பக்கங்களில் உள்ளன${MU_MONTHS.BUILT.length < 11 ? '; மற்ற மாதங்கள் விரைவில் சேர்க்கப்படும்' : ''}.</p>
</article>`;
  return layout({ prefix, title: '2027 திருமண முகூர்த்த நாட்கள் – மாதவாரியாக முழு பட்டியல் | Muhurtham Dates 2027',
    desc: `✓ 2027-இன் ${rows.length} வளர்பிறை சுப முகூர்த்த நாட்கள் ✓ தமிழ்த் தேதி, கிழமை, திதி, நட்சத்திரத்துடன் ✓ ஒரே கிளிக்கில் WhatsApp-இல் குடும்பத்துடன் பகிரலாம். இலவசம். Tamil marriage muhurtham dates 2027.`,
    canonical: url, body, schema });
}

// ---------- Rasi porutham pages (/rasi/ hub + /rasi/<slug>/) ----------
// Pages are published in batches (seo-plan tasks 1–3): raise RASI_BUILT to 12 for the last batch.
const RASI_BUILT = 12;
const RASI_SLUGS = P.RASIS.map(r => r.en.toLowerCase());
const rasiBuilt = id => id <= RASI_BUILT;
const ST_HTML = {
  uthamam: '<span class="yes">✔ உத்தமம்</span>',
  madhyamam: '<span style="color:var(--mid);font-weight:800">◐ மத்திமம்</span>',
  none: '<span class="no">✘ இல்லை</span>'
};
const ST_PTS = { uthamam: 1, madhyamam: 0.6, none: 0 };

// stars (with padas) that fall in a rasi
function starsInRasi(rasi) {
  const out = [];
  P.STARS.forEach(s => {
    const padas = [1, 2, 3, 4].filter(p => P.rasiFor(s.id, p) === rasi);
    if (padas.length) out.push({ s, padas });
  });
  return out;
}
const padaText = ps => ps.length === 4 ? 'நான்கு பாதங்களும்' : ps.length === 1 ? ps[0] + 'ஆம் பாதம்' : ps[0] + '–' + ps[ps.length - 1] + ' பாதங்கள்';

// rasi-only poruthams (rasi, adhipathi, vasiyam) between bride rasi and groom rasi, from the engine
function rasiPair(bRasi, gRasi) {
  const bStar = starsInRasi(bRasi)[0].s.id;
  const gStar = starsInRasi(gRasi).map(x => x.s.id).find(id => id !== bStar);
  const it = P.match({ star: bStar, rasi: bRasi }, { star: gStar, rasi: gRasi }).items;
  const rasi = it[5].status, adhi = it[6].status, vas = it[7].status;
  const count = [rasi, adhi, vas].filter(x => x !== 'none').length;
  const pts = Math.round((10 * ST_PTS[rasi] + 8 * ST_PTS[adhi] + 6 * ST_PTS[vas]) / 24 * 100);
  return { rasi, adhi, vas, count, pts, good: rasi === 'uthamam' && adhi !== 'none' };
}
const countLabel = c => ({ 1: 'ஒரே ராசி', 7: '7ஆம் ராசி (சமசப்தமம்)', 6: '6ஆம் ராசி', 8: '8ஆம் ராசி (அஷ்டமம்)' }[c] || c + 'ஆம் ராசி');

function rasiLink(prefix, id, cls) {
  const r = R(id);
  return rasiBuilt(id) ? `<a${cls ? ` class="${cls}"` : ''} href="${prefix}rasi/${RASI_SLUGS[id - 1]}/">${r.ta}</a>` : r.ta;
}

function rasiPairTable(prefix, rasi, asBride) {
  return `<div class="tt-wrap"><table class="tt"><thead><tr><th>${asBride ? 'மணமகன்' : 'மணமகள்'} ராசி</th><th>எத்தனையாவது</th><th>ராசிப் பொருத்தம்</th><th>அதிபதிப் பொருத்தம்</th><th>வசியம்</th></tr></thead><tbody>` +
    P.RASIS.map(o => {
      const x = asBride ? rasiPair(rasi, o.id) : rasiPair(o.id, rasi);
      const c = asBride ? ((o.id - rasi + 12) % 12) + 1 : ((rasi - o.id + 12) % 12) + 1;
      return `<tr class="${x.good ? 'great' : ''}"><td>${rasiLink(prefix, o.id)} <small>${o.en}</small></td><td>${countLabel(c)}</td><td>${ST_HTML[x.rasi]}</td><td>${ST_HTML[x.adhi]}</td><td>${ST_HTML[x.vas]}</td></tr>`;
    }).join('') + '</tbody></table></div>';
}

// best star combinations when one partner is in this rasi (rajju & vedhai must be ok)
function rasiStarCombos(rasi, asBride, limit) {
  const rows = [];
  starsInRasi(rasi).forEach(({ s }) => P.STARS.forEach(o => P.rasisForStar(o.id).forEach(or => {
    const me = { star: s.id, rasi }, other = { star: o.id, rasi: or };
    const res = asBride ? P.match(me, other) : P.match(other, me);
    if (res.rajjuOk && res.vedhaiOk) rows.push({ s, o, or, res });
  })));
  return rows.sort((a, b) => b.res.score - a.res.score || b.res.matched - a.res.matched).slice(0, limit);
}

function comboTable(prefix, rasi, asBride, rows) {
  return `<div class="tt-wrap"><table class="tt"><thead><tr><th>${asBride ? 'பெண்' : 'ஆண்'} (${R(rasi).ta})</th><th>${asBride ? 'மணமகன்' : 'மணமகள்'} நட்சத்திரம்</th><th>ராசி</th><th>மதிப்பெண்</th><th>பொருத்தம்</th><th></th></tr></thead><tbody>` +
    rows.map(r => {
      const q = asBride ? `b=${r.s.id}.${rasi}&g=${r.o.id}.${r.or}` : `b=${r.o.id}.${r.or}&g=${r.s.id}.${rasi}`;
      return `<tr class="${r.res.score >= 75 ? 'great' : ''}"><td><a href="${prefix}natchathiram/${SLUGS[r.s.id - 1]}/">${r.s.ta}</a></td><td><a href="${prefix}natchathiram/${SLUGS[r.o.id - 1]}/">${r.o.ta}</a></td><td>${R(r.or).ta}</td>` +
        `<td class="sc"><b>${r.res.score}</b><span class="bar" style="width:${Math.round(r.res.score * 0.6)}px"></span></td><td>${r.res.matched}/10</td>` +
        `<td><a class="mini-btn" href="${prefix}?${q}#result">விவரம் →</a></td></tr>`;
    }).join('') + '</tbody></table></div>';
}

function rasiChips(prefix, current) {
  return '<div class="star-chips">' + P.RASIS.filter(r => rasiBuilt(r.id)).map(r =>
    `<a href="${prefix}rasi/${RASI_SLUGS[r.id - 1]}/"${r.id === current ? ' aria-current="page"' : ''}>${r.ta}</a>`).join('') + '</div>';
}

function faqHtml(faq) {
  return `<h2 class="sp-h">அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>
  <div class="faq">${faq.map(([q, a]) => `<details><summary>${q}</summary><p>${a}</p></details>`).join('')}</div>`;
}
function faqSchema(faq) {
  return { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) };
}
function crumbSchema(items) {
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })) };
}

function rasiPage(rasi) {
  const r = R(rasi), slug = RASI_SLUGS[rasi - 1], prefix = '../../';
  const url = `${SITE}/rasi/${slug}/`;
  const lord = P.PLANETS[r.lord];
  const stars = starsInRasi(rasi);
  const starsText = stars.map(x => `${x.s.ta} (${padaText(x.padas)})`).join(', ');
  const forBride = P.RASIS.map(o => ({ o, x: rasiPair(rasi, o.id) }));
  const forGroom = P.RASIS.map(o => ({ o, x: rasiPair(o.id, rasi) }));
  const goodB = forBride.filter(y => y.x.good).map(y => y.o.ta);
  const goodG = forGroom.filter(y => y.x.good).map(y => y.o.ta);
  const noneB = forBride.filter(y => y.x.rasi === 'none').map(y => y.o.ta);
  const vasya = forBride.filter(y => y.x.vas === 'uthamam').map(y => y.o.ta);
  const sameR = rasiPair(rasi, rasi);
  const eighth = ((rasi + 6) % 12) + 1, ei = rasiPair(rasi, eighth);
  const seventh = ((rasi + 5) % 12) + 1, se = rasiPair(rasi, seventh);
  const combosB = rasiStarCombos(rasi, true, 15), combosG = rasiStarCombos(rasi, false, 15);
  const topNames = rows => { const seen = new Set(); return rows.filter(x => { const k = x.o.id + '.' + x.or; return !seen.has(k) && seen.add(k); }).slice(0, 5).map(x => `${x.o.ta} (${R(x.or).ta})`); };
  // same-star case inside this rasi: rasi porutham becomes madhyamam per engine
  const sameStarRasi = P.match({ star: stars[0].s.id, rasi }, { star: stars[0].s.id, rasi }).items[5].status;

  const title = `${r.ta} ராசி திருமணப் பொருத்தம் – பொருந்தும் ராசிகள் | ${r.en} Rasi Porutham`;
  const desc = `✓ ${r.ta} ராசிக்குப் பொருந்தும் & பொருந்தாத ராசிகள் ✓ அதிபதி ${lord.ta}, சிறந்த நட்சத்திர ஜோடிகள் – முழு விவரம் தமிழில் ✓ இலவசமாக 10 பொருத்தமும் பாருங்கள். ${r.en} rasi porutham.`;

  const faq = [
    [`${r.ta} ராசிப் பெண்ணுக்கு எந்த ராசி ஆண் பொருந்தும்?`, `ராசிப் பொருத்தம் உத்தமமாகவும் அதிபதிப் பொருத்தம் சரியாகவும் உள்ள ஆண் ராசிகள்: ${goodB.join(', ') || '–'}. ஆனால் இறுதி முடிவுக்கு இருவரின் நட்சத்திரத்தையும் கொண்டு ரஜ்ஜு, வேதை உட்பட 10 பொருத்தங்களையும் பார்க்க வேண்டும்.`],
    [`${r.ta} ராசி ஆணுக்கு எந்த ராசி பெண் பொருந்தும்?`, `ராசி அளவில் சிறந்தவை: ${goodG.join(', ') || '–'} ராசிப் பெண்கள். நட்சத்திர அளவில் அதிக மதிப்பெண் பெறும் ஜோடிகள்: ${topNames(combosG).join(', ')}.`],
    [`${r.ta} ராசியில் எந்த நட்சத்திரங்கள் உள்ளன?`, `${r.ta} ராசியில் ${starsText} உள்ளன. ராசி அதிபதி ${lord.ta}.`],
    [`இருவருக்கும் ${r.ta} ராசி என்றால் திருமணம் செய்யலாமா?`, `ஒரே ராசி, வேறு வேறு நட்சத்திரம் என்றால் ராசிப் பொருத்தம் ${STATUS_TA(sameR.rasi)}; ஒரே நட்சத்திரமும் என்றால் ${STATUS_TA(sameStarRasi)}. அதிபதி ஒன்றே (${lord.ta}) என்பதால் அதிபதிப் பொருத்தம் ${STATUS_TA(sameR.adhi)}. நட்சத்திரங்களின் ரஜ்ஜு வேறுபட வேண்டும் என்பதைத் தனியாகச் சரிபார்க்கவும்.`],
    [`${r.ta} ராசிப் பெண்ணுக்கு 8ஆம் ராசியான ${R(eighth).ta} பொருந்துமா?`, `பெண் ராசியிலிருந்து 8ஆம் ராசி (அஷ்டமம்) பொதுவாக விலக்கப்படுகிறது; இரு ராசிகளுக்கும் ஒரே அதிபதி என்றால் மட்டும் மத்திமமாகக் கொள்ளப்படும். ${r.ta} – ${R(eighth).ta}: ராசிப் பொருத்தம் ${STATUS_TA(ei.rasi)}. 7ஆம் ராசியான ${R(seventh).ta} (சமசப்தமம்) ${STATUS_TA(se.rasi)}.`]
  ];
  const schema = [
    crumbSchema([[BRAND, SITE + '/'], ['ராசிப் பொருத்தம்', SITE + '/rasi/'], [r.ta + ' ராசி', url]]),
    faqSchema(faq)
  ];
  const builtList = P.RASIS.filter(x => rasiBuilt(x.id)).map(x => x.id);
  const idx = builtList.indexOf(rasi);
  const prev = builtList[(idx - 1 + builtList.length) % builtList.length], next = builtList[(idx + 1) % builtList.length];

  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}rasi/">ராசிப் பொருத்தம்</a> › ${r.ta}</nav>
<article class="star-page">
  <h1 class="sp-title">${r.ta} ராசி – திருமணப் பொருத்தம்<small>${r.en} (${r.west}) Rasi Porutham</small></h1>
  <p class="sp-lead">${r.ta} 12 ராசிகளில் ${rasi}வது ராசி; அதிபதி <b>${lord.ta}</b>. இதில் ${starsText} அடங்கும். ${r.ta} ராசிக்காரர்களுக்கு எந்த ராசிகள் பொருந்தும், எவை பொருந்தாது என்பதைக் கீழே ராசிப் பொருத்தம், ராசி அதிபதிப் பொருத்தம், வசியப் பொருத்தம் ஆகிய மூன்றின்படி பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>ராசி எண்</span><b>${rasi} / 12</b></div>
    <div><span>அதிபதி</span><b>${lord.ta} <small>${lord.en}</small></b></div>
    <div><span>நட்சத்திரங்கள்</span><b>${stars.map(x => x.s.ta).join(', ')}</b></div>
    <div><span>பெண்ணுக்கு வசிய ராசி</span><b>${vasya.join(', ') || '–'}</b></div>
    <div><span>பெண்ணுக்கு சிறந்த ஆண் ராசிகள்</span><b>${goodB.join(', ') || '–'}</b></div>
    <div><span>ஆணுக்கு சிறந்த பெண் ராசிகள்</span><b>${goodG.join(', ') || '–'}</b></div>
    <div><span>சந்திராஷ்டமம்</span><b><a href="${prefix}chandrashtamam/#${slug}">சந்திரன் ${R(eighth).ta} ராசியில் – 2027 நாட்கள் →</a></b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்குப் பொருத்தம் பார்க்க</b><br><span>ராசி மட்டும் போதாது – இருவரின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">${r.ta} ராசியில் உள்ள நட்சத்திரங்கள்</h2>
  <div class="hub-grid">${stars.map(x => `<a class="hub-card" href="${prefix}natchathiram/${SLUGS[x.s.id - 1]}/"><span class="g-num">${x.s.id}</span><b>${x.s.ta}</b><small>${x.s.en}</small><span>${padaText(x.padas)} · ${P.RAJJU_NAME[P.rajjuOf(x.s.id)].ta}</span></a>`).join('')}</div>

  <h2 class="sp-h">${r.ta} ராசிப் பெண்ணுக்கு – ஆண் ராசி வாரியாக</h2>
  <p class="muted-note">பெண் ராசியிலிருந்து ஆண் ராசி எத்தனையாவது என்று எண்ணி கணக்கிடப்பட்டது. ✔ உத்தமம் · ◐ மத்திமம் · ✘ பொருத்தம் இல்லை. விதிகள்: <a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம்</a> · <a href="${prefix}porutham/rasi-athipathi/">அதிபதிப் பொருத்தம்</a></p>
  ${rasiPairTable(prefix, rasi, true)}

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">${r.ta} ராசி ஆணுக்கு – பெண் ராசி வாரியாக</h2>
  <p class="muted-note">இங்கு மற்ற ராசி பெண்ணுடையது; எண்ணிக்கை அவளின் ராசியிலிருந்து ${r.ta} வரை.</p>
  ${rasiPairTable(prefix, rasi, false)}

  <h2 class="sp-h">${r.ta} ராசிப் பெண்ணுக்கு சிறந்த நட்சத்திர ஜோடிகள்</h2>
  <p class="muted-note">10 பொருத்தங்களின்படி; ரஜ்ஜு, வேதை இரண்டும் சரியானவை மட்டும் (முதல் 15).</p>
  ${comboTable(prefix, rasi, true, combosB)}

  <h2 class="sp-h">${r.ta} ராசி ஆணுக்கு சிறந்த நட்சத்திர ஜோடிகள்</h2>
  <p class="muted-note">10 பொருத்தங்களின்படி; ரஜ்ஜு, வேதை இரண்டும் சரியானவை மட்டும் (முதல் 15).</p>
  ${comboTable(prefix, rasi, false, combosG)}

  <h2 class="sp-h">${r.ta} ராசிப் பெண்ணுக்கு ராசிப் பொருத்தம் இல்லாதவை</h2>
  <div class="avoid">
    <div><h3>ராசிப் பொருத்தம் இல்லை</h3><p>${noneB.join(', ') || '–'}</p><small>பெண் ராசியிலிருந்து 2 முதல் 6 வரையிலான ராசிகள், அதிபதி வேறான 8ஆம் ராசி ஆகியவை ராசிப் பொருத்தம் இல்லாதவையாகக் கொள்ளப்படுகின்றன.</small></div>
    <div><h3>நினைவில் கொள்ள</h3><p>ராசி பொருந்தினாலும் ரஜ்ஜு இல்லையெனில் விலக்கு</p><small>ரஜ்ஜு, வேதை இரண்டும் நட்சத்திரத்தைப் பொறுத்தவை – அவை இல்லாத ஜோடி பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை. <a href="${prefix}porutham/rajju/">ரஜ்ஜு அட்டவணை →</a></small></div>
  </div>

  ${faqHtml(faq)}

  <div class="sp-nav"><a href="${prefix}rasi/${RASI_SLUGS[prev - 1]}/">← ${R(prev).ta}</a><a href="${prefix}rasi/${RASI_SLUGS[next - 1]}/">${R(next).ta} →</a></div>
  <h2 class="sp-h">மற்ற ராசிகள்</h2>
  ${rasiChips(prefix, rasi)}
  <p class="star-link"><a href="${prefix}natchathiram/">27 நட்சத்திரப் பொருத்தம் பட்டியல் →</a></p>
</article>`;
  return layout({ prefix, title, desc, canonical: url, body, schema });
}
function STATUS_TA(s) { return { uthamam: 'உத்தமம்', madhyamam: 'மத்திமம்', none: 'இல்லை' }[s]; }

function rasiHubPage() {
  const prefix = '../', url = SITE + '/rasi/';
  const cards = P.RASIS.map(r => {
    const inner = `<span class="g-num">${r.id}</span><b>${r.ta}</b><small>${r.en} · ${r.west}</small><span>அதிபதி ${P.PLANETS[r.lord].ta} · ${starsInRasi(r.id).map(x => x.s.ta).join(', ')}</span>`;
    return rasiBuilt(r.id) ? `<a class="hub-card" href="${prefix}rasi/${RASI_SLUGS[r.id - 1]}/">${inner}</a>` : `<div class="hub-card" style="opacity:.6">${inner}</div>`;
  }).join('');
  const matrix = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ↓ / ஆண் →</th>${P.RASIS.map(r => `<th>${r.ta}</th>`).join('')}</tr></thead><tbody>` +
    P.RASIS.map(b => `<tr><td>${rasiLink(prefix, b.id)}</td>` + P.RASIS.map(g => {
      const x = rasiPair(b.id, g.id);
      return `<td class="${x.good ? 'yes' : x.rasi === 'none' ? 'no' : ''}" title="ராசி ${STATUS_TA(x.rasi)}, அதிபதி ${STATUS_TA(x.adhi)}, வசியம் ${STATUS_TA(x.vas)}">${x.count}/3</td>`;
    }).join('') + '</tr>').join('') + '</tbody></table></div>';
  const faq = [
    ['ராசிப் பொருத்தம் எப்படிக் கணக்கிடப்படுகிறது?', 'பெண்ணின் ராசியிலிருந்து ஆணின் ராசி எத்தனையாவது என்று எண்ணப்படுகிறது. ஒரே ராசி (நட்சத்திரம் வேறு), 7, 9, 10, 11ஆம் ராசிகள் உத்தமம்; 12ஆம் ராசி மத்திமம்; 2 முதல் 6 வரை பொருத்தம் இல்லை; 8ஆம் ராசி இரண்டுக்கும் ஒரே அதிபதி என்றால் மட்டும் மத்திமம்.'],
    ['ராசி அதிபதிப் பொருத்தம் என்றால் என்ன?', 'இருவரின் ராசி அதிபதி கிரகங்களுக்கு இடையிலான நட்பு, சமம், பகை உறவைப் பார்ப்பது. ஒரே அதிபதி அல்லது இருவரும் நட்பு என்றால் உத்தமம்; ஒருபக்க நட்பு/சமம் என்றால் மத்திமம்; பகை என்றால் பொருத்தம் இல்லை.'],
    ['ராசிப் பொருத்தம் மட்டும் இருந்தால் போதுமா?', 'போதாது. திருமணப் பொருத்தத்தில் 10 பொருத்தங்கள் பார்க்கப்படுகின்றன; அவற்றில் ரஜ்ஜு, வேதை இரண்டும் நட்சத்திரத்தைப் பொறுத்தவை, மிக முக்கியமானவை. ஆகவே இருவரின் நட்சத்திரம் கொண்டு முழுப் பொருத்தம் பார்க்கவும்.'],
    ['என் ராசி, நட்சத்திரம் தெரியாவிட்டால் என்ன செய்வது?', 'முகப்புப் பக்கத்தில் பிறந்த தேதி, நேரம், ஊர் கொடுத்தால் சந்திரன் நிலையைக் கணக்கிட்டு நட்சத்திரம், பாதம், ராசி தானாகக் கண்டறியப்படும்.']
  ];
  const schema = [
    crumbSchema([[BRAND, SITE + '/'], ['ராசிப் பொருத்தம்', url]]),
    faqSchema(faq),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '12 ராசிப் பொருத்தம்', url,
      hasPart: P.RASIS.filter(r => rasiBuilt(r.id)).map(r => ({ '@type': 'WebPage', name: r.ta + ' ராசி பொருத்தம்', url: `${SITE}/rasi/${RASI_SLUGS[r.id - 1]}/` })) }
  ];
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › ராசிப் பொருத்தம்</nav>
<article class="star-page">
  <h1 class="sp-title">12 ராசிப் பொருத்தம் – திருமணத்திற்கு<small>Rasi Porutham Chart for Marriage in Tamil</small></h1>
  <p class="sp-lead">மேஷம் முதல் மீனம் வரை ஒவ்வொரு ராசிக்கும் எந்த ராசிகள் பொருந்தும் என்பதை ராசிப் பொருத்தம், ராசி அதிபதிப் பொருத்தம், வசியப் பொருத்தம் ஆகிய மூன்றின்படி இங்கே பார்க்கலாம். உங்கள் ராசியைத் தொட்டால் முழு விவரமும் சிறந்த நட்சத்திர ஜோடிகளும் கிடைக்கும்.</p>
  <div class="hub-grid">${cards}</div>
  <div class="sp-cta"><div><b>இருவரின் நட்சத்திரமும் தெரியுமா?</b><br><span>ராசியுடன் ரஜ்ஜு, வேதை உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
  <h2 class="sp-h">ராசிப் பொருத்த அட்டவணை (12 × 12)</h2>
  <p class="muted-note">ஒவ்வொரு கட்டத்திலும்: ராசி, அதிபதி, வசியம் – மூன்றில் எத்தனை பொருந்துகின்றன. பச்சை = ராசி உத்தமம் + அதிபதி சரி; சிவப்பு = ராசிப் பொருத்தம் இல்லை.</p>
  ${matrix}
  <div class="ad-slot" data-place="in_guide"></div>
  <h2 class="sp-h">ராசி சார்ந்த மூன்று பொருத்தங்கள்</h2>
  <div class="sp-facts">${['rasi', 'adhipathi', 'vasiyam'].map(k => { const sl = { rasi: 'rasi-porutham', adhipathi: 'rasi-athipathi', vasiyam: 'vasiyam' }[k]; return `<div><span>${sl ? `<a href="${prefix}porutham/${sl}/">${P.INFO[k].ta} – விளக்கம் →</a>` : P.INFO[k].ta}</span><b>${P.INFO[k].about}</b></div>`; }).join('')}</div>
  ${faqHtml(faq)}
  <p class="star-link"><a href="${prefix}natchathiram/">27 நட்சத்திரப் பொருத்தம் பட்டியல் →</a></p>
</article>`;
  return layout({ prefix, title: '12 ராசிப் பொருத்தம் அட்டவணை – உங்கள் ராசிக்கு எந்த ராசி பொருந்தும்? | Rasi Porutham Chart',
    desc: '✓ மேஷம் முதல் மீனம் வரை 12 ராசிகளுக்கும் திருமணப் பொருத்தம் ✓ 12×12 அட்டவணை, அதிபதி, வசியம் முழு விவரம் தமிழில் ✓ முற்றிலும் இலவசம். Rasi porutham chart in Tamil.',
    canonical: url, body, schema });
}

// ---------- Porutham guide: /porutham/rajju/ (all facts from porutham.js) ----------
const RAJJU_ORDER = ['siras', 'kanda', 'nabhi', 'kati', 'pada'];
const RAJJU_PART = { siras: 'தலை', kanda: 'கழுத்து', nabhi: 'வயிறு (நாபி)', kati: 'தொடை (இடுப்பு)', pada: 'பாதம்' };
function rajjuPage() {
  const prefix = '../../', url = SITE + '/porutham/rajju/';
  const groups = {};
  P.STARS.forEach(s => (groups[P.rajjuOf(s.id)] = groups[P.rajjuOf(s.id)] || []).push(s));
  const starLink = s => `<a href="${prefix}natchathiram/${SLUGS[s.id - 1]}/">${s.ta}</a>`;
  const names = k => groups[k].map(s => s.ta).join(', ');
  // share of all ordered star pairs (27 × 27) that fall in the same rajju – computed with the engine
  let same = 0;
  P.STARS.forEach(a => P.STARS.forEach(b => { if (P.match({ star: a.id, rasi: P.rasisForStar(a.id)[0] }, { star: b.id, rasi: P.rasisForStar(b.id)[0] }).items[8].status === 'none') same++; }));
  const pct = Math.round(same / 729 * 100);
  const info = P.INFO.rajju;
  // example pairs straight from the engine
  const ex = (b, g) => { const r = P.match({ star: b, rasi: P.rasisForStar(b)[0] }, { star: g, rasi: P.rasisForStar(g)[0] }); return { r, q: `b=${b}.${P.rasisForStar(b)[0]}&g=${g}.${P.rasisForStar(g)[0]}` }; };
  const examples = [[4, 13], [4, 12], [5, 23], [1, 2]].map(([b, g]) => ({ b, g, ...ex(b, g) }));

  const cards = RAJJU_ORDER.map(k => `<div><h3>${P.RAJJU_NAME[k].ta} <small>${P.RAJJU_NAME[k].en}</small></h3><p>${groups[k].map(starLink).join(', ')}</p><small>உடல் பகுதி: ${RAJJU_PART[k]} · ஒரே ரஜ்ஜு என்றால்: ${P.RAJJU_NAME[k].eff}.</small></div>`).join('');
  const table = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>நட்சத்திரம்</th><th>ரஜ்ஜு</th><th>ஒரே ரஜ்ஜு (தவிர்க்க வேண்டியவை)</th></tr></thead><tbody>` +
    P.STARS.map(s => { const k = P.rajjuOf(s.id); return `<tr><td>${s.id}</td><td>${starLink(s)} <small>${s.en}</small></td><td>${P.RAJJU_NAME[k].ta}</td><td>${groups[k].filter(o => o.id !== s.id).map(o => o.ta).join(', ')}</td></tr>`; }).join('') +
    '</tbody></table></div>';
  const seq = P.STARS.slice(0, 9).map(s => P.RAJJU_NAME[P.rajjuOf(s.id)].ta.split(' ')[0]).join(' → ');
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>ரஜ்ஜு</th><th>மதிப்பெண்</th><th></th></tr></thead><tbody>` +
    examples.map(e => `<tr><td>${S(e.b).ta}</td><td>${S(e.g).ta}</td><td>${e.r.rajjuOk ? '<span class="yes">✔ வெவ்வேறு ரஜ்ஜு</span>' : '<span class="no">✘ ஒரே ரஜ்ஜு</span>'}<br><small>${P.RAJJU_NAME[e.r.items[8].rajjuB].ta} / ${P.RAJJU_NAME[e.r.items[8].rajjuG].ta}</small></td><td class="sc"><b>${e.r.score}</b></td><td><a class="mini-btn" href="${prefix}?${e.q}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';

  const faq = [
    ['ரஜ்ஜு பொருத்தம் என்றால் என்ன?', `27 நட்சத்திரங்களும் தலை, கழுத்து, வயிறு, தொடை, பாதம் என ஐந்து ரஜ்ஜுகளாகப் பிரிக்கப்பட்டுள்ளன. மணமகன், மணமகள் இருவரின் நட்சத்திரமும் வெவ்வேறு ரஜ்ஜுவில் இருந்தால் ரஜ்ஜு பொருத்தம் உண்டு; ஒரே ரஜ்ஜு என்றால் பொருத்தம் இல்லை. இது ${info.about.replace(' – மிக முக்கியமானது', '')} பற்றியது என்பதால் 10 பொருத்தங்களில் மிக முக்கியமானதாகக் கருதப்படுகிறது.`],
    ['ரஜ்ஜு பொருத்தம் இல்லாமல் திருமணம் செய்யலாமா?', 'பாரம்பரியமாக ரஜ்ஜு பொருத்தம் இல்லாதபோது மற்ற பொருத்தங்கள் இருந்தாலும் திருமணம் செய்வது வழக்கமில்லை. சில ஜோதிடர்கள் சில விதிவிலக்குகளைக் கூறுவதுண்டு – அதனால் முழு ஜாதகத்தை அனுபவமுள்ள ஜோதிடரிடம் காட்டி முடிவு செய்யவும்.'],
    ['சிரசு ரஜ்ஜு நட்சத்திரங்கள் எவை?', `${names('siras')} ஆகிய மூன்று நட்சத்திரங்கள் சிரசு (தலை) ரஜ்ஜு. மற்ற நான்கு ரஜ்ஜுகளிலும் தலா ஆறு நட்சத்திரங்கள் உள்ளன.`],
    ['இருவருக்கும் ஒரே நட்சத்திரம் என்றால் ரஜ்ஜு பொருத்தம் உண்டா?', 'ஒரே நட்சத்திரம் என்றால் இருவரும் தானாகவே ஒரே ரஜ்ஜுவில் வருவார்கள்; ஆகவே ரஜ்ஜு பொருத்தம் இல்லை. ஏக நட்சத்திர விதிகள் தனியாகப் பார்க்கப்படுவதால், ஜோதிடரின் ஆலோசனை அவசியம்.'],
    ['என் நட்சத்திரம் எந்த ரஜ்ஜு என்று எப்படித் தெரிந்துகொள்வது?', 'மேலுள்ள அட்டவணையில் உங்கள் நட்சத்திரத்தைப் பாருங்கள். நட்சத்திரம் தெரியாவிட்டால், முகப்புப் பக்கத்தில் பிறந்த தேதி, நேரம், ஊர் கொடுத்தால் நட்சத்திரமும் ரஜ்ஜுவும் தானாகக் கணக்கிடப்படும்.']
  ];
  const schema = [hubCrumbSchema('ரஜ்ஜு பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'ரஜ்ஜு பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">ரஜ்ஜு பொருத்தம் – 27 நட்சத்திரங்களின் ரஜ்ஜு அட்டவணை<small>Rajju Porutham Chart in Tamil</small></h1>
  <p class="sp-lead">திருமணப் பொருத்தத்தில் பார்க்கப்படும் 10 பொருத்தங்களில் <b>ரஜ்ஜு பொருத்தம்</b> மிக முக்கியமானது; இது ${info.about.split(' – ')[0]} பற்றியது. இருவரின் நட்சத்திரமும் ஒரே ரஜ்ஜுவில் இருக்கக் கூடாது என்பதே அடிப்படை விதி. உங்கள் நட்சத்திரம் எந்த ரஜ்ஜு, எந்த நட்சத்திரங்களைத் தவிர்க்க வேண்டும் என்பதைக் கீழே பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>ரஜ்ஜு வகைகள்</span><b>5 (சிரசு, கண்டம், நாபி, தொடை, பாதம்)</b></div>
    <div><span>பொருத்தம் உண்டு</span><b>இருவரும் வெவ்வேறு ரஜ்ஜு</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>இருவரும் ஒரே ரஜ்ஜு</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${WEIGHTS_RAJJU} / 100 (அதிகபட்சம்)</b></div>
    <div><span>ஒரே ரஜ்ஜு வாய்ப்பு</span><b>சுமார் ${pct}% நட்சத்திர ஜோடிகள்</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு ரஜ்ஜு உள்ளதா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து ரஜ்ஜு, வேதை உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">ஐந்து ரஜ்ஜுகளும் அவற்றின் நட்சத்திரங்களும்</h2>
  <p class="muted-note">நட்சத்திரத்தைத் தொட்டால் அதன் முழுப் பொருத்தப் பட்டியல் கிடைக்கும்.</p>
  <div class="avoid">${cards}</div>

  <h2 class="sp-h">ரஜ்ஜு எப்படி அமைகிறது?</h2>
  <p>அசுவினி முதல் ஆயில்யம் வரையிலான முதல் ஒன்பது நட்சத்திரங்கள் இந்த வரிசையில் வருகின்றன: <b>${seq}</b>. அதாவது பாதத்திலிருந்து தலை வரை ஏறி, மீண்டும் பாதம் வரை இறங்குகிறது. இதே ஒன்பது வரிசை மகம் முதல் கேட்டை வரையிலும், மூலம் முதல் ரேவதி வரையிலும் மீண்டும் வருகிறது. இதனால் சிரசு ரஜ்ஜுவில் மூன்று நட்சத்திரங்களும் மற்ற நான்கு ரஜ்ஜுகளில் தலா ஆறு நட்சத்திரங்களும் உள்ளன.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">27 நட்சத்திரங்களின் ரஜ்ஜு அட்டவணை</h2>
  <p class="muted-note">நான்காவது நெடுவரிசையில் உள்ள நட்சத்திரங்களுடன் ரஜ்ஜு பொருத்தம் இல்லை.</p>
  ${table}

  <h2 class="sp-h">உதாரண ஜோடிகள்</h2>
  <p class="muted-note">எங்கள் பொருத்தக் கணிப்பான் தந்த முடிவுகள்; "விவரம்" அழுத்தினால் 10 பொருத்தமும் தெரியும்.</p>
  ${exTable}
  <p>ரஜ்ஜு இல்லாத ஜோடிக்கு மற்ற பொருத்தங்கள் அதிகம் இருந்தாலும், எங்கள் கணிப்பான் "ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை" என்றே முடிவு கூறும். இது தமிழ்நாட்டில் பரவலாகப் பின்பற்றப்படும் வழக்கத்தைப் பின்பற்றியது; ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப ஜோதிடர்கள் மாறுபடலாம். இருவருக்கும் ஒரே நட்சத்திரம் என்றால் ரஜ்ஜு எப்போதும் ஒன்றாகும் – அதைப் பற்றிய முழு விளக்கம்: <a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம் செய்யலாமா?</a></p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'rajju')}
</article>`;
  return layout({ prefix, title: 'ரஜ்ஜு பொருத்தம் என்றால் என்ன? 27 நட்சத்திர ரஜ்ஜு அட்டவணை | Rajju Porutham Chart',
    desc: '✓ சிரசு, கண்ட, நாபி, தொடை, பாத ரஜ்ஜு – எந்த நட்சத்திரம் எந்த ரஜ்ஜு ✓ உங்கள் நட்சத்திரத்துடன் ஒரே ரஜ்ஜு வரும் நட்சத்திரங்கள் ✓ முழு விளக்கம் தமிழில், இலவசம். Rajju porutham chart in Tamil.',
    canonical: url, body, schema });
}
const WEIGHTS_RAJJU = (() => { const it = P.match({ star: 1, rasi: 1 }, { star: 3, rasi: 1 }).items[8]; return it.weight; })();

// ---------- Porutham guides: /porutham/vedhai/ + /porutham/ganam/ (all facts from porutham.js) ----------
const GUIDES = [['dinam', 'தினப் பொருத்தம்'], ['ganam', 'கணப் பொருத்தம்'], ['mahendram', 'மகேந்திரப் பொருத்தம்'], ['stree-deergham', 'ஸ்திரீ தீர்க்கம்'], ['yoni', 'யோனிப் பொருத்தம்'], ['rasi-porutham', 'ராசிப் பொருத்தம்'], ['rasi-athipathi', 'ராசி அதிபதிப் பொருத்தம்'], ['vasiyam', 'வசியப் பொருத்தம்'], ['rajju', 'ரஜ்ஜு பொருத்தம்'], ['vedhai', 'வேதைப் பொருத்தம்']];
function guideLinks(prefix, current) {
  return '<h2 class="sp-h">மற்ற பொருத்த விளக்கங்கள்</h2><div class="star-chips">' + GUIDES.map(([k, t]) =>
    `<a href="${prefix}porutham/${k}/"${k === current ? ' aria-current="page"' : ''}>${t}</a>`).join('') +
    `<a href="${prefix}porutham/">10 பொருத்தங்கள் – அனைத்தும்</a><a href="${prefix}natchathiram/">27 நட்சத்திரப் பட்டியல்</a><a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a></div>`;
}
const r1 = id => P.rasisForStar(id)[0];
const pairRes = (b, g) => P.match({ star: b, rasi: r1(b) }, { star: g, rasi: r1(g) });
const pairQ = (b, g) => `b=${b}.${r1(b)}&g=${g}.${r1(g)}`;
const starA = (prefix, s) => `<a href="${prefix}natchathiram/${SLUGS[s.id - 1]}/">${s.ta}</a>`;
const ORDER_IDX = k => P.ORDER.indexOf(k);

function vedhaiPage() {
  const prefix = '../../', url = SITE + '/porutham/vedhai/', info = P.INFO.vedhai, vi = ORDER_IDX('vedhai');
  const W = pairRes(1, 2).items[vi].weight;
  const pairs = [];
  P.STARS.forEach(a => P.STARS.forEach(b => { if (a.id < b.id && pairRes(a.id, b.id).items[vi].status === 'none') pairs.push([a.id, b.id]); }));
  const vOf = id => pairs.filter(p => p.includes(id)).map(p => p[0] === id ? p[1] : p[0]);
  const multi = P.STARS.filter(s => vOf(s.id).length > 1);
  const bySum = {};
  pairs.forEach(p => { if (!multi.some(m => p.includes(m.id))) (bySum[p[0] + p[1]] = bySum[p[0] + p[1]] || []).push(p); });
  const sums = Object.keys(bySum).map(Number).sort((a, b) => a - b);
  const pct = Math.round(pairs.length * 2 / (27 * 26) * 100 * 10) / 10;

  const pairTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>நட்சத்திரம்</th><th>வேதை நட்சத்திரம்</th><th></th></tr></thead><tbody>` +
    pairs.map((p, i) => `<tr><td>${i + 1}</td><td>${starA(prefix, S(p[0]))} <small>${S(p[0]).en}</small></td><td>${starA(prefix, S(p[1]))} <small>${S(p[1]).en}</small></td><td><a class="mini-btn" href="${prefix}?${pairQ(p[0], p[1])}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>உங்கள் நட்சத்திரம்</th><th>தவிர்க்க வேண்டிய வேதை நட்சத்திரம்</th></tr></thead><tbody>` +
    P.STARS.map(s => `<tr><td>${s.id}</td><td>${starA(prefix, s)} <small>${s.en}</small></td><td>${vOf(s.id).map(o => S(o).ta).join(', ')}</td></tr>`).join('') +
    '</tbody></table></div>';
  const groupText = sums.map(sm => `<li><b>${bySum[sm].map(p => S(p[0]).ta + ' – ' + S(p[1]).ta).join(', ')}</b> (இரண்டு நட்சத்திர எண்களின் கூட்டுத்தொகை ${sm})</li>`).join('');
  const triangle = multi.map(s => s.ta).join(', ');

  // example: a vedhai pair whose other poruthams are many – engine decides the verdict
  const vRes = pairs.map(p => ({ p, r: pairRes(p[0], p[1]) })).sort((a, b) => b.r.matched - a.r.matched)[0];
  const ok = pairRes(4, 12);
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>வேதை</th><th>பொருத்தங்கள்</th><th>முடிவு</th><th></th></tr></thead><tbody>` +
    [[vRes.p[0], vRes.p[1], vRes.r], [4, 12, ok]].map(([b, g, r]) => `<tr><td>${S(b).ta}</td><td>${S(g).ta}</td><td>${r.vedhaiOk ? '<span class="yes">✔ இல்லை</span>' : '<span class="no">✘ உண்டு</span>'}</td><td>${r.matched}/10</td><td>${r.verdict.ta.split(' – ')[0]}</td><td><a class="mini-btn" href="${prefix}?${pairQ(b, g)}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';

  const faq = [
    ['வேதைப் பொருத்தம் என்றால் என்ன?', `சில நட்சத்திர ஜோடிகள் ஒன்றுக்கொன்று தடையாக (வேதையாக) இருப்பதாகப் பாரம்பரிய ஜோதிடம் கூறுகிறது. மணமகன், மணமகள் நட்சத்திரங்கள் அத்தகைய ஜோடியாக இல்லாவிட்டால் வேதைப் பொருத்தம் உண்டு. இது ${info.about} பற்றிய பொருத்தமாகக் கருதப்படுகிறது.`],
    ['மொத்தம் எத்தனை வேதை ஜோடிகள் உள்ளன?', `${pairs.length} ஜோடிகள். ஒவ்வொரு நட்சத்திரத்திற்கும் ஒரு வேதை நட்சத்திரம் உண்டு; ${triangle} ஆகிய மூன்றும் ஒன்றுக்கொன்று வேதை என்பதால் இவற்றுக்கு மட்டும் இரண்டு வேதை நட்சத்திரங்கள்.`],
    ['வேதை இருந்தால் மற்ற பொருத்தங்கள் இருந்தாலும் திருமணம் செய்யலாமா?', `ரஜ்ஜுவைப் போலவே வேதையும் கட்டாயம் பார்க்க வேண்டிய பொருத்தமாகக் கருதப்படுகிறது. அதனால் எங்கள் கணிப்பான் வேதை உள்ள ஜோடிக்கு மற்ற பொருத்தங்கள் எத்தனை இருந்தாலும் "${P.match({ star: vRes.p[0], rasi: r1(vRes.p[0]) }, { star: vRes.p[1], rasi: r1(vRes.p[1]) }).verdict.ta}" என்றே முடிவு கூறும். இறுதி முடிவுக்கு முழு ஜாதகத்தை ஜோதிடரிடம் காட்டவும்.`],
    ['மிருகசீரிடம் நட்சத்திரத்திற்கு வேதை நட்சத்திரங்கள் எவை?', `மிருகசீரிடத்திற்கு ${vOf(5).map(o => S(o).ta).join(', ')} ஆகிய இரண்டும் வேதை நட்சத்திரங்கள். அதேபோல சித்திரைக்கு ${vOf(14).map(o => S(o).ta).join(', ')}, அவிட்டத்திற்கு ${vOf(23).map(o => S(o).ta).join(', ')}.`],
    ['ஒரே நட்சத்திரம் என்றால் வேதை உண்டா?', 'இல்லை. வேதை இரண்டு வெவ்வேறு நட்சத்திரங்களுக்கு இடையேதான் பார்க்கப்படுகிறது; ஒரு நட்சத்திரம் தனக்குத்தானே வேதை ஆகாது. ஆனால் ஒரே நட்சத்திரம் என்றால் ரஜ்ஜு பொருத்தம் இருக்காது – அதற்கு ஏக நட்சத்திர விதிகளை ஜோதிடரிடம் கேட்கவும்.']
  ];
  const schema = [hubCrumbSchema('வேதைப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'வேதைப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">வேதைப் பொருத்தம் – 27 நட்சத்திரங்களின் வேதை அட்டவணை<small>Vedhai Porutham Chart in Tamil</small></h1>
  <p class="sp-lead">10 பொருத்தங்களில் ரஜ்ஜுவுக்கு அடுத்து கட்டாயமாகப் பார்க்கப்படுவது <b>வேதைப் பொருத்தம்</b>. சில நட்சத்திரங்கள் ஒன்றையொன்று பாதிப்பதாகக் கருதப்படுகின்றன; அவற்றை "வேதை நட்சத்திரங்கள்" என்பர். மணமக்கள் இருவரின் நட்சத்திரமும் அப்படி ஒரு ஜோடியாக இருக்கக் கூடாது. உங்கள் நட்சத்திரத்திற்கு எந்த நட்சத்திரம் வேதை என்பதை இங்கே பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>வேதை ஜோடிகள்</span><b>${pairs.length}</b></div>
    <div><span>பொருத்தம் உண்டு</span><b>இருவரும் வேதை ஜோடி அல்ல</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>இருவரும் வேதை நட்சத்திரங்கள்</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>வேதை வர வாய்ப்பு</span><b>சுமார் ${pct}% நட்சத்திர ஜோடிகள்</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு வேதை உள்ளதா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து வேதை, ரஜ்ஜு உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">${pairs.length} வேதை நட்சத்திர ஜோடிகள்</h2>
  <p class="muted-note">ஜோடியில் யார் ஆண், யார் பெண் என்பது முக்கியமில்லை – இரு வழியிலும் வேதை உண்டு.</p>
  ${pairTable}

  <h2 class="sp-h">வேதை ஜோடிகளை எளிதாக நினைவில் வைக்க</h2>
  <p>அட்டவணையைக் கூர்ந்து பார்த்தால் ஒரு ஒழுங்கு தெரியும். நட்சத்திர எண்களைக் (அசுவினி = 1 … ரேவதி = 27) கூட்டினால்:</p>
  <ul>${groupText}</ul>
  <p>மீதமுள்ள <b>${triangle}</b> ஆகிய மூன்றும் (ஒவ்வொரு ஒன்பது நட்சத்திரத் தொகுப்பிலும் நடுவில் – ஐந்தாவதாக – வருபவை) ஒன்றுக்கொன்று வேதை. அதனால் இவற்றுக்கு மட்டும் இரண்டு வேதை நட்சத்திரங்கள் உண்டு.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">உங்கள் நட்சத்திரத்திற்கு வேதை எது?</h2>
  <p class="muted-note">நட்சத்திரத்தைத் தொட்டால் அதற்குப் பொருந்தும் நட்சத்திரங்களின் முழுப் பட்டியல் கிடைக்கும்.</p>
  ${starTable}

  <h2 class="sp-h">வேதை இருந்தால் எங்கள் கணிப்பான் என்ன சொல்லும்?</h2>
  <p class="muted-note">கணிப்பான் தந்த உண்மையான முடிவுகள்; "விவரம்" அழுத்தினால் 10 பொருத்தமும் தெரியும்.</p>
  ${exTable}
  <p>முதல் ஜோடிக்கு ${vRes.r.matched} பொருத்தங்கள் இருந்தும், வேதை இருப்பதால் முடிவு "பரிந்துரைக்கப்படவில்லை". ரஜ்ஜு, வேதை இரண்டும் சரியாக இருந்த பிறகுதான் மற்ற பொருத்தங்களின் எண்ணிக்கையும் மதிப்பெண்ணும் கணக்கில் வருகின்றன. ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப ஜோதிடர்களின் விதிகள் சற்று மாறுபடலாம்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'vedhai')}
</article>`;
  return layout({ prefix, title: 'வேதைப் பொருத்தம் – வேதை நட்சத்திரங்கள் பட்டியல் (15 ஜோடிகள்) | Vedhai Porutham',
    desc: '✓ 27 நட்சத்திரங்களுக்கும் வேதை நட்சத்திரம் எது – முழு அட்டவணை ✓ 15 வேதை ஜோடிகள், எளிதாக நினைவில் வைக்கும் முறை ✓ முழு விளக்கம் தமிழில், இலவசம். Vedhai porutham in Tamil.',
    canonical: url, body, schema });
}

function ganamPage() {
  const prefix = '../../', url = SITE + '/porutham/ganam/', info = P.INFO.ganam, gi = ORDER_IDX('ganam');
  const W = pairRes(1, 2).items[gi].weight;
  const KEYS = ['D', 'M', 'R'];
  const groups = {}; P.STARS.forEach(s => (groups[P.GANA[s.id - 1]] = groups[P.GANA[s.id - 1]] || []).push(s));
  const ST = st => ({ uthamam: '<span class="yes">உத்தமம்</span>', madhyamam: 'மத்திமம்', none: '<span class="no">இல்லை</span>' }[st]);
  // bride gana × groom gana → set of engine results
  const cell = (x, y) => {
    const seen = {};
    groups[x].forEach(b => groups[y].forEach(g => { seen[pairRes(b.id, g.id).items[gi].status] = 1; }));
    const k = Object.keys(seen);
    return k.length === 1 ? ST(k[0]) : `${ST('none')}<br><span style="font-size:12px;color:var(--muted)">14க்கு மேல் என்றால் மத்திமம்</span>`;
  };
  const matrix = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ↓ / ஆண் →</th>${KEYS.map(k => `<th>${P.GANA_NAME[k].ta}</th>`).join('')}</tr></thead><tbody>` +
    KEYS.map(x => `<tr><td><b>${P.GANA_NAME[x].ta}</b></td>${KEYS.map(y => `<td>${cell(x, y)}</td>`).join('')}</tr>`).join('') + '</tbody></table></div>';
  const cards = KEYS.map(k => `<div style="border-left-color:var(--maroon);background:var(--paper)"><h3 style="color:var(--maroon)">${P.GANA_NAME[k].ta} <small>${P.GANA_NAME[k].en} Ganam</small></h3><p>${groups[k].map(s => starA(prefix, s)).join(', ')}</p><small>${groups[k].length} நட்சத்திரங்கள்</small></div>`).join('');
  // per bride star: groom stars with no gana porutham (engine)
  const noFor = id => P.STARS.filter(o => pairRes(id, o.id).items[gi].status === 'none');
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>பெண் நட்சத்திரம்</th><th>கணம்</th><th>கணப் பொருத்தம் இல்லாத ஆண் நட்சத்திரங்கள்</th></tr></thead><tbody>` +
    P.STARS.map(s => { const n = noFor(s.id); return `<tr><td>${s.id}</td><td>${starA(prefix, s)} <small>${s.en}</small></td><td>${P.GANA_NAME[P.GANA[s.id - 1]].ta}</td><td style="white-space:normal;min-width:220px">${n.length ? n.map(o => o.ta).join(', ') : '<span class="yes">எதுவும் இல்லை</span>'}</td></tr>`; }).join('') +
    '</tbody></table></div>';
  // worked example of the 14-count rule, straight from the engine
  const exPair = (b, g) => { const r = pairRes(b, g); return { b, g, r, it: r.items[gi], c: r.items[ORDER_IDX('dinam')].count }; };
  const exs = [exPair(1, 3), exPair(1, 19), exPair(2, 8), exPair(3, 10)];
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>கணங்கள்</th><th>எண்ணிக்கை</th><th>கணப் பொருத்தம்</th><th></th></tr></thead><tbody>` +
    exs.map(e => `<tr><td>${S(e.b).ta}</td><td>${S(e.g).ta}</td><td>${P.GANA_NAME[P.GANA[e.b - 1]].ta} / ${P.GANA_NAME[P.GANA[e.g - 1]].ta}</td><td>${e.c}</td><td>${ST(e.it.status)}</td><td><a class="mini-btn" href="${prefix}?${pairQ(e.b, e.g)}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';
  const noneCount = P.STARS.reduce((n, s) => n + noFor(s.id).length, 0);
  const pct = Math.round(noneCount / 729 * 100);

  const faq = [
    ['கணப் பொருத்தம் என்றால் என்ன?', `27 நட்சத்திரங்களும் தேவ கணம், மனித கணம், ராட்சச கணம் என மூன்று குணக் குழுக்களாகப் பிரிக்கப்பட்டுள்ளன; ஒவ்வொன்றிலும் 9 நட்சத்திரங்கள். மணமக்களின் கணங்கள் ஒத்துப்போகிறதா என்று பார்ப்பதே கணப் பொருத்தம். இது ${info.about} பற்றியது.`],
    ['எந்த கணங்கள் ஒன்றுக்கொன்று பொருந்தும்?', 'இருவரும் ஒரே கணம் என்றால் உத்தமம். தேவ கணமும் மனித கணமும் சேர்ந்தால் மத்திமம். ஒருவர் ராட்சச கணம், மற்றவர் தேவ அல்லது மனித கணம் என்றால் எங்கள் கணிப்பானில் பொருத்தம் இல்லை (எண்ணிக்கை விதி தவிர). ராட்சச கணம் சம்பந்தப்பட்ட கலப்பு ஜோடிகளில் ஜோதிடர்களிடையே சில வேறுபாடுகள் உண்டு – சிலர் தேவ கணப் பெண்ணுக்கு ராட்சச கண ஆணை ஏற்பர்.'],
    ['ராட்சச கணம் என்றால் கெட்டதா?', 'இல்லை. கணம் என்பது ஒருவரின் இயல்பைக் குறிக்கும் பாரம்பரியப் பிரிவு மட்டுமே; ராட்சச கணம் என்பதால் அந்த நபர் கெட்டவர் என்று பொருள் இல்லை. எங்கள் கணிப்பானில் இருவரும் ராட்சச கணம் என்றால் ஒரே கணம் என்பதால் உத்தமம்.'],
    ['ராட்சச கணத்திற்கு தோஷ நிவர்த்தி உண்டா?', `உண்டு. பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் வரை எண்ணும்போது 14-க்கு மேல் வந்தால், கணம் பொருந்தாவிட்டாலும் எங்கள் கணிப்பான் மத்திமமாகக் கொள்கிறது. சில ஜோதிடர்கள் இதே 14 விதியை ஆண் நட்சத்திரத்திலிருந்து எண்ணிப் பார்ப்பர்; ராசி அதிபதிகள் நட்பாக இருப்பதையும் சிலர் நிவர்த்தியாகக் கொள்வர். உதாரணம்: ${S(1).ta} பெண் – ${S(19).ta} ஆண் (எண்ணிக்கை ${exs[1].c}) மத்திமம்.`],
    ['கணப் பொருத்தம் இல்லாவிட்டால் திருமணம் செய்யலாமா?', `கணம் ரஜ்ஜு, வேதை போலக் கட்டாயப் பொருத்தம் அல்ல; எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. ரஜ்ஜு, வேதை சரியாக இருந்து மற்ற பொருத்தங்கள் போதுமான அளவு இருந்தால் கணம் இல்லாததை மட்டும் வைத்து முடிவு எடுப்பதில்லை. இறுதி முடிவுக்கு முழு ஜாதகத்தை ஜோதிடரிடம் காட்டவும்.`]
  ];
  const schema = [hubCrumbSchema('கணப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'கணப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">கணப் பொருத்தம் – தேவ, மனித, ராட்சச கண நட்சத்திரங்கள்<small>Gana Porutham Chart in Tamil</small></h1>
  <p class="sp-lead"><b>கணப் பொருத்தம்</b> மணமக்களின் குணமும் மனப்பான்மையும் ஒத்துப்போகுமா என்று பார்க்கும் பொருத்தம். 27 நட்சத்திரங்களும் தேவ, மனித, ராட்சச என்ற மூன்று கணங்களில் அடங்கும். உங்கள் நட்சத்திரம் எந்த கணம், எந்த கணத்துடன் பொருந்தும் என்பதைக் கீழே பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>கணங்கள்</span><b>3 (தேவ, மனித, ராட்சச)</b></div>
    <div><span>ஒவ்வொரு கணத்திலும்</span><b>9 நட்சத்திரங்கள்</b></div>
    <div><span>உத்தமம்</span><b>இருவரும் ஒரே கணம்</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>கணம் பொருந்தாத வாய்ப்பு</span><b>சுமார் ${pct}% நட்சத்திர ஜோடிகள்</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்குக் கணம் பொருந்துமா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து கணம் உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">மூன்று கணங்களும் அவற்றின் நட்சத்திரங்களும்</h2>
  <div class="avoid">${cards}</div>

  <h2 class="sp-h">கணப் பொருத்த அட்டவணை</h2>
  <p class="muted-note">வரிசை = பெண்ணின் கணம், நெடுவரிசை = ஆணின் கணம். "14க்கு மேல்" = பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் வரை எண்ணும்போது 14-ஐ விட அதிகம்.</p>
  ${matrix}
  <p>ராட்சச கணம் சம்பந்தப்பட்ட கலப்பு ஜோடிகளுக்கு மட்டும் இந்த எண்ணிக்கை விதி பார்க்கப்படுகிறது. எங்கள் கணிப்பான் பெண்ணின் நட்சத்திரத்தை 1 என்று தொடங்கி எண்ணுகிறது; சில ஜோதிடர்கள் ஆண் நட்சத்திரத்திலிருந்து எண்ணுவர். ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப விதிகள் மாறுபடலாம்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">உதாரணங்கள் – எண்ணிக்கை விதி எப்படி வேலை செய்கிறது</h2>
  <p class="muted-note">எங்கள் பொருத்தக் கணிப்பான் தந்த உண்மையான முடிவுகள்.</p>
  ${exTable}

  <h2 class="sp-h">27 நட்சத்திரங்களின் கணம் – பொருந்தாத நட்சத்திரங்கள்</h2>
  <p class="muted-note">பெண் நட்சத்திரத்தின் அடிப்படையில்; எண்ணிக்கை விதியையும் சேர்த்துக் கணக்கிட்டது.</p>
  ${starTable}
  <p>கணம் பொருந்தாவிட்டாலும் அந்த ஜோடி முழுவதும் பொருந்தாது என்று அர்த்தமில்லை; கணம் 10 பொருத்தங்களில் ஒன்று மட்டுமே. ரஜ்ஜு, வேதை முதலிய மற்ற பொருத்தங்களையும் சேர்த்துப் பார்க்க <a href="${prefix}#check">பொருத்தம் பார்</a> பகுதியைப் பயன்படுத்துங்கள்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'ganam')}
</article>`;
  return layout({ prefix, title: 'கணப் பொருத்தம் – தேவ, மனித, ராட்சச கண நட்சத்திரங்கள் பட்டியல் | Gana Porutham',
    desc: '✓ 27 நட்சத்திரங்கள் எந்த கணம் – தேவ, மனித, ராட்சச முழு பட்டியல் ✓ எந்த கணத்திற்கு எது பொருந்தும் அட்டவணை ✓ முழு விளக்கம் தமிழில், இலவசம். Gana porutham in Tamil.',
    canonical: url, body, schema });
}

// ---------- Porutham guides: /porutham/yoni/ + /porutham/dinam/ (all facts from porutham.js) ----------
const ST_CELL = st => ({ uthamam: '<span class="yes">உத்தமம்</span>', madhyamam: 'மத்திமம்', none: '<span class="no">இல்லை</span>' }[st]);
const sexTa = g => g === 'M' ? 'ஆண்' : 'பெண்';

function yoniPage() {
  const prefix = '../../', url = SITE + '/porutham/yoni/', info = P.INFO.yoni, yi = ORDER_IDX('yoni');
  const W = pairRes(1, 2).items[yi].weight;
  const st = (b, g) => pairRes(b, g).items[yi].status;
  const animals = Object.keys(P.YONI_NAME);
  const starsOf = (a, sex) => P.STARS.filter(s => P.YONI[s.id - 1][0] === a && (!sex || P.YONI[s.id - 1][1] === sex));
  const yName = a => P.YONI_NAME[a][0];
  // enemy animal pairs – derived from the engine (any star of animal a vs any star of animal b gives "none")
  const enemies = [];
  animals.forEach((a, i) => animals.slice(i + 1).forEach(b => { if (st(starsOf(a)[0].id, starsOf(b)[0].id) === 'none') enemies.push([a, b]); }));
  const enemyOf = a => (enemies.find(p => p.includes(a)) || []).find(x => x !== a);
  const avoid = id => P.STARS.filter(o => st(id, o.id) === 'none');
  let cnt = { uthamam: 0, madhyamam: 0, none: 0 };
  P.STARS.forEach(a => P.STARS.forEach(b => cnt[st(a.id, b.id)]++));
  const pct = Math.round(cnt.none / 729 * 100);
  const lone = animals.filter(a => starsOf(a).length === 1);

  // rule examples, each checked against the engine so the text can never drift from porutham.js
  const RULES = [
    [24, 1, 'uthamam', 'இருவருக்கும் ஒரே விலங்கு (ஆண், பெண் யோனி எதுவானாலும்)'],
    [3, 4, 'uthamam', 'வெவ்வேறு விலங்கு, பகை இல்லை – பெண்ணுக்குப் பெண் யோனி, ஆணுக்கு ஆண் யோனி'],
    [1, 3, 'madhyamam', 'வெவ்வேறு விலங்கு, பகை இல்லை – ஆனால் பெண்ணுக்கு ஆண் யோனி அல்லது ஆணுக்குப் பெண் யோனி'],
    [13, 1, 'none', 'பகை விலங்குகள் (எ.கா. எருமை – குதிரை)']
  ];
  RULES.forEach(([b, g, want]) => { if (st(b, g) !== want) throw new Error(`yoni rule example ${b}-${g} expected ${want}, engine says ${st(b, g)}`); });
  const yLabel = id => `${yName(P.YONI[id - 1][0])} (${sexTa(P.YONI[id - 1][1])})`;
  const ruleTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>நிலை</th><th>உதாரணம் (பெண் – ஆண்)</th><th>யோனிப் பொருத்தம்</th><th></th></tr></thead><tbody>` +
    RULES.map(([b, g, s, t]) => `<tr><td style="white-space:normal;min-width:200px">${t}</td><td>${S(b).ta} – ${S(g).ta}<br><small>${yLabel(b)} / ${yLabel(g)}</small></td><td>${ST_CELL(s)}</td><td><a class="mini-btn" href="${prefix}?${pairQ(b, g)}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';

  const cards = animals.map(a => {
    const m = starsOf(a, 'M'), f = starsOf(a, 'F');
    return `<div style="border-left-color:var(--maroon);background:var(--paper)"><h3 style="color:var(--maroon)">${yName(a)} <small>${P.YONI_NAME[a][1]}</small></h3><p>ஆண்: ${m.map(s => starA(prefix, s)).join(', ') || '–'}<br>பெண்: ${f.map(s => starA(prefix, s)).join(', ') || '–'}</p><small>பகை விலங்கு: ${enemyOf(a) ? yName(enemyOf(a)) : '–'}</small></div>`;
  }).join('');
  const enemyTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>விலங்கு</th><th>நட்சத்திரங்கள்</th><th>பகை விலங்கு</th><th>நட்சத்திரங்கள்</th></tr></thead><tbody>` +
    enemies.map(([a, b], i) => `<tr><td>${i + 1}</td><td><b>${yName(a)}</b></td><td>${starsOf(a).map(s => s.ta).join(', ')}</td><td><b>${yName(b)}</b></td><td>${starsOf(b).map(s => s.ta).join(', ')}</td></tr>`).join('') +
    '</tbody></table></div>';
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>நட்சத்திரம்</th><th>யோனி</th><th>ஒரே யோனி நட்சத்திரம்</th><th>பகை யோனி – தவிர்க்க வேண்டியவை</th></tr></thead><tbody>` +
    P.STARS.map(s => { const a = P.YONI[s.id - 1][0]; const mate = starsOf(a).filter(o => o.id !== s.id); return `<tr><td>${s.id}</td><td>${starA(prefix, s)} <small>${s.en}</small></td><td>${yLabel(s.id)}</td><td>${mate.map(o => o.ta).join(', ') || '–'}</td><td style="white-space:normal;min-width:180px">${avoid(s.id).map(o => o.ta).join(', ')}</td></tr>`; }).join('') +
    '</tbody></table></div>';

  const faq = [
    ['யோனிப் பொருத்தம் என்றால் என்ன?', `ஒவ்வொரு நட்சத்திரத்திற்கும் ஒரு விலங்கு (யோனி) ஆண் அல்லது பெண் பாலுடன் குறிக்கப்பட்டுள்ளது. மணமக்களின் யோனி விலங்குகள் ஒன்றுக்கொன்று பகையா, நட்பா என்று பார்ப்பதே யோனிப் பொருத்தம். இது ${info.about} பற்றியதாகக் கருதப்படுகிறது.`],
    ['எந்த விலங்குகள் ஒன்றுக்கொன்று பகை?', `${enemies.length} பகை ஜோடிகள்: ${enemies.map(([a, b]) => yName(a) + ' – ' + yName(b)).join(', ')}. மணமக்களின் யோனிகள் இவற்றில் ஒரு ஜோடியாக இருந்தால் யோனிப் பொருத்தம் இல்லை.`],
    ['ஒரே யோனி என்றால் நல்லதா?', `ஆம். இருவருக்கும் ஒரே விலங்கு என்றால் எங்கள் கணிப்பானில் உத்தமம். உதாரணமாக ${S(1).ta} (குதிரை ஆண்) – ${S(24).ta} (குதிரை பெண்). வெவ்வேறு விலங்கு, பகை இல்லை என்றால்: பெண்ணுக்குப் பெண் யோனி, ஆணுக்கு ஆண் யோனி இருந்தால் உத்தமம்; இல்லாவிட்டால் மத்திமம்.`],
    ['உத்திராடம் நட்சத்திரத்தின் யோனி என்ன?', `${lone.map(a => starsOf(a)[0].ta + ' நட்சத்திரத்தின் யோனி ' + yName(a) + ' (' + sexTa(P.YONI[starsOf(a)[0].id - 1][1]) + ')').join('; ')}. 27 நட்சத்திரங்களில் இந்த விலங்கு ஒரே ஒரு நட்சத்திரத்திற்கு மட்டுமே உண்டு. இதன் பகை விலங்கு ${yName(enemyOf(lone[0]))} – அதனால் ${starsOf(enemyOf(lone[0])).map(s => s.ta).join(', ')} நட்சத்திரங்களுடன் யோனிப் பொருத்தம் இல்லை.`],
    ['யோனிப் பொருத்தம் இல்லாவிட்டால் திருமணம் செய்யலாமா?', `யோனி ரஜ்ஜு, வேதை போலக் கட்டாயப் பொருத்தம் அல்ல; எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. எல்லா நட்சத்திர ஜோடிகளிலும் சுமார் ${pct}% மட்டுமே பகை யோனி. ரஜ்ஜு, வேதை சரியாக இருந்து மற்ற பொருத்தங்கள் போதுமான அளவு இருந்தால் யோனி இல்லாததை மட்டும் வைத்து முடிவு எடுப்பதில்லை; முழு ஜாதகத்தை ஜோதிடரிடம் காட்டவும்.`]
  ];
  const schema = [hubCrumbSchema('யோனிப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'யோனிப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">யோனிப் பொருத்தம் – 27 நட்சத்திரங்களின் யோனி விலங்கு அட்டவணை<small>Yoni Porutham Chart in Tamil</small></h1>
  <p class="sp-lead"><b>யோனிப் பொருத்தம்</b> கணவன் மனைவிக்கு இடையிலான ${info.about} பற்றிய பொருத்தம். 27 நட்சத்திரங்களும் ${animals.length} விலங்குகளாக (யோனிகளாக) பிரிக்கப்பட்டுள்ளன; ஒவ்வொன்றும் ஆண் அல்லது பெண் யோனி. இருவரின் யோனி விலங்குகளும் பகையாக இருக்கக் கூடாது என்பதே அடிப்படை விதி. உங்கள் நட்சத்திரத்தின் யோனி, தவிர்க்க வேண்டிய பகை யோனி நட்சத்திரங்கள் கீழே.</p>

  <div class="sp-facts">
    <div><span>யோனி விலங்குகள்</span><b>${animals.length}</b></div>
    <div><span>பகை ஜோடிகள்</span><b>${enemies.length}</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>இருவரும் பகை யோனி</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>பகை யோனி வர வாய்ப்பு</span><b>சுமார் ${pct}% நட்சத்திர ஜோடிகள்</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு யோனி பொருந்துமா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து யோனி, ரஜ்ஜு உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">${animals.length} யோனி விலங்குகளும் அவற்றின் நட்சத்திரங்களும்</h2>
  <p class="muted-note">ஒவ்வொரு விலங்கிற்கும் பொதுவாக ஒரு ஆண் நட்சத்திரம், ஒரு பெண் நட்சத்திரம். ${lone.map(a => yName(a)).join(', ')} மட்டும் ஒரே நட்சத்திரத்திற்கு (${lone.map(a => starsOf(a)[0].ta).join(', ')}) உரியது.</p>
  <div class="avoid">${cards}</div>

  <h2 class="sp-h">${enemies.length} பகை யோனி ஜோடிகள்</h2>
  <p class="muted-note">இந்த விலங்குகள் இயல்பாகவே ஒன்றுக்கொன்று பகை எனக் கருதப்படுகின்றன. ஆண், பெண் யார் எந்தப் பக்கம் என்பது முக்கியமில்லை.</p>
  ${enemyTable}

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">யோனிப் பொருத்தம் எப்படிக் கணக்கிடப்படுகிறது?</h2>
  <p class="muted-note">எங்கள் பொருத்தக் கணிப்பான் பின்பற்றும் விதிகள், உண்மையான உதாரணங்களுடன்.</p>
  ${ruleTable}
  <p>இந்த அளவுகோல் தமிழ்நாட்டில் பரவலாகப் பின்பற்றப்படும் முறை. வட இந்திய அஷ்டகூட முறையில் யோனிக்கு 0 முதல் 4 புள்ளிகள் வரை வழங்கப்படுகின்றன; ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப ஜோதிடர்களின் அளவுகோல் சற்று மாறுபடலாம்.</p>

  <h2 class="sp-h">27 நட்சத்திரங்களின் யோனி அட்டவணை</h2>
  <p class="muted-note">கடைசி நெடுவரிசையில் உள்ள நட்சத்திரங்களுடன் யோனிப் பொருத்தம் இல்லை (இரு வழியிலும்).</p>
  ${starTable}

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'yoni')}
</article>`;
  return layout({ prefix, title: 'யோனிப் பொருத்தம் – 27 நட்சத்திர யோனி விலங்குகள், பகை யோனி பட்டியல் | Yoni Porutham',
    desc: '✓ உங்கள் நட்சத்திரத்தின் யோனி விலங்கு எது – 27 நட்சத்திர அட்டவணை ✓ 7 பகை யோனி ஜோடிகள், தவிர்க்க வேண்டிய நட்சத்திரங்கள் ✓ முழு விளக்கம் தமிழில், இலவசம். Yoni porutham in Tamil.',
    canonical: url, body, schema });
}

// Count list printed in many Tamil sources (verified: astroved.com/articles/dina-porutham-in-tamil)
const DINAM_TAMIL_LIST = [2, 4, 6, 8, 9, 11, 13, 15, 18, 20, 24, 26];
function dinamPage() {
  const prefix = '../../', url = SITE + '/porutham/dinam/', info = P.INFO.dinam, di = ORDER_IDX('dinam');
  const W = pairRes(1, 2).items[di].weight;
  const st = (b, g) => pairRes(b, g).items[di].status;
  // engine verdict for each count 2..27 (bride = Ashwini, groom = the count-th star) – checked to be star-independent
  const counts = [];
  for (let c = 2; c <= 27; c++) {
    const s = st(1, c);
    P.STARS.forEach(b => { const g = ((b.id - 1 + c - 1) % 27) + 1; if (st(b.id, g) !== s) throw new Error('dinam not count-only at ' + b.id + '/' + c); });
    counts.push({ c, s, r: c % 9 });
  }
  const good = counts.filter(x => x.s !== 'none').map(x => x.c), bad = counts.filter(x => x.s === 'none').map(x => x.c);
  const extra = good.filter(c => !DINAM_TAMIL_LIST.includes(c));
  const same = { uthamam: [], madhyamam: [], none: [] };
  P.STARS.forEach(s => same[st(s.id, s.id)].push(s));
  let none = 0; P.STARS.forEach(a => P.STARS.forEach(b => { if (st(a.id, b.id) === 'none') none++; }));
  const pct = Math.round(none / 729 * 100);

  const countTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>எண்ணிக்கை</th><th>9-ஆல் வகுத்த மீதி</th><th>தினப் பொருத்தம்</th><th>எண்ணிக்கை</th><th>மீதி</th><th>தினப் பொருத்தம்</th></tr></thead><tbody>` +
    counts.slice(0, 13).map((x, i) => { const y = counts[i + 13]; return `<tr><td><b>${x.c}</b></td><td>${x.r}</td><td>${ST_CELL(x.s)}</td><td><b>${y.c}</b></td><td>${y.r}</td><td>${ST_CELL(y.s)}</td></tr>`; }).join('') +
    '</tbody></table></div>';
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>பெண் நட்சத்திரம்</th><th>தினப் பொருத்தம் உள்ள ஆண் நட்சத்திரங்கள்</th></tr></thead><tbody>` +
    P.STARS.map(s => `<tr><td>${s.id}</td><td>${starA(prefix, s)} <small>${s.en}</small></td><td style="white-space:normal;min-width:240px">${P.STARS.filter(o => o.id !== s.id && st(s.id, o.id) !== 'none').map(o => o.ta).join(', ')}</td></tr>`).join('') +
    '</tbody></table></div>';
  const ex = [[4, 12], [12, 4], [1, 3], [3, 1]].map(([b, g]) => ({ b, g, it: pairRes(b, g).items[di] }));
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>எண்ணிக்கை</th><th>மீதி</th><th>தினம்</th><th></th></tr></thead><tbody>` +
    ex.map(e => `<tr><td>${S(e.b).ta}</td><td>${S(e.g).ta}</td><td>${e.it.count}</td><td>${e.it.count % 9}</td><td>${ST_CELL(e.it.status)}</td><td><a class="mini-btn" href="${prefix}?${pairQ(e.b, e.g)}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';
  const names = arr => arr.map(s => starA(prefix, s)).join(', ');

  const faq = [
    ['தினப் பொருத்தம் என்றால் என்ன?', `பெண்ணின் நட்சத்திரத்திலிருந்து ஆணின் நட்சத்திரம் எத்தனையாவது என்று எண்ணிப் பார்க்கும் பொருத்தம் இது. ${info.about} பற்றியதாகக் கருதப்படுகிறது; 10 பொருத்தங்களில் முதலாவதாகப் பார்க்கப்படுவது.`],
    ['தினப் பொருத்தம் எப்படிக் கணக்கிடுவது?', `பெண் நட்சத்திரத்தை 1 என்று வைத்து, ஆண் நட்சத்திரம் வரை எண்ணுங்கள் (27க்குப் பிறகு மீண்டும் அசுவினியிலிருந்து). அந்த எண்ணை 9-ஆல் வகுத்தால் மீதி 2, 4, 6, 8 அல்லது 0 வந்தால் தினப் பொருத்தம் உண்டு; 1, 3, 5, 7 வந்தால் இல்லை. உதாரணம்: ${S(4).ta} பெண் – ${S(12).ta} ஆண்: எண்ணிக்கை ${ex[0].it.count}, மீதி ${ex[0].it.count % 9} – பொருத்தம் உண்டு.`],
    ['எந்த எண்ணிக்கைகள் வந்தால் தினப் பொருத்தம் உண்டு?', `எங்கள் கணிப்பானில்: ${good.join(', ')}. இவற்றில் ${extra.join(', ')} ஆகியவற்றைச் சில ஜோதிடர்கள் சேர்ப்பதில்லை; அவர்கள் ${DINAM_TAMIL_LIST.join(', ')} என்ற பட்டியலை மட்டும் பின்பற்றுவர்.`],
    ['பெண்ணிலிருந்து எண்ண வேண்டுமா, ஆணிலிருந்தா?', `தமிழ் மரபில் பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் வரை எண்ணுவது வழக்கம். திசை மாறினால் முடிவும் மாறலாம்: ${S(1).ta} பெண் – ${S(3).ta} ஆண் என்றால் எண்ணிக்கை ${ex[2].it.count} (பொருத்தம் ${ex[2].it.status === 'none' ? 'இல்லை' : 'உண்டு'}); ${S(3).ta} பெண் – ${S(1).ta} ஆண் என்றால் எண்ணிக்கை ${ex[3].it.count} (பொருத்தம் ${ex[3].it.status === 'none' ? 'இல்லை' : 'உண்டு'}).`],
    ['இருவருக்கும் ஒரே நட்சத்திரம் என்றால் தினப் பொருத்தம் உண்டா?', `ஒரே நட்சத்திரத்திற்கு ஏக நட்சத்திர விதி தனியாகப் பார்க்கப்படுகிறது. எங்கள் கணிப்பானில் ${same.uthamam.map(s => s.ta).join(', ')} – உத்தமம்; ${same.none.map(s => s.ta).join(', ')} – பொருத்தம் இல்லை; மற்றவை மத்திமம். ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றாகும் என்பதால் ஜோதிடரின் ஆலோசனை அவசியம்.`]
  ];
  const schema = [hubCrumbSchema('தினப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'தினப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">தினப் பொருத்தம் – கணக்கிடும் முறை, 27 நட்சத்திர அட்டவணை<small>Dina Porutham Chart in Tamil</small></h1>
  <p class="sp-lead">திருமணப் பொருத்தத்தில் முதலில் பார்க்கப்படுவது <b>தினப் பொருத்தம்</b>. இது ${info.about} பற்றியது. பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் எத்தனையாவது என்று எண்ணி, அந்த எண்ணை வைத்து முடிவு செய்யப்படுகிறது. கணக்கிடும் முறை, எந்த எண் சுபம், உங்கள் நட்சத்திரத்திற்குத் தினம் பொருந்தும் நட்சத்திரங்கள் – அனைத்தும் கீழே.</p>

  <div class="sp-facts">
    <div><span>எண்ணும் முறை</span><b>பெண் நட்சத்திரம் → ஆண் நட்சத்திரம்</b></div>
    <div><span>பொருத்தம் உண்டு</span><b>9-ஆல் வகுத்த மீதி 2, 4, 6, 8, 0</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>மீதி 1, 3, 5, 7</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>தினம் பொருந்தாத வாய்ப்பு</span><b>சுமார் ${pct}% நட்சத்திர ஜோடிகள்</b></div>
  </div>

  <div class="sp-cta"><div><b>எண்ணிப் பார்க்க நேரமில்லையா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்தால் தினம் உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் உடனே கிடைக்கும்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">தினப் பொருத்தம் கணக்கிடும் முறை</h2>
  <ol>
    <li>27 நட்சத்திரங்களின் வரிசையில் (அசுவினி 1 … ரேவதி 27) பெண்ணின் நட்சத்திரத்தை <b>1</b> என வைக்கவும்.</li>
    <li>அங்கிருந்து ஆணின் நட்சத்திரம் வரை எண்ணவும். ரேவதியைத் தாண்டினால் அசுவினியிலிருந்து தொடரவும்.</li>
    <li>வந்த எண்ணை 9-ஆல் வகுக்கவும். மீதி <b>2, 4, 6, 8 அல்லது 0</b> என்றால் தினப் பொருத்தம் உண்டு; <b>1, 3, 5, 7</b> என்றால் இல்லை.</li>
  </ol>
  ${exTable}
  <p class="muted-note">முதல் இரண்டு வரிசைகளில் ஒரே ஜோடி, பெண் – ஆண் மாறியிருக்கிறார்கள்; கடைசி இரண்டு வரிசைகள் திசை மாறினால் முடிவும் மாறும் என்பதைக் காட்டுகின்றன.</p>

  <h2 class="sp-h">எண்ணிக்கை அட்டவணை (2 முதல் 27 வரை)</h2>
  <p class="muted-note">பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் எத்தனையாவது – எங்கள் கணிப்பானின் முடிவு.</p>
  ${countTable}
  <p>சுருக்கமாக: <b>${good.join(', ')}</b> – பொருத்தம் உண்டு; <b>${bad.join(', ')}</b> – பொருத்தம் இல்லை. சில தமிழ் ஜோதிடக் குறிப்புகள் ${DINAM_TAMIL_LIST.join(', ')} என்ற பட்டியலை மட்டும் சுபமாகக் கூறுகின்றன – அதில் ${extra.join(', ')} இல்லை; 22, 27 போன்ற எண்ணிக்கைகளை அவர்கள் தனி விதிகளுடன் பார்ப்பர். வட இந்திய தாரா கூட முறையில் இருவரின் நட்சத்திரத்திலிருந்தும் இரு வழியிலும் எண்ணுவர். ஆகவே ஜோதிடருக்கு ஜோதிடர் சிறு வேறுபாடுகள் இருக்கலாம்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h" id="same-star">ஒரே நட்சத்திரம் (ஏக நட்சத்திரம்) – தினப் பொருத்தம்</h2>
  <p>இருவருக்கும் ஒரே நட்சத்திரம் என்றால் எண்ணிக்கை முறை பொருந்தாது; ஏக நட்சத்திர விதிப்படி தனியாக மதிப்பிடப்படுகிறது:</p>
  <div class="avoid">
    <div style="border-left-color:var(--maroon);background:var(--paper)"><h3 style="color:var(--maroon)">உத்தமம் <small>${same.uthamam.length}</small></h3><p>${names(same.uthamam)}</p></div>
    <div style="border-left-color:var(--maroon);background:var(--paper)"><h3 style="color:var(--maroon)">மத்திமம் <small>${same.madhyamam.length}</small></h3><p>${names(same.madhyamam)}</p></div>
    <div><h3>பொருத்தம் இல்லை <small>${same.none.length}</small></h3><p>${names(same.none)}</p></div>
  </div>
  <p>ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றாகிவிடும் (<a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a> பார்க்கவும்). அதனால் தினம் உத்தமமாக இருந்தாலும் முழு ஜாதகத்தை ஜோதிடரிடம் காட்டி முடிவு செய்வதே நல்லது. ஆதாரங்கள் ஒவ்வொன்றும் வேறுபடும் விதம், 27 நட்சத்திர அட்டவணையுடன்: <a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம் செய்யலாமா?</a></p>

  <h2 class="sp-h">27 நட்சத்திரங்களுக்கும் தினப் பொருத்தம் உள்ள நட்சத்திரங்கள்</h2>
  <p class="muted-note">பெண் நட்சத்திரத்தின் அடிப்படையில் (ஒரே நட்சத்திரம் சேர்க்கப்படவில்லை). நட்சத்திரத்தைத் தொட்டால் 10 பொருத்தமும் சேர்த்த முழுப் பட்டியல் கிடைக்கும்.</p>
  ${starTable}
  <p>தினம் 10 பொருத்தங்களில் ஒன்று மட்டுமே; இது ரஜ்ஜு, வேதை போலக் கட்டாயமானதல்ல. தினம் இல்லாவிட்டாலும் மற்ற பொருத்தங்கள் நன்றாக இருந்தால் ஜோடி பொருந்தலாம் – <a href="${prefix}#check">பொருத்தம் பார்</a> பகுதியில் முழு மதிப்பெண்ணையும் பாருங்கள்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'dinam')}
</article>`;
  return layout({ prefix, title: 'தினப் பொருத்தம் – கணக்கிடும் முறை, பொருந்தும் நட்சத்திரங்கள் அட்டவணை | Dina Porutham',
    desc: '✓ தினப் பொருத்தம் எப்படிக் கணக்கிடுவது – எளிய 3 படிகள் ✓ 27 நட்சத்திரங்களுக்கும் தினம் பொருந்தும் நட்சத்திரங்கள், ஏக நட்சத்திர விதி ✓ முழு விளக்கம் தமிழில், இலவசம். Dina porutham in Tamil.',
    canonical: url, body, schema });
}


// ---------- Porutham guides: /porutham/rasi-porutham/ + /porutham/rasi-athipathi/ (all facts from porutham.js) ----------
const rasiA = (prefix, id) => `<a href="${prefix}rasi/${RASI_SLUGS[id - 1]}/">${R(id).ta}</a>`;
const fromRasi = (b, n) => ((b - 1 + n - 1) % 12) + 1; // n-th rasi counting from b (b itself = 1)
// a real bride/groom star pair for two rasis (different stars), so examples link to the matcher
function rasiStars(bRasi, gRasi) {
  const bStar = starsInRasi(bRasi)[0].s.id;
  const gStar = starsInRasi(gRasi).map(x => x.s.id).find(id => id !== bStar);
  return { bStar, gStar, q: `b=${bStar}.${bRasi}&g=${gStar}.${gRasi}` };
}
const RASI_COUNT_NAME = { 1: 'ஒரே ராசி (ஏக ராசி)', 2: '2ஆம் ராசி (த்விதீயம்)', 3: '3ஆம் ராசி (திருதீயம்)', 4: '4ஆம் ராசி (சதுர்த்தம்)', 5: '5ஆம் ராசி (பஞ்சமம்)', 6: '6ஆம் ராசி (சஷ்டம்)', 7: '7ஆம் ராசி (சமசப்தமம்)', 8: '8ஆம் ராசி (அஷ்டமம்)', 9: '9ஆம் ராசி (நவமம்)', 10: '10ஆம் ராசி (தசமம்)', 11: '11ஆம் ராசி (ஏகாதசம்)', 12: '12ஆம் ராசி (த்வாதசம்)' };

function rasiPoruthamPage() {
  const prefix = '../../', url = SITE + '/porutham/rasi-porutham/', info = P.INFO.rasi, ri = ORDER_IDX('rasi');
  const W = pairRes(1, 2).items[ri].weight;
  const st = (b, g) => rasiPair(b, g).rasi; // different stars
  // status per count 1..12 across all 12 bride rasis
  const counts = [];
  for (let c = 1; c <= 12; c++) {
    const by = { uthamam: [], madhyamam: [], none: [] };
    P.RASIS.forEach(b => by[st(b.id, fromRasi(b.id, c))].push(b.id));
    const kinds = Object.keys(by).filter(k => by[k].length);
    counts.push({ c, by, kinds, main: kinds.sort((a, b) => by[b].length - by[a].length)[0] });
  }
  const mixed = counts.filter(x => x.kinds.length > 1);
  if (mixed.some(x => x.c !== 8)) throw new Error('rasi porutham: unexpected mixed count ' + mixed.map(x => x.c));
  const c8 = counts[7], exc8 = c8.by.madhyamam.map(b => [b, fromRasi(b, 8)]);
  exc8.forEach(([b, g]) => { if (R(b).lord !== R(g).lord) throw new Error('8th exception without same lord'); });
  const sameStar = P.match({ star: 1, rasi: 1 }, { star: 1, rasi: 1 }).items[ri].status;
  const sameRasi = counts[0].main;
  const of = s => counts.filter(x => x.kinds.length === 1 && x.main === s).map(x => x.c);
  const good = of('uthamam'), mid = of('madhyamam'), bad = of('none');
  let none = 0; P.RASIS.forEach(a => P.RASIS.forEach(b => { if (st(a.id, b.id) === 'none') none++; }));
  const pct = Math.round(none / 144 * 100);

  const countTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>ஆண் ராசி – பெண் ராசியிலிருந்து</th><th>ராசிப் பொருத்தம்</th><th>உதாரணம் (மேஷம் பெண்)</th></tr></thead><tbody>` +
    counts.map(x => {
      const cell = x.kinds.length > 1 ? `${ST_HTML.none}<br><small>ஒரே அதிபதி என்றால் மத்திமம்</small>` : (x.c === 1 ? `${ST_HTML[x.main]}<br><small>ஒரே நட்சத்திரம் என்றால் ${STATUS_TA(sameStar)}</small>` : ST_HTML[x.main]);
      return `<tr><td><b>${RASI_COUNT_NAME[x.c]}</b></td><td>${cell}</td><td>${rasiA(prefix, fromRasi(1, x.c))}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  const rasiTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ராசி</th><th>உத்தம ஆண் ராசிகள்</th><th>மத்திமம்</th><th>பொருத்தம் இல்லை</th></tr></thead><tbody>` +
    P.RASIS.map(b => {
      const grp = s => P.RASIS.filter(g => st(b.id, g.id) === s).map(g => g.ta).join(', ') || '–';
      return `<tr><td>${rasiA(prefix, b.id)} <small>${b.en}</small></td><td style="white-space:normal;min-width:180px">${grp('uthamam')}</td><td style="white-space:normal;min-width:110px">${grp('madhyamam')}</td><td style="white-space:normal;min-width:180px">${grp('none')}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  // worked examples (checked against engine)
  const EX = [[1, 7], [1, 6], [1, 8], [7, 2], [4, 10]];
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ராசி</th><th>ஆண் ராசி</th><th>எத்தனையாவது</th><th>ராசிப் பொருத்தம்</th><th></th></tr></thead><tbody>` +
    EX.map(([b, g]) => `<tr><td>${R(b).ta}</td><td>${R(g).ta}</td><td>${((g - b + 12) % 12) + 1}</td><td>${ST_CELL(st(b, g))}</td><td><a class="mini-btn" href="${prefix}?${rasiStars(b, g).q}#result">விவரம் →</a></td></tr>`).join('') +
    '</tbody></table></div>';
  const excText = exc8.map(([b, g]) => `${R(b).ta} பெண் – ${R(g).ta} ஆண் (இரண்டுக்கும் அதிபதி ${P.PLANETS[R(b).lord].ta})`).join('; ');

  const faq = [
    ['ராசிப் பொருத்தம் என்றால் என்ன?', `மணமக்களின் சந்திர ராசிகள் ஒன்றுக்கொன்று எந்த நிலையில் உள்ளன என்று பார்க்கும் பொருத்தம் இது. ${info.about} பற்றியதாகக் கருதப்படுகிறது. பெண்ணின் ராசியிலிருந்து ஆணின் ராசி எத்தனையாவது என்று எண்ணி முடிவு செய்யப்படுகிறது.`],
    ['ராசிப் பொருத்தம் எப்படிக் கணக்கிடுவது?', `பெண் ராசியை 1 என வைத்து ஆண் ராசி வரை எண்ணுங்கள் (மீனத்திற்குப் பிறகு மேஷம்). எங்கள் கணிப்பானில் ${good.join(', ')}ஆம் ராசிகள் உத்தமம்; ${mid.join(', ')}ஆம் ராசி மத்திமம்; ${bad.join(', ')}ஆம் ராசிகள் பொருத்தம் இல்லை; 8ஆம் ராசி இரண்டுக்கும் ஒரே அதிபதி என்றால் மட்டும் மத்திமம்.`],
    ['சஷ்டாஷ்டகம் (6–8) என்றால் என்ன?', `ஒருவரின் ராசிக்கு மற்றவரின் ராசி 6ஆவதாகவும், அதிலிருந்து முதல் ராசி 8ஆவதாகவும் அமையும் நிலை சஷ்டாஷ்டகம் எனப்படும். இது பொதுவாக விலக்கப்படுகிறது. எங்கள் கணிப்பானில் 6ஆம் ராசி எப்போதும் பொருத்தம் இல்லை; 8ஆம் ராசி ${exc8.length} ஜோடிகளுக்கு மட்டும் (${excText}) மத்திமம்.`],
    ['ஒரே ராசி என்றால் ராசிப் பொருத்தம் உண்டா?', `ஒரே ராசி, வேறு நட்சத்திரம் என்றால் ${STATUS_TA(sameRasi)}; ஒரே ராசி, ஒரே நட்சத்திரம் என்றால் ${STATUS_TA(sameStar)}. ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றாகிவிடும் என்பதால் ஜோதிடரிடம் தனியாகக் கேட்பது நல்லது.`],
    ['ராசிப் பொருத்தம் இல்லாவிட்டால் திருமணம் செய்யலாமா?', `ராசிப் பொருத்தம் 10 பொருத்தங்களில் ஒன்று; ரஜ்ஜு, வேதை போலக் கட்டாயமானதல்ல. எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. 144 ராசி ஜோடிகளில் சுமார் ${pct}% ராசிப் பொருத்தம் இல்லாதவை. ராசி அதிபதிப் பொருத்தம், மற்ற நட்சத்திரப் பொருத்தங்கள் நன்றாக இருந்தால் முழு ஜாதகத்தைப் பார்த்து முடிவு செய்யலாம்.`]
  ];
  const schema = [crumbSchema([[BRAND, SITE + '/'], ['ராசிப் பொருத்தம் விதிகள்', url]]), faqSchema(faq)];
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}rasi/">ராசிப் பொருத்தம்</a> › கணக்கிடும் முறை</nav>
<article class="star-page">
  <h1 class="sp-title">ராசிப் பொருத்தம் – கணக்கிடும் முறை, 12 ராசி அட்டவணை<small>Rasi Porutham Rules in Tamil</small></h1>
  <p class="sp-lead">10 திருமணப் பொருத்தங்களில் ஒன்றான <b>ராசிப் பொருத்தம்</b> ${info.about} பற்றியது. பெண்ணின் ராசியிலிருந்து ஆணின் ராசி எத்தனையாவது என்பதை வைத்தே இது முடிவாகிறது. எந்த எண் சுபம், சஷ்டாஷ்டகம் என்றால் என்ன, உங்கள் ராசிக்கு எந்த ஆண் ராசிகள் பொருந்தும் – அனைத்தும் கீழே.</p>

  <div class="sp-facts">
    <div><span>எண்ணும் முறை</span><b>பெண் ராசி → ஆண் ராசி</b></div>
    <div><span>உத்தமம்</span><b>${good.join(', ')}ஆம் ராசி</b></div>
    <div><span>மத்திமம்</span><b>${mid.join(', ')}ஆம் ராசி; 8 (ஒரே அதிபதி)</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>${bad.join(', ')}, 8ஆம் ராசி</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு ராசி பொருந்துமா?</b><br><span>இருவரின் நட்சத்திரம், ராசி கொடுத்தால் ராசி உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் உடனே கிடைக்கும்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">ராசிப் பொருத்தம் கணக்கிடும் முறை</h2>
  <ol>
    <li>12 ராசிகளின் வரிசையில் (மேஷம் 1 … மீனம் 12) பெண்ணின் ராசியை <b>1</b> என வைக்கவும்.</li>
    <li>அங்கிருந்து ஆணின் ராசி வரை எண்ணவும். மீனத்தைத் தாண்டினால் மேஷத்திலிருந்து தொடரவும்.</li>
    <li>வந்த எண்ணைக் கீழே உள்ள அட்டவணையில் பார்க்கவும்.</li>
  </ol>
  ${exTable}
  <p class="muted-note">8ஆம் ராசி வந்தாலும் இரண்டுக்கும் ஒரே அதிபதி என்பதால் மத்திமம் ஆகும் ஜோடிகள்: ${excText}.</p>

  <h2 class="sp-h">எண்ணிக்கை அட்டவணை (1 முதல் 12 வரை)</h2>
  <p class="muted-note">பெண் ராசியிலிருந்து ஆண் ராசி எத்தனையாவது – எங்கள் கணிப்பானின் முடிவு. ✔ உத்தமம் · ◐ மத்திமம் · ✘ பொருத்தம் இல்லை.</p>
  ${countTable}
  <p>6, 8 (சஷ்டாஷ்டகம்) நிலை பொதுவாக விலக்கப்படுகிறது. ஆனால் மற்ற எண்ணிக்கைகளில் ஜோதிடர்களிடையே வேறுபாடு உண்டு: சில தமிழ் ஜோதிடக் குறிப்புகள் 2, 12ஆம் ராசிகளையும் சுபமில்லை என்கின்றன, 4, 5ஆம் ராசிகளை ஏற்கின்றன; 7ஆம் ராசியில் கடகம் – மகரம், சிம்மம் – கும்பம் ஜோடிகளை விலக்குவோரும் உண்டு. ஆகவே உங்கள் குடும்ப ஜோதிடரின் வழக்கத்தையும் கேட்டுக்கொள்ளுங்கள்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">12 ராசிப் பெண்களுக்கும் ராசிப் பொருத்தம் உள்ள ஆண் ராசிகள்</h2>
  <p class="muted-note">வெவ்வேறு நட்சத்திரம் என்று கொண்டு கணக்கிடப்பட்டது. ராசியைத் தொட்டால் அதிபதி, வசியம், சிறந்த நட்சத்திர ஜோடிகள் உட்பட முழு விவரம் கிடைக்கும்.</p>
  ${rasiTable}
  <p>12 × 12 = 144 ராசி ஜோடிகளில் சுமார் <b>${pct}%</b> ராசிப் பொருத்தம் இல்லாதவை. ராசிப் பொருத்தம் இருந்தாலும் இல்லாவிட்டாலும், அடுத்து <a href="${prefix}porutham/rasi-athipathi/">ராசி அதிபதிப் பொருத்தம்</a> பார்க்கப்படுகிறது. முழு 12×12 அட்டவணைக்கு <a href="${prefix}rasi/">ராசிப் பொருத்தம் அட்டவணை</a> பார்க்கவும்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'rasi-porutham')}
</article>`;
  return layout({ prefix, title: 'ராசிப் பொருத்தம் – கணக்கிடும் முறை, பொருந்தும் ராசிகள் அட்டவணை | Rasi Porutham Rules',
    desc: '✓ ராசிப் பொருத்தம் எப்படிக் கணக்கிடுவது – எளிய 3 படிகள் ✓ சஷ்டாஷ்டகம் (6–8) விளக்கம், 12 ராசிக்கும் பொருந்தும் ஆண் ராசிகள் ✓ முழு விவரம் தமிழில், இலவசம். Rasi porutham rules.',
    canonical: url, body, schema });
}

const REL_WORDS = ['பகை', 'சமம்', 'நட்பு']; // 0 enemy, 1 neutral, 2 friend (matches porutham.js REL)
function rasiAthipathiPage() {
  const prefix = '../../', url = SITE + '/porutham/rasi-athipathi/', info = P.INFO.adhipathi, ai = ORDER_IDX('adhipathi');
  const W = pairRes(1, 2).items[ai].weight;
  const st = (b, g) => rasiPair(b, g).adhi;
  const planets = ['sun', 'moon', 'mars', 'mercury', 'jupiter', 'venus', 'saturn'];
  const PT = k => P.PLANETS[k].ta;
  const rasisOf = k => P.RASIS.filter(r => r.lord === k).map(r => r.id);
  // planet relationships, read from the engine's own explanation text
  const rel = {};
  planets.forEach(x => { rel[x] = {}; planets.forEach(y => {
    if (x === y) return;
    const t = P.match({ star: starsInRasi(rasisOf(x)[0])[0].s.id, rasi: rasisOf(x)[0] }, { star: starsInRasi(rasisOf(y)[0])[0].s.id, rasi: rasisOf(y)[0] }).items[ai].ta;
    const m = t.match(new RegExp(PT(x) + '→' + PT(y) + ': (பகை|சமம்|நட்பு)'));
    if (!m) throw new Error('adhipathi relation not found ' + x + ' ' + y + ': ' + t);
    rel[x][y] = REL_WORDS.indexOf(m[1]);
  }); });
  const lordSt = (x, y) => st(rasisOf(x)[0], rasisOf(y)[0]);
  // the rule by combination (sum of both directions) – derived from the engine and checked to be consistent
  const combo = {};
  planets.forEach(x => planets.forEach(y => {
    if (x === y) return;
    const k = [rel[x][y], rel[y][x]].sort().reverse().join('');
    const s = lordSt(x, y);
    if (combo[k] && combo[k].s !== s) throw new Error('adhipathi rule not consistent for ' + k);
    combo[k] = combo[k] || { s, ex: [x, y] };
  }));
  planets.forEach(x => rasisOf(x).forEach(a => rasisOf(x).forEach(b => { if (a !== b && st(a, b) !== 'uthamam') throw new Error('same lord not uthamam'); })));
  const comboRows = Object.keys(combo).sort().reverse().map(k => ({ a: +k[0], b: +k[1], ...combo[k] }));
  let cnt = { uthamam: 0, madhyamam: 0, none: 0 };
  P.RASIS.forEach(a => P.RASIS.forEach(b => cnt[st(a.id, b.id)]++));
  const pct = Math.round(cnt.none / 144 * 100);

  const lordTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>அதிபதி</th><th>ராசிகள்</th><th>நட்பு</th><th>சமம்</th><th>பகை</th></tr></thead><tbody>` +
    planets.map(x => {
      const lst = v => planets.filter(y => y !== x && rel[x][y] === v).map(PT).join(', ') || '–';
      return `<tr><td><b>${PT(x)}</b> <small>${P.PLANETS[x].en}</small></td><td>${rasisOf(x).map(id => rasiA(prefix, id)).join(', ')}</td><td>${lst(2)}</td><td style="white-space:normal;min-width:120px">${lst(1)}</td><td>${lst(0)}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  const ruleTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>இரு அதிபதிகளின் உறவு</th><th>உதாரணம்</th><th>அதிபதிப் பொருத்தம்</th></tr></thead><tbody>` +
    `<tr><td>ஒரே அதிபதி</td><td>${PT('mars')} (மேஷம் – விருச்சிகம்)</td><td>${ST_CELL('uthamam')}</td></tr>` +
    comboRows.map(r => `<tr><td>${REL_WORDS[r.a]} + ${REL_WORDS[r.b]}</td><td>${PT(r.ex[0])} – ${PT(r.ex[1])}</td><td>${ST_CELL(r.s)}</td></tr>`).join('') +
    '</tbody></table></div>';
  const matrix = `<div class="tt-wrap"><table class="tt"><thead><tr><th>அதிபதி</th>${planets.map(y => `<th>${PT(y)}</th>`).join('')}</tr></thead><tbody>` +
    planets.map(x => `<tr><td><b>${PT(x)}</b></td>` + planets.map(y => `<td>${ST_CELL(x === y ? 'uthamam' : lordSt(x, y))}</td>`).join('') + '</tr>').join('') +
    '</tbody></table></div>';
  const rasiTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>ராசி (அதிபதி)</th><th>அதிபதி உத்தமம்</th><th>மத்திமம்</th><th>பொருத்தம் இல்லை</th></tr></thead><tbody>` +
    P.RASIS.map(b => {
      const grp = s => P.RASIS.filter(g => st(b.id, g.id) === s).map(g => g.ta).join(', ') || '–';
      return `<tr><td>${rasiA(prefix, b.id)} <small>${PT(b.lord)}</small></td><td style="white-space:normal;min-width:170px">${grp('uthamam')}</td><td style="white-space:normal;min-width:170px">${grp('madhyamam')}</td><td style="white-space:normal;min-width:140px">${grp('none')}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  const noEnemy = planets.filter(x => planets.every(y => y === x || rel[x][y] > 0));
  const uth = comboRows.filter(r => r.s === 'uthamam'), mid = comboRows.filter(r => r.s === 'madhyamam'), non = comboRows.filter(r => r.s === 'none');
  const cText = rows => rows.map(r => REL_WORDS[r.a] + ' + ' + REL_WORDS[r.b]).join(', ');
  const ex1 = st(1, 5), ex2 = st(5, 11);

  const faq = [
    ['ராசி அதிபதிப் பொருத்தம் என்றால் என்ன?', `ஒவ்வொரு ராசிக்கும் ஒரு அதிபதி கிரகம் உண்டு. மணமக்களின் ராசி அதிபதிகள் ஒருவருக்கொருவர் நட்பா, சமமா, பகையா என்று பார்ப்பதே ராசி அதிபதிப் பொருத்தம். இது ${info.about} பற்றியதாகக் கருதப்படுகிறது.`],
    ['அதிபதிப் பொருத்தம் எப்படி முடிவு செய்யப்படுகிறது?', `இரு திசையிலும் உறவு பார்க்கப்படுகிறது (பெண் அதிபதி → ஆண் அதிபதி, ஆண் அதிபதி → பெண் அதிபதி). எங்கள் கணிப்பானில்: ஒரே அதிபதி அல்லது ${cText(uth)} – உத்தமம்; ${cText(mid)} – மத்திமம்; ${cText(non)} – பொருத்தம் இல்லை.`],
    ['மேஷம் – சிம்மம் ராசிகளுக்கு அதிபதிப் பொருத்தம் உண்டா?', `மேஷத்தின் அதிபதி ${PT('mars')}, சிம்மத்தின் அதிபதி ${PT('sun')}. ${PT('mars')} → ${PT('sun')}: ${REL_WORDS[rel.mars.sun]}; ${PT('sun')} → ${PT('mars')}: ${REL_WORDS[rel.sun.mars]} – ஆகவே அதிபதிப் பொருத்தம் ${STATUS_TA(ex1)}. மாறாக சிம்மம் – கும்பம் (${PT('sun')} – ${PT('saturn')}) ${STATUS_TA(ex2)}.`],
    ['எந்த கிரகத்திற்கு பகை கிரகம் இல்லை?', `${noEnemy.map(PT).join(', ')} – இதற்கு எந்தக் கிரகமும் பகை இல்லை (இயற்கை உறவு அட்டவணைப்படி). ஆனால் உறவு இரு பக்கமும் பார்க்கப்படுவதால், மற்ற கிரகம் இதைப் பகையாகக் கருதினால் பொருத்தம் குறையும்: ${noEnemy.map(x => { const r0 = rasisOf(x)[0]; const bad = P.RASIS.filter(g => st(r0, g.id) === 'none').map(g => g.ta); return R(r0).ta + ' ராசிக்கு அதிபதிப் பொருத்தம் இல்லாத ராசிகள் ' + (bad.join(', ') || 'இல்லை'); }).join('; ')}.`],
    ['அதிபதிப் பொருத்தம் இல்லாவிட்டால் என்ன செய்வது?', `இது கட்டாயப் பொருத்தம் அல்ல; எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. 144 ராசி ஜோடிகளில் சுமார் ${pct}% அதிபதிப் பொருத்தம் இல்லாதவை. ரஜ்ஜு, வேதை சரியாக இருந்து மற்ற பொருத்தங்கள் போதுமானதாக இருந்தால் இதை மட்டும் வைத்து நிராகரிப்பதில்லை; முழு ஜாதகத்தை ஜோதிடரிடம் காட்டவும்.`]
  ];
  const schema = [crumbSchema([[BRAND, SITE + '/'], ['ராசி அதிபதிப் பொருத்தம்', url]]), faqSchema(faq)];
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}rasi/">ராசிப் பொருத்தம்</a> › ராசி அதிபதிப் பொருத்தம்</nav>
<article class="star-page">
  <h1 class="sp-title">ராசி அதிபதிப் பொருத்தம் – கிரக நட்பு, பகை அட்டவணை<small>Rasi Athipathi Porutham in Tamil</small></h1>
  <p class="sp-lead"><b>ராசி அதிபதிப் பொருத்தம்</b> மணமக்களின் ராசிகளை ஆளும் கிரகங்களுக்கு இடையிலான உறவைப் பார்க்கிறது – ${info.about} பற்றியது. 12 ராசிகளுக்கும் 7 அதிபதி கிரகங்கள்; அவற்றுக்குள் நட்பு, சமம், பகை என்ற இயற்கை உறவு உண்டு. உங்கள் ராசி அதிபதி யார், எந்த ராசிகளுடன் அதிபதிப் பொருத்தம் உண்டு என்பதைக் கீழே பாருங்கள்.</p>

  <div class="sp-facts">
    <div><span>அதிபதி கிரகங்கள்</span><b>7 (ராகு, கேது இல்லை)</b></div>
    <div><span>உத்தமம்</span><b>ஒரே அதிபதி அல்லது இருவரும் நட்பு</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>${cText(non)}</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>பொருத்தம் இல்லாத ராசி ஜோடிகள்</span><b>சுமார் ${pct}%</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு அதிபதி பொருந்துமா?</b><br><span>இருவரின் நட்சத்திரம், ராசி கொடுத்து அதிபதி உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">ராசி அதிபதிகளும் அவற்றின் நட்பு, சமம், பகை கிரகங்களும்</h2>
  <p class="muted-note">இயற்கை (நைசர்கிக) கிரக உறவு – எங்கள் கணிப்பான் பின்பற்றும் அட்டவணை. உறவு ஒருவழியானது: ஒரு கிரகம் மற்றொன்றை நட்பாகக் கருதினாலும், அது இதைச் சமமாகக் கருதலாம்.</p>
  ${lordTable}

  <h2 class="sp-h">அதிபதிப் பொருத்தம் கணக்கிடும் விதி</h2>
  <p class="muted-note">பெண் ராசி அதிபதி ஆண் ராசி அதிபதியை எப்படிப் பார்க்கிறது, ஆண் ராசி அதிபதி பெண் ராசி அதிபதியை எப்படிப் பார்க்கிறது – இரண்டையும் சேர்த்து.</p>
  ${ruleTable}
  <p>சில ஜோதிடக் குறிப்புகள் ராகு, கேதுவையும் சேர்த்தோ, சில கிரகங்களின் உறவைச் சற்று மாற்றியோ அட்டவணை தருகின்றன; பெரும்பாலானவை மேலே உள்ள அட்டவணையையே பின்பற்றுகின்றன. நட்பு அல்லது சமம் ஏற்கத்தக்கது, பகை விலக்கத்தக்கது என்பதே பொதுவான கருத்து.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">7 × 7 அதிபதிப் பொருத்த அட்டவணை</h2>
  ${matrix}

  <h2 class="sp-h">12 ராசிகளுக்கும் அதிபதிப் பொருத்தம்</h2>
  <p class="muted-note">அதிபதிப் பொருத்தம் இரு பக்கமும் ஒன்றே – பெண், ஆண் இடம் மாறினாலும் முடிவு மாறாது.</p>
  ${rasiTable}
  <p>அதிபதிப் பொருத்தம் தனியாகப் பார்க்கப்படுவதில்லை; <a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம்</a>, வசியம் ஆகியவற்றுடன் சேர்த்து ராசி அளவிலான நிலை முடிவாகிறது. ஒவ்வொரு ராசியின் முழு விவரத்திற்கு <a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a> பக்கத்தைப் பாருங்கள்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'rasi-athipathi')}
</article>`;
  return layout({ prefix, title: 'ராசி அதிபதிப் பொருத்தம் – கிரக நட்பு பகை அட்டவணை, 12 ராசிகள் | Rasi Athipathi Porutham',
    desc: '✓ உங்கள் ராசி அதிபதி யார், எந்த ராசிகளுடன் அதிபதிப் பொருத்தம் உண்டு ✓ 7 கிரக நட்பு, சமம், பகை அட்டவணை ✓ முழு விளக்கம் தமிழில், இலவசம். Rasi athipathi porutham.',
    canonical: url, body, schema });
}

// ---------- Porutham guides: /porutham/mahendram/ + /porutham/stree-deergham/ + /porutham/vasiyam/ + /porutham/ hub (all facts from porutham.js) ----------
const fromStar = (b, c) => ((b - 1 + c - 1) % 27) + 1; // c-th star counting from b (b itself = 1)
// status of a porutham for a given count (bride star → groom star), checked to be the same for every bride star
function countStatus(key, c) {
  const k = ORDER_IDX(key);
  const set = new Set(P.STARS.map(s => pairRes(s.id, fromStar(s.id, c)).items[k].status));
  if (set.size !== 1) throw new Error(key + ' status depends on star for count ' + c);
  return [...set][0];
}
const COUNTS = Array.from({ length: 27 }, (_, i) => i + 1);
const rangeText = arr => { // [14,15,…,27] -> "14–27"
  const out = []; let s = null, p = null;
  arr.forEach(n => { if (s === null) { s = p = n; } else if (n === p + 1) p = n; else { out.push(s === p ? s : s + '–' + p); s = p = n; } });
  if (s !== null) out.push(s === p ? s : s + '–' + p);
  return out.join(', ');
};
function hubCrumb(prefix, name) {
  return `<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}porutham/">10 பொருத்தங்கள்</a> › ${name}</nav>`;
}
const hubCrumbSchema = (name, url) => crumbSchema([[BRAND, SITE + '/'], ['10 திருமணப் பொருத்தங்கள்', SITE + '/porutham/'], [name, url]]);

function mahendramPage() {
  const prefix = '../../', url = SITE + '/porutham/mahendram/', info = P.INFO.mahendram, mi = ORDER_IDX('mahendram'), ri = ORDER_IDX('rajju');
  const W = pairRes(1, 2).items[mi].weight;
  const good = COUNTS.filter(c => countStatus('mahendram', c) === 'uthamam');
  if (COUNTS.some(c => countStatus('mahendram', c) === 'madhyamam')) throw new Error('mahendram has madhyamam');
  // counts where rajju always fails (same rajju) – from the engine
  const rajjuBad = good.filter(c => P.STARS.every(s => pairRes(s.id, fromStar(s.id, c)).items[ri].status === 'none'));
  const rajjuOkCounts = good.filter(c => !rajjuBad.includes(c));
  const countTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>எண்ணிக்கை</th><th>மகேந்திரம்</th><th>எண்ணிக்கை</th><th>மகேந்திரம்</th><th>எண்ணிக்கை</th><th>மகேந்திரம்</th></tr></thead><tbody>` +
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => '<tr>' + [i + 1, i + 10, i + 19].map(c => `<td><b>${c}</b>${c === 1 ? ' <small>(ஒரே நட்சத்திரம்)</small>' : ''}</td><td>${ST_CELL(countStatus('mahendram', c))}${rajjuBad.includes(c) ? ' <small>– ஆனால் ஒரே ரஜ்ஜு</small>' : ''}</td>`).join('') + '</tr>').join('') +
    '</tbody></table></div>';
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் நட்சத்திரம்</th><th>மகேந்திரம் உள்ள ஆண் நட்சத்திரங்கள்</th><th>இவற்றில் ரஜ்ஜுவும் சரியானவை</th></tr></thead><tbody>` +
    P.STARS.map(s => {
      const gs = good.map(c => fromStar(s.id, c));
      const ok = gs.filter(g => pairRes(s.id, g).rajjuOk);
      return `<tr><td>${starA(prefix, s)} <small>${s.en}</small></td><td style="white-space:normal;min-width:220px">${gs.map(g => S(g).ta).join(', ')}</td><td style="white-space:normal;min-width:180px">${ok.map(g => S(g).ta).join(', ')}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  // examples: Rohini bride
  const b0 = 4, exCounts = [good[0], rajjuBad[0], 5];
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>எண்ணிக்கை</th><th>மகேந்திரம்</th><th>ரஜ்ஜு</th><th>முடிவு</th><th></th></tr></thead><tbody>` +
    exCounts.map(c => { const g = fromStar(b0, c), r = pairRes(b0, g); return `<tr><td>${S(b0).ta}</td><td>${S(g).ta}</td><td>${c}</td><td>${ST_CELL(r.items[mi].status)}</td><td>${ST_CELL(r.items[ri].status)}</td><td>${r.verdict.ta.split(' – ')[0]}</td><td><a class="mini-btn" href="${prefix}?${pairQ(b0, g)}#result">விவரம் →</a></td></tr>`; }).join('') +
    '</tbody></table></div>';
  const pctPairs = Math.round(good.length / 27 * 1000) / 10;
  const faq = [
    ['மகேந்திரப் பொருத்தம் என்றால் என்ன?', `பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் எத்தனையாவது என்று எண்ணிப் பார்க்கும் பொருத்தம் இது. ${info.about} பற்றியதாகக் கருதப்படுகிறது. எண்ணிக்கை ${good.join(', ')} ஆக வந்தால் மகேந்திரப் பொருத்தம் உண்டு.`],
    ['மகேந்திரப் பொருத்தம் எப்படிக் கணக்கிடுவது?', `பெண்ணின் நட்சத்திரத்தை 1 என்று வைத்து, அசுவினி … ரேவதி வரிசையில் ஆணின் நட்சத்திரம் வரை எண்ணுங்கள் (ரேவதிக்குப் பிறகு மீண்டும் அசுவினி). உதாரணம்: ${S(b0).ta} பெண், ${S(fromStar(b0, good[0])).ta} ஆண் – எண்ணிக்கை ${good[0]}, எனவே மகேந்திரம் உண்டு.`],
    ['மகேந்திரம் இல்லையென்றால் திருமணம் செய்யலாமா?', `மகேந்திரம் கட்டாயப் பொருத்தம் அல்ல. 27-இல் ${good.length} எண்ணிக்கைகளுக்கு மட்டுமே இது வருவதால் பெரும்பாலான ஜோடிகளுக்கு (சுமார் ${Math.round(100 - pctPairs)}%) மகேந்திரம் இருக்காது. எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. ரஜ்ஜு, வேதை சரியாக இருந்து மற்ற பொருத்தங்கள் போதுமானதாக இருந்தால் தொடரலாம்.`],
    [`எண்ணிக்கை ${rajjuBad.join(', ')} வந்தால் ஏன் கவனம் தேவை?`, `இந்த எண்ணிக்கைகளில் மகேந்திரம் இருந்தாலும், ஆண் நட்சத்திரம் பெண் நட்சத்திரத்தின் அதே ரஜ்ஜுவில் விழுகிறது (ஒன்பது நட்சத்திரத்திற்கு ஒருமுறை ரஜ்ஜு வரிசை திரும்ப வருவதால்). ரஜ்ஜு இல்லாத ஜோடிக்கு எங்கள் கணிப்பான் "${pairRes(b0, fromStar(b0, rajjuBad[0])).verdict.ta}" என்றே கூறும்.`],
    ['ஆண், பெண் இடம் மாறினால் மகேந்திரம் மாறுமா?', `ஆம். எண்ணிக்கை எப்போதும் பெண் நட்சத்திரத்திலிருந்து தொடங்குவதால் திசை முக்கியம். உதாரணம்: ${S(b0).ta} பெண் – ${S(fromStar(b0, good[0])).ta} ஆண் என்றால் மகேந்திரம் ${STATUS_TA(pairRes(b0, fromStar(b0, good[0])).items[mi].status)}; ${S(fromStar(b0, good[0])).ta} பெண் – ${S(b0).ta} ஆண் என்றால் ${STATUS_TA(pairRes(fromStar(b0, good[0]), b0).items[mi].status)}.`]
  ];
  const schema = [hubCrumbSchema('மகேந்திரப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'மகேந்திரப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">மகேந்திரப் பொருத்தம் – 27 நட்சத்திர அட்டவணை<small>Mahendra Porutham in Tamil</small></h1>
  <p class="sp-lead"><b>மகேந்திரப் பொருத்தம்</b> ${info.about} பற்றிய பொருத்தமாகக் கருதப்படுகிறது. பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் <b>${good.join(', ')}</b> ஆவதாக வந்தால் இந்தப் பொருத்தம் உண்டு. உங்கள் நட்சத்திரத்திற்கு எந்த நட்சத்திரங்களுடன் மகேந்திரம் உண்டு என்பதைக் கீழே பாருங்கள்.</p>

  <div class="sp-facts">
    <div><span>பொருத்தம் உண்டு</span><b>எண்ணிக்கை ${good.join(', ')}</b></div>
    <div><span>எண்ணும் முறை</span><b>பெண் நட்சத்திரம் → ஆண் நட்சத்திரம்</b></div>
    <div><span>ஒவ்வொரு பெண் நட்சத்திரத்திற்கும்</span><b>${good.length} ஆண் நட்சத்திரங்கள்</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>மகேந்திரம் உள்ள நட்சத்திர ஜோடிகள்</span><b>சுமார் ${pctPairs}%</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு மகேந்திரம் உண்டா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து மகேந்திரம் உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">மகேந்திரப் பொருத்தம் கணக்கிடும் முறை</h2>
  <ol>
    <li>பெண்ணின் ஜென்ம நட்சத்திரத்தை <b>1</b> என்று எடுத்துக்கொள்ளுங்கள்.</li>
    <li>அசுவினி, பரணி … ரேவதி என்ற வரிசையில் ஆணின் நட்சத்திரம் வரை எண்ணுங்கள்; ரேவதிக்குப் பிறகு மீண்டும் அசுவினியிலிருந்து தொடருங்கள்.</li>
    <li>வரும் எண் <b>${good.join(', ')}</b> – இவற்றில் ஒன்றாக இருந்தால் மகேந்திரப் பொருத்தம் உண்டு (4-இல் தொடங்கி 3, 3 ஆகக் கூடும் வரிசை). மற்ற எண்களுக்கு இல்லை.</li>
  </ol>
  ${countTable}
  <p>முக்கியக் குறிப்பு: எண்ணிக்கை <b>${rajjuBad.join(', ')}</b> ஆக வந்தால் மகேந்திரம் இருந்தாலும் இருவரும் ஒரே <a href="${prefix}porutham/rajju/">ரஜ்ஜு</a>வில் இருப்பார்கள். ஆகவே உண்மையில் பயன் தரும் மகேந்திர எண்ணிக்கைகள் ${rajjuOkCounts.join(', ')}. பெரும்பாலான தமிழ் ஜோதிடக் குறிப்புகள் இதே ${good.length} எண்ணிக்கைகளைத் தருகின்றன.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">27 நட்சத்திரங்களுக்கும் மகேந்திரப் பொருத்தம்</h2>
  <p class="muted-note">இடது பக்கம் பெண்ணின் நட்சத்திரம். மூன்றாவது நெடுவரிசையில் ரஜ்ஜுவும் சரியாக உள்ளவை மட்டும்.</p>
  ${starTable}

  <h2 class="sp-h">எங்கள் கணிப்பானின் உண்மையான முடிவுகள்</h2>
  <p class="muted-note">${S(b0).ta} நட்சத்திரப் பெண்ணுக்கு மூன்று உதாரணங்கள்; "விவரம்" அழுத்தினால் 10 பொருத்தமும் தெரியும்.</p>
  ${exTable}

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'mahendram')}
</article>`;
  return layout({ prefix, title: 'மகேந்திரப் பொருத்தம் – 27 நட்சத்திரங்களுக்கும் பொருந்தும் நட்சத்திரங்கள் | Mahendra Porutham',
    desc: '✓ மகேந்திரப் பொருத்தம் கணக்கிடும் எளிய முறை (4, 7, 10, 13…) ✓ 27 நட்சத்திரங்களுக்கும் பொருந்தும் நட்சத்திர அட்டவணை ✓ முழு விளக்கம் தமிழில், இலவசம். Mahendra porutham.',
    canonical: url, body, schema });
}

function streePage() {
  const prefix = '../../', url = SITE + '/porutham/stree-deergham/', info = P.INFO.stree, si = ORDER_IDX('stree'), di = ORDER_IDX('dinam'), mi = ORDER_IDX('mahendram');
  const W = pairRes(1, 2).items[si].weight;
  const byS = st => COUNTS.filter(c => countStatus('stree', c) === st);
  const U = byS('uthamam'), M = byS('madhyamam'), N = byS('none');
  // two-way: counts that give uthamam in both directions (reverse count of c is 29 - c for different stars)
  const both = U.filter(c => c > 1 && pairRes(1, fromStar(1, c)).items[si].status === 'uthamam' && pairRes(fromStar(1, c), 1).items[si].status === 'uthamam');
  const countTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>எண்ணிக்கை</th><th>ஸ்திரீ தீர்க்கம்</th><th>மகேந்திரம்</th><th>தினம்</th></tr></thead><tbody>` +
    COUNTS.map(c => `<tr><td><b>${c}</b>${c === 1 ? ' <small>(ஒரே நட்சத்திரம்)</small>' : ''}</td><td>${ST_CELL(countStatus('stree', c))}</td><td>${ST_CELL(countStatus('mahendram', c))}</td><td>${c === 1 ? '<small>ஏக நட்சத்திர விதி</small>' : ST_CELL(countStatus('dinam', c))}</td></tr>`).join('') +
    '</tbody></table></div>';
  const starTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் நட்சத்திரம்</th><th>உத்தமம் (ஆண் நட்சத்திரம்)</th><th>மத்திமம்</th><th>பொருத்தம் இல்லை</th></tr></thead><tbody>` +
    P.STARS.map(s => {
      const span = arr => { const a = S(fromStar(s.id, arr[0])).ta, z = S(fromStar(s.id, arr[arr.length - 1])).ta; return a === z ? a : a + ' முதல் ' + z + ' வரை'; };
      return `<tr><td>${starA(prefix, s)} <small>${s.en}</small></td><td>${span(U)}</td><td>${span(M)}</td><td>${span(N)}</td></tr>`;
    }).join('') + '</tbody></table></div>';
  const b0 = 12; // Uthiram bride
  const exC = [U[0] + 2, M[0], N[2]];
  const exTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண்</th><th>ஆண்</th><th>எண்ணிக்கை</th><th>ஸ்திரீ தீர்க்கம்</th><th>மொத்தப் பொருத்தம்</th><th></th></tr></thead><tbody>` +
    exC.map(c => { const g = fromStar(b0, c), r = pairRes(b0, g); return `<tr><td>${S(b0).ta}</td><td>${S(g).ta}</td><td>${c}</td><td>${ST_CELL(r.items[si].status)}</td><td>${r.matched}/10 · ${r.verdict.ta.split(' – ')[0]}</td><td><a class="mini-btn" href="${prefix}?${pairQ(b0, g)}#result">விவரம் →</a></td></tr>`; }).join('') +
    '</tbody></table></div>';
  const faq = [
    ['ஸ்திரீ தீர்க்கப் பொருத்தம் என்றால் என்ன?', `"ஸ்திரீ" என்றால் பெண், "தீர்க்கம்" என்றால் நீண்டது. மணமகளின் நலமும் குடும்பச் செழிப்பும் (${info.about}) பற்றிய பொருத்தம் இது. பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் போதுமான தூரத்தில் இருக்க வேண்டும் என்பதே இதன் விதி.`],
    ['ஸ்திரீ தீர்க்கம் எத்தனை நட்சத்திரம் இருக்க வேண்டும்?', `பெண் நட்சத்திரத்தை 1 என்று எண்ணி, ஆண் நட்சத்திரம் ${rangeText(U)} ஆவதாக இருந்தால் உத்தமம்; ${rangeText(M)} என்றால் மத்திமம்; ${rangeText(N)} என்றால் பொருத்தம் இல்லை – இது எங்கள் கணிப்பான் பின்பற்றும் விதி.`],
    ['ஒரே நட்சத்திரம் என்றால் ஸ்திரீ தீர்க்கம் உண்டா?', `ஒரே நட்சத்திரம் என்றால் எண்ணிக்கை 1; எனவே ஸ்திரீ தீர்க்கம் ${STATUS_TA(countStatus('stree', 1))}. ஒரே நட்சத்திரத் திருமணத்திற்கான தனி விதிகளை <a href="${prefix}porutham/dinam/#same-star">தினப் பொருத்தம்</a> பக்கத்தில் பார்க்கலாம்.`],
    ['இருவருக்கும் ஒரே நேரத்தில் ஸ்திரீ தீர்க்கம் உத்தமமாக இருக்குமா?', `ஸ்திரீ தீர்க்கம் பெண்ணிடமிருந்து மட்டுமே எண்ணப்படுகிறது. இருவரும் இடம் மாறினால் எண்ணிக்கை மாறும் (முன்னோக்கி ${both[0]} என்றால் பின்னோக்கி ${29 - both[0]}). எண்ணிக்கை ${both.join(', ')} ஆக இருந்தால் மட்டுமே இரண்டு திசையிலும் உத்தமம் வரும்.`],
    ['ஸ்திரீ தீர்க்கம் இல்லாவிட்டால் திருமணம் செய்யக் கூடாதா?', `இது கட்டாயப் பொருத்தம் அல்ல; எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100. சில ஜோதிடர்கள் 7க்கு மேல் இருந்தாலே ஏற்றுக்கொள்கின்றனர்; வேறு சிலர் 13க்கு மேல் மட்டுமே ஏற்கின்றனர். ரஜ்ஜு, வேதை சரியாக இருந்தால், முழு ஜாதகத்தைப் பார்த்து முடிவு செய்யலாம்.`]
  ];
  const schema = [hubCrumbSchema('ஸ்திரீ தீர்க்கப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'ஸ்திரீ தீர்க்கப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">ஸ்திரீ தீர்க்கப் பொருத்தம் – எத்தனை நட்சத்திரம் இருக்க வேண்டும்?<small>Stree Deergha Porutham in Tamil</small></h1>
  <p class="sp-lead"><b>ஸ்திரீ தீர்க்கப் பொருத்தம்</b> மணமகளின் நலம், குடும்பச் செழிப்பு பற்றியதாகக் கருதப்படுகிறது. பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் எவ்வளவு தூரத்தில் உள்ளது என்பதை வைத்தே இது முடிவாகிறது – தூரம் அதிகமானால் சிறப்பு. 27 நட்சத்திரங்களுக்கும் எளிய அட்டவணை கீழே.</p>

  <div class="sp-facts">
    <div><span>உத்தமம்</span><b>எண்ணிக்கை ${rangeText(U)} (13க்கு மேல்)</b></div>
    <div><span>மத்திமம்</span><b>எண்ணிக்கை ${rangeText(M)}</b></div>
    <div><span>பொருத்தம் இல்லை</span><b>எண்ணிக்கை ${rangeText(N)}</b></div>
    <div><span>எண்ணும் முறை</span><b>பெண் நட்சத்திரம் → ஆண் நட்சத்திரம்</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு ஸ்திரீ தீர்க்கம் உண்டா?</b><br><span>இருவரின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் உடனே பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">ஸ்திரீ தீர்க்கம் கணக்கிடும் முறை</h2>
  <ol>
    <li>பெண்ணின் நட்சத்திரத்தை <b>1</b> என்று வைத்து ஆணின் நட்சத்திரம் வரை எண்ணுங்கள் (ரேவதிக்குப் பிறகு அசுவினி).</li>
    <li>எண்ணிக்கை <b>13க்கு மேல்</b> (${rangeText(U)}) – உத்தமம்.</li>
    <li>எண்ணிக்கை <b>7க்கு மேல் 13 வரை</b> (${rangeText(M)}) – மத்திமம்.</li>
    <li>எண்ணிக்கை <b>7 அல்லது குறைவு</b> (${rangeText(N)}) – பொருத்தம் இல்லை.</li>
  </ol>
  <p class="muted-note">அதே எண்ணிக்கையை வைத்துதான் <a href="${prefix}porutham/mahendram/">மகேந்திரம்</a>, <a href="${prefix}porutham/dinam/">தினம்</a> ஆகியவையும் பார்க்கப்படுகின்றன – ஒரே அட்டவணையில்:</p>
  ${countTable}
  <p>13க்கு மேல் உத்தமம் என்பதில் பெரும்பாலான தமிழ் ஜோதிடக் குறிப்புகள் ஒத்துப்போகின்றன; மத்திமத்தின் எல்லை (7 அல்லது 9) ஜோதிடருக்கு ஜோதிடர் சற்று மாறுபடுகிறது.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">27 நட்சத்திரங்களுக்கும் ஸ்திரீ தீர்க்க அட்டவணை</h2>
  <p class="muted-note">இடது பக்கம் பெண்ணின் நட்சத்திரம்; மற்ற நெடுவரிசைகளில் ஆணின் நட்சத்திரம் (நட்சத்திர வரிசைப்படி).</p>
  ${starTable}

  <h2 class="sp-h">உதாரணங்கள் – எங்கள் கணிப்பான் முடிவு</h2>
  ${exTable}
  <p>ஸ்திரீ தீர்க்கம் ஒரு பொருத்தம் மட்டுமே; இறுதி முடிவு ரஜ்ஜு, வேதை உட்பட 10 பொருத்தங்களையும் சேர்த்தே எடுக்கப்படுகிறது.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'stree-deergham')}
</article>`;
  return layout({ prefix, title: 'ஸ்திரீ தீர்க்கப் பொருத்தம் – 27 நட்சத்திர அட்டவணை, கணக்கிடும் முறை | Stree Deergham Porutham',
    desc: '✓ ஸ்திரீ தீர்க்கம் எத்தனை நட்சத்திரம் இருக்க வேண்டும் – எளிய விதி ✓ 27 நட்சத்திரங்களுக்கும் உத்தமம், மத்திமம் அட்டவணை ✓ முழு விளக்கம் தமிழில், இலவசம். Stree deergham porutham.',
    canonical: url, body, schema });
}

function vasiyamPage() {
  const prefix = '../../', url = SITE + '/porutham/vasiyam/', info = P.INFO.vasiyam;
  const W = pairRes(1, 2).items[ORDER_IDX('vasiyam')].weight;
  const st = (b, g) => rasiPair(b, g).vas;
  const list = (b, s) => P.RASIS.filter(g => st(b, g.id) === s).map(g => g.id);
  // vasya rasis of each rasi (uthamam = groom rasi is vasya to bride rasi)
  const vas = {}; P.RASIS.forEach(r => { vas[r.id] = list(r.id, 'uthamam'); });
  // consistency checks against the engine's rule
  P.RASIS.forEach(b => P.RASIS.forEach(g => {
    const exp = vas[b.id].includes(g.id) ? 'uthamam' : (vas[g.id].includes(b.id) || b.id === g.id) ? 'madhyamam' : 'none';
    if (st(b.id, g.id) !== exp) throw new Error('vasiyam rule mismatch ' + b.id + '-' + g.id);
  }));
  const mutual = []; P.RASIS.forEach(a => vas[a.id].forEach(b => { if (a.id < b && vas[b].includes(a.id)) mutual.push([a.id, b]); }));
  let cnt = { uthamam: 0, madhyamam: 0, none: 0 };
  P.RASIS.forEach(a => P.RASIS.forEach(b => cnt[st(a.id, b.id)]++));
  const pct = Math.round(cnt.none / 144 * 100);
  const vasTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ராசி</th><th>வசிய ராசி (ஆண்) – உத்தமம்</th><th>மத்திமம்</th></tr></thead><tbody>` +
    P.RASIS.map(b => `<tr><td>${rasiA(prefix, b.id)} <small>${b.en}</small></td><td><b>${vas[b.id].map(g => R(g).ta).join(', ')}</b></td><td style="white-space:normal;min-width:160px">${list(b.id, 'madhyamam').map(g => R(g).ta).join(', ')}</td></tr>`).join('') +
    '</tbody></table></div>';
  const matrix = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பெண் ↓ / ஆண் →</th>${P.RASIS.map(g => `<th>${g.ta}</th>`).join('')}</tr></thead><tbody>` +
    P.RASIS.map(b => `<tr><td><b>${b.ta}</b></td>` + P.RASIS.map(g => { const s = st(b.id, g.id); return `<td>${s === 'uthamam' ? '<span class="yes">✔</span>' : s === 'madhyamam' ? '◐' : '<span class="no">–</span>'}</td>`; }).join('') + '</tr>').join('') +
    '</tbody></table></div>';
  const ex = rasiStars(1, vas[1][0]), exRev = rasiStars(vas[1][0], 1);
  const faq = [
    ['வசியப் பொருத்தம் என்றால் என்ன?', `கணவன் மனைவிக்கு இடையிலான அன்பும் ஈர்ப்பும் (${info.about}) பற்றிய பொருத்தம். ஒவ்வொரு ராசிக்கும் சில "வசிய ராசிகள்" உண்டு; மணமகனின் ராசி மணமகளின் ராசிக்கு வசியமாக இருந்தால் இப்பொருத்தம் உண்டு.`],
    ['வசியப் பொருத்தம் எப்படிப் பார்ப்பது?', `நட்சத்திரம் அல்ல, ராசியை வைத்துப் பார்க்கப்படுகிறது. எங்கள் கணிப்பானில்: ஆண் ராசி பெண் ராசிக்கு வசியம் – உத்தமம்; பெண் ராசி ஆண் ராசிக்கு வசியம் (எதிர்த் திசை) அல்லது இருவரும் ஒரே ராசி – மத்திமம்; இரண்டும் இல்லையெனில் பொருத்தம் இல்லை.`],
    ['மேஷ ராசிப் பெண்ணுக்கு வசிய ராசிகள் எவை?', `மேஷத்திற்கு ${vas[1].map(g => R(g).ta).join(', ')} வசிய ராசிகள். ஆகவே மேஷப் பெண் – ${R(vas[1][0]).ta} ஆண் என்றால் வசியம் ${STATUS_TA(st(1, vas[1][0]))}; ${R(vas[1][0]).ta} பெண் – மேஷ ஆண் என்றால் ${STATUS_TA(st(vas[1][0], 1))}.`],
    ['இரண்டு பக்கமும் வசியமான ராசி ஜோடிகள் உண்டா?', mutual.length ? `ஆம் – ${mutual.map(p => R(p[0]).ta + ' – ' + R(p[1]).ta).join(', ')}. இந்த ஜோடிகளில் யார் பெண், யார் ஆண் என்றாலும் வசியம் உத்தமம்.` : 'எங்கள் அட்டவணைப்படி இரண்டு பக்கமும் உத்தமமான ஜோடி இல்லை.'],
    ['வசியம் இல்லையென்றால் என்ன?', `144 ராசி ஜோடிகளில் சுமார் ${pct}% ஜோடிகளுக்கு வசியம் இல்லை; எனவே இது மிகச் சாதாரணம். எங்கள் மதிப்பெண்ணில் இதன் எடை ${W}/100 மட்டுமே. ரஜ்ஜு, வேதை சரியாக இருந்தால் வசியம் இல்லை என்பதற்காக மட்டும் நிராகரிப்பதில்லை.`]
  ];
  const schema = [hubCrumbSchema('வசியப் பொருத்தம்', url), faqSchema(faq)];
  const body = `
${hubCrumb(prefix, 'வசியப் பொருத்தம்')}
<article class="star-page">
  <h1 class="sp-title">வசியப் பொருத்தம் – 12 ராசிகளின் வசிய ராசி அட்டவணை<small>Vasiya Porutham in Tamil</small></h1>
  <p class="sp-lead"><b>வசியப் பொருத்தம்</b> கணவன் மனைவிக்கு இடையிலான அன்பும் ஈர்ப்பும் பற்றியது. இது நட்சத்திரத்தை அல்ல, இருவரின் <b>ராசியை</b> வைத்துப் பார்க்கப்படுகிறது. உங்கள் ராசிக்கு எந்த ராசிகள் வசியம் என்பதைக் கீழே உள்ள அட்டவணையில் பாருங்கள்.</p>

  <div class="sp-facts">
    <div><span>பார்க்கப்படுவது</span><b>பெண் ராசி → ஆண் ராசி</b></div>
    <div><span>உத்தமம்</span><b>ஆண் ராசி பெண் ராசிக்கு வசியம்</b></div>
    <div><span>மத்திமம்</span><b>எதிர்த் திசையில் வசியம் / ஒரே ராசி</b></div>
    <div><span>எங்கள் மதிப்பெண்ணில் எடை</span><b>${W} / 100</b></div>
    <div><span>வசியம் இல்லாத ராசி ஜோடிகள்</span><b>சுமார் ${pct}%</b></div>
  </div>

  <div class="sp-cta"><div><b>உங்கள் ஜோடிக்கு வசியம் உண்டா?</b><br><span>இருவரின் நட்சத்திரம், ராசி கொடுத்து வசியம் உட்பட 10 பொருத்தமும் மதிப்பெண்ணுடன் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">12 ராசிகளின் வசிய ராசிகள்</h2>
  <p class="muted-note">இடது பக்கம் பெண்ணின் ராசி. "மத்திமம்" நெடுவரிசையில் – பெண் ராசியை வசியமாகக் கொண்ட ஆண் ராசிகளும், அதே ராசியும்.</p>
  ${vasTable}
  <p>வசிய ராசி அட்டவணை எல்லா நூல்களிலும் ஒன்றாக இல்லை. உதாரணமாக, சில தமிழ் ஜோதிடக் குறிப்புகள் சிம்மத்திற்கு மகரத்தையும், விருச்சிகத்திற்குக் கடகத்துடன் கன்னியையும் வசிய ராசிகளாகத் தருகின்றன. உங்கள் குடும்ப ஜோதிடர் வேறு அட்டவணையைப் பின்பற்றினால் அவரது முடிவையே கருத்தில் கொள்ளுங்கள்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">12 × 12 வசியப் பொருத்த அட்டவணை</h2>
  <p class="muted-note">✔ = உத்தமம், ◐ = மத்திமம், – = பொருத்தம் இல்லை. வரிசை = பெண் ராசி, நெடுவரிசை = ஆண் ராசி.</p>
  ${matrix}

  <h2 class="sp-h">திசை ஏன் முக்கியம்?</h2>
  <p>மேஷப் பெண் – ${R(vas[1][0]).ta} ஆண்: வசியம் <b>${STATUS_TA(st(1, vas[1][0]))}</b> (<a href="${prefix}?${ex.q}#result">கணிப்பானில் பார்</a>). அதே ராசிகள் இடம் மாறினால் – ${R(vas[1][0]).ta} பெண், மேஷ ஆண்: <b>${STATUS_TA(st(vas[1][0], 1))}</b> (<a href="${prefix}?${exRev.q}#result">கணிப்பானில் பார்</a>). ${mutual.length ? `இரண்டு திசையிலும் உத்தமமான ஜோடிகள்: ${mutual.map(p => R(p[0]).ta + ' – ' + R(p[1]).ta).join(', ')}.` : ''}</p>
  <p>வசியம், <a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம்</a>, <a href="${prefix}porutham/rasi-athipathi/">ராசி அதிபதிப் பொருத்தம்</a> – இந்த மூன்றும் ராசி அளவில் பார்க்கப்படுபவை. ஒவ்வொரு ராசியின் முழு விவரத்திற்கு <a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a> பக்கத்தைப் பாருங்கள்.</p>

  ${faqHtml(faq)}
  ${guideLinks(prefix, 'vasiyam')}
</article>`;
  return layout({ prefix, title: 'வசியப் பொருத்தம் – 12 ராசிகளுக்கும் வசிய ராசிகள் அட்டவணை | Vasiya Porutham',
    desc: '✓ உங்கள் ராசிக்கு எந்த ராசிகள் வசியம் – 12 ராசிகளுக்கும் அட்டவணை ✓ 12×12 வசியப் பொருத்த அட்டவணை ✓ முழு விளக்கம் தமிழில், இலவசம். Vasiya porutham in Tamil.',
    canonical: url, body, schema });
}

const GUIDE_SLUG = { dinam: 'dinam', ganam: 'ganam', mahendram: 'mahendram', stree: 'stree-deergham', yoni: 'yoni', rasi: 'rasi-porutham', adhipathi: 'rasi-athipathi', vasiyam: 'vasiyam', rajju: 'rajju', vedhai: 'vedhai' };
function poruthamHubPage() {
  const prefix = '../', url = SITE + '/porutham/';
  // every bride (star, rasi) × groom (star, rasi) combination that exists
  const combos = []; P.STARS.forEach(s => P.rasisForStar(s.id).forEach(r => combos.push({ star: s.id, rasi: r })));
  const res = []; combos.forEach(b => combos.forEach(g => res.push(P.match(b, g))));
  const total = res.length;
  const pc = n => Math.round(n / total * 1000) / 10;
  const first = res[0];
  const keyStats = P.ORDER.map((k, i) => ({ k, w: first.items[i].weight, mand: !!P.INFO[k].mandatory, ok: pc(res.filter(r => r.items[i].status !== 'none').length) }));
  const totalW = keyStats.reduce((a, b) => a + b.w, 0);
  const cards = keyStats.map((x, i) => `<a class="hub-card" href="${prefix}porutham/${GUIDE_SLUG[x.k]}/"><span class="g-num">${i + 1}</span><b>${P.INFO[x.k].ta}</b><small>${P.INFO[x.k].en}</small><span>${P.INFO[x.k].about}${x.mand ? ' · கட்டாயம்' : ''}</span></a>`).join('');
  const statTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>பொருத்தம்</th><th>பார்க்கப்படுவது</th><th>எடை</th><th>பொருந்தும் ஜோடிகள்</th></tr></thead><tbody>` +
    keyStats.map((x, i) => `<tr><td>${i + 1}</td><td><a href="${prefix}porutham/${GUIDE_SLUG[x.k]}/">${P.INFO[x.k].ta}</a>${x.mand ? ' <small class="no">கட்டாயம்</small>' : ''}</td><td>${['rasi', 'adhipathi', 'vasiyam'].includes(x.k) ? 'ராசி' : 'நட்சத்திரம்'}</td><td>${x.w}</td><td>${x.ok}%</td></tr>`).join('') +
    `</tbody></table></div>`;
  const bothOk = pc(res.filter(r => r.rajjuOk && r.vedhaiOk).length);
  const dist = {}; res.forEach(r => { dist[r.matched] = (dist[r.matched] || 0) + 1; });
  const distRows = Object.keys(dist).map(Number).sort((a, b) => b - a);
  const distTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பொருந்தும் பொருத்தங்கள்</th><th>ஜோடிகள்</th><th>சதவீதம்</th></tr></thead><tbody>` +
    distRows.map(n => `<tr><td>${n} / 10</td><td>${dist[n]}</td><td>${pc(dist[n])}%<span class="bar" style="width:${Math.round(pc(dist[n]) * 3)}px"></span></td></tr>`).join('') + '</tbody></table></div>';
  const lv = {}; res.forEach(r => { lv[r.verdict.ta] = (lv[r.verdict.ta] || 0) + 1; });
  const lvOrder = ['great', 'good', 'ok', 'low', 'bad'];
  const lvRows = []; lvOrder.forEach(l => res.filter(r => r.verdict.level === l).forEach(r => { if (!lvRows.includes(r.verdict.ta)) lvRows.push(r.verdict.ta); }));
  const verdictTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>கணிப்பான் முடிவு</th><th>ஜோடிகள்</th></tr></thead><tbody>` +
    lvRows.map(t => `<tr><td>${t}</td><td>${pc(lv[t])}%</td></tr>`).join('') + '</tbody></table></div>';
  const great = res.filter(r => r.verdict.level === 'great');
  const faq = [
    ['திருமணப் பொருத்தம் எத்தனை?', `தமிழ் மரபில் பொதுவாக 10 பொருத்தங்கள் (தசப் பொருத்தம்) பார்க்கப்படுகின்றன: ${P.ORDER.map(k => P.INFO[k].ta).join(', ')}. சில ஜோதிடர்கள் இன்னும் சில பொருத்தங்களைச் சேர்த்து 12 ஆகவும் பார்ப்பதுண்டு.`],
    ['10 பொருத்தங்களில் மிக முக்கியமானது எது?', `${keyStats.filter(x => x.mand).map(x => P.INFO[x.k].ta).join(', ')} – இவை இரண்டும் கட்டாயமாகப் பார்க்கப்படுகின்றன. இவற்றில் ஒன்று இல்லையென்றால் மற்ற பொருத்தங்கள் எத்தனை இருந்தாலும் எங்கள் கணிப்பான் பரிந்துரைப்பதில்லை. எங்கள் மதிப்பெண்ணில் ரஜ்ஜுவுக்கு மட்டும் ${keyStats.find(x => x.k === 'rajju').w}/100 எடை.`],
    ['பொருத்த மதிப்பெண் எப்படிக் கணக்கிடப்படுகிறது?', `ஒவ்வொரு பொருத்தத்திற்கும் ஒரு எடை உண்டு (மொத்தம் ${totalW}). உத்தமம் என்றால் முழு எடை, மத்திமம் என்றால் ${Math.round(P.STATUS.madhyamam.pts * 100)}%, பொருத்தம் இல்லையென்றால் 0. இவற்றின் கூட்டுத்தொகையே 100-க்கு மதிப்பெண்.`],
    ['எத்தனை பொருத்தம் இருந்தால் திருமணம் செய்யலாம்?', `ரஜ்ஜு, வேதை இரண்டும் இருக்க வேண்டும்; அதன் பிறகு எங்கள் கணிப்பானில் 6 அல்லது அதற்கு மேற்பட்ட பொருத்தங்களும் 60+ மதிப்பெண்ணும் இருந்தால் "நல்ல பொருத்தம்". எல்லா நட்சத்திர–ராசி ஜோடிகளிலும் சுமார் ${pc(great.length)}% மட்டுமே "மிகச் சிறந்த பொருத்தம்" பெறுகின்றன. இறுதி முடிவுக்கு முழு ஜாதகத்தையும் ஜோதிடரிடம் காட்டவும்.`],
    ['10 பொருத்தமும் இருந்தால்தான் திருமணம் செய்ய வேண்டுமா?', `இல்லை. ${total} நட்சத்திர–ராசி ஜோடிகளில் ${dist[10] ? pc(dist[10]) + '% மட்டுமே' : 'எதற்கும்'} 10க்கு 10 பொருந்துகின்றன. நட்சத்திரப் பொருத்தம் ஒரு தொடக்கம் மட்டுமே; இருவரின் விருப்பம், குடும்பப் புரிதல், முழு ஜாதகம் ஆகியவையும் முக்கியம்.`]
  ];
  const schema = [crumbSchema([[BRAND, SITE + '/'], ['10 திருமணப் பொருத்தங்கள்', url]]), faqSchema(faq),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: '10 திருமணப் பொருத்தங்கள் – விளக்கம்', url,
      hasPart: P.ORDER.map(k => ({ '@type': 'WebPage', name: P.INFO[k].ta, url: `${SITE}/porutham/${GUIDE_SLUG[k]}/` })) }];
  const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › 10 பொருத்தங்கள்</nav>
<article class="star-page">
  <h1 class="sp-title">10 திருமணப் பொருத்தங்கள் – முழு விளக்கம்<small>Thirumana Porutham – 10 Poruthams Explained</small></h1>
  <p class="sp-lead">தமிழ் மரபில் திருமணத்திற்கு முன் மணமக்களின் நட்சத்திரம், ராசி ஆகியவற்றை வைத்து <b>10 பொருத்தங்கள்</b> பார்க்கப்படுகின்றன. ஒவ்வொரு பொருத்தமும் என்ன, எப்படிக் கணக்கிடுவது, உங்கள் நட்சத்திரத்திற்கு எது பொருந்தும் என்பதை அட்டவணைகளுடன் தனித்தனிப் பக்கங்களில் விளக்கியுள்ளோம். கீழே ஒரு பொருத்தத்தைத் தேர்ந்தெடுங்கள்.</p>

  <div class="hub-grid">${cards}</div>

  <div class="sp-cta"><div><b>இருவரின் நட்சத்திரமும் தெரியுமா?</b><br><span>10 பொருத்தமும் ஒரே நேரத்தில், மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>

  <h2 class="sp-h">10 பொருத்தங்கள் – ஒரே பார்வையில்</h2>
  <p class="muted-note">"பொருந்தும் ஜோடிகள்" = எல்லா நட்சத்திர–ராசி ஜோடிகளிலும் (${total}) அந்தப் பொருத்தம் உத்தமம் அல்லது மத்திமமாக வருபவை – எங்கள் கணிப்பான் கணக்கிட்டது.</p>
  ${statTable}
  <p>ரஜ்ஜு, வேதை இரண்டும் சரியாக உள்ள ஜோடிகள் சுமார் <b>${bothOk}%</b>. மற்ற எட்டுப் பொருத்தங்கள் இவற்றுக்குப் பிறகுதான் கணக்கில் வருகின்றன. ராசி சார்ந்த மூன்று பொருத்தங்களுக்கு <a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a>, நட்சத்திர வாரியான பட்டியலுக்கு <a href="${prefix}natchathiram/">27 நட்சத்திரப் பொருத்தம்</a> பக்கங்களைப் பாருங்கள்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">எத்தனை ஜோடிகளுக்கு எத்தனை பொருத்தம்?</h2>
  ${distTable}
  <p>எத்தனை பொருத்தம் இருந்தால் போதும் என்பதில் ஆதாரங்கள் எப்படி வேறுபடுகின்றன, ரஜ்ஜு இல்லாத அதிக எண்ணிக்கை ஜோடிகள் எத்தனை என்பதற்கு: <a href="${prefix}katturai/porutham-ethanai-irukka-vendum/">திருமணப் பொருத்தம் எத்தனை இருக்க வேண்டும்?</a></p>

  <h2 class="sp-h">கணிப்பான் முடிவுகள் – எவ்வளவு ஜோடிகளுக்கு?</h2>
  ${verdictTable}
  <p>ஊர், குடும்ப வழக்கத்திற்கு ஏற்ப ஜோதிடர்களின் விதிகள் சற்று மாறுபடலாம்; ஒவ்வொரு பொருத்தப் பக்கத்திலும் அந்த வேறுபாடுகளைக் குறிப்பிட்டுள்ளோம். நட்சத்திரப் பொருத்தத்துடன் ஜாதகத்தில் தனியாகப் பார்க்கப்படும் <a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a>, <a href="${prefix}katturai/rahu-ketu-dosham/">ராகு கேது தோஷம்</a> பற்றியும் படியுங்கள்.</p>

  ${faqHtml(faq)}
</article>`;
  return layout({ prefix, title: '10 திருமணப் பொருத்தங்கள் – ஒவ்வொன்றின் முழு விளக்கம், அட்டவணைகள் | 10 Porutham in Tamil',
    desc: '✓ தினம் முதல் வேதை வரை 10 பொருத்தங்களும் எளிய விளக்கத்துடன் ✓ ஒவ்வொன்றுக்கும் நட்சத்திர / ராசி அட்டவணை, மதிப்பெண் முறை ✓ முற்றிலும் இலவசம். 10 porutham in Tamil.',
    canonical: url, body, schema });
}

// ---- write ----
fs.mkdirSync(path.join(ROOT, 'rasi'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'rasi/index.html'), rasiHubPage());
P.RASIS.filter(r => rasiBuilt(r.id)).forEach(r => {
  const d = path.join(ROOT, 'rasi', RASI_SLUGS[r.id - 1]);
  fs.mkdirSync(d, { recursive: true });
  fs.writeFileSync(path.join(d, 'index.html'), rasiPage(r.id));
});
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
fs.mkdirSync(path.join(ROOT, 'porutham/rajju'), { recursive: true });
fs.writeFileSync(path.join(ROOT, 'porutham/rajju/index.html'), rajjuPage());
['vedhai', 'ganam', 'yoni', 'dinam', 'rasi-porutham', 'rasi-athipathi'].forEach(k => fs.mkdirSync(path.join(ROOT, 'porutham', k), { recursive: true }));
fs.writeFileSync(path.join(ROOT, 'porutham/vedhai/index.html'), vedhaiPage());
fs.writeFileSync(path.join(ROOT, 'porutham/ganam/index.html'), ganamPage());
fs.writeFileSync(path.join(ROOT, 'porutham/yoni/index.html'), yoniPage());
fs.writeFileSync(path.join(ROOT, 'porutham/dinam/index.html'), dinamPage());
fs.writeFileSync(path.join(ROOT, 'porutham/rasi-porutham/index.html'), rasiPoruthamPage());
fs.writeFileSync(path.join(ROOT, 'porutham/rasi-athipathi/index.html'), rasiAthipathiPage());
['mahendram', 'stree-deergham', 'vasiyam'].forEach(k => fs.mkdirSync(path.join(ROOT, 'porutham', k), { recursive: true }));
fs.writeFileSync(path.join(ROOT, 'porutham/mahendram/index.html'), mahendramPage());
fs.writeFileSync(path.join(ROOT, 'porutham/stree-deergham/index.html'), streePage());
fs.writeFileSync(path.join(ROOT, 'porutham/vasiyam/index.html'), vasiyamPage());
fs.writeFileSync(path.join(ROOT, 'porutham/index.html'), poruthamHubPage());
const kovilUrls = require('./kovil.js')({ ROOT, SITE, BRAND, layout });
const muhurthamUrls = MU_MONTHS.build({ ROOT, SITE, BRAND, MONTHS_TA, muhurtham: MUHURTHAM_2027, layout, faqHtml, faqSchema, crumbSchema, starSlugs: SLUGS, rasiSlugs: RASI_SLUGS });
const kalamUrls = require('./kalam-pages.js')({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema });
const gowriUrls = require('./gowri-pages.js')({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema });
const chandraUrls = require('./chandrashtamam-pages.js')({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema, rasiSlugs: RASI_SLUGS, starSlugs: SLUGS });
const katturaiUrls = require('./katturai.js')({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema, rasiSlugs: RASI_SLUGS });
const pairUrls = require('./star-pair-pages.js')({ ROOT, SITE, BRAND, layout, faqHtml, faqSchema, crumbSchema, starSlugs: SLUGS, rasiSlugs: RASI_SLUGS });
const calendarUrls = require('./calendar.js')({ ROOT, SITE, BRAND, layout, muhurtham: MUHURTHAM_2027 });
const urls = [['/', '1.0', 'weekly'], ['/panchangam/', '0.9', 'daily'], ['/muhurtham/2027/', '0.9', 'weekly'], ['/natchathiram/', '0.9', 'monthly'], ['/rasi/', '0.9', 'monthly'], ['/porutham/', '0.9', 'monthly'], ['/porutham/rajju/', '0.8', 'monthly'], ['/porutham/vedhai/', '0.8', 'monthly'], ['/porutham/ganam/', '0.8', 'monthly'], ['/porutham/yoni/', '0.8', 'monthly'], ['/porutham/dinam/', '0.8', 'monthly'], ['/porutham/rasi-porutham/', '0.8', 'monthly'], ['/porutham/rasi-athipathi/', '0.8', 'monthly'], ['/porutham/mahendram/', '0.8', 'monthly'], ['/porutham/stree-deergham/', '0.8', 'monthly'], ['/porutham/vasiyam/', '0.8', 'monthly']]
  .concat(RASI_SLUGS.filter((sl, i) => rasiBuilt(i + 1)).map(sl => ['/rasi/' + sl + '/', '0.8', 'monthly']))
  .concat(SLUGS.map(sl => ['/natchathiram/' + sl + '/', '0.8', 'monthly']))
  .concat(muhurthamUrls)
  .concat(kovilUrls)
  .concat(calendarUrls)
  .concat(kalamUrls)
  .concat(gowriUrls)
  .concat(chandraUrls)
  .concat(katturaiUrls)
  .concat(pairUrls)
  .concat([['/about.html', '0.3', 'yearly'], ['/privacy.html', '0.2', 'yearly'], ['/terms.html', '0.2', 'yearly']]);
fs.writeFileSync(path.join(ROOT, 'sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  urls.map(([u, p, c]) => `  <url><loc>${SITE}${u}</loc><lastmod>${TODAY}</lastmod><changefreq>${c}</changefreq><priority>${p}</priority></url>`).join('\n') + '\n</urlset>\n');
console.log('Built hub + ' + SLUGS.length + ' star pages + sitemap (' + urls.length + ' URLs)');
