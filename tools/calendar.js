/*
 * Monthly Tamil calendar (மாதக் காலண்டர்) generator – used by tools/build-star-pages.js.
 * One JSON file per month in content/calendar/<YYYY-MM>.json  →  /calendar/<YYYY-MM>/index.html
 * Hub page: /calendar/ (newest first). Linked ONLY from the footer (owner's rule) + sitemap.
 *
 * Dates in the JSON are the observance dates VERIFIED against published Tamil calendars (at least two
 * must agree, otherwise the item is left out). Weekday, Tamil date, tithi/star start–end times and the
 * day-by-day table are computed here with panchangam.js for Chennai (IST).
 *
 * Month JSON fields:
 *  month (YYYY-MM), published (YYYY-MM-DD), intro[] (HTML paragraphs),
 *  sections[{id, name (short, used in summary + table), h, p (HTML), days[{d, label, tithi | star, sunset, moonrise, note}]}]
 *     tithi: 1–30 (15 = பௌர்ணமி, 16 = தேய்பிறை பிரதமை, 30 = அமாவாசை) or star: 1–27 → prints start/end time;
 *     the build fails if that tithi/star does not touch the given date. sunset/moonrise: true → prints that time.
 *  festivals[{d, name, note, holiday}], muhurthamNote, omitted (HTML, what was left out and why),
 *  faqs[[q, a]], sources[{title, url}]
 * Muhurtham dates come from the verified list passed in (MUHURTHAM_2027), or from JSON "muhurtham": [YYYY-MM-DD].
 */
'use strict';
const fs = require('fs');
const path = require('path');

module.exports = function buildCalendar({ ROOT, SITE, BRAND, layout, muhurtham }) {
  const dir = path.join(ROOT, 'content/calendar');
  const months = fs.existsSync(dir) ? fs.readdirSync(dir).filter(f => /^\d{4}-\d{2}\.json$/.test(f))
    .map(f => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')))
    .sort((a, b) => b.month.localeCompare(a.month)) : [];
  if (!months.length) return [];

  const A = require('astronomy-engine');
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const STARS = globalThis.Porutham.STARS;
  const CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 };
  const OFF = 5.5 * 3600000, H = 3600000, D = 86400000;
  const M = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  const M_EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const cache = {};
  const pc = d => cache[d] || (cache[d] = globalThis.Panchangam.compute(d, CHENNAI));
  const midnight = d => Date.parse(d + 'T00:00:00Z') - OFF;
  const name = ym => M[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);
  const tamil = d => pc(d).tamil.month + ' ' + pc(d).tamil.day;
  const daysOf = ym => { const [y, m] = ym.split('-').map(Number), n = new Date(Date.UTC(y, m, 0)).getUTCDate(); return Array.from({ length: n }, (_, i) => ym + '-' + String(i + 1).padStart(2, '0')); };

  function clock(ms) {
    const x = new Date(ms + OFF), h = x.getUTCHours();
    const part = h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    return `${part} ${h % 12 || 12}:${String(x.getUTCMinutes()).padStart(2, '0')}`;
  }
  // same wording + rounding as assets/js/panchangam-page.js; after-midnight times carry the next date
  const stamp = ms => { const x = new Date(ms + OFF); return `${M[x.getUTCMonth()]} ${x.getUTCDate()} ${clock(ms)}`; };

  // Sidereal Moon, same Lahiri formula as panchangam.js
  const moonSid = ms => { const t = A.MakeTime(new Date(ms)); return (((A.EclipticGeoMoon(t).lon - (23.853 + 0.0139689 * (t.tt / 365.25))) % 360) + 360) % 360; };
  const elong = ms => A.MoonPhase(new Date(ms));
  // start & end of the 1-based segment n (size degrees) that touches the civil date d
  function span(fn, size, n, d) {
    const inSeg = ms => Math.floor(fn(ms) / size) === n - 1;
    const t0 = midnight(d), step = H / 2;
    let hit = null;
    for (let t = t0; t < t0 + D; t += step) if (inSeg(t)) { hit = t; break; }
    if (hit === null) throw new Error(`calendar: segment ${n} does not fall on ${d}`);
    const edge = dirn => {
      let a = hit; while (inSeg(a + dirn * step)) a += dirn * step;
      let b = a + dirn * step;
      while (Math.abs(b - a) > 10000) { const m = (a + b) / 2; if (inSeg(m)) a = m; else b = m; }
      return a;
    };
    return [edge(-1), edge(1)];
  }
  function dayInfo(x) {
    const out = [];
    if (x.tithi) { const [s, e] = span(elong, 12, x.tithi, x.d); out.push(`திதி: ${stamp(s)} – ${stamp(e)}`); }
    if (x.star) { const [s, e] = span(moonSid, 360 / 27, x.star, x.d); out.push(`${STARS[x.star - 1].ta}: ${stamp(s)} – ${stamp(e)}`); }
    if (x.sunset) out.push('சூரிய அஸ்தமனம்: ' + clock(pc(x.d).sunset));
    if (x.moonrise) {
      const r = A.SearchRiseSet(A.Body.Moon, new A.Observer(CHENNAI.lat, CHENNAI.lon, 0), +1, new Date(midnight(x.d) + 12 * H), 1);
      out.push('சந்திரோதயம்: ' + clock(r.date.getTime()));
    }
    return out;
  }

  const crumbs = items => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) });
  const dayHref = (prefix, d) => `${prefix}panchangam/?date=${d}&amp;city=chennai`;

  function monthPage(m, idx) {
    const prefix = '../../', ym = m.month, url = `${SITE}/calendar/${ym}/`, title = name(ym), year = ym.slice(0, 4);
    const mon = M[+ym.slice(5) - 1], all = daysOf(ym);
    const mu = (m.muhurtham || muhurtham.map(l => l.split(' ')[0])).filter(d => d.startsWith(ym));
    const muSlug = M_EN[+ym.slice(5) - 1].toLowerCase(), hasMuMonth = fs.existsSync(path.join(ROOT, 'muhurtham', year, muSlug, 'index.html'));
    const hasMu = fs.existsSync(path.join(ROOT, 'muhurtham', year, 'index.html'));
    m.sections.forEach(s => s.days.forEach(x => { if (!all.includes(x.d)) throw new Error('calendar: date outside month ' + x.d); }));
    m.festivals.forEach(x => { if (!all.includes(x.d)) throw new Error('calendar: date outside month ' + x.d); });

    const card = (d, label, lines) => `<a class="mu-day" href="${dayHref(prefix, d)}"><span class="mu-num">${+d.slice(8)}</span><span class="mu-info"><b>${mon} ${+d.slice(8)}, ${pc(d).weekdayTa}</b><span>${tamil(d)}${label ? ' · ' + esc(label) : ''}</span>${lines.map(l => `<small>${esc(l)}</small>`).join('')}</span></a>`;
    const nums = ds => ds.map(d => +d.slice(8)).join(', ');
    const facts = m.sections.map(s => [s.name, mon + ' ' + nums(s.days.map(x => x.d))]).concat(mu.length ? [['வளர்பிறை முகூர்த்தம்', mon + ' ' + nums(mu)]] : []);
    const section = s => `<h2 class="sp-h" id="${s.id}">${esc(s.h)}</h2><p>${s.p}</p><div class="mu-grid">${s.days.map(x => card(x.d, x.label, dayInfo(x).concat(x.note || []))).join('')}</div>`;

    const events = {};
    const add = (d, t) => (events[d] = events[d] || []).push(t);
    m.festivals.forEach(f => add(f.d, f.name));
    m.sections.forEach(s => s.days.forEach(x => add(x.d, x.label || s.name)));
    mu.forEach(d => add(d, 'முகூர்த்த நாள்'));
    const table = `<div class="tt-wrap"><table class="tt"><thead><tr><th>தேதி</th><th>தமிழ்த் தேதி</th><th>விசேஷம்</th><th>திதி (உதயத்தில்)</th><th>நட்சத்திரம் (உதயத்தில்)</th></tr></thead><tbody>${all.map(d => {
      const r = pc(d), ev = events[d];
      return `<tr class="${ev ? 'great' : ''}"><td><a href="${dayHref(prefix, d)}">${+d.slice(8)} ${r.weekdayTa}</a></td><td>${tamil(d)}</td><td>${ev ? esc([...new Set(ev)].join(', ')) : '–'}</td><td>${r.tithi.name}</td><td>${r.nakshatram.name}</td></tr>`;
    }).join('')}</tbody></table></div>`;

    const share = `🗓️ *${title} தமிழ் காலண்டர்*\n\n` + facts.map(([a, b]) => `${a}: ${b}`).join('\n') + '\n\nமுழு விவரம் 👇\n' + url;
    const newer = months[idx - 1], older = months[idx + 1], half = Math.ceil(m.sections.length / 2);
    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}calendar/">மாதக் காலண்டர்</a> › ${title}</nav>
<article class="star-page">
  <h1 class="sp-title">${title} தமிழ் காலண்டர்<small>Tamil Calendar ${M_EN[+ym.slice(5) - 1]} ${year} · Amavasai, Pournami, Pradosham</small></h1>
  ${m.intro.map((p, i) => `<p${i ? '' : ' class="sp-lead"'}>${p}</p>`).join('')}
  <div class="sp-facts">${facts.map(([l, v]) => `<div><span>${esc(l)}</span><b>${esc(v)}</b></div>`).join('')}</div>
  <div class="pc-share"><a class="btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}">📲 ${title} விரத நாட்களை WhatsApp-இல் பகிர்</a></div>
  <div class="ad-slot" data-place="top"></div>
  ${m.sections.slice(0, half).map(section).join('\n  ')}
  <div class="ad-slot" data-place="in_guide"></div>
  ${m.sections.slice(half).map(section).join('\n  ')}
  <h2 class="sp-h" id="muhurtham">${title} முகூர்த்த நாட்கள்</h2>
  ${m.muhurthamNote ? `<p>${m.muhurthamNote}</p>` : ''}
  ${mu.length ? `<div class="mu-grid">${mu.map(d => card(d, 'வளர்பிறை', [pc(d).tithi.name + ' · ' + pc(d).nakshatram.name])).join('')}</div>` : '<p class="mu-none">இம்மாதம் வளர்பிறை முகூர்த்த நாட்கள் இல்லை</p>'}
  ${hasMuMonth ? `<p><a href="${prefix}muhurtham/${year}/${muSlug}/">${title} முகூர்த்த நாட்கள் – தேய்பிறை நாட்கள், நல்ல நேரம் உட்பட →</a></p>` : ''}
  ${hasMu ? `<p><a href="${prefix}muhurtham/${year}/">${year}-இன் முழு முகூர்த்த நாட்கள் பட்டியல் →</a></p>` : ''}
  <h2 class="sp-h" id="festivals">${title} பண்டிகைகள், விசேஷ நாட்கள்</h2>
  <div class="mu-grid">${m.festivals.map(f => card(f.d, f.name, [f.note, f.holiday ? 'தமிழ்நாடு அரசு விடுமுறை' : ''].filter(Boolean))).join('')}</div>
  <div class="sp-cta"><div><b>வரன் பார்க்கிறீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம், ராசி கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
  <h2 class="sp-h" id="table">${title} – நாள்வாரியாக முழு காலண்டர்</h2>
  <p>ஒரு தேதியைத் தொட்டால் அன்றைய ராகு காலம், எமகண்டம், நல்ல நேரம் உட்பட முழு பஞ்சாங்கமும் திறக்கும்.</p>
  ${table}
  <h2 class="sp-h">அடிக்கடி கேட்கப்படும் கேள்விகள்</h2>
  <div class="faq">${m.faqs.map(([q, a]) => `<details><summary>${esc(q)}</summary><p>${a}</p></details>`).join('')}</div>
  ${m.omitted ? `<p class="pc-note">${m.omitted}</p>` : ''}
  <p class="pc-note">எல்லா நேரங்களும் சென்னைக்கு (IST) திருக்கணித முறையில் கணக்கிடப்பட்டவை. தேதிகள் வெளியான தமிழ்க் காலண்டர்களுடன் ஒப்பிடப்பட்டவை; ஊர், வாக்கியம்/திருக்கணிதம், கோயில் வழக்கத்தைப் பொறுத்து சற்று மாறுபடலாம். உங்கள் கோயில் அல்லது குடும்பப் பஞ்சாங்கத்தில் உறுதி செய்துகொள்ளவும்.</p>
  ${newer || older ? `<nav class="sp-nav">${older ? `<a href="${prefix}calendar/${older.month}/">← ${name(older.month)}</a>` : '<span></span>'}${newer ? `<a href="${prefix}calendar/${newer.month}/">${name(newer.month)} →</a>` : ''}</nav>` : ''}
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${m.sources.map(s => `<a href="${esc(s.url)}" target="_blank" rel="noopener nofollow">${esc(s.title)}</a>`).join(' · ')}</div>
</article>`;
    const has = n => m.sections.some(s => s.name.indexOf(n) > -1);
    const listed = ['அமாவாசை', 'பௌர்ணமி', 'ஏகாதசி', 'பிரதோஷம்'].filter(has).concat('முகூர்த்த நாட்கள்');
    return layout({ prefix, title: `${title} தமிழ் காலண்டர் – ${listed.join(', ')} | Tamil Calendar ${M_EN[+ym.slice(5) - 1]} ${year}`,
      desc: m.desc, canonical: url, body,
      schema: [crumbs([[BRAND, SITE + '/'], ['மாதக் காலண்டர்', SITE + '/calendar/'], [title + ' தமிழ் காலண்டர்', url]]),
        { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: m.faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] });
  }

  function hub() {
    const prefix = '../', url = SITE + '/calendar/';
    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › மாதக் காலண்டர்</nav>
<article class="star-page">
  <h1 class="sp-title">தமிழ் மாதக் காலண்டர்<small>Tamil Monthly Calendar · Viratham &amp; Festival Dates</small></h1>
  <p class="sp-lead">ஒவ்வொரு மாதத்தின் அமாவாசை, பௌர்ணமி, பிரதோஷம், கிருத்திகை போன்ற விரத நாட்கள், பண்டிகைகள், முகூர்த்த நாட்கள் ஒரே பக்கத்தில் – தமிழ்த் தேதி, கிழமை, திதி நேரத்துடன். மாதத்தைத் தேர்ந்தெடுங்கள்.</p>
  <div class="mu-grid">${months.map(m => {
      const ds = daysOf(m.month), tm = [...new Set(ds.map(d => pc(d).tamil.month))].join(' – ');
      const pick = m.sections.slice(0, 2).map(s => s.name + ' ' + s.days.map(x => +x.d.slice(8)).join(', ')).join(' · ');
      return `<a class="mu-day" href="${prefix}calendar/${m.month}/"><span class="mu-num">${+m.month.slice(5)}</span><span class="mu-info"><b>${name(m.month)}</b><span>${tm}</span><small>${pick}</small></span></a>`;
    }).join('')}</div>
  <div class="ad-slot" data-place="in_guide"></div>
  <h2 class="sp-h">இந்தக் காலண்டர் எப்படித் தயாரிக்கப்படுகிறது?</h2>
  <p>திதி, நட்சத்திர நேரங்கள் சென்னைக்கு வானியல் முறையில் கணக்கிடப்படுகின்றன. ஒவ்வொரு விரத, பண்டிகைத் தேதியும் வெளியான தமிழ்க் காலண்டர்களுடன் ஒப்பிடப்பட்டு, குறைந்தது இரண்டு காலண்டர்கள் ஒத்துப்போகும் தேதிகள் மட்டுமே சேர்க்கப்படுகின்றன. இன்றைய நாளுக்கு <a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a> பாருங்கள்.</p>
  <div class="sp-cta"><div><b>திருமணப் பொருத்தம் பார்க்க வேண்டுமா?</b><br><span>நட்சத்திரம், ராசி கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
</article>`;
    return layout({ prefix, title: 'தமிழ் மாதக் காலண்டர் – விரத நாட்கள், பண்டிகைகள், முகூர்த்தம் | Tamil Monthly Calendar',
      desc: '✓ மாதவாரியாக அமாவாசை, பௌர்ணமி, பிரதோஷம், கிருத்திகை நாட்கள் ✓ தமிழ்த் தேதி, கிழமை, திதி நேரத்துடன் ✓ பண்டிகைகள், முகூர்த்த நாட்கள் ஒரே பக்கத்தில். இலவசம். Tamil monthly calendar.',
      canonical: url, body, schema: [crumbs([[BRAND, SITE + '/'], ['மாதக் காலண்டர்', url]]),
        { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'தமிழ் மாதக் காலண்டர்', url, hasPart: months.map(m => ({ '@type': 'WebPage', name: name(m.month) + ' தமிழ் காலண்டர்', url: `${SITE}/calendar/${m.month}/` })) }] });
  }

  const pages = [['calendar/index.html', hub()]].concat(months.map((m, i) => [`calendar/${m.month}/index.html`, monthPage(m, i)]));
  pages.forEach(([f, html]) => { const p = path.join(ROOT, f); fs.mkdirSync(path.dirname(p), { recursive: true }); fs.writeFileSync(p, html); });
  return [['/calendar/', '0.8', 'monthly']].concat(months.map(m => ['/calendar/' + m.month + '/', '0.8', 'monthly']));
};
