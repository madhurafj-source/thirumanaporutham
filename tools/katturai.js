/*
 * Article pages (/katturai/ hub + one folder per article) – used by tools/build-star-pages.js.
 * Linked from the footer ("திருமண ஜோதிடக் கட்டுரைகள்" → /katturai/) and contextually from guide pages.
 * Add later articles (seo-plan tasks 17–20, 26, 27) as new entries in ARTICLES.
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
 */
'use strict';
const path = require('path');
const fs = require('fs');

const PUBLISHED = { 'sevvai-dosham': '2026-12-25', 'rahu-ketu-dosham': '2026-12-26' };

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
  <div class="star-chips"><a href="${prefix}katturai/sevvai-dosham/">செவ்வாய் தோஷம்</a><a href="${prefix}porutham/">10 பொருத்தங்கள்</a><a href="${prefix}porutham/rajju/">ரஜ்ஜு பொருத்தம்</a><a href="${prefix}natchathiram/">27 நட்சத்திரங்கள்</a><a href="${prefix}kovil/thirunageswaram/">திருநாகேஸ்வரம்</a><a href="${prefix}kovil/keezhaperumpallam/">கீழப்பெரும்பள்ளம்</a><a href="${prefix}rahu-kalam/">ராகு காலம்</a><a href="${prefix}katturai/">எல்லாக் கட்டுரைகளும்</a></div>
  <p class="pc-note">இந்தக் கட்டுரை பாரம்பரிய ஜோதிட வழக்கங்களைத் தகவலுக்காக மட்டுமே தருகிறது. ஊருக்கு ஊர், ஜோதிடருக்கு ஜோதிடர் விதிகள் மாறுபடும். திருமண முடிவுக்கு முன் முழு ஜாதகத்தையும் அனுபவமுள்ள ஜோதிடரிடம் காட்டுங்கள்.</p>
  ${srcHtml(sources)}
</article>
<script src="${prefix}assets/js/porutham.js?v=${VER}"></script>
<script src="${prefix}assets/js/rahu-ketu-dosham.js?v=${VER}"></script>`;
    return { slug, url, title, desc, body, schema, prefix,
      card: { h: 'ராகு கேது தோஷம் என்றால் என்ன?', sub: 'Rahu Ketu Dosham', p: `1, 2, 7, 8ஆம் இட விதி, 144 லக்ன–ராகு அட்டவணை, கால சர்ப்ப தோஷ வேறுபாடு, ஜாதகத்தைச் சரிபார்க்கும் கணிப்பான்.` } };
  }

  const ARTICLES = [rahuKetu(), sevvai()];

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
