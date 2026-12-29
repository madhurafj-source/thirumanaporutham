/*
 * Article pages (/katturai/ hub + one folder per article) – used by tools/build-star-pages.js.
 * Linked from the footer ("திருமண ஜோதிடக் கட்டுரைகள்" → /katturai/) and contextually from guide pages.
 * Add later articles (seo-plan tasks 17–20, 26, 27) as new entries in ARTICLES.
 *
 * நட்சத்திரம் கண்டுபிடிப்பது எப்படி (task 20, 2026-12-29): star/pada/rasi from Panchangam.birthStar()
 * (assets/js/panchangam.js, Moon sidereal longitude, Lahiri) shared with the browser calculator
 * (assets/js/janma-natchathiram-page.js); 27-star table from porutham.js. Traditions checked in
 * lagnal.com (Tamil), unmesham.com, vedicastrolab.com, viaastro.com, rishtawala.in.
 *
 * செவ்வாய் தோஷம் (task 16, 2026-12-25): counting rules come from assets/js/sevvai-dosham.js (shared with the
 * browser calculator). Traditions checked in: astroved.com (Tamil), newkerala.com, astrosage.com (Tamil),
 * onlinejyotish.com – only points found in at least two of them are stated as general rules; points where
 * they differ are written as differences. Nothing here comes from porutham.js because the star matcher does
 * not look at Mars (said on the page).
 *
 * ராகு கேது தோஷம் (task 17, 2026-12-26): 1, 2, 7, 8 from lagna rule in assets/js/rahu-ketu-dosham.js (shared with the
 * browser calculator). Rule given by astroved.com (article + blog), maalaimalar.com, nakkheeran.in; matching with a
 * similar dosham chart: astroved, maalaimalar, nakkheeran. Exceptions are single-source each → described, not applied.
 * Kala sarpa definition: astrosage.com + astroved blog. Temples: Thirunageswaram/Kalahasti (astroved, tamilporutham).
 *
 * ஒரே நட்சத்திரம் திருமணம் (task 18, 2026-12-27): all porutham results from porutham.js (match() for every same-star / rasi case;
 * build asserts rajju always fails, vedhai never). Published same-star lists compared, not merged: astroved.com (Tamil blog),
 * findyourfate.com (10 porutham, Tamil), hindu-blog.com; onlinejyotish.com (same star alone not a full bar).
 *
 * பொருத்தம் எத்தனை இருக்க வேண்டும் (task 19, 2026-12-28): all counts from porutham.js match() over the same 1296 star–rasi
 * pairs as the /porutham/ hub; build asserts verdict thresholds (good ≥6, great ≥7), vedhai never fails without rajju, examples.
 * Count rules compared, not merged: epanchang.com (6–7), astroved.com Tamil blog (at least 8, rajju first), astroved article
 * (6 key poruthams), findyourfate.com (>50% points; 9 without rajju → no), tamilcube.com (no fixed number), onlinejyotish.com.
 */
'use strict';
const path = require('path');
const fs = require('fs');

const PUBLISHED = { 'sevvai-dosham': '2026-12-25', 'rahu-ketu-dosham': '2026-12-26', 'ore-natchathiram-thirumanam': '2026-12-27', 'porutham-ethanai-irukka-vendum': '2026-12-28', 'natchathiram-kandupidippadhu-eppadi': '2026-12-29' };

module.exports = function buildKatturai({ ROOT, SITE, BRAND, VER, layout, faqHtml, faqSchema, crumbSchema, rasiSlugs }) {
  const P = globalThis.Porutham;
  require(path.join(ROOT, 'assets/js/sevvai-dosham.js'));
  const SD = globalThis.SevvaiDosham;
  require(path.join(ROOT, 'assets/js/rahu-ketu-dosham.js'));
  const RK = globalThis.RahuKetuDosham;
  const R = id => P.RASIS[id - 1];
  const hubUrl = SITE + '/katturai/';
  const articleSchema = (headline, desc, url, slug) => ({ '@context': 'https://schema.org', '@type': 'Article', headline, description: desc, inLanguage: 'ta', mainEntityOfPage: url,
    datePublished: PUBLISHED[slug], dateModified: PUBLISHED[slug], author: { '@type': 'Organization', name: BRAND, url: SITE + '/' }, publisher: { '@type': 'Organization', name: BRAND, url: SITE + '/' } });
  const srcHtml = list => `<div class="kv-src"><b>ஆதாரங்கள்:</b> ${list.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`).join(' · ')}</div>`;
  const cta = prefix => `<div class="sp-cta"><div><b>நட்சத்திரப் பொருத்தம் பார்க்க வேண்டுமா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>`;

  // ---------------- செவ்வாய் தோஷம் ----------------
  function sevvai() {
    const slug = 'sevvai-dosham', prefix = '../../', url = `${SITE}/katturai/${slug}/`;
    // self-checks of the shared rules
    if (SD.house(1, 1) !== 1 || SD.house(1, 12) !== 12 || SD.house(5, 4) !== 12) throw new Error('sevvai: house counting broken');
    if (SD.check(1, 2).status !== 'dosham' || SD.check(1, 3).status !== 'none' || SD.check(12, 1).status !== 'cancelled') throw new Error('sevvai: rule check broken');
    // 12 x 12 grid: lagna (row) x Mars rasi (col)
    let base = 0, cancelled = 0, varies = 0, dosham = 0;
    const grid = P.RASIS.map(l => P.RASIS.map(m => { const c = SD.check(l.id, m.id); if (c.inHouse) base++; if (c.status === 'cancelled') cancelled++; if (c.status === 'varies') varies++; if (c.status === 'dosham') dosham++; return c; }));
    if (base !== 60 || base !== cancelled + varies + dosham) throw new Error('sevvai: grid count mismatch');
    const pct = n => Math.round(n / 144 * 100);
    const cell = c => c.status === 'dosham' ? `<td class="g-no" title="தோஷம்">${c.house}</td>` : c.status === 'cancelled' ? `<td class="g-ok" title="விதிவிலக்கு">${c.house}✓</td>` : c.status === 'varies' ? `<td title="கருத்து வேறுபாடு">${c.house}?</td>` : `<td>${c.house}</td>`;
    const gridTable = `<div class="tt-wrap"><table class="tt gw"><thead><tr><th>லக்னம் ↓ / செவ்வாய் →</th>${P.RASIS.map(m => `<th>${m.ta}</th>`).join('')}</tr></thead><tbody>` +
      P.RASIS.map((l, i) => `<tr><td><b>${l.ta}</b></td>${grid[i].map(cell).join('')}</tr>`).join('') + '</tbody></table></div>';
    // which Mars rasi is in a dosham house for each lagna (plain list)
    const houseRasis = l => SD.HOUSES.map(h => `${h}ஆம் இடம் = ${R(((l - 1 + h - 1) % 12) + 1).ta}`).join(', ');
    const signOk = Object.keys(SD.SIGN_OK).map(Number).sort((a, b) => a - b);
    const houseOkRows = SD.HOUSES.map(h => `<tr><td>${h}ஆம் இடம்</td><td>${(SD.HOUSE_OK[h] || []).map(id => R(id).ta).join(', ') || '–'}${SD.HOUSE_VARIES[h] ? `<br><small>மேலும் ${SD.HOUSE_VARIES[h].map(id => R(id).ta).join(' அல்லது ')} – ஆதாரங்கள் வேறுபடுகின்றன</small>` : ''}</td></tr>`).join('');
    const ex = { l: 1, m: 2 }; // example: Mesham lagna, Mars in Rishabam = 2nd house
    const ex2 = { l: 4, m: 10 }; // Kadagam lagna, Mars in Makaram = 7th house but exalted

    const sources = [
      ['astroved.com – செவ்வாய் தோஷம் கணிப்பது எப்படி', 'https://www.astroved.com/articles/how-to-calculate-sevvai-dosham-in-tamil'],
      ['newkerala.com – Chovva Dosham', 'https://www.newkerala.com/astrology/chovva-dosham/'],
      ['astrosage.com – செவ்வாய் தோஷம்', 'https://www.astrosage.com/tamil/sevvai-dosham-pariharam.asp'],
      ['onlinejyotish.com – Kuja Dosha Nivarana', 'https://www.onlinejyotish.com/articles/marriage-matching/english/kuja-dosha-nivarana.php']
    ];
    const faq = [
      ['செவ்வாய் தோஷம் என்றால் என்ன?', 'ஜாதகத்தில் லக்னம், சந்திரன் (ராசி), சுக்கிரன் இவற்றிலிருந்து எண்ணும்போது செவ்வாய் 2, 4, 7, 8, 12 ஆகிய இடங்களில் ஏதாவது ஒன்றில் இருந்தால் அதைச் செவ்வாய் தோஷம் (குஜ தோஷம்; கேரளத்தில் சொவ்வா தோஷம்) என்று தமிழ்நாடு, கேரள ஜோதிட வழக்கில் சொல்கிறார்கள். லக்னத்திலிருந்து எண்ணுவதற்கே அதிக முக்கியத்துவம். வட இந்திய முறையில் 1ஆம் இடமும் (லக்னம்) சேர்க்கப்படுகிறது.'],
      ['செவ்வாய் தோஷம் உள்ளவர் யாரைத் திருமணம் செய்யலாம்?', 'பரவலான வழக்கம்: செவ்வாய் தோஷம் உள்ள ஜாதகத்துக்கு, அதே அளவு தோஷம் உள்ள ஜாதகத்தையே சேர்க்க வேண்டும் (தோஷ சாம்யம்). இருவருக்கும் ஒரே முறையில் (அதே தொடக்க இடம், அதே விதிவிலக்குகள்) தோஷம் கணக்கிடப்பட வேண்டும். தோஷம் உண்டு, இல்லை என்ற ஒற்றைச் சொல்லை மட்டும் வைத்து முடிவு செய்யாமல் இரண்டு ஜாதகங்களையும் முழுமையாகப் பார்க்கச் சொல்கிறார்கள்.'],
      ['எல்லா 2, 4, 7, 8, 12ஆம் இட செவ்வாயும் தோஷமா?', `இல்லை. செவ்வாய் தன் சொந்த ராசிகளான மேஷம், விருச்சிகம், உச்ச ராசியான மகரம், மேலும் சிம்மம், கும்பம் ஆகியவற்றில் இருந்தால் தோஷம் இல்லை என்று நாங்கள் பார்த்த ஆதாரங்கள் சொல்கின்றன. இது தவிர இட வாரியான விதிவிலக்குகளும், குரு செவ்வாயுடன் சேர்ந்தால் அல்லது பார்த்தால் தோஷம் குறையும் என்ற கருத்தும் உள்ளன. அதனால் லக்னம் × செவ்வாய் ராசி 144 சேர்க்கைகளில் அடிப்படை விதிப்படி ${base} (${pct(base)}%) தோஷ இடங்களாக வந்தாலும், விதிவிலக்குகளுக்குப் பிறகு ${dosham} (${pct(dosham)}%) மட்டுமே தோஷமாக நிற்கின்றன.`],
      ['28 வயதுக்குப் பிறகு செவ்வாய் தோஷம் நீங்குமா?', 'இதில் ஒருமித்த கருத்து இல்லை. குறைந்த தோஷம் 28 வயதுக்குப் பிறகு குறையும் என்று சில ஜோதிடர்கள் சொல்கிறார்கள் (astrosage); ஜாதகத்தில் செவ்வாய் இருக்கும் இடம் வயதால் மாறுவதில்லை, எல்லோருக்கும் பொருந்தும் வயது வரம்பு இல்லை என்று மற்றவர்கள் சொல்கிறார்கள் (onlinejyotish). உங்கள் குடும்ப ஜோதிடரின் வழக்கத்தைக் கேட்டுக்கொள்ளுங்கள்.'],
      ['உங்கள் பொருத்தம் கணிப்பான் செவ்வாய் தோஷம் பார்க்குமா?', 'இல்லை. எங்கள் கணிப்பான் நட்சத்திரம், ராசி அடிப்படையிலான 10 பொருத்தங்களை மட்டுமே கணக்கிடுகிறது. செவ்வாய் தோஷம் பார்க்க பிறந்த நேரத்தில் இருந்த லக்னமும் கிரக நிலைகளும் தேவை – அவை ஜாதகத்தில் இருக்கும். இந்தப் பக்கத்தில் உள்ள சிறு கணிப்பானில் உங்கள் ஜாதகத்திலிருந்து லக்னம், செவ்வாய் ராசியைக் கொடுத்து அடிப்படை விதிகளைச் சரிபார்க்கலாம்.']
    ];
    const title = 'செவ்வாய் தோஷம் என்றால் என்ன? – கணக்கிடும் முறை, விதிவிலக்குகள், பொருத்தம் | Sevvai Dosham in Tamil';
    const desc = '✓ 2, 4, 7, 8, 12ஆம் இட விதி எளிய விளக்கம் ✓ விதிவிலக்குகள் + 144 லக்ன–செவ்வாய் அட்டவணை ✓ உங்கள் ஜாதகத்தைச் சரிபார்க்க இலவச கணிப்பான். Sevvai dosham Tamil.';
    const schema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl], ['செவ்வாய் தோஷம்', url]]), articleSchema('செவ்வாய் தோஷம் என்றால் என்ன?', desc, url, slug), faqSchema(faq)];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}katturai/">கட்டுரைகள்</a> › செவ்வாய் தோஷம்</nav>
<article class="star-page">
  <h1 class="sp-title">செவ்வாய் தோஷம் என்றால் என்ன? எப்படிக் கணக்கிடுவது?<small>Sevvai Dosham (Mars Dosha) – Tamil Guide</small></h1>
  <p class="sp-lead">திருமணப் பேச்சு தொடங்கியதும் பல குடும்பங்களில் முதலில் கேட்கப்படும் கேள்வி: "ஜாதகத்தில் செவ்வாய் தோஷம் இருக்கிறதா?" இந்தக் கட்டுரையில் செவ்வாய் தோஷம் எப்படிக் கணக்கிடப்படுகிறது, எப்போது தோஷம் இல்லை என்று கருதப்படுகிறது, பொருத்தம் பார்க்கும்போது என்ன செய்கிறார்கள் என்பதை எளிய தமிழில் பார்க்கலாம். கீழே உள்ள கணிப்பானில் உங்கள் ஜாதகத்தையும் சரிபார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>தோஷ இடங்கள்</span><b>2, 4, 7, 8, 12</b></div>
    <div><span>எண்ணத் தொடங்கும் இடம்</span><b>லக்னம், சந்திரன், சுக்கிரன்</b></div>
    <div><span>வேறு பெயர்கள்</span><b>குஜ தோஷம், சொவ்வா தோஷம்</b></div>
    <div><span>பொருத்தத்தில் வழக்கம்</span><b>தோஷம் உள்ளவருக்கு தோஷம் உள்ளவர்</b></div>
  </div>

  <h2 class="sp-h">செவ்வாய் தோஷம் – அடிப்படை விதி</h2>
  <p>ஜாதகக் கட்டத்தில் லக்னம் "ல" அல்லது "லக்" என்றும், செவ்வாய் "செவ்" என்றும் குறிக்கப்பட்டிருக்கும். லக்னம் உள்ள கட்டத்தை 1 என்று வைத்து, கடிகாரச் சுற்றில் (மேஷம் → ரிஷபம் → மிதுனம் …) செவ்வாய் உள்ள கட்டம் வரை எண்ணுங்கள். அந்த எண் <b>2, 4, 7, 8, 12</b> ஆகியவற்றில் ஒன்றாக இருந்தால், அடிப்படை விதிப்படி செவ்வாய் தோஷம் உண்டு.</p>
  <p>இதே போல சந்திரன் இருக்கும் ராசியிலிருந்தும் (உங்கள் ஜென்ம ராசி), சுக்கிரன் இருக்கும் ராசியிலிருந்தும் எண்ணிப் பார்ப்பது தமிழ்நாடு, கேரள வழக்கம். மூன்றிலும் லக்னத்திலிருந்து எண்ணுவதற்கே முதன்மை. வட இந்திய முறையில் 2ஆம் இடத்துக்குப் பதிலாக அல்லது அதனுடன் 1ஆம் இடமும் (லக்னத்திலேயே செவ்வாய்) சேர்க்கப்படுகிறது.</p>
  <p><b>உதாரணம்:</b> ${R(ex.l).ta} லக்னம், செவ்வாய் ${R(ex.m).ta} ராசியில் → ${R(ex.l).ta}=1, ${R(ex.m).ta}=${SD.house(ex.l, ex.m)} → ${SD.house(ex.l, ex.m)}ஆம் இடம், விதிவிலக்கு இல்லை → <span class="no">தோஷம் உண்டு</span>. ஆனால் ${R(ex2.l).ta} லக்னத்துக்கு செவ்வாய் ${R(ex2.m).ta} ராசியில் இருந்தால் அது ${SD.house(ex2.l, ex2.m)}ஆம் இடம் என்றாலும் மகரம் செவ்வாயின் உச்ச ராசி என்பதால் <span class="yes">தோஷம் இல்லை</span> என்று கருதப்படுகிறது.</p>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">உங்கள் ஜாதகத்தில் செவ்வாய் தோஷம் – சரிபார்க்கும் கணிப்பான்</h2>
  <p class="muted-note">உங்கள் ஜாதகக் கட்டத்தைப் பார்த்து செவ்வாய் இருக்கும் ராசியையும், லக்னம் / ராசி / சுக்கிரன் இருக்கும் ராசியையும் தேர்வு செய்யுங்கள். ஜென்ம ராசி தெரியாவிட்டால் <a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a> பக்கத்தில் உங்கள் நட்சத்திரத்தின் ராசியைப் பாருங்கள்.</p>
  <div class="pc-controls" data-nosnippet>
    <label>செவ்வாய் இருக்கும் ராசி<select id="sdMars"></select></label>
    <label>லக்னம்<select id="sdLagna"></select></label>
    <label>ஜென்ம ராசி (சந்திரன்)<select id="sdMoon"></select></label>
    <label>சுக்கிரன் இருக்கும் ராசி<select id="sdVenus"></select></label>
  </div>
  <label data-nosnippet><input type="checkbox" id="sdGuru" style="width:auto;margin:0 6px 0 0"> குரு, செவ்வாயுடன் ஒரே கட்டத்தில் இருக்கிறார் அல்லது செவ்வாயைப் பார்க்கிறார் (ஜோதிடர் சொன்னபடி)</label>
  <div id="sdOut" aria-live="polite" data-nosnippet><p class="pc-loading">ஏற்றுகிறது…</p></div>
  <p class="pc-note">இந்தக் கணிப்பான் கீழே உள்ள அடிப்படை விதிகளையும், நாங்கள் சரிபார்த்த ஆதாரங்கள் ஒத்துப்போகும் விதிவிலக்குகளையும் மட்டுமே பார்க்கிறது. செவ்வாயின் பலம், பார்வைகள், தசா போன்றவற்றை ஜோதிடர் மட்டுமே முழுமையாகக் கணிக்க முடியும்.</p>

  ${cta(prefix)}

  <h2 class="sp-h">எப்போது செவ்வாய் தோஷம் இல்லை? (விதிவிலக்குகள்)</h2>
  <p>செவ்வாய் 2, 4, 7, 8, 12ஆம் இடத்தில் இருந்தாலும் சில நிலைகளில் தோஷம் இல்லை அல்லது குறையும் என்று ஜோதிட நூல்களைப் பின்பற்றுபவர்கள் சொல்கிறார்கள். நாங்கள் பார்த்த இரண்டு ஆதாரங்களிலும் (astroved, newkerala) ஒரே மாதிரி உள்ளவை:</p>
  <ul>
    <li><b>ராசி விதிவிலக்கு:</b> செவ்வாய் ${signOk.map(id => R(id).ta).join(', ')} ஆகிய ராசிகளில் இருந்தால் – எந்த இடமானாலும் – தோஷம் இல்லை. (மேஷம், விருச்சிகம் செவ்வாயின் சொந்த வீடுகள்; மகரம் உச்ச வீடு.)</li>
    <li><b>குரு சேர்க்கை / பார்வை:</b> குரு செவ்வாயுடன் சேர்ந்திருந்தால் அல்லது செவ்வாயைப் பார்த்தால் தோஷம் குறையும் அல்லது நீங்கும் என்று பெரும்பாலான ஆதாரங்கள் சொல்கின்றன.</li>
    <li><b>இட வாரியான விதிவிலக்கு:</b> கீழே உள்ள அட்டவணைப்படி, குறிப்பிட்ட இடம் குறிப்பிட்ட ராசியாக இருந்தால் தோஷம் இல்லை.</li>
  </ul>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>செவ்வாய் இருக்கும் இடம்</th><th>இந்த ராசியாக இருந்தால் தோஷம் இல்லை</th></tr></thead><tbody>${houseOkRows}</tbody></table></div>
  <p class="muted-note">2ஆம் இடத்துக்கு மிதுனம் இரண்டு ஆதாரங்களிலும் உள்ளது; இரண்டாவது ராசி ஒன்றில் கன்னி, மற்றொன்றில் கடகம் என்று வேறுபடுகிறது. சனி, ராகு, கேது சேர்க்கை போன்ற மேலும் சில விதிவிலக்குகளை ஒரு ஆதாரம் மட்டும் சொல்வதால் அவற்றை இங்கே சேர்க்கவில்லை.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">12 லக்னம் × 12 செவ்வாய் ராசி – தோஷ அட்டவணை</h2>
  <p>ஒவ்வொரு கட்டத்திலும் உள்ள எண் = லக்னத்திலிருந்து செவ்வாய் இருக்கும் இடம். <span class="no">சிவப்பு</span> = அடிப்படை விதிப்படி தோஷம்; <span class="yes">பச்சை ✓</span> = தோஷ இடம், ஆனால் மேலே உள்ள விதிவிலக்கால் தோஷம் இல்லை; ? = ஆதாரங்கள் வேறுபடுகின்றன. இதே அட்டவணையை ஜென்ம ராசிக்கும் சுக்கிரனுக்கும் பயன்படுத்தலாம் (இடது நெடுவரிசையில் லக்னத்துக்குப் பதில் அந்த ராசி).</p>
  ${gridTable}
  <p>144 சேர்க்கைகளில் ${base} (${pct(base)}%) அடிப்படை விதிப்படி தோஷ இடங்கள். விதிவிலக்குகளுக்குப் பிறகு <b>${dosham} (${pct(dosham)}%)</b> தோஷமாகவும், ${cancelled} தோஷம் இல்லாததாகவும், ${varies} கருத்து வேறுபாட்டுடனும் உள்ளன. லக்னம், ராசி, சுக்கிரன் மூன்றிலிருந்தும் எண்ணும்போது ஏதாவது ஒன்றில் தோஷம் வருவது இன்னும் அதிகம் – அதனால்தான் "தோஷம் உண்டு" என்ற சொல்லைக் கேட்டவுடன் பயப்படாமல் விதிவிலக்குகளையும் பார்க்கச் சொல்கிறார்கள்.</p>
  <details class="faq"><summary>லக்னம் வாரியாக தோஷ இடங்களின் ராசிகள் (பட்டியல்)</summary><ul>${P.RASIS.map(l => `<li><b>${l.ta} லக்னம்:</b> ${houseRasis(l.id)}</li>`).join('')}</ul></details>

  <h2 class="sp-h">திருமணப் பொருத்தத்தில் செவ்வாய் தோஷம்</h2>
  <p>நட்சத்திரப் பொருத்தம் (<a href="${prefix}porutham/">10 பொருத்தங்கள்</a>) நட்சத்திரம், ராசியை மட்டுமே வைத்துப் பார்க்கப்படுகிறது; செவ்வாய் தோஷம் ஜாதகத்தில் உள்ள கிரக நிலையை வைத்துப் பார்க்கப்படுகிறது. அதனால் இரண்டையும் தனித்தனியாகப் பார்ப்பது வழக்கம்:</p>
  <ul>
    <li>ஒருவருக்குத் தோஷம் இருந்தால், மற்றவருக்கும் அதே அளவு தோஷம் இருக்கும் ஜாதகத்தைச் சேர்ப்பது பரவலான வழக்கம் (தோஷ சாம்யம்).</li>
    <li>இருவருக்கும் ஒரே முறையில் – அதே தொடக்க இடம், அதே விதிவிலக்குகள் – கணக்கிட வேண்டும். ஒருவருக்கு லக்னத்திலிருந்தும் மற்றவருக்கு ராசியிலிருந்தும் எண்ணி ஒப்பிடுவது சரியல்ல.</li>
    <li>இருவருக்கும் தோஷம் இல்லை என்றால் இந்தக் கேள்வியே இல்லை; பிறகு <a href="${prefix}porutham/rajju/">ரஜ்ஜு</a>, <a href="${prefix}porutham/vedhai/">வேதை</a> போன்ற நட்சத்திரப் பொருத்தங்களைப் பாருங்கள்.</li>
  </ul>

  <h2 class="sp-h">பரிகாரம் – மக்கள் பின்பற்றும் வழிபாடுகள்</h2>
  <p>செவ்வாய் தோஷத்துக்குப் பரிகாரமாக தமிழ்நாட்டில் பரவலாகச் செய்யப்படுபவை: செவ்வாய் (அங்காரகன்) தலமான <a href="${prefix}kovil/vaitheeswaran-koil/">வைத்தீஸ்வரன் கோயில்</a> வழிபாடு, செவ்வாயின் அதிபதியாகக் கருதப்படும் முருகனை செவ்வாய்க்கிழமைகளில் வணங்குதல், நவக்கிரக சன்னதியில் செவ்வாய்க்குச் சிவப்பு மலர் சாற்றுதல். செவ்வாய்க்கிழமை அனுமன் வழிபாட்டையும் சில ஆதாரங்கள் சொல்கின்றன. எந்தப் பரிகாரம், எப்போது என்பதை உங்கள் குடும்ப ஜோதிடரிடம் கேட்டுச் செய்யுங்கள்.</p>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  <div class="star-chips"><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a><a href="${prefix}rasi/">ராசிப் பொருத்தம்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}kovil/vaitheeswaran-koil/">வைத்தீஸ்வரன் கோயில்</a><a href="${prefix}katturai/rahu-ketu-dosham/">ராகு கேது தோஷம்</a><a href="${prefix}muhurtham/2027/">2027 முகூர்த்த நாட்கள்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. ஊருக்கு ஊர், ஜோதிடருக்கு ஜோதிடர் விதிகள் மாறுபடும். திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/js/sevvai-dosham.js?v=${VER}"></script>
<script src="${prefix}assets/js/sevvai-page.js?v=${VER}"></script>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'செவ்வாய் தோஷம் என்றால் என்ன?', sub: 'Sevvai Dosham', p: `2, 4, 7, 8, 12ஆம் இட விதி, விதிவிலக்குகள், 144 லக்ன–செவ்வாய் அட்டவணை, ஜாதகத்தைச் சரிபார்க்கும் கணிப்பான்.` } };
  }

  // ---------------- ராகு கேது தோஷம் ----------------
  function rahuKetu() {
    const slug = 'rahu-ketu-dosham', prefix = '../../', url = `${SITE}/katturai/${slug}/`;
    // self-checks of the shared rule
    if (RK.ketuOf(1) !== 7 || RK.ketuOf(7) !== 1 || RK.ketuOf(12) !== 6) throw new Error('rahu-ketu: ketu position broken');
    if (!RK.check(1, 1).dosham || !RK.check(1, 2).dosham || RK.check(1, 3).dosham || !RK.check(1, 8).dosham || RK.check(5, 4).dosham) throw new Error('rahu-ketu: rule check broken');
    let dosh = 0, p17 = 0, p28 = 0;
    const grid = P.RASIS.map(l => P.RASIS.map(r => { const c = RK.check(l.id, r.id); if (c.dosham) { dosh++; if (c.pair === '1-7') p17++; else p28++; } return c; }));
    if (dosh !== 48 || p17 !== 24 || p28 !== 24) throw new Error('rahu-ketu: grid count mismatch');
    const cell = c => c.dosham ? `<td class="g-no" title="தோஷம்">${c.rahuHouse}</td>` : `<td>${c.rahuHouse}</td>`;
    const gridTable = `<div class="tt-wrap"><table class="tt gw"><thead><tr><th>லக்னம் ↓ / ராகு →</th>${P.RASIS.map(m => `<th>${m.ta}</th>`).join('')}</tr></thead><tbody>` +
      P.RASIS.map((l, i) => `<tr><td><b>${l.ta}</b></td>${grid[i].map(cell).join('')}</tr>`).join('') + '</tbody></table></div>';
    const rasiIn = (l, h) => R(((l - 1 + h - 1) % 12) + 1).ta;
    const lagnaRows = P.RASIS.map(l => `<tr><td><b>${l.ta}</b></td><td>${rasiIn(l.id, 1)} / ${rasiIn(l.id, 7)}</td><td>${rasiIn(l.id, 2)} / ${rasiIn(l.id, 8)}</td></tr>`).join('');
    const ex = { l: 4, r: 10 }, exC = RK.check(ex.l, ex.r); // Kadagam lagna, Rahu in Makaram
    const ex2 = { l: 4, r: 11 }, ex2C = RK.check(ex2.l, ex2.r); // Kadagam lagna, Rahu in Kumbam
    if (!exC.dosham || exC.rahuHouse !== 7 || ex2C.rahuHouse !== 8 || ex2C.ketuHouse !== 2) throw new Error('rahu-ketu: example broken');

    const sources = [
      ['astroved.com – ராகு கேது தோஷம்', 'https://www.astroved.com/articles/rahu-kethu-dosham-tamil'],
      ['astroved.com – ராகு கேது தோஷ பரிகாரம்', 'https://www.astroved.com/tamil/blog/ragu-kethu-dosham-neenga-eliya-pariharam/'],
      ['maalaimalar.com – முக்கியமான ஜாதக தோஷங்கள்', 'https://www.maalaimalar.com/devotional/dosharemedies/important-dosham'],
      ['nakkheeran.in – திருமணத் தடையும் ராகு-கேது தோஷமும்', 'https://www.nakkheeran.in/idhalgal/is-there-a-connection-between-obstacles-to-marriage-and-the-rahu-ketu-dosha-12682583'],
      ['astrosage.com – கால சர்ப்ப தோஷம்', 'https://www.astrosage.com/tamil/kaala-sarpa-dosham.asp'],
      ['tamilporutham.in – Rahu Ketu Dosha Samyam', 'https://www.tamilporutham.in/thirumana-porutham-tips/rahu-ketu-dosha-samyam-matching-tips']
    ];
    const faq = [
      ['ராகு கேது தோஷம் என்றால் என்ன?', 'ஜாதகத்தில் லக்னத்திலிருந்து எண்ணும்போது 1 (லக்னம்), 2, 7, 8 ஆகிய இடங்களில் ராகு அல்லது கேது இருந்தால் அதை ராகு கேது தோஷம் என்கிறார்கள். சர்ப்ப தோஷம், நாக தோஷம் என்றும் சொல்வார்கள். 2ஆம் இடம் குடும்பம், 7ஆம் இடம் வாழ்க்கைத் துணை சார்ந்தவை என்பதால் திருமணப் பொருத்தத்தில் இது பார்க்கப்படுகிறது.'],
      ['லக்னத்தில் ராகு இருந்தால் 7இல் கேது இருக்குமா?', `ஆம், எப்போதும். ராகுவும் கேதுவும் ஒருவருக்கொருவர் நேர் எதிரே – ராகு இருக்கும் ராசியிலிருந்து 7ஆம் ராசியில் கேது – இருப்பார்கள். அதனால் ராகு 1இல் என்றால் கேது 7இல்; ராகு 2இல் என்றால் கேது 8இல் (மாறியும் வரும்). 12 லக்னம் × 12 ராகு ராசி = 144 சேர்க்கைகளில் ${dosh} (மூன்றில் ஒரு பங்கு) இந்த விதிப்படி தோஷ அமைப்பாக வருகின்றன.`],
      ['ராகு கேது தோஷம் உள்ளவர் யாரைத் திருமணம் செய்யலாம்?', 'பரவலான வழக்கம்: இதே போன்ற ராகு கேது தோஷம் உள்ள ஜாதகத்தைச் சேர்ப்பது. உதாரணமாக லக்னத்தில் ராகு அல்லது கேது உள்ள ஜாதகத்துக்கு, லக்னத்தில் ராகு அல்லது கேது உள்ள ஜாதகம். தோஷத்துக்கு தோஷம் சேரும்போது பாதிப்பு குறையும் என்று கருதுகிறார்கள். இறுதி முடிவுக்கு இரண்டு ஜாதகங்களையும் முழுமையாக ஜோதிடரிடம் காட்டுங்கள்.'],
      ['கால சர்ப்ப தோஷமும் ராகு கேது தோஷமும் ஒன்றா?', 'இல்லை. ராகு கேது தோஷம் என்பது ராகு / கேது இருக்கும் இடத்தை (1, 2, 7, 8) வைத்துப் பார்க்கப்படுகிறது. கால சர்ப்ப தோஷம் என்பது சூரியன் முதல் சனி வரை உள்ள மற்ற ஏழு கிரகங்களும் ராகுவுக்கும் கேதுவுக்கும் இடையில் ஒரு பக்கமாக அடைபட்டிருக்கும் அமைப்பு. ஒரு ஜாதகத்தில் இரண்டும் இருக்கலாம், ஒன்று மட்டும் இருக்கலாம்.'],
      ['உங்கள் பொருத்தம் கணிப்பான் ராகு கேது தோஷம் பார்க்குமா?', 'இல்லை. எங்கள் கணிப்பான் நட்சத்திரம், ராசி அடிப்படையிலான 10 பொருத்தங்களை மட்டுமே கணக்கிடுகிறது. ராகு கேது தோஷத்துக்கு பிறந்த நேர லக்னமும் ராகு இருக்கும் ராசியும் தேவை – அவை ஜாதகக் கட்டத்தில் இருக்கும். இந்தப் பக்கத்தில் உள்ள சிறு கணிப்பானில் அவற்றைக் கொடுத்து அடிப்படை விதியைச் சரிபார்க்கலாம்.']
    ];
    const title = 'ராகு கேது தோஷம் என்றால் என்ன? – 1, 2, 7, 8ஆம் இட விதி, பொருத்தம், பரிகாரம் | Rahu Ketu Dosham Tamil';
    const desc = '✓ ராகு கேது (சர்ப்ப / நாக) தோஷம் எளிய தமிழ் விளக்கம் ✓ 144 லக்ன–ராகு அட்டவணை ✓ உங்கள் ஜாதகத்தைச் சரிபார்க்க இலவச கணிப்பான். Rahu Ketu dosham.';
    const schema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl], ['ராகு கேது தோஷம்', url]]), articleSchema('ராகு கேது தோஷம் என்றால் என்ன?', desc, url, slug), faqSchema(faq)];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}katturai/">கட்டுரைகள்</a> › ராகு கேது தோஷம்</nav>
<article class="star-page">
  <h1 class="sp-title">ராகு கேது தோஷம் என்றால் என்ன? எப்படிப் பார்ப்பது?<small>Rahu Ketu Dosham (Sarpa / Naga Dosham) – Tamil Guide</small></h1>
  <p class="sp-lead">செவ்வாய் தோஷத்துடன் சேர்த்து திருமணப் பேச்சில் அடிக்கடி கேட்கப்படும் இன்னொரு கேள்வி: "ராகு கேது தோஷம் இருக்கிறதா?" இதைச் சர்ப்ப தோஷம், நாக தோஷம் என்றும் சொல்வார்கள். இது எப்படிக் கணக்கிடப்படுகிறது, பொருத்தம் பார்க்கும்போது என்ன செய்கிறார்கள், கால சர்ப்ப தோஷத்திலிருந்து எப்படி வேறுபடுகிறது என்பதை எளிய தமிழில் பார்க்கலாம். கீழே உள்ள கணிப்பானில் உங்கள் ஜாதகத்தையும் சரிபார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>தோஷ இடங்கள்</span><b>1, 2, 7, 8</b></div>
    <div><span>எண்ணத் தொடங்கும் இடம்</span><b>லக்னம்</b></div>
    <div><span>வேறு பெயர்கள்</span><b>சர்ப்ப தோஷம், நாக தோஷம்</b></div>
    <div><span>பொருத்தத்தில் வழக்கம்</span><b>இதே தோஷம் உள்ள ஜாதகம்</b></div>
  </div>

  <h2 class="sp-h">ராகு கேது தோஷம் – அடிப்படை விதி</h2>
  <p>ஜாதகக் கட்டத்தில் லக்னம் "ல" என்றும், ராகு "ரா", கேது "கே" என்றும் குறிக்கப்பட்டிருக்கும். லக்னம் உள்ள கட்டத்தை 1 என்று வைத்து, கடிகாரச் சுற்றில் (மேஷம் → ரிஷபம் → மிதுனம் …) ராகு உள்ள கட்டம் வரை எண்ணுங்கள். ராகு அல்லது கேது <b>1 (லக்னம்), 2, 7, 8</b> ஆகிய இடங்களில் ஒன்றில் இருந்தால், அடிப்படை விதிப்படி ராகு கேது தோஷம் உண்டு.</p>
  <p>ராகுவும் கேதுவும் எப்போதும் நேர் எதிரே – ஒருவரிலிருந்து மற்றவர் 7ஆம் ராசியில் – இருப்பதால், இந்தத் தோஷம் எப்போதும் இரண்டு அச்சுகளில் ஒன்றாகவே வரும்:</p>
  <ul>
    <li><b>1–7 அச்சு:</b> லக்னத்தில் ராகு, 7இல் கேது – அல்லது லக்னத்தில் கேது, 7இல் ராகு.</li>
    <li><b>2–8 அச்சு:</b> 2இல் ராகு, 8இல் கேது – அல்லது 2இல் கேது, 8இல் ராகு.</li>
  </ul>
  <p><b>உதாரணம்:</b> ${R(ex.l).ta} லக்னம், ராகு ${R(ex.r).ta} ராசியில் → ராகு ${exC.rahuHouse}ஆம் இடம், கேது ${R(exC.ketu).ta} = ${exC.ketuHouse}ஆம் இடம் (லக்னம்) → <span class="no">1–7 அச்சில் தோஷம்</span>. அதே லக்னத்துக்கு ராகு ${R(ex2.r).ta} ராசியில் இருந்தால் ராகு ${ex2C.rahuHouse}ஆம் இடம், கேது ${R(ex2C.ketu).ta} = ${ex2C.ketuHouse}ஆம் இடம் → <span class="no">2–8 அச்சில் தோஷம்</span>.</p>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">உங்கள் ஜாதகத்தில் ராகு கேது தோஷம் – சரிபார்க்கும் கணிப்பான்</h2>
  <p class="muted-note">உங்கள் ஜாதகக் கட்டத்தைப் பார்த்து லக்னம் உள்ள ராசியையும் ராகு உள்ள ராசியையும் தேர்வு செய்யுங்கள். கேது எந்த ராசியில் என்பதை கணிப்பானே கணக்கிடும்.</p>
  <div class="pc-controls" data-nosnippet>
    <label>லக்னம்<select id="rkLagna"></select></label>
    <label>ராகு இருக்கும் ராசி<select id="rkRahu"></select></label>
  </div>
  <div id="rkOut" aria-live="polite" data-nosnippet><p class="pc-loading">ஏற்றுகிறது…</p></div>
  <p class="pc-note">இந்தக் கணிப்பான் 1, 2, 7, 8ஆம் இட அடிப்படை விதியை மட்டுமே பார்க்கிறது. கீழே சொல்லப்பட்டுள்ள விதிவிலக்குகளில் ஜோதிடர்களிடையே ஒருமித்த கருத்து இல்லாததால் அவற்றைக் கணிப்பானில் சேர்க்கவில்லை.</p>

  ${cta(prefix)}

  <h2 class="sp-h">12 லக்னம் × 12 ராகு ராசி – தோஷ அட்டவணை</h2>
  <p>ஒவ்வொரு கட்டத்திலும் உள்ள எண் = லக்னத்திலிருந்து ராகு இருக்கும் இடம். <span class="no">சிவப்பு</span> = அடிப்படை விதிப்படி தோஷம் (ராகு 1, 2, 7, 8இல் – அப்போது கேது 7, 8, 1, 2இல்).</p>
  ${gridTable}
  <p>144 சேர்க்கைகளில் <b>${dosh}</b> (மூன்றில் ஒரு பங்கு) தோஷ அமைப்புகள் – ${p17} 1–7 அச்சிலும், ${p28} 2–8 அச்சிலும். அதாவது எந்த லக்னமானாலும், ராகு இருக்கக்கூடிய 12 ராசிகளில் 4 ராசிகள் இந்த விதிப்படி தோஷம் தரும். அதனால் "ராகு கேது தோஷம்" என்பது அரிதான ஒன்றல்ல; பயப்படாமல் முழு ஜாதகத்தையும் பார்ப்பதே சரி.</p>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>லக்னம்</th><th>1–7 அச்சு: ராகு / கேது இந்த ராசிகளில்</th><th>2–8 அச்சு: ராகு / கேது இந்த ராசிகளில்</th></tr></thead><tbody>${lagnaRows}</tbody></table></div>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">விதிவிலக்குகள் – ஆதாரங்கள் வேறுபடுகின்றன</h2>
  <p>செவ்வாய் தோஷத்தைப் போல ராகு கேது தோஷத்துக்கு எல்லோரும் ஏற்கும் விதிவிலக்குப் பட்டியல் இல்லை. நாங்கள் பார்த்த ஆதாரங்கள் ஒவ்வொன்றும் வெவ்வேறு கருத்தைச் சொல்கின்றன:</p>
  <ul>
    <li>அந்த இடங்கள் ராகு / கேதுவுக்கு உச்ச அல்லது நட்பு வீடுகளாக இருந்தால் தோஷம் இல்லை; நீச்ச வீடுகளாக இருந்தால் பாதிப்பு அதிகம் (astroved).</li>
    <li>7ஆம் இட ராகு / கேதுவை குரு பார்த்தால் பாதிப்பு குறையும் (tamilporutham).</li>
    <li>தசா புக்தி சாதகமாக இருந்தால் திருமணம் தடைபடாது; பெண்ணுக்குச் செவ்வாயும் ஆணுக்குச் சுக்கிரனும் நல்ல நிலையில் இருந்தால் பாதிப்பு குறையும் (nakkheeran).</li>
  </ul>
  <p class="muted-note">இவை ஒவ்வொன்றும் ஒரு ஆதாரம் மட்டும் சொல்வதால், பொது விதியாக எழுதவில்லை; கணிப்பானிலும் சேர்க்கவில்லை. உங்கள் குடும்ப ஜோதிடரின் வழக்கப்படி பாருங்கள்.</p>

  <h2 class="sp-h">கால சர்ப்ப தோஷம் – வேறுபாடு என்ன?</h2>
  <p>பெயர் ஒத்திருந்தாலும் கால சர்ப்ப தோஷம் வேறு. சூரியன், சந்திரன், செவ்வாய், புதன், குரு, சுக்கிரன், சனி ஆகிய ஏழு கிரகங்களும் ராகுவுக்கும் கேதுவுக்கும் இடையே ஒரே பக்கமாக அடைபட்டிருந்தால் அது கால சர்ப்ப தோஷம். ராகு கேது தோஷம் அவை இருக்கும் இடத்தை (1, 2, 7, 8) மட்டும் வைத்துப் பார்க்கப்படுகிறது; கால சர்ப்ப தோஷம் மற்ற கிரகங்களின் நிலையையும் பார்க்கிறது. இந்தப் பக்கத்தின் கணிப்பான் கால சர்ப்ப தோஷத்தைப் பார்ப்பதில்லை.</p>

  <h2 class="sp-h">திருமணப் பொருத்தத்தில் ராகு கேது தோஷம்</h2>
  <p>நட்சத்திரப் பொருத்தம் (<a href="${prefix}porutham/">10 பொருத்தங்கள்</a>) நட்சத்திரம், ராசியை மட்டுமே வைத்துப் பார்க்கப்படுகிறது; ராகு கேது தோஷம், <a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a> இரண்டும் ஜாதகக் கட்டத்தில் உள்ள கிரக நிலையை வைத்துப் பார்க்கப்படுகின்றன. நாங்கள் பார்த்த ஆதாரங்களில் பொதுவாக உள்ள வழக்கம்:</p>
  <ul>
    <li>ராகு கேது தோஷம் உள்ள ஜாதகத்துக்கு, இதே போன்ற தோஷம் உள்ள ஜாதகத்தைச் சேர்ப்பது (உதாரணம்: லக்னத்தில் ராகு / கேது உள்ளவருக்கு லக்னத்தில் ராகு / கேது உள்ளவர்). தோஷத்துக்கு தோஷம் சேரும்போது பாதிப்பு குறையும் என்று கருதப்படுகிறது.</li>
    <li>ஒருவருக்கு மட்டும் தோஷம் இருந்தால் முடிவை ஜோதிடர் முழு ஜாதகத்தையும் பார்த்துச் சொல்வது வழக்கம்.</li>
    <li>இருவருக்கும் தோஷம் இல்லை என்றால் இந்தக் கேள்வியே இல்லை; பிறகு <a href="${prefix}porutham/rajju/">ரஜ்ஜு</a>, <a href="${prefix}porutham/vedhai/">வேதை</a> போன்ற நட்சத்திரப் பொருத்தங்களைப் பாருங்கள்.</li>
  </ul>

  <h2 class="sp-h">பரிகாரம் – மக்கள் பின்பற்றும் வழிபாடுகள்</h2>
  <p>ராகு கேது தோஷத்துக்குப் பரிகாரமாக பரவலாகச் சொல்லப்படுபவை: நவக்கிரகத் தலங்களில் ராகுவுக்குரிய <a href="${prefix}kovil/thirunageswaram/">திருநாகேஸ்வரம்</a> (<a href="${prefix}rahu-kalam/">ராகு காலத்தில்</a> பாலபிஷேகம்), கேதுவுக்குரிய <a href="${prefix}kovil/keezhaperumpallam/">கீழப்பெரும்பள்ளம்</a>, ஆந்திராவில் உள்ள ஸ்ரீகாளஹஸ்தி கோயில் வழிபாடு; அம்மன் கோயில்கள், புற்றுக் கோயில்களில் உள்ள நாக சிலைக்கு மஞ்சள் கலந்த பால் அபிஷேகம்; நாகாபரணம் அணிந்த சிவனுக்கு வில்வ மாலை சாற்றி வழிபடுதல். எந்தப் பரிகாரம், எப்போது என்பதை உங்கள் குடும்ப ஜோதிடரிடம் கேட்டுச் செய்யுங்கள்.</p>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  <div class="star-chips"><a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}kovil/thirunageswaram/">திருநாகேஸ்வரம்</a><a href="${prefix}kovil/keezhaperumpallam/">கீழப்பெரும்பள்ளம்</a><a href="${prefix}rahu-kalam/">ராகு காலம்</a><a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. ஊருக்கு ஊர், ஜோதிடருக்கு ஜோதிடர் விதிகள் மாறுபடும். திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/js/rahu-ketu-dosham.js?v=${VER}"></script>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'ராகு கேது தோஷம் என்றால் என்ன?', sub: 'Rahu Ketu Dosham', p: `1, 2, 7, 8ஆம் இட விதி, 144 லக்ன–ராகு அட்டவணை, கால சர்ப்ப தோஷ வேறுபாடு, ஜாதகத்தைச் சரிபார்க்கும் கணிப்பான்.` } };
  }

  // ---------------- ஒரே நட்சத்திரம் திருமணம் ----------------
  function oreNatchathiram() {
    const slug = 'ore-natchathiram-thirumanam', prefix = '../../', url = `${SITE}/katturai/${slug}/`;
    const SL = ['ashwini', 'bharani', 'krithigai', 'rohini', 'mirugasirisham', 'thiruvathirai', 'punarpoosam', 'poosam', 'ayilyam',
      'magam', 'pooram', 'uthiram', 'hastham', 'chithirai', 'swathi', 'visakam', 'anusham', 'kettai', 'moolam', 'pooradam',
      'uthiradam', 'thiruvonam', 'avittam', 'sathayam', 'poorattathi', 'uthirattathi', 'revathi'];
    const starA = id => `<a href="${prefix}natchathiram/${SL[id - 1]}/">${P.STARS[id - 1].ta}</a>`;
    const KEYS = P.ORDER;
    // every same-star case from the engine (same star, each possible rasi pair)
    const rows = P.STARS.map(s => {
      const rs = P.rasisForStar(s.id);
      const cases = [];
      rs.forEach(a => rs.forEach(b => cases.push({ a, b, m: P.match({ star: s.id, rasi: a }, { star: s.id, rasi: b }) })));
      return { s, rs, cases, same: cases.filter(c => c.a === c.b) };
    });
    // self-checks: same star → same rajju always, vedhai never, verdict always 'bad'
    rows.forEach(r => r.cases.forEach(c => {
      const st = k => c.m.items[KEYS.indexOf(k)].status;
      if (st('rajju') !== 'none') throw new Error('ore: same star must fail rajju');
      if (st('vedhai') !== 'uthamam') throw new Error('ore: same star cannot be vedhai');
      if (c.m.verdict.level !== 'bad') throw new Error('ore: verdict should be rajju-bad');
      if (st('ganam') !== 'uthamam' || st('yoni') !== 'uthamam' || st('mahendram') !== 'none' || st('stree') !== 'none') throw new Error('ore: fixed same-star results changed');
    }));
    rows.forEach(r => r.same.forEach(c => { const st = k => c.m.items[KEYS.indexOf(k)].status;
      if (st('adhipathi') !== 'uthamam' || st('rasi') !== 'madhyamam' || st('vasiyam') !== 'madhyamam') throw new Error('ore: same-rasi results changed'); }));
    const dinamOf = id => rows[id - 1].same[0].m.items[0].status;
    const grade = { uthamam: [], madhyamam: [], none: [] };
    P.STARS.forEach(s => grade[dinamOf(s.id)].push(s.id));
    if (grade.uthamam.length !== 7 || grade.madhyamam.length !== 12 || grade.none.length !== 8) throw new Error('ore: same-star grading changed');
    const scores = rows.map(r => r.same[0].m.score);
    const maxScore = Math.max(...scores), minScore = Math.min(...scores);
    const twoRasi = rows.filter(r => r.rs.length === 2);
    if (twoRasi.length !== 9) throw new Error('ore: expected 9 stars in two rasis');

    // published same-star lists (checked 2026-12-27) – g = good, m = medium / with parihara, x = avoid, missing = not listed
    const SRC = {
      astroved: { g: [4, 6, 10, 13, 16, 22, 26, 27], m: [1, 3, 5, 7, 8, 11, 12, 14, 17, 20], x: [2, 9, 15, 18, 19, 23, 24, 25] },
      findyourfate: { g: [4, 6, 10, 13, 16, 21, 22, 27], m: [1, 3, 5, 7, 8, 14, 25, 26], x: [] },
      hindublog: { g: [4, 6, 8, 10, 16, 22, 26, 27], m: [], x: [3, 5, 7, 12, 13, 14, 18, 20, 21, 23, 25] }
    };
    const srcGrade = (k, id) => SRC[k].g.includes(id) ? 'g' : SRC[k].m.includes(id) ? 'm' : SRC[k].x.includes(id) ? 'x' : '';
    const ours = id => ({ uthamam: 'g', madhyamam: 'm', none: 'x' })[dinamOf(id)];
    const allGood = P.STARS.filter(s => ours(s.id) === 'g' && ['astroved', 'findyourfate', 'hindublog'].every(k => srcGrade(k, s.id) === 'g')).map(s => s.id);
    const anyAvoid = P.STARS.filter(s => ours(s.id) === 'x' || ['astroved', 'hindublog'].some(k => srcGrade(k, s.id) === 'x')).map(s => s.id);
    const gradesOf = id => [ours(id), srcGrade('astroved', id), srcGrade('findyourfate', id), srcGrade('hindublog', id)];
    const mixed = P.STARS.filter(s => gradesOf(s.id).includes('g') && gradesOf(s.id).includes('x')).map(s => s.id);
    if (allGood.join() !== '4,6,10,16,22,27') throw new Error('ore: all-agree list changed: ' + allGood.join());
    const gCell = g => g === 'g' ? '<td class="g-ok">நல்லது</td>' : g === 'm' ? '<td>மத்திமம்</td>' : g === 'x' ? '<td class="g-no">தவிர்க்க</td>' : '<td>–</td>';
    const cmpRows = P.STARS.map(s => `<tr><td>${starA(s.id)}</td>${gCell(ours(s.id))}${gCell(srcGrade('astroved', s.id))}${gCell(srcGrade('findyourfate', s.id))}${gCell(srcGrade('hindublog', s.id))}</tr>`).join('');

    const ST = st => P.STATUS[st].ta;
    const cls = st => st === 'uthamam' ? 'g-ok' : st === 'none' ? 'g-no' : '';
    const ex = rows[3].same[0].m; // Rohini – Rohini
    const breakdown = ex.items.map(i => `<tr><td>${i.info.ta}</td><td class="${cls(i.status)}">${ST(i.status)}</td></tr>`).join('');
    const starRows = rows.map(r => `<tr><td>${starA(r.s.id)}</td><td>${r.rs.map(id => R(id).ta).join(' / ')}</td><td>${P.RAJJU_NAME[P.rajjuOf(r.s.id)].ta}</td><td class="${cls(dinamOf(r.s.id))}">${ST(dinamOf(r.s.id))}</td><td>${r.same[0].m.score}/100</td></tr>`).join('');
    const twoRows = twoRasi.map(r => {
      const [a, b] = r.rs;
      const c = (x, y) => r.cases.find(q => q.a === x && q.b === y).m;
      const rp = m => m.items[KEYS.indexOf('rasi')].status;
      return `<tr><td>${starA(r.s.id)}</td><td>${R(a).ta} / ${R(b).ta}</td><td class="${cls(rp(c(a, a)))}">${ST(rp(c(a, a)))} · ${c(a, a).score}</td><td class="${cls(rp(c(a, b)))}">${ST(rp(c(a, b)))} · ${c(a, b).score}</td><td class="${cls(rp(c(b, a)))}">${ST(rp(c(b, a)))} · ${c(b, a).score}</td></tr>`;
    }).join('');
    const k3 = rows[2], k3ab = k3.cases.find(q => q.a === 1 && q.b === 2).m, k3ba = k3.cases.find(q => q.a === 2 && q.b === 1).m;
    const names = ids => ids.map(starA).join(', ');

    const sources = [
      ['astroved.com – ஒரே ராசி நட்சத்திரத்தில் திருமணம் செய்யலாமா?', 'https://www.astroved.com/tamil/blog/ore-rasi-ore-natchathirathil-piranthavarkal-thirumanam-seyalama/'],
      ['findyourfate.com – 10 பொருத்தம்', 'https://www.findyourfate.com/indianastro/10porutham/10poruthamtamil.htm'],
      ['hindu-blog.com – Same Nakshatra Marriage', 'https://www.hindu-blog.com/2024/01/same-nakshatra-marriage-in-hindu.html'],
      ['onlinejyotish.com – நட்சத்திரப் பொருத்த தோஷ நிவர்த்தி', 'https://www.onlinejyotish.com/tamil-astrology/star-match-dosha-bhanga.php'],
      ['astroved.com – ரஜ்ஜு பொருத்தம்', 'https://www.astroved.com/articles/rajju-porutham-in-tamil']
    ];
    const faq = [
      ['ஒரே நட்சத்திரத்தில் பிறந்தவர்கள் திருமணம் செய்யலாமா?', `எல்லோரும் ஏற்கும் ஒரே பதில் இல்லை. சில நட்சத்திரங்களுக்கு ஒரே நட்சத்திரத் திருமணம் நல்லது என்றும், சிலவற்றுக்குப் பரிகாரத்துடன் செய்யலாம் என்றும், சிலவற்றுக்குத் தவிர்க்க வேண்டும் என்றும் சொல்லப்படுகிறது; இந்தப் பட்டியல் ஆதாரத்துக்கு ஆதாரம் மாறுகிறது. நாங்கள் பார்த்த நான்கு பட்டியல்களிலும் (எங்கள் கணிப்பான் உட்பட) "நல்லது" என்று வருபவை: ${allGood.map(id => P.STARS[id - 1].ta).join(', ')}. ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றாகும் என்பதால் முழு ஜாதகத்தையும் ஜோதிடரிடம் காட்டுங்கள்.`],
      ['ஒரே நட்சத்திரம் என்றால் ரஜ்ஜு பொருத்தம் இருக்குமா?', `இருக்காது. ஒரு நட்சத்திரம் ஐந்து ரஜ்ஜுகளில் ஒன்றில் மட்டுமே வரும்; அதனால் இருவருக்கும் ஒரே நட்சத்திரம் என்றால் ரஜ்ஜுவும் ஒன்றே. எங்கள் கணிப்பான் 27 நட்சத்திரங்களுக்கும் ஒரே நட்சத்திர ஜோடியில் "ரஜ்ஜு பொருத்தம் இல்லை" என்றே முடிவு காட்டும். நாங்கள் பார்த்த ஆதாரங்கள் ஒரே நட்சத்திரத்துக்கான ரஜ்ஜு விதிவிலக்கு எதையும் சொல்லவில்லை.`],
      ['ஒரே நட்சத்திரம் ஒரே ராசி என்றால் என்ன?', 'astroved கட்டுரைப்படி ஒரே ராசி, ஒரே நட்சத்திரம் என்றால் இருவருக்கும் தசா புக்தி ஒரே காலத்தில் நடக்கும்; ஏழரைச் சனி போன்ற சிரமங்களும் ஒரே நேரத்தில் வரும் என்பதால் பெரியவர்கள் தவிர்க்கச் சொன்னார்கள்; ஒரே பாதம் என்றால் இன்னும் கவனம் தேவை என்கிறது. ஒரே ராசி, வேறு நட்சத்திரம் என்றால் தசா புக்தி வேறுபடுவதால் திருமணம் செய்யலாம் என்றும் அதே கட்டுரை சொல்கிறது.'],
      ['ஒரே நட்சத்திரம், வேறு ராசி என்பது எப்படி வரும்?', `${twoRasi.map(r => r.s.ta).join(', ')} – இந்த ${twoRasi.length} நட்சத்திரங்களின் நான்கு பாதங்கள் இரண்டு ராசிகளில் பிரிந்து வருகின்றன. உதாரணமாக கார்த்திகை 1ஆம் பாதம் மேஷம், 2–4 பாதங்கள் ரிஷபம். அப்போது ஒரே நட்சத்திரமாக இருந்தாலும் ராசி வேறு; ராசிப் பொருத்தம் மாறும், ஆனால் ரஜ்ஜு அப்போதும் ஒன்றே.`],
      ['ஒரே நட்சத்திரத்துக்கு எங்கள் கணிப்பான் எத்தனை மதிப்பெண் தரும்?', `ஒரே நட்சத்திரம், ஒரே ராசி என்றால் 27 நட்சத்திரங்களுக்கும் ${minScore} முதல் ${maxScore} வரை (100க்கு). கணம், யோனி, ராசி அதிபதி, வேதை எப்போதும் உத்தமம்; ராசி, வசியம் மத்திமம்; மகேந்திரம், ஸ்திரீ தீர்க்கம், ரஜ்ஜு எப்போதும் கிடைக்காது; தினம் ஏக நட்சத்திர விதிப்படி மாறும். ரஜ்ஜு இல்லாததால் முடிவு எப்போதும் "ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை".`]
    ];
    const title = 'ஒரே நட்சத்திரம் திருமணம் செய்யலாமா? – 27 நட்சத்திர ஏக நட்சத்திரப் பட்டியல் | Same Star Marriage Tamil';
    const desc = '✓ ஒரே நட்சத்திரத் திருமணம் – எந்த நட்சத்திரம் நல்லது, எது தவிர்க்கப்படுகிறது ✓ 4 பட்டியல்கள் ஒப்பீடு ✓ ரஜ்ஜு, ராசி முழு விவரம் தமிழில். Same nakshatra marriage.';
    const schema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl], ['ஒரே நட்சத்திரம் திருமணம்', url]]), articleSchema('ஒரே நட்சத்திரம் திருமணம் செய்யலாமா?', desc, url, slug), faqSchema(faq)];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}katturai/">கட்டுரைகள்</a> › ஒரே நட்சத்திரம் திருமணம்</nav>
<article class="star-page">
  <h1 class="sp-title">ஒரே நட்சத்திரம் – திருமணம் செய்யலாமா?<small>Same Nakshatra (Eka Nakshatra) Marriage – Tamil Guide</small></h1>
  <p class="sp-lead">மணமகனுக்கும் மணமகளுக்கும் ஒரே நட்சத்திரம் – உதாரணமாக இருவரும் ரோகிணி – என்றால் பொருத்தம் எப்படி? "ஏக நட்சத்திரம்" என்று சொல்லப்படும் இந்த நிலைக்குத் தனி விதிகள் உண்டு. எங்கள் பொருத்தக் கணிப்பான் இதை எப்படிக் கணக்கிடுகிறது, ஜோதிட ஆதாரங்கள் எங்கே ஒத்துப்போகின்றன, எங்கே வேறுபடுகின்றன என்பதை 27 நட்சத்திர அட்டவணையுடன் பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>ரஜ்ஜு பொருத்தம்</span><b>இல்லை (எப்போதும் ஒரே ரஜ்ஜு)</b></div>
    <div><span>வேதை தோஷம்</span><b>எப்போதும் இல்லை</b></div>
    <div><span>எல்லாப் பட்டியலிலும் "நல்லது"</span><b>${allGood.length} நட்சத்திரங்கள்</b></div>
    <div><span>எங்கள் மதிப்பெண் (ஒரே ராசி)</span><b>${minScore}–${maxScore} / 100</b></div>
  </div>

  <h2 class="sp-h">சுருக்கமான பதில்</h2>
  <ul>
    <li>ஒரே நட்சத்திரத் திருமணத்துக்கு <b>எல்லோரும் ஏற்கும் ஒரே பட்டியல் இல்லை</b>. நாங்கள் பார்த்த நான்கு பட்டியல்களிலும் "நல்லது" என்று வருபவை ${names(allGood)} மட்டுமே.</li>
    <li>ஒரே நட்சத்திரம் என்றால் இருவரும் ஒரே <a href="${prefix}porutham/rajju/">ரஜ்ஜுவில்</a> வருவார்கள். அதனால் எங்கள் கணிப்பான் எந்த நட்சத்திரத்துக்கும் "ரஜ்ஜு பொருத்தம் இல்லை" என்றே முடிவு காட்டும்.</li>
    <li>ஒரே நட்சத்திரம் என்பது மட்டுமே திருமணத்துக்கு முழுத் தடை ஆகாது; பாதம், ராசி, மற்ற பொருத்தங்கள், முழு ஜாதகம் பார்த்து முடிவு செய்ய வேண்டும் என்று onlinejyotish சொல்கிறது. ஒரே ராசி, ஒரே நட்சத்திரம் என்றால் தவிர்ப்பதே நல்லது என்றும் (ஒரே பாதம் என்றால் இன்னும் கவனம்), அதே நேரத்தில் சில நட்சத்திரங்களுக்கு ஒரே நட்சத்திரத் திருமணம் நல்லது என்றும் astroved கட்டுரை சொல்கிறது.</li>
  </ul>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">ஒரே நட்சத்திரத்துக்கு 10 பொருத்தமும் எப்படி வரும்?</h2>
  <p>பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் வரை எண்ணும்போது ஒரே நட்சத்திரம் என்றால் எண்ணிக்கை 1. இதனால் எண்ணிக்கையை வைத்துப் பார்க்கும் பொருத்தங்களும், இருவரின் நட்சத்திரக் குணங்களை ஒப்பிடும் பொருத்தங்களும் ஒரு நிலையான முடிவைத் தருகின்றன. உதாரணமாக இருவரும் ${starA(4)} (${R(rows[3].rs[0]).ta} ராசி) என்றால் எங்கள் கணிப்பான் தரும் முடிவு:</p>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>பொருத்தம்</th><th>ரோகிணி – ரோகிணி</th></tr></thead><tbody>${breakdown}</tbody></table></div>
  <ul>
    <li><b>எப்போதும் கிடைப்பவை:</b> <a href="${prefix}porutham/ganam/">கணம்</a> (ஒரே கணம்), <a href="${prefix}porutham/yoni/">யோனி</a> (ஒரே மிருகம்), <a href="${prefix}porutham/vedhai/">வேதை</a> (ஒரு நட்சத்திரம் தனக்குத்தானே வேதை ஆகாது).</li>
    <li><b>எப்போதும் கிடைக்காதவை:</b> <a href="${prefix}porutham/mahendram/">மகேந்திரம்</a>, <a href="${prefix}porutham/stree-deergham/">ஸ்திரீ தீர்க்கம்</a> (எண்ணிக்கை 1 என்பதால்), <a href="${prefix}porutham/rajju/">ரஜ்ஜு</a> (ஒரே ரஜ்ஜு).</li>
    <li><b>நட்சத்திரத்துக்கு நட்சத்திரம் மாறுவது:</b> <a href="${prefix}porutham/dinam/">தினப் பொருத்தம்</a> – ஏக நட்சத்திர விதிப்படி (கீழே அட்டவணை). ஒரே ராசி என்றால் <a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம்</a> மத்திமம், <a href="${prefix}porutham/rasi-athipathi/">ராசி அதிபதி</a> உத்தமம் (ஒரே அதிபதி), வசியம் மத்திமம்; ராசி வேறு என்றால் இவை மாறும்.</li>
  </ul>
  <p>ரஜ்ஜு இல்லாததால், மதிப்பெண் எவ்வளவாக இருந்தாலும் எங்கள் கணிப்பானின் இறுதி முடிவு "ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை" என்பதே.</p>

  ${cta(prefix)}

  <h2 class="sp-h">27 நட்சத்திரங்கள் – ஒரே நட்சத்திர ஜோடி அட்டவணை</h2>
  <p class="muted-note">"ஏக நட்சத்திரம்" நெடுவரிசை = எங்கள் கணிப்பானில் இருவருக்கும் அதே நட்சத்திரம் என்றால் தினப் பொருத்தம். மதிப்பெண் = ஒரே நட்சத்திரம், ஒரே ராசி (இரண்டு ராசியில் வரும் நட்சத்திரங்களுக்கு முதல் ராசி).</p>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>நட்சத்திரம்</th><th>ராசி</th><th>ரஜ்ஜு</th><th>ஏக நட்சத்திரம்</th><th>மதிப்பெண்</th></tr></thead><tbody>${starRows}</tbody></table></div>
  <p>எங்கள் கணிப்பானில் உத்தமம்: ${names(grade.uthamam)} (${grade.uthamam.length}). மத்திமம்: ${names(grade.madhyamam)} (${grade.madhyamam.length}). பொருத்தம் இல்லை: ${names(grade.none)} (${grade.none.length}).</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">ஆதாரங்கள் எப்படி வேறுபடுகின்றன?</h2>
  <p>ஏக நட்சத்திரப் பட்டியல் ஜோதிடருக்கு ஜோதிடர் மாறுகிறது. நாங்கள் பார்த்த மூன்று வெளியீடுகளையும் எங்கள் கணிப்பானையும் கீழே ஒப்பிட்டுள்ளோம். "–" = அந்த ஆதாரம் அந்த நட்சத்திரத்தைக் குறிப்பிடவில்லை. astroved "மத்திமம்" நட்சத்திரங்களுக்குப் பரிகாரம் செய்த பின் திருமணம் செய்யலாம் என்கிறது; hindu-blog நல்லது / தவிர்க்க என இரண்டு பிரிவுகள் மட்டுமே தருகிறது.</p>
  <div class="tt-wrap"><table class="tt gw"><thead><tr><th>நட்சத்திரம்</th><th>எங்கள் கணிப்பான்</th><th>astroved</th><th>findyourfate</th><th>hindu-blog</th></tr></thead><tbody>${cmpRows}</tbody></table></div>
  <ul>
    <li><b>நான்கிலும் "நல்லது":</b> ${names(allGood)}.</li>
    <li><b>குறைந்தது ஒரு பட்டியலில் "தவிர்க்க":</b> ${names(anyAvoid)} – இவற்றுக்கு ஒரே நட்சத்திர வரன் என்றால் உங்கள் குடும்ப ஜோதிடரின் வழக்கத்தைக் கேட்டு முடிவு செய்யுங்கள்.</li>
    <li><b>ஒரு பட்டியலில் "நல்லது", இன்னொன்றில் "தவிர்க்க":</b> ${names(mixed)} – ஆதாரங்கள் நேரெதிராக வேறுபடும் நட்சத்திரங்கள்.</li>
  </ul>

  <h2 class="sp-h">ஒரே நட்சத்திரம், வேறு ராசி</h2>
  <p>${twoRasi.length} நட்சத்திரங்களின் பாதங்கள் இரண்டு ராசிகளில் பிரிந்து வருகின்றன. அப்போது ஒரே நட்சத்திரமாக இருந்தாலும் இருவரின் ராசி வேறாக இருக்கலாம். ராசிப் பொருத்தம் பெண் ராசியிலிருந்து ஆண் ராசி வரை எண்ணப்படுவதால், யார் எந்த ராசி என்பதைப் பொறுத்து முடிவு மாறும். உதாரணம்: கார்த்திகை – பெண் மேஷம், ஆண் ரிஷபம் என்றால் ஆண் ராசி 2ஆவது → ராசிப் பொருத்தம் ${ST(k3ab.items[KEYS.indexOf('rasi')].status)}, மதிப்பெண் ${k3ab.score}; பெண் ரிஷபம், ஆண் மேஷம் என்றால் 12ஆவது → ${ST(k3ba.items[KEYS.indexOf('rasi')].status)}, மதிப்பெண் ${k3ba.score}. எந்த நிலையிலும் ரஜ்ஜு ஒன்றே.</p>
  <div class="tt-wrap"><table class="tt gw"><thead><tr><th>நட்சத்திரம்</th><th>ராசிகள் (அ / ஆ)</th><th>இருவரும் ஒரே ராசி (அ)</th><th>பெண் அ, ஆண் ஆ</th><th>பெண் ஆ, ஆண் அ</th></tr></thead><tbody>${twoRows}</tbody></table></div>
  <p class="muted-note">ஒவ்வொரு கட்டத்திலும்: ராசிப் பொருத்தம் · மொத்த மதிப்பெண் (100க்கு). ராசி அதிபதி, வசியம் போன்றவையும் ராசி மாறும்போது மாறுவதால் மதிப்பெண் மாறுகிறது.</p>

  <h2 class="sp-h">ஒரே நட்சத்திர வரன் வந்தால் என்ன செய்யலாம்?</h2>
  <ul>
    <li>முதலில் நட்சத்திரம் சரியா என்று உறுதி செய்யுங்கள் – பிறந்த நேரம் நட்சத்திர மாற்ற நேரத்துக்கு அருகில் இருந்தால் நட்சத்திரம் மாறலாம். முகப்புப் பக்கத்தில் பிறந்த தேதி, நேரம், ஊர் கொடுத்து நட்சத்திரம், பாதம், ராசியைச் சரிபார்க்கலாம்.</li>
    <li>இருவரின் பாதமும் ராசியும் ஒன்றா வேறா என்று பாருங்கள்; ஒரே பாதம் என்றால் கூடுதல் கவனம் தேவை என்று ஆதாரங்கள் சொல்கின்றன.</li>
    <li>நட்சத்திரப் பொருத்தத்தோடு <a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a>, <a href="${prefix}katturai/rahu-ketu-dosham/">ராகு கேது தோஷம்</a>, தசா சந்திப்பு ஆகியவற்றையும் சேர்த்து முழு ஜாதகத்தையும் ஜோதிடரிடம் காட்டுங்கள்.</li>
  </ul>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  <div class="star-chips"><a href="${prefix}porutham/dinam/">தினப் பொருத்தம்</a><a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a><a href="${prefix}porutham/rasi-porutham/">ராசிப் பொருத்தம்</a><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a><a href="${prefix}katturai/rahu-ketu-dosham/">ராகு கேது தோஷம்</a><a href="${prefix}katturai/porutham-ethanai-irukka-vendum/">பொருத்தம் எத்தனை வேண்டும்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. ஊருக்கு ஊர், ஜோதிடருக்கு ஜோதிடர் விதிகள் மாறுபடும். திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'ஒரே நட்சத்திரம் திருமணம் செய்யலாமா?', sub: 'Same Nakshatra Marriage', p: '27 நட்சத்திர ஏக நட்சத்திர அட்டவணை, 4 பட்டியல்கள் ஒப்பீடு, ரஜ்ஜு, ஒரே நட்சத்திரம் வேறு ராசி விளக்கம்.' } };
  }

  // ---------------- பொருத்தம் எத்தனை இருக்க வேண்டும் ----------------
  // ---------------- நட்சத்திரம் கண்டுபிடிப்பது எப்படி ----------------
  function janmaNatchathiram() {
    const slug = 'natchathiram-kandupidippadhu-eppadi', prefix = '../../', url = `${SITE}/katturai/${slug}/`;
    require(path.join(ROOT, 'assets/js/panchangam.js'));
    const PG = globalThis.Panchangam;
    const SL = ['ashwini', 'bharani', 'krithigai', 'rohini', 'mirugasirisham', 'thiruvathirai', 'punarpoosam', 'poosam', 'ayilyam',
      'magam', 'pooram', 'uthiram', 'hastham', 'chithirai', 'swathi', 'visakam', 'anusham', 'kettai', 'moolam', 'pooradam',
      'uthiradam', 'thiruvonam', 'avittam', 'sathayam', 'poorattathi', 'uthirattathi', 'revathi'];
    // worked example from the engine: 29 Dec 2026, Chennai/IST – Pooram in the morning, Uthiram after its end
    const exMorning = PG.birthStar(Date.UTC(2026, 11, 29, 4, 30)); // 10:00 IST
    const exEvening = PG.birthStar(Date.UTC(2026, 11, 29, 12, 30)); // 18:00 IST
    if (exMorning.star !== 'பூரம்' || exEvening.star !== 'உத்திரம்') throw new Error('janma: worked example changed');
    const endIst = new Date(exMorning.end + 5.5 * 3600000);
    const endStr = `மதியம் ${endIst.getUTCHours() - 12}:${String(endIst.getUTCMinutes()).padStart(2, '0')}`;
    // sunrise star of the same day must agree with birthStar at sunrise
    const day = PG.compute('2026-12-29', { lat: 13.0827, lon: 80.2707, tz: 5.5 });
    if (PG.birthStar(day.sunrise).starId !== day.nakshatram.id) throw new Error('janma: sunrise mismatch');
    // 27-star table from porutham.js (pada -> rasi), degree spans are (id-1)*13°20' .. id*13°20'
    const deg = n => { const d = Math.floor(n * 40 / 3), m = Math.round((n * 40 / 3 - d) * 60); return `${d}°${m ? String(m).padStart(2, '0') + '′' : ''}`; };
    const starRows = P.STARS.map(s => {
      const padas = [1, 2, 3, 4].map(p => R(P.rasiFor(s.id, p)).ta);
      const same = padas.every(x => x === padas[0]);
      return `<tr><td>${s.id}</td><td><a href="${prefix}natchathiram/${SL[s.id - 1]}/"><b>${s.ta}</b></a> <small>${s.en}</small></td><td>${deg(s.id - 1)} – ${deg(s.id)}</td><td>${same ? padas[0] : padas.map((x, i) => `${i + 1}: ${x}`).join(' · ')}</td></tr>`;
    }).join('');
    const splitCount = P.STARS.filter(s => P.rasisForStar(s.id).length > 1).length;
    if (splitCount !== 9) throw new Error('janma: split-rasi star count changed');

    const sources = [
      ['lagnal.com – பிறந்த நட்சத்திரம் கண்டுபிடிக்க', 'https://lagnal.com/tamil/blog/find-birth-star-natchathiram'],
      ['unmesham.com – How to find your nakshatra', 'https://unmesham.com/blog/how-to-find-your-nakshatra/'],
      ['vedicastrolab.com – Nakshatra calculator / Lahiri ayanamsa', 'https://vedicastrolab.com/learn/lahiri-ayanamsa'],
      ['viaastro.com – Nakshatra calculator', 'https://viaastro.com/nakshatra-calculator'],
      ['rishtawala.in – Kundali matching by name', 'https://www.rishtawala.in/blog/kundali-matching-by-name'],
      ['unmesham.com – வாக்கியம் vs திருக்கணிதம்', 'https://unmesham.com/blog/vakyam-vs-thirukanitham/']
    ];
    const faq = [
      ['பிறந்த தேதி மட்டும் தெரிந்தால் நட்சத்திரம் கண்டுபிடிக்க முடியுமா?',
        'பெரும்பாலும் ஒன்று அல்லது இரண்டு நட்சத்திரங்களுக்குள் குறுக்க முடியும். சந்திரன் ஒரு நாளில் சுமார் 13 பாகை நகர்வதால், பல நாட்களில் நள்ளிரவுக்குள் நட்சத்திரம் மாறிவிடும். மேலே உள்ள கணிப்பானில் தேதியை மட்டும் கொடுத்தால் அந்த நாளில் வரும் நட்சத்திரங்களையும், மாறும் நேரத்தையும் காட்டும். காலையா மாலையா என்பதாவது தெரிந்தால் பெரும்பாலும் உறுதி செய்துவிடலாம்.'],
      ['பிறந்த நேரம் தெரியாவிட்டால் என்ன செய்வது?',
        'முதலில் ஜாதகம் இருக்கிறதா என்று பாருங்கள் – நட்சத்திரம் அதில் எழுதியிருக்கும். மருத்துவமனை டிஸ்சார்ஜ் சீட்டு, பிறப்புச் சான்றிதழ், குடும்ப நாட்குறிப்பு ஆகியவற்றிலும் நேரம் இருக்கலாம். எதுவும் கிடைக்காவிட்டால் அந்த நாளின் இரண்டு நட்சத்திரங்களையும் வைத்து, மாறும் நேரத்தையும் குடும்பத்தினர் நினைவில் வைத்திருக்கும் காலை/மாலை விவரத்தையும் ஒப்பிடுங்கள். பாதம் மட்டும் உறுதியாகாமல் போகலாம்.'],
      ['பெயரை வைத்து நட்சத்திரம் கண்டுபிடிக்கலாமா?',
        'பெயர் பிறந்த நட்சத்திரப் பாதத்தின் எழுத்தில் தொடங்கும்படி வைக்கப்பட்டிருந்தால் மட்டுமே அது சரியாக வரும். இன்று பெரும்பாலான பெயர்கள் பிடித்திருக்கிறது என்பதற்காகவோ, குடும்பப் பெயராகவோ வைக்கப்படுகின்றன. அதனால் பெயரை வைத்து ஊகிப்பது நம்பகமான வழி அல்ல; தேதியை வைத்துக் கணக்கிடுவதே சிறந்தது.'],
      ['காலண்டரில் உள்ள நட்சத்திரமும் என் நட்சத்திரமும் ஏன் வேறுபடுகிறது?',
        'தமிழ் காலண்டர் அந்த நாள் சூரிய உதயத்தில் இருந்த நட்சத்திரத்தை அச்சிட்டு, அது முடியும் நேரத்தையும் தரும். நீங்கள் அந்த நேரத்துக்குப் பிறகு பிறந்திருந்தால் உங்கள் நட்சத்திரம் அடுத்தது. உதாரணம்: 29 டிசம்பர் 2026 காலண்டரில் பூரம், ' + endStr + ' வரை; அன்று மாலை பிறந்த குழந்தையின் நட்சத்திரம் உத்திரம்.'],
      ['வேறு இணையதளம் வேறு நட்சத்திரம் காட்டுகிறதே, ஏன்?',
        'பெரும்பாலும் இரண்டு காரணங்கள்: நேர மண்டலம் (வெளிநாட்டில் பிறந்து இந்திய நேரம் கொடுத்திருப்பது, அல்லது கோடை நேரம்) மற்றும் அயனாம்சம். நாங்கள் லாஹிரி அயனாம்சம் பயன்படுத்துகிறோம் – இந்தியப் பஞ்சாங்கங்கள் பெரும்பாலும் பயன்படுத்துவது இதுவே. ராமன் போன்ற வேறு அயனாம்சம் சுமார் ஒன்றரை பாகை வரை வேறுபடும்; நட்சத்திரம் மாறும் நேரத்துக்கு அருகில் பிறந்தவர்களுக்கு அது பாதத்தையோ நட்சத்திரத்தையோ மாற்றிவிடும். வாக்கியப் பஞ்சாங்கத்தில் எழுதப்பட்ட பழைய ஜாதகமும் சில நிமிடங்கள் முதல் சில மணி நேரம் வரை வேறுபடலாம்.']
    ];
    const title = 'நட்சத்திரம் கண்டுபிடிப்பது எப்படி? – பிறந்த தேதி, நேரம் வைத்து ஜன்ம நட்சத்திரம் | Birth Star Finder';
    const desc = '✓ பிறந்த தேதி, நேரம் கொடுத்தால் நட்சத்திரம், பாதம், ராசி உடனே ✓ நேரம் தெரியாவிட்டால் அந்த நாளின் நட்சத்திரங்கள் ✓ முற்றிலும் இலவசம், தமிழில் விளக்கம். Find your birth star (janma nakshatra).';
    const schema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl], ['நட்சத்திரம் கண்டுபிடிப்பது எப்படி', url]]),
      articleSchema('நட்சத்திரம் கண்டுபிடிப்பது எப்படி?', desc, url, slug), faqSchema(faq)];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}katturai/">கட்டுரைகள்</a> › நட்சத்திரம் கண்டுபிடிப்பது எப்படி</nav>
<article class="star-page">
  <h1 class="sp-title">நட்சத்திரம் கண்டுபிடிப்பது எப்படி? என் நட்சத்திரம் என்ன?<small>How to Find Your Birth Star (Janma Nakshatra)</small></h1>
  <p class="sp-lead">பொருத்தம் பார்க்கவோ, அர்ச்சனை செய்யவோ, ஜாதகம் எழுதவோ முதலில் கேட்பது: "உங்கள் நட்சத்திரம் என்ன?" தெரியாவிட்டால் பிறந்த தேதியும் நேரமும் இருந்தால் போதும் – கீழே உள்ள கணிப்பானில் கொடுங்கள், நட்சத்திரம், பாதம், ராசி மூன்றும் வரும். நேரம் தெரியாதவர்களுக்கு என்ன செய்வது என்பதும் இந்தப் பக்கத்தில் உள்ளது.</p>

  <div class="sp-facts">
    <div><span>தேவையானவை</span><b>பிறந்த தேதி + நேரம் + நேர மண்டலம்</b></div>
    <div><span>ஜன்ம நட்சத்திரம்</span><b>பிறந்த நொடியில் சந்திரன் இருந்த நட்சத்திரம்</b></div>
    <div><span>ஒரு நட்சத்திரம்</span><b>13°20′ · 4 பாதங்கள்</b></div>
    <div><span>சந்திரன் நகர்வு</span><b>ஒரு நாளில் சுமார் 13 பாகை</b></div>
  </div>

  <h2 class="sp-h">உங்கள் நட்சத்திரம் – கணிப்பான்</h2>
  <p class="muted-note">பிறந்த தேதி, நேரம், பிறந்த ஊரின் நேர மண்டலம் கொடுங்கள். நேரம் தெரியாவிட்டால் அதைக் காலியாக விடுங்கள் – அந்த நாளில் வரும் நட்சத்திரங்களைக் காட்டும்.</p>
  <div class="pc-controls" data-nosnippet>
    <label>பிறந்த தேதி<input type="date" id="jnDate"></label>
    <label>பிறந்த நேரம் (தெரிந்தால்)<input type="time" id="jnTime"></label>
    <label>நேர மண்டலம்<select id="jnTz"></select></label>
  </div>
  <div id="jnOut" aria-live="polite" data-nosnippet><p class="pc-loading">ஏற்றுகிறது…</p></div>
  <p class="pc-note">கணக்கீடு: பிறந்த நொடியில் சந்திரனின் நிலை (லாஹிரி அயனாம்சம்) – எங்கள் <a href="${prefix}panchangam/">பஞ்சாங்கக் கணிப்பான்</a> பயன்படுத்தும் அதே முறை. முகப்புப் பக்கப் பொருத்தக் கணிப்பானிலும் பிறந்த விவரம் கொடுத்து நட்சத்திரம் கண்டுபிடிக்கலாம்.</p>

  ${cta(prefix)}

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">ஜன்ம நட்சத்திரம் என்றால் என்ன?</h2>
  <p>நீங்கள் பிறந்த நொடியில் வானத்தில் <b>சந்திரன் எந்த நட்சத்திரப் பகுதியில் இருந்தாரோ</b>, அதுதான் உங்கள் ஜன்ம நட்சத்திரம். வான வட்டம் 360 பாகை; அதை 27 நட்சத்திரங்களாகப் பிரித்தால் ஒவ்வொன்றும் <b>13°20′</b>. ஒவ்வொரு நட்சத்திரமும் 4 பாதங்களாகப் (ஒவ்வொன்றும் 3°20′) பிரிக்கப்பட்டுள்ளது – மொத்தம் 108 பாதங்கள். 9 பாதங்கள் சேர்ந்தால் ஒரு ராசி (30°). அதனால் நட்சத்திரம் தெரிந்தால் பாதத்தை வைத்து ராசியும் தெரிந்துவிடும்; ${splitCount} நட்சத்திரங்கள் இரண்டு ராசிகளில் பரவியிருக்கின்றன (கீழே அட்டவணை).</p>
  <p>சந்திரன் வேகமாக நகர்பவர்: ஒரு நாளில் சுமார் <b>13 பாகை</b> (12–15 பாகை வரை மாறும்). அதாவது ஒரு நட்சத்திரத்தைக் கடக்கச் சுமார் ஒரு நாள் (21–27 மணி நேரம்), ஒரு பாதத்தைக் கடக்கச் சுமார் 6 மணி நேரம். அதனால்தான் <b>பிறந்த நேரம் முக்கியம்</b>: நட்சத்திரம் மாறும் நேரத்துக்கு அருகில் பிறந்திருந்தால், ஒரு மணி நேர வித்தியாசமே பாதத்தை மாற்றும்; மிக அருகில் இருந்தால் நட்சத்திரமே மாறும்.</p>
  <p><b>உதாரணம்:</b> 29 டிசம்பர் 2026 அன்று காலை 10 மணிக்குப் (இந்திய நேரம்) பிறந்த குழந்தையின் நட்சத்திரம் <b>${exMorning.star}</b> (${exMorning.pada}ஆம் பாதம், ${exMorning.rasi} ராசி). அதே நாள் மாலை 6 மணிக்குப் பிறந்த குழந்தையின் நட்சத்திரம் <b>${exEvening.star}</b> – ஏனெனில் ${exMorning.star} ${endStr} உடன் முடிந்துவிட்டது. ஒரே தேதி, இரண்டு நட்சத்திரங்கள்!</p>

  <h2 class="sp-h">பிறந்த ஊர் முக்கியமா?</h2>
  <p>நட்சத்திரத்துக்கு ஊரின் அட்சரேகை, தீர்க்கரேகை தேவையில்லை. ஒரே நொடியில் சந்திரன் எல்லா ஊர்களுக்கும் ஒரே இடத்தில்தான் இருப்பார். ஊர் முக்கியமாவது <b>நேர மண்டலத்துக்காக</b> மட்டுமே: "காலை 10 மணி" என்பது சென்னையிலா, சிங்கப்பூரிலா, லண்டனிலா என்பதைப் பொறுத்து உண்மையான நொடி மாறும். வெளிநாட்டில் பிறந்தவர்கள் அந்த நாட்டின் நேர மண்டலத்தைத் தேர்வு செய்யுங்கள்; கோடை நேரம் (daylight saving) இருந்த காலத்தில் பிறந்திருந்தால் அதற்கான விருப்பத்தைத் தேர்வு செய்ய வேண்டும். லக்னம் கண்டுபிடிக்கத்தான் பிறந்த ஊரின் சரியான இடம் தேவை – அது ஜாதகத்தில் பார்க்கப்படுவது.</p>

  <h2 class="sp-h">காலண்டரை வைத்துக் கண்டுபிடிப்பது</h2>
  <p>பழைய தமிழ் காலண்டர் அல்லது பஞ்சாங்கம் இருந்தால் அதிலும் பார்க்கலாம். காலண்டர் அந்த நாள் <b>சூரிய உதயத்தில்</b> இருந்த நட்சத்திரத்தையும், அது முடியும் நேரத்தையும் அச்சிடும். பிறந்த நேரம் அந்த முடிவு நேரத்துக்கு முன் என்றால் அதே நட்சத்திரம்; பின் என்றால் அடுத்த நட்சத்திரம். பிறந்த ஆண்டின் காலண்டரையே பார்க்க வேண்டும் – ஒவ்வொரு ஆண்டும் தேதிகள் மாறும். பழைய குறிப்புகளில் நாழிகையில் நேரம் எழுதியிருந்தால் (1 நாழிகை = 24 நிமிடம், சூரிய உதயத்திலிருந்து எண்ணுவது) அதை மணி நேரமாக மாற்றிக் கொள்ளுங்கள். எங்கள் <a href="${prefix}panchangam/">பஞ்சாங்கப் பக்கத்தில்</a> எந்தத் தேதியையும் தேர்வு செய்து அன்றைய நட்சத்திரமும் முடிவு நேரமும் பார்க்கலாம்.</p>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">நேரம் தெரியாவிட்டால்?</h2>
  <ul>
    <li><b>ஜாதகம்:</b> எழுதிய ஜாதகம் இருந்தால் நட்சத்திரம், பாதம், ராசி அதிலேயே இருக்கும்.</li>
    <li><b>ஆவணங்கள்:</b> மருத்துவமனை டிஸ்சார்ஜ் சீட்டு, பிறப்புச் சான்றிதழ், குடும்ப நாட்குறிப்பு.</li>
    <li><b>தேதி மட்டும்:</b> மேலே கணிப்பானில் தேதியை மட்டும் கொடுங்கள். அந்த நாள் முழுவதும் ஒரே நட்சத்திரம் என்றால் அதுவே உங்களுடையது. இரண்டு வந்தால், மாறும் நேரத்தையும் "காலையில் பிறந்தார் / இரவில் பிறந்தார்" என்ற குடும்ப நினைவையும் ஒப்பிடுங்கள்.</li>
    <li><b>பெயரை வைத்து ஊகிக்காதீர்கள்:</b> பெயர் நட்சத்திரப் பாத எழுத்தில் வைக்கப்பட்டிருந்தால் மட்டுமே அந்த முறை சரியாகும். இன்று பெரும்பாலும் அப்படி வைப்பதில்லை.</li>
  </ul>

  <h2 class="sp-h">27 நட்சத்திரங்கள் – பாதம், ராசி அட்டவணை</h2>
  <p>ஒவ்வொரு நட்சத்திரத்தின் வானப் பகுதியும், அதன் பாதங்கள் எந்த ராசியில் வருகின்றன என்பதும்:</p>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>#</th><th>நட்சத்திரம்</th><th>பாகை</th><th>பாதம் → ராசி</th></tr></thead><tbody>${starRows}</tbody></table></div>
  <p class="pc-note">பாகைகள் மேஷம் தொடக்கத்திலிருந்து (அயனாம்சம் கழித்த சாயன நிலை). அட்டவணை எங்கள் பொருத்தக் கணிப்பானின் தரவிலிருந்து உருவாக்கப்பட்டது.</p>

  <h2 class="sp-h">ஏன் சில நேரம் வேறு நட்சத்திரம் வருகிறது?</h2>
  <p>நட்சத்திரம் மாறும் நேரத்துக்கு மிக அருகில் பிறந்தவர்களுக்கு, கணக்கிடும் முறையைப் பொறுத்து முடிவு மாறலாம். நாங்கள் <b>லாஹிரி அயனாம்சம்</b> பயன்படுத்துகிறோம் – இந்திய அரசின் நாட்காட்டி சீர்திருத்தக் குழு பரிந்துரைத்த, பெரும்பாலான இந்தியப் பஞ்சாங்கங்கள் பயன்படுத்தும் முறை. ராமன் அயனாம்சம் சுமார் ஒன்றரை பாகை வேறுபடும்; அது சந்திரனின் சுமார் மூன்று மணி நேர நகர்வுக்குச் சமம். வாக்கியப் பஞ்சாங்கத்தில் எழுதப்பட்ட பழைய ஜாதகங்களில் நட்சத்திர முடிவு நேரம் சில நிமிடங்கள் முதல் சில மணி நேரம் வரை வேறுபடலாம். உங்கள் பிறந்த நேரம் மாற்றத்துக்கு அருகில் இருந்தால் கணிப்பான் எச்சரிக்கும் – அப்போது குடும்ப ஜாதகத்தில் உள்ளதையே வைத்துக்கொள்ளுங்கள்.</p>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  <div class="star-chips"><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}panchangam/">இன்றைய பஞ்சாங்கம்</a><a href="${prefix}katturai/porutham-ethanai-irukka-vendum/">பொருத்தம் எத்தனை இருக்க வேண்டும்?</a><a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/vendor/astronomy.browser.min.js"></script>
<script src="${prefix}assets/js/panchangam.js?v=${VER}"></script>
<script src="${prefix}assets/js/janma-natchathiram-page.js?v=${VER}"></script>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'நட்சத்திரம் கண்டுபிடிப்பது எப்படி?', sub: 'Find Your Birth Star', p: 'பிறந்த தேதி, நேரம் வைத்து ஜன்ம நட்சத்திரம், பாதம், ராசி கண்டுபிடிக்கும் கணிப்பான் + நேரம் தெரியாதவர்களுக்கான வழிகள்.' } };
  }

  function ethanaiPorutham() {
    const slug = 'porutham-ethanai-irukka-vendum', prefix = '../../', url = `${SITE}/katturai/${slug}/`;
    const SL = ['ashwini', 'bharani', 'krithigai', 'rohini', 'mirugasirisham', 'thiruvathirai', 'punarpoosam', 'poosam', 'ayilyam',
      'magam', 'pooram', 'uthiram', 'hastham', 'chithirai', 'swathi', 'visakam', 'anusham', 'kettai', 'moolam', 'pooradam',
      'uthiradam', 'thiruvonam', 'avittam', 'sathayam', 'poorattathi', 'uthirattathi', 'revathi'];
    const starA = id => `<a href="${prefix}natchathiram/${SL[id - 1]}/">${P.STARS[id - 1].ta}</a>`;
    const KEYS = P.ORDER;
    const st = (m, k) => m.items[KEYS.indexOf(k)].status;
    // same universe as the /porutham/ hub: every star–rasi combination for bride × groom
    const combos = []; P.STARS.forEach(s => P.rasisForStar(s.id).forEach(r => combos.push({ star: s.id, rasi: r })));
    const res = []; combos.forEach(b => combos.forEach(g => res.push(P.match(b, g))));
    const total = res.length;
    const pc = n => Math.round(n / total * 1000) / 10;
    if (total !== 1296) throw new Error('ethanai: expected 1296 combinations');
    // vedhai pairs always share a rajju in the engine → vedhai never fails alone
    if (res.some(m => !m.vedhaiOk && m.rajjuOk)) throw new Error('ethanai: vedhai failure without rajju failure – text says otherwise');
    const by = {};
    for (let n = 0; n <= 10; n++) by[n] = { n: 0, rj: 0, great: 0, good: 0, ok: 0, low: 0, bad: 0 };
    res.forEach(m => { const d = by[m.matched]; d.n++; if (!m.rajjuOk) d.rj++; d[m.verdict.level]++; });
    const minGreat = Math.min(...res.filter(m => m.verdict.level === 'great').map(m => m.matched));
    const minGood = Math.min(...res.filter(m => m.verdict.level === 'good').map(m => m.matched));
    const maxUth = Math.max(...res.map(m => m.uthamam));
    const hiNoRajju = res.filter(m => m.matched >= 8 && !m.rajjuOk).length;
    const nineNoRajju = res.filter(m => m.matched === 9 && !m.rajjuOk).length;
    if (minGreat !== 7 || minGood !== 6) throw new Error('ethanai: verdict thresholds changed');
    const rajjuOk = res.filter(m => m.rajjuOk).length;
    const ge = n => res.filter(m => m.matched >= n).length, geOk = n => res.filter(m => m.matched >= n && m.rajjuOk).length;
    const KEY6 = ['dinam', 'ganam', 'yoni', 'rasi', 'rajju', 'vedhai'];
    const key6 = res.filter(m => KEY6.every(k => st(m, k) !== 'none')).length;
    const goodPlus = res.filter(m => m.verdict.level === 'great' || m.verdict.level === 'good').length;
    const W = res[0].items.map(i => [i.info.ta, i.weight, i.key]);
    const wTotal = W.reduce((a, w) => a + w[1], 0);
    if (wTotal !== 100) throw new Error('ethanai: weights must total 100');

    // worked examples (from the engine)
    const pair = (bs, br, gs, gr) => P.match({ star: bs, rasi: br }, { star: gs, rasi: gr });
    const exA = pair(26, 12, 20, 9); // Uthirattathi (Meenam) bride – Pooradam (Dhanusu) groom
    const exB = pair(1, 1, 13, 6);   // Ashwini (Mesham) bride – Hastham (Kanni) groom
    const exC = pair(21, 10, 27, 12); // Uthiradam (Makaram) bride – Revathi (Meenam) groom
    if (exA.matched !== 9 || exA.rajjuOk) throw new Error('ethanai: example A changed');
    if (exB.matched !== 6 || exB.verdict.level !== 'good') throw new Error('ethanai: example B changed');
    if (exC.matched !== 7 || exC.verdict.level !== 'ok') throw new Error('ethanai: example C changed');
    const ST = s => P.STATUS[s].ta;
    const cls = s => s === 'uthamam' ? 'g-ok' : s === 'none' ? 'g-no' : '';
    const exTable = `<div class="tt-wrap"><table class="tt gw"><thead><tr><th>பொருத்தம்</th><th>உதாரணம் 1</th><th>உதாரணம் 2</th><th>உதாரணம் 3</th></tr></thead><tbody>` +
      KEYS.map((k, i) => `<tr><td>${exA.items[i].info.ta}</td>${[exA, exB, exC].map(m => `<td class="${cls(m.items[i].status)}">${ST(m.items[i].status)}</td>`).join('')}</tr>`).join('') +
      `<tr><td><b>பொருந்தியவை</b></td>${[exA, exB, exC].map(m => `<td><b>${m.matched} / 10</b></td>`).join('')}</tr>` +
      `<tr><td><b>மதிப்பெண்</b></td>${[exA, exB, exC].map(m => `<td><b>${m.score} / 100</b></td>`).join('')}</tr>` +
      `<tr><td><b>முடிவு</b></td>${[exA, exB, exC].map(m => `<td>${m.verdict.ta}</td>`).join('')}</tr></tbody></table></div>`;

    const LV = ['great', 'good', 'ok', 'low', 'bad'];
    const LVN = { great: 'மிகச் சிறந்த', good: 'நல்ல', ok: 'சராசரி', low: 'குறைவு', bad: 'ரஜ்ஜு / வேதை இல்லை' };
    const crossRows = Object.keys(by).map(Number).filter(n => by[n].n).sort((a, b) => b - a).map(n => { const d = by[n];
      return `<tr><td><b>${n} / 10</b></td><td>${d.n}</td><td class="${d.rj ? 'g-no' : ''}">${d.rj}</td>${LV.map(l => `<td>${d[l] || '–'}</td>`).join('')}</tr>`; }).join('');
    const crossTable = `<div class="tt-wrap"><table class="tt gw"><thead><tr><th>பொருந்தியவை</th><th>ஜோடிகள்</th><th>ரஜ்ஜு இல்லை</th>${LV.map(l => `<th>${LVN[l]}</th>`).join('')}</tr></thead><tbody>${crossRows}</tbody></table></div>`;
    const wTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>பொருத்தம்</th><th>எடை (100க்கு)</th></tr></thead><tbody>` +
      W.slice().sort((a, b) => b[1] - a[1]).map(w => `<tr><td>${w[0]}</td><td>${w[1]}</td></tr>`).join('') + '</tbody></table></div>';
    const ruleRows = [
      ['ரஜ்ஜு பொருத்தம் கட்டாயம் (எண்ணிக்கை எதுவானாலும்)', 'நாங்கள் பார்த்த எல்லா ஆதாரங்களும் ரஜ்ஜுவையே மிக முக்கியமாகச் சொல்கின்றன', rajjuOk, rajjuOk],
      ['10இல் குறைந்தது 6 (6–7 போதும்)', 'epanchang', ge(6), geOk(6)],
      ['10இல் குறைந்தது 8', 'astroved (தமிழ் வலைப்பதிவு)', ge(8), geOk(8)],
      ['தினம், கணம், யோனி, ராசி, ரஜ்ஜு, வேதை – ஆறும்', 'astroved (முக்கியப் பொருத்தங்கள் கட்டுரை)', key6, key6],
      ['எங்கள் கணிப்பான்: "நல்ல" அல்லது "மிகச் சிறந்த"', 'இந்தத் தளம் (கீழே விளக்கம்)', goodPlus, goodPlus]
    ].map(r => `<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]} (${pc(r[2])}%)</td><td>${r[3]} (${pc(r[3])}%)</td></tr>`).join('');

    const sources = [
      ['astroved.com – திருமணத்தில் 10 பொருத்தம் ஏன் முக்கியம்?', 'https://www.astroved.com/tamil/blog/10-porutham-for-marriage-in-tamil/'],
      ['astroved.com – திருமணத்திற்கு முக்கியமான பொருத்தங்கள்', 'https://www.astroved.com/articles/which-matching-is-important-for-marriage-in-tamil'],
      ['epanchang.com – 10 Porutham Marriage Matching', 'https://www.epanchang.com/blog/porutham-meaning-10-porutham-marriage-matching'],
      ['findyourfate.com – 10 பொருத்தம்', 'https://www.findyourfate.com/indianastro/10porutham/10poruthamtamil.htm'],
      ['tamilcube.com – Porutham', 'https://astrology.tamilcube.com/porutham/'],
      ['onlinejyotish.com – தச கூட நட்சத்திரப் பொருத்தம்', 'https://www.onlinejyotish.com/tamil-astrology/dasha-koota-star-match.php']
    ];
    const faq = [
      ['திருமணத்திற்கு 10 பொருத்தத்தில் எத்தனை இருக்க வேண்டும்?', `எல்லோரும் ஏற்கும் ஒரே எண் இல்லை. 6 அல்லது 7 பொருத்தங்கள் இருந்தால் ஏற்கலாம் என்று சிலர் (epanchang), குறைந்தது 8 எதிர்பார்ப்பது வழக்கம் என்று சிலர் (astroved) சொல்கிறார்கள்; குறிப்பிட்ட எண் இல்லை, மதிப்பெண்ணும் ஒவ்வொரு பொருத்தத்தின் தரமும்தான் முக்கியம் என்று மற்றவர்கள் (tamilcube) சொல்கிறார்கள். எல்லா ஆதாரங்களும் ஒத்துப்போகும் ஒரே விஷயம்: ரஜ்ஜு பொருத்தம் மிக முக்கியம். எங்கள் கணிப்பான் ரஜ்ஜு, வேதை இருந்து, ${minGood} அல்லது அதற்கு மேல் பொருந்தி, மதிப்பெண் 60க்கு மேல் இருந்தால் "நல்ல பொருத்தம்" என்கிறது.`],
      ['9 பொருத்தம் இருந்து ரஜ்ஜு இல்லை என்றால் திருமணம் செய்யலாமா?', `பொதுவாகச் செய்வதில்லை. பத்தில் ஒன்பது பொருந்தி ரஜ்ஜு மட்டும் இல்லாவிட்டாலும் திருமணம் செய்வதில்லை என்று findyourfate, astroved இரண்டும் சொல்கின்றன. எங்கள் கணிப்பானும் அப்படிப்பட்ட ஜோடிக்கு எண்ணிக்கை எவ்வளவாக இருந்தாலும் "ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை" என்றே முடிவு தரும். ${total} நட்சத்திர–ராசி ஜோடிகளில் 8 அல்லது அதற்கு மேல் பொருந்தியும் ரஜ்ஜு இல்லாதவை ${hiNoRajju}.`],
      ['10 பொருத்தங்களில் மிக முக்கியமானவை எவை?', 'ரஜ்ஜு – எல்லா ஆதாரங்களிலும் முதலிடம் (மாங்கல்ய பலம்). வேதை ரஜ்ஜு அளவுக்கு முக்கியம் என்று findyourfate சொல்கிறது. தினம், கணம், யோனி, ராசி, ரஜ்ஜு, வேதை ஆகிய ஆறையும் முக்கியப் பொருத்தங்கள் என்று astroved ஒரு கட்டுரையில் பட்டியலிடுகிறது; மகேந்திரம், வசியம் இல்லற வாழ்க்கைக்கு முக்கியம் என்று அதன் இன்னொரு கட்டுரை சொல்கிறது. epanchang ரஜ்ஜு, தினம் இரண்டுக்கும் முக்கியத்துவம் தரச் சொல்கிறது.'],
      ['மத்திமம் என்று வந்தால் அது பொருத்தமாகக் கணக்கிடப்படுமா?', `எங்கள் கணிப்பானில் "பொருந்தியவை" எண்ணிக்கையில் உத்தமமும் மத்திமமும் சேர்க்கப்படுகின்றன; ஆனால் மதிப்பெண்ணில் மத்திமத்துக்கு அந்தப் பொருத்தத்தின் எடையில் ${Math.round(P.STATUS.madhyamam.pts * 100)}% மட்டுமே. tamilcube முறையில் உத்தமம் 1, மத்திமம் ½, அதமம் 0 புள்ளி. எங்கள் கணக்கில் எந்த ஜோடிக்கும் 10 பொருத்தமும் உத்தமமாக வருவதில்லை – அதிகபட்சம் ${maxUth} உத்தமம்.`],
      ['பொருத்த எண்ணிக்கை அதிகமாக இருந்தால் போதுமா?', 'போதாது. பத்துப் பொருத்தம் திருமண ஆய்வின் தொடக்க நிலை மட்டுமே என்று onlinejyotish சொல்கிறது; நிறையப் பொருத்தம் இருந்தும் தோல்வியடைந்த திருமணங்கள் உண்டு, சுக்கிரன், சந்திரன், தசா புக்தி, இருவரின் மனப் பொருத்தம் ஆகியவற்றையும் பார்க்க வேண்டும் என்று astroved சொல்கிறது. செவ்வாய் தோஷம், ராகு கேது தோஷம் போன்றவை ஜாதகத்தில் தனியாகப் பார்க்கப்படுகின்றன.']
    ];
    const title = 'திருமணப் பொருத்தம் எத்தனை இருக்க வேண்டும்? – 10இல் எத்தனை போதும், ரஜ்ஜு விதி | How Many Porutham Needed';
    const desc = '✓ 10 பொருத்தத்தில் எத்தனை போதும் – ஆதாரங்கள் சொல்வது ஒப்பீடு ✓ 1296 ஜோடிகளின் கணக்கு, உதாரணங்கள் ✓ ரஜ்ஜு ஏன் கட்டாயம் – முழு விவரம் தமிழில். How many porutham needed.';
    const schema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl], ['பொருத்தம் எத்தனை இருக்க வேண்டும்', url]]), articleSchema('திருமணப் பொருத்தம் எத்தனை இருக்க வேண்டும்?', desc, url, slug), faqSchema(faq)];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}katturai/">கட்டுரைகள்</a> › பொருத்தம் எத்தனை இருக்க வேண்டும்</nav>
<article class="star-page">
  <h1 class="sp-title">திருமணப் பொருத்தம் எத்தனை இருக்க வேண்டும்?<small>How Many of the 10 Poruthams Should Match? – Tamil Guide</small></h1>
  <p class="sp-lead">ஜாதகம் பார்த்ததும் "பத்துக்கு ஏழு பொருத்தம் இருக்கிறது, போதுமா?" என்ற கேள்வி எல்லா வீட்டிலும் வரும். உண்மையில் எண்ணிக்கையை விட எந்தப் பொருத்தம் இருக்கிறது, எது இல்லை என்பதே முக்கியம். ஜோதிட ஆதாரங்கள் என்ன சொல்கின்றன, எங்கள் கணிப்பான் எப்படி முடிவு செய்கிறது, எல்லா ${total} நட்சத்திர–ராசி ஜோடிகளிலும் கணக்கு எப்படி வருகிறது என்பதை இங்கே பார்க்கலாம்.</p>

  <div class="sp-facts">
    <div><span>கட்டாயமாகக் கருதப்படுவது</span><b>ரஜ்ஜு பொருத்தம்</b></div>
    <div><span>ஆதாரங்கள் சொல்லும் எண்ணிக்கை</span><b>6–7 முதல் 8 வரை (மாறுபடும்)</b></div>
    <div><span>எங்கள் "நல்ல பொருத்தம்"</span><b>ரஜ்ஜு + வேதை + ${minGood}/10 + 60 மதிப்பெண்</b></div>
    <div><span>10க்கு 10 பொருந்தும் ஜோடிகள்</span><b>${by[10].n} / ${total} (${pc(by[10].n)}%)</b></div>
  </div>

  <h2 class="sp-h">சுருக்கமான பதில்</h2>
  <ul>
    <li><b>ரஜ்ஜு இல்லாமல் எண்ணிக்கைக்கு அர்த்தமில்லை.</b> 9 பொருத்தம் இருந்தாலும் ரஜ்ஜு இல்லையென்றால் திருமணம் செய்வதில்லை என்று ஆதாரங்கள் சொல்கின்றன. விவரம்: <a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a>.</li>
    <li><b>எண்ணிக்கையில் ஒருமித்த கருத்து இல்லை:</b> 6–7 போதும் (epanchang), குறைந்தது 8 எதிர்பார்ப்பது வழக்கம் (astroved), குறிப்பிட்ட எண் இல்லை – மதிப்பெண்ணும் தரமும் முக்கியம் (tamilcube), 50%க்கு மேல் புள்ளிகள் (findyourfate).</li>
    <li><b>எங்கள் கணிப்பான்:</b> ரஜ்ஜு, வேதை இரண்டும் இருந்து குறைந்தது ${minGood} பொருத்தமும் 60+ மதிப்பெண்ணும் இருந்தால் "நல்ல பொருத்தம்"; குறைந்தது ${minGreat} பொருத்தமும் 75+ மதிப்பெண்ணும் இருந்தால் "மிகச் சிறந்த பொருத்தம்".</li>
  </ul>

  <div class="ad-slot" data-place="top"></div>

  <h2 class="sp-h">ஆதாரங்கள் சொல்லும் விதிகள் – எத்தனை ஜோடிகள் தேறும்?</h2>
  <p>ஒவ்வொரு விதியையும் எங்கள் கணிப்பானின் முடிவுகளுக்குப் பொருத்திப் பார்த்தோம்: மணமகள் × மணமகன் என எல்லா நட்சத்திர–ராசி சேர்க்கைகளும் (${combos.length} × ${combos.length} = ${total} ஜோடிகள்). "பொருந்தியவை" = உத்தமம் அல்லது மத்திமம்.</p>
  <div class="tt-wrap"><table class="tt"><thead><tr><th>விதி</th><th>யார் சொல்வது</th><th>தேறும் ஜோடிகள்</th><th>அவற்றில் ரஜ்ஜுவும் உள்ளவை</th></tr></thead><tbody>${ruleRows}</tbody></table></div>
  <p>"குறைந்தது 6" என்ற விதியை மட்டும் பார்த்தால் ${ge(6)} ஜோடிகள் தேறுகின்றன; ஆனால் அவற்றில் ${ge(6) - geOk(6)} ஜோடிகளுக்கு ரஜ்ஜு இல்லை. அதனால்தான் எந்த விதியைப் பின்பற்றினாலும் ரஜ்ஜுவை முதலில் பார்க்கிறார்கள். எங்கள் கணிப்பானில் வேதை தோஷம் வரும் எல்லா நட்சத்திர ஜோடிகளும் ஒரே ரஜ்ஜுவிலும் வருகின்றன – அதனால் ரஜ்ஜு சரியாக இருந்தால் வேதையும் சரியாகவே இருக்கும் (<a href="${prefix}porutham/vedhai/">வேதைப் பொருத்தம்</a>).</p>

  ${cta(prefix)}

  <h2 class="sp-h">எண்ணிக்கை × ரஜ்ஜு × முடிவு – முழு அட்டவணை</h2>
  <p class="muted-note">ஒவ்வொரு வரியும்: அத்தனை பொருத்தம் பொருந்திய ஜோடிகள் எத்தனை, அவற்றில் ரஜ்ஜு இல்லாதவை எத்தனை, எங்கள் கணிப்பான் ஒவ்வொரு முடிவையும் எத்தனை ஜோடிகளுக்குத் தருகிறது.</p>
  ${crossTable}
  <ul>
    <li>8 அல்லது அதற்கு மேல் பொருந்தியும் ரஜ்ஜு இல்லாத ஜோடிகள் ${hiNoRajju}; 9 பொருந்தியும் ரஜ்ஜு இல்லாதவை ${nineNoRajju}. இவை எல்லாவற்றுக்கும் முடிவு "ரஜ்ஜு பொருத்தம் இல்லை".</li>
    <li>"மிகச் சிறந்த" முடிவு ${minGreat}க்குக் குறைவான எண்ணிக்கையில் வருவதில்லை; "நல்ல" முடிவு ${minGood}க்குக் குறைவாக வருவதில்லை.</li>
    <li>ஒரே எண்ணிக்கை இருந்தாலும் முடிவு வேறுபடுகிறது – எந்தப் பொருத்தங்கள் பொருந்தின, உத்தமமா மத்திமமா என்பதைப் பொறுத்து மதிப்பெண் மாறுவதால்.</li>
  </ul>

  <div class="ad-slot" data-place="in_guide"></div>

  <h2 class="sp-h">மூன்று உதாரணங்கள் – எண்ணிக்கை மட்டும் ஏன் போதாது</h2>
  <ol>
    <li><b>உதாரணம் 1:</b> பெண் ${starA(26)} (${R(12).ta}), ஆண் ${starA(20)} (${R(9).ta}) – ${exA.matched} பொருத்தம், மதிப்பெண் ${exA.score}; ஆனால் இருவரும் ஒரே ரஜ்ஜு → பரிந்துரைக்கப்படவில்லை.</li>
    <li><b>உதாரணம் 2:</b> பெண் ${starA(1)} (${R(1).ta}), ஆண் ${starA(13)} (${R(6).ta}) – ${exB.matched} பொருத்தம் மட்டுமே, ஆனால் ரஜ்ஜு, வேதை உட்பட முக்கியமானவை உள்ளன, மதிப்பெண் ${exB.score} → நல்ல பொருத்தம்.</li>
    <li><b>உதாரணம் 3:</b> பெண் ${starA(21)} (${R(10).ta}), ஆண் ${starA(27)} (${R(12).ta}) – ${exC.matched} பொருத்தம், ஆனால் பல மத்திமம் என்பதால் மதிப்பெண் ${exC.score} → சராசரி; ஜாதகம் பார்த்து முடிவு செய்யச் சொல்கிறோம்.</li>
  </ol>
  ${exTable}

  <h2 class="sp-h">எங்கள் கணிப்பான் எப்படி முடிவு செய்கிறது?</h2>
  <p>ஒவ்வொரு பொருத்தத்துக்கும் ஒரு எடை உண்டு (மொத்தம் ${wTotal}). உத்தமம் = முழு எடை, மத்திமம் = எடையில் ${Math.round(P.STATUS.madhyamam.pts * 100)}%, பொருத்தம் இல்லை = 0. ரஜ்ஜுவுக்கே அதிக எடை.</p>
  ${wTable}
  <ol>
    <li>ரஜ்ஜு இல்லை → "ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை" (மதிப்பெண் எவ்வளவானாலும்).</li>
    <li>வேதை உள்ளது → "வேதை தோஷம் உள்ளது".</li>
    <li>மதிப்பெண் 75+ மற்றும் ${minGreat}+ பொருத்தம் → மிகச் சிறந்த பொருத்தம்.</li>
    <li>மதிப்பெண் 60+ மற்றும் ${minGood}+ பொருத்தம் → நல்ல பொருத்தம்.</li>
    <li>மதிப்பெண் 45+ → சராசரி – ஜாதகம் பார்த்து முடிவு செய்யவும்; அதற்குக் கீழ் → பொருத்தம் குறைவு.</li>
  </ol>
  <p>ஒவ்வொரு பொருத்தமும் எப்படிக் கணக்கிடப்படுகிறது என்பதற்கு <a href="${prefix}porutham/">10 திருமணப் பொருத்தங்கள்</a> பக்கத்தைப் பாருங்கள்.</p>

  <h2 class="sp-h">எண்ணிக்கைக்கு அப்பால் பார்க்க வேண்டியவை</h2>
  <ul>
    <li>நட்சத்திரம் சரியா என்று உறுதி செய்யுங்கள் – பிறந்த நேரம் நட்சத்திர மாற்றத்துக்கு அருகில் இருந்தால் நட்சத்திரம் மாறலாம். இருவருக்கும் ஒரே நட்சத்திரம் என்றால்: <a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம் செய்யலாமா?</a></li>
    <li>ஜாதகத்தில் தனியாகப் பார்க்கப்படும் <a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a>, <a href="${prefix}katturai/rahu-ketu-dosham/">ராகு கேது தோஷம்</a>, தசா புக்தி.</li>
    <li>இருவரின் விருப்பமும் மனப் பொருத்தமும் – இதை "மிக, மிக அவசியம்" என்று astroved கட்டுரையே குறிப்பிடுகிறது.</li>
  </ul>

  ${faqHtml(faq)}

  <h2 class="sp-h">தொடர்புடைய பக்கங்கள்</h2>
  <div class="star-chips"><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a><a href="${prefix}porutham/vedhai/">வேதைப் பொருத்தம்</a><a href="${prefix}porutham/dinam/">தினப் பொருத்தம்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a><a href="${prefix}katturai/ore-natchathiram-thirumanam/">ஒரே நட்சத்திரம் திருமணம்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. ஊருக்கு ஊர், ஜோதிடருக்கு ஜோதிடர் விதிகள் மாறுபடும். திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'திருமணப் பொருத்தம் எத்தனை இருக்க வேண்டும்?', sub: 'How Many Porutham Needed', p: '10இல் எத்தனை போதும் – ஆதாரங்கள் ஒப்பீடு, 1296 ஜோடிகளின் கணக்கு, ரஜ்ஜு ஏன் கட்டாயம், உதாரணங்கள்.' } };
  }

  const ARTICLES = [janmaNatchathiram(), ethanaiPorutham(), oreNatchathiram(), rahuKetu(), sevvai()];

  // ---------------- hub ----------------
  const prefix = '../';
  const hubFaq = [
    ['இந்தக் கட்டுரைகள் எதைப் பற்றியவை?', 'திருமணப் பொருத்தம், ஜாதக தோஷங்கள், நாள் பார்த்தல் போன்றவற்றில் குடும்பங்கள் அடிக்கடி கேட்கும் கேள்விகளுக்கு எளிய தமிழில் விளக்கம். ஒவ்வொரு கட்டுரையின் கீழும் நாங்கள் சரிபார்த்த ஆதாரங்களைக் கொடுத்துள்ளோம்.'],
    ['கட்டுரைகளில் உள்ள கணக்குகள் எப்படிச் செய்யப்படுகின்றன?', 'நட்சத்திரப் பொருத்தம் சார்ந்த எண்ணிக்கைகள் எங்கள் பொருத்தம் கணிப்பானிலிருந்தும், நேரம் சார்ந்தவை எங்கள் பஞ்சாங்கக் கணிப்பானிலிருந்தும் எடுக்கப்படுகின்றன. ஜோதிட வழக்கங்கள் குறைந்தது இரண்டு ஆதாரங்களுடன் ஒப்பிட்டு எழுதப்படுகின்றன; ஆதாரங்கள் வேறுபடும் இடங்களில் அதைக் குறிப்பிடுகிறோம்.'],
    ['ஜோதிடரைப் பார்க்காமல் இதை வைத்தே முடிவு செய்யலாமா?', 'வேண்டாம். இவை புரிந்துகொள்வதற்கான விளக்கங்கள் மட்டுமே. திருமணம் போன்ற முடிவுகளுக்கு முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.']
  ];
  const hubBody = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › திருமண ஜோதிடக் கட்டுரைகள்</nav>
<article class="star-page">
  <h1 class="sp-title">திருமண ஜோதிடக் கட்டுரைகள்<small>Marriage Astrology Articles in Tamil</small></h1>
  <p class="sp-lead">தோஷங்கள், பொருத்த விதிகள், நாள் பார்த்தல் – திருமணப் பேச்சின்போது எழும் கேள்விகளுக்கு எளிய தமிழில், ஆதாரங்களுடன் விளக்கங்கள். புதிய கட்டுரைகள் தொடர்ந்து சேர்க்கப்படும்.</p>
  <div class="ad-slot" data-place="top"></div>
  <div class="kv-grid">${ARTICLES.map(a => `<a class="kv-card" href="${prefix}katturai/${a.slug}/"><span class="kv-card-b"><b>${a.card.h}</b><small>${a.card.sub}</small><span>${a.card.p}</span></span></a>`).join('')}</div>
  ${cta(prefix)}
  <h2 class="sp-h">பொருத்த விளக்கங்கள்</h2>
  <p>ஒவ்வொரு பொருத்தத்துக்குமான முழு அட்டவணைகளுக்கு <a href="${prefix}porutham/">10 திருமணப் பொருத்தங்கள்</a>, நட்சத்திர வாரியான பட்டியலுக்கு <a href="${prefix}natchathiram/">27 நட்சத்திரப் பொருத்தம்</a>, ராசி வாரியாக <a href="${prefix}rasi/">12 ராசிப் பொருத்தம்</a> பக்கங்களைப் பாருங்கள்.</p>
  <div class="ad-slot" data-place="in_guide"></div>
  ${faqHtml(hubFaq)}
</article>`;
  const hubSchema = [crumbSchema([[BRAND, SITE + '/'], ['திருமண ஜோதிடக் கட்டுரைகள்', hubUrl]]),
    { '@context': 'https://schema.org', '@type': 'CollectionPage', name: 'திருமண ஜோதிடக் கட்டுரைகள்', url: hubUrl, inLanguage: 'ta', hasPart: ARTICLES.map(a => ({ '@type': 'Article', headline: a.card.h, url: a.url })) },
    faqSchema(hubFaq)];

  const out = [['/katturai/', '0.7', 'weekly']];
  fs.mkdirSync(path.join(ROOT, 'katturai'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'katturai/index.html'), layout({ prefix, title: 'திருமண ஜோதிடக் கட்டுரைகள் – தோஷம், பொருத்தம் எளிய விளக்கம் | Marriage Astrology Tamil',
    desc: '✓ செவ்வாய் தோஷம், ராகு கேது தோஷம் போன்ற கேள்விகளுக்கு எளிய தமிழ் விளக்கம் ✓ ஆதாரங்களுடன், அட்டவணைகளுடன் ✓ முற்றிலும் இலவசம். Marriage astrology articles in Tamil.',
    canonical: hubUrl, body: hubBody, schema: hubSchema }));
  ARTICLES.forEach(a => {
    const d = path.join(ROOT, 'katturai', a.slug);
    fs.mkdirSync(d, { recursive: true });
    fs.writeFileSync(path.join(d, 'index.html'), layout({ prefix: a.prefix, title: a.title, desc: a.desc, canonical: a.url, body: a.body, schema: a.schema }));
    out.push([`/katturai/${a.slug}/`, '0.8', 'monthly']);
  });
  return out;
};
