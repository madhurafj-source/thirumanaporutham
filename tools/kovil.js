/*
 * Temple blog (கோயில்கள்) generator – used by tools/build-star-pages.js.
 * One JSON file per post in content/kovil/<slug>.json  →  /kovil/<slug>/index.html
 * Hub page: /kovil/ (newest first). Linked ONLY from the footer (owner's rule) + sitemap.
 *
 * Post JSON fields:
 *  slug, date (YYYY-MM-DD), title (Tamil H1/SEO title), titleEn (short English keyword part),
 *  desc (meta description – ✓ benefit style, every claim true), temple, templeEn, place, district,
 *  tags[], summary, facts[[label, value]], sections[{h, p[]}], visit{timings, note}, mapQuery,
 *  faqs[[q, a]], related[slugs], sources[{title, url}],
 *  image (optional): {src, alt, credit} – ONLY free-licensed images with verified author + licence
 *  (e.g. Wikimedia Commons); credit is shown under the photo. Without image an original cover is drawn.
 */
'use strict';
const fs = require('fs');
const path = require('path');

module.exports = function buildKovil({ ROOT, SITE, BRAND, layout }) {
  const dir = path.join(ROOT, 'content/kovil');
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const posts = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => f.endsWith('.json'))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => b.date.localeCompare(a.date)) : [];
  const bySlug = Object.fromEntries(posts.map(p => [p.slug, p]));
  const MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  const taDate = d => { const [y, m, dd] = d.split('-').map(Number); return dd + ' ' + MONTHS[m - 1] + ' ' + y; };

  // Original cover illustration: gopuram + temple name (no third-party image rights involved)
  function cover(p, small) {
    const id = 'g' + p.slug.replace(/[^a-z0-9]/gi, '');
    const cx = small ? 300 : 300, baseY = 286, tierH = small ? 22 : 19, n = 7;
    let g = '';
    for (let i = 0; i < n; i++) {
      const wb = 190 - i * 22, wt = wb - 18, yb = baseY - 40 - i * tierH, yt = yb - tierH;
      g += `<polygon points="${cx - wb / 2},${yb} ${cx + wb / 2},${yb} ${cx + wt / 2},${yt} ${cx - wt / 2},${yt}" fill="url(#${id}t)" stroke="#9a6408" stroke-width=".8"/>`;
      const niches = Math.max(1, Math.floor(wt / 26));
      for (let k = 0; k < niches; k++) {
        const nx = cx - wt / 2 + 8 + k * ((wt - 16) / niches) + ((wt - 16) / niches - 8) / 2;
        g += `<rect x="${nx.toFixed(1)}" y="${yt + 5}" width="8" height="${tierH - 9}" rx="4" fill="#7a1020" opacity=".55"/>`;
      }
    }
    const topY = baseY - 40 - n * tierH;
    // barrel roof + kalasams
    g += `<path d="M${cx - 62},${topY} Q${cx},${topY - 34} ${cx + 62},${topY} Z" fill="url(#${id}t)" stroke="#9a6408" stroke-width=".8"/>`;
    for (let k = -2; k <= 2; k++) g += `<line x1="${cx + k * 22}" y1="${topY - 14 + Math.abs(k) * 4}" x2="${cx + k * 22}" y2="${topY - 30 + Math.abs(k) * 4}" stroke="#ffe7a3" stroke-width="2"/><circle cx="${cx + k * 22}" cy="${topY - 31 + Math.abs(k) * 4}" r="4.5" fill="#ffe7a3"/>`;
    // base wall with arched gateway
    g += `<rect x="${cx - 105}" y="${baseY - 40}" width="210" height="40" fill="#e9b949" stroke="#9a6408" stroke-width=".8"/><path d="M${cx - 18},${baseY} V${baseY - 22} Q${cx},${baseY - 40} ${cx + 18},${baseY - 22} V${baseY} Z" fill="#4f0a15"/>`;
    const palm = (x, sc) => `<g transform="translate(${x},${baseY}) scale(${sc})"><path d="M0 0 Q4 -40 2 -78" stroke="#2a4d1f" stroke-width="5" fill="none"/><path d="M2 -78 q-30 -2 -44 16 M2 -78 q30 -2 44 16 M2 -78 q-22 -18 -40 -10 M2 -78 q22 -18 40 -10 M2 -78 q0 -20 -4 -28" stroke="#3f8a34" stroke-width="6" fill="none" stroke-linecap="round"/></g>`;
    const name = String(p.temple), fs = Math.min(36, Math.floor(540 / Math.max(10, name.length * 0.8)));
    return `<svg class="kv-cover${small ? ' sm' : ''}" viewBox="0 0 600 300" role="img" aria-label="${esc(p.temple)}" preserveAspectRatio="${small ? 'xMidYMid slice' : 'xMidYMid meet'}">
<defs><linearGradient id="${id}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4f0a15"/><stop offset=".7" stop-color="#a51d33"/><stop offset="1" stop-color="#e07a3a"/></linearGradient>
<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0c2"/><stop offset="1" stop-color="#d99a14"/></linearGradient></defs>
<rect width="600" height="300" fill="url(#${id}s)"/>
<circle cx="${cx}" cy="${small ? 150 : 190}" r="${small ? 120 : 105}" fill="#ffd27a" opacity=".18"/>
${palm(70, small ? 1.1 : .9)}${palm(530, small ? 1.1 : .9)}${palm(120, small ? .8 : .65)}${palm(480, small ? .8 : .65)}
${small ? `<g transform="translate(0,-10)">${g}</g>` : `<g transform="translate(0,10) scale(1 .78)" style="transform-origin:300px 286px">${g}</g>`}
<path d="M0 286 Q150 278 300 288 T600 284 V300 H0Z" fill="#2a4d1f"/>
${small ? '' : `<text x="300" y="52" text-anchor="middle" fill="#fff" font-family="Noto Serif Tamil, Catamaran, serif" font-size="${fs}" font-weight="800">${esc(name)}</text>
<text x="300" y="86" text-anchor="middle" fill="#f6dc9a" font-family="Catamaran, sans-serif" font-size="19" font-weight="700">${esc(p.place)} · ${esc(p.district)}</text>`}
</svg>`;
  }
  const figure = (p, small) => p.image
    ? `<figure class="kv-fig"><img src="${esc(p.image.src)}" alt="${esc(p.image.alt || p.temple)}" loading="${small ? 'lazy' : 'eager'}"${small ? ' class="kv-thumb"' : ''}>${small ? '' : `<figcaption>${p.image.credit}</figcaption>`}</figure>`
    : `<figure class="kv-fig">${cover(p, small)}</figure>`;

  function postPage(p) {
    const prefix = '../../', url = `${SITE}/kovil/${p.slug}/`;
    const related = (p.related || []).map(s => bySlug[s]).filter(Boolean);
    const more = posts.filter(x => x.slug !== p.slug && !related.includes(x)).slice(0, 4);
    const schema = [
      { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.updated || p.date, inLanguage: 'ta',
        author: { '@type': 'Organization', name: BRAND }, publisher: { '@type': 'Organization', name: BRAND, logo: { '@type': 'ImageObject', url: SITE + '/assets/img/app/icon-512.png' } },
        mainEntityOfPage: url, image: p.image ? (p.image.src.startsWith('/') ? SITE + p.image.src : p.image.src) : SITE + '/assets/img/og-image.png',
        about: { '@type': 'HinduTemple', name: p.templeEn, alternateName: p.temple, address: { '@type': 'PostalAddress', addressLocality: p.placeEn || p.place, addressRegion: 'Tamil Nadu', addressCountry: 'IN' } } },
      { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
        { '@type': 'ListItem', position: 1, name: BRAND, item: SITE + '/' },
        { '@type': 'ListItem', position: 2, name: 'கோயில்கள்', item: SITE + '/kovil/' },
        { '@type': 'ListItem', position: 3, name: p.temple, item: url }] },
      { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: p.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }
    ];
    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}kovil/">கோயில்கள்</a> › ${esc(p.temple)}</nav>
<article class="star-page kv-post">
  <h1 class="sp-title">${esc(p.title)}<small>${esc(p.titleEn)}</small></h1>
  <p class="kv-meta">📅 ${taDate(p.date)} · 📍 ${esc(p.place)}, ${esc(p.district)}${(p.tags || []).map(t => ` · <span class="kv-tag">${esc(t)}</span>`).join('')}</p>
  ${figure(p)}
  <p class="sp-lead">${p.summary}</p>
  <div class="sp-facts">${p.facts.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
  ${p.sections.slice(0, 2).map(s => `<h2 class="sp-h">${esc(s.h)}</h2>${s.p.map(x => `<p>${x}</p>`).join('')}`).join('')}
  <div class="ad-slot" data-place="in_guide"></div>
  ${p.sections.slice(2).map(s => `<h2 class="sp-h">${esc(s.h)}</h2>${s.p.map(x => `<p>${x}</p>`).join('')}`).join('')}
  ${p.visit ? `<h2 class="sp-h">தரிசன நேரம் &amp; செல்லும் வழி</h2><div class="kv-visit"><p>🕘 ${p.visit.timings}</p>${p.visit.note ? `<p class="pc-note">${p.visit.note}</p>` : ''}<a class="mini-btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(p.mapQuery || p.templeEn)}">📍 Google Maps-இல் பார்க்க</a></div>` : ''}
  <div class="sp-cta"><div><b>திருமணப் பேச்சு நடக்கிறதா?</b><br><span>கோயில் தரிசனத்துடன், மணமக்களின் நட்சத்திரப் பொருத்தத்தையும் இலவசமாகப் பாருங்கள் – 10 பொருத்தமும் மதிப்பெண்ணுடன்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
  <h2 class="sp-h">அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>
  <div class="faq">${p.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>
  ${related.concat(more).length ? `<h2 class="sp-h">மேலும் கோயில்கள்</h2><div class="kv-grid">${related.concat(more).slice(0, 4).map(x => card(x, prefix)).join('')}</div>` : ''}
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${p.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.title)}</a>`).join(' · ')}</div>
  <p class="pc-note">கோயில் நேரங்கள், விழா நாட்கள் மாறக்கூடும் – செல்லும் முன் கோயில் நிர்வாகத்திடம் உறுதிப்படுத்தவும். நம்பிக்கைகள் பாரம்பரிய வழக்கத்தின் அடிப்படையில் தகவலுக்காகக் குறிப்பிடப்பட்டுள்ளன.</p>
</article>`;
    return layout({ prefix, title: p.title + ' | ' + p.titleEn, desc: p.desc, canonical: url, body, schema });
  }
  function card(p, prefix) {
    return `<a class="kv-card" href="${prefix}kovil/${p.slug}/">${figure(p, true)}<span class="kv-card-b"><b>${esc(p.temple)}</b><small>📍 ${esc(p.place)}, ${esc(p.district)}</small><span>${esc(p.cardText || p.desc.replace(/✓/g, '').slice(0, 110))}…</span></span></a>`;
  }
  function hub() {
    const prefix = '../', url = SITE + '/kovil/';
    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › கோயில்கள்</nav>
<article class="star-page">
  <h1 class="sp-title">தமிழ்நாட்டுக் கோயில்கள் – திருமண வரம் தரும் தலங்கள்<small>Tamil Nadu Temples · Marriage Temples</small></h1>
  <p class="sp-lead">திருமணத் தடை நீங்க, நல்ல வரன் அமைய, குடும்ப நலத்திற்காக மக்கள் நம்பிக்கையுடன் வழிபடும் தமிழ்நாட்டுக் கோயில்கள் – வரலாறு, சிறப்புகள், வழிபாட்டு முறை, செல்லும் வழியுடன். புதிய கோயில் கட்டுரைகள் தொடர்ந்து சேர்க்கப்படுகின்றன.</p>
  <div class="kv-grid">${posts.map(p => card(p, prefix)).join('') || '<p>விரைவில்…</p>'}</div>
  <div class="sp-cta"><div><b>திருமணப் பொருத்தம் பார்க்கிறீர்களா?</b><br><span>நட்சத்திரம், ராசி கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
</article>`;
    const schema = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'தமிழ்நாட்டுக் கோயில்கள்', url,
      hasPart: posts.map(p => ({ '@type': 'Article', headline: p.title, url: `${SITE}/kovil/${p.slug}/`, datePublished: p.date })) };
    return layout({ prefix, title: 'தமிழ்நாட்டுக் கோயில்கள் – திருமண வரம் தரும் தலங்கள் | Tamil Nadu Temples',
      desc: '✓ திருமணத் தடை நீக்கும், வரன் அமைய உதவும் என நம்பப்படும் தமிழ்நாட்டுக் கோயில்கள் ✓ வரலாறு, வழிபாட்டு முறை, தரிசன நேரம், செல்லும் வழி – தமிழில் ✓ தினமும் புதிய கட்டுரை. Tamil Nadu marriage temples.',
      canonical: url, body, schema });
  }

  const pages = [{ file: 'kovil/index.html', html: hub() }].concat(posts.map(p => ({ file: `kovil/${p.slug}/index.html`, html: postPage(p) })));
  pages.forEach(pg => { const f = path.join(ROOT, pg.file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, pg.html); });
  return [['/kovil/', '0.8', 'daily']].concat(posts.map(p => ['/kovil/' + p.slug + '/', '0.7', 'monthly']));
};
