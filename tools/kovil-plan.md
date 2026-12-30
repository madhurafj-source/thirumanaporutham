# Daily temple blog (கோயில்கள்) – madhuraporutham.com

One post per day in content/kovil/<slug>.json (format: see tools/kovil.js header and content/kovil/thirumanancheri.json).
Build: `NODE_PATH=/tmp/ae/node_modules node tools/build-star-pages.js` (builds /kovil/ hub, posts and sitemap).

## Rules
- Tamil-first, ORIGINAL wording (never copy sentences from other sites). 600–1000 words. Warm, respectful tone.
- WRITE LIKE A REAL PERSON (owner's request, 2026-12-14): it should read like a Tamil devotee/blogger talking to a friend, not like an AI template. Natural spoken-written Tamil, mixed short and long sentences, speak to the reader ("போங்கள்", "கேட்டுக்கொள்ளுங்கள்"), an occasional everyday line or question. Plain, specific headings (no "X – Y" pattern on every heading), only a few <b> words per section, few dashes, don't end every paragraph with "நல்லது", vary belief phrases (ஐதீகம் / என்று சொல்வார்கள் / என்பது பக்தர்களின் நம்பிக்கை / புராணம் சொல்கிறது) instead of repeating one. Each post's FAQs and closing lines worded fresh (not copied from the previous post). Never invent personal visits or experiences; facts stay verified as below.
- Every fact must be confirmed by at least two independent sources (Wikipedia, Dinamalar temples, TN HR&CE tnhrce.gov.in, temple's official site, shivatemples.com, tntemplesproject.in…). If sources disagree (timings, distances), give a range or leave it out. List the sources in "sources".
- Beliefs (marriage boons, parihara) are written as beliefs: "என்று நம்பப்படுகிறது / ஐதீகம்". No guarantees, no medical/financial claims, no fees unless from the official site.
- Images: save a ≤1280px copy to assets/img/kovil/<slug>.jpg and use src "/assets/img/kovil/<slug>.jpg" (Wikimedia hotlinks get throttled; CC BY-SA allows re-hosting with credit). Free sources beyond Wikimedia (e.g. Flickr CC BY / CC BY-SA) are fine when the photo page itself shows author + licence. ONLY free-licensed photos with verified author + licence (e.g. Wikimedia Commons file page checked), credited in image.credit with a link to the file page and licence. If that can't be verified, use NO image – the generator draws an original cover. Never use images from news sites, blogs, Google Images or temple sites without permission. No photos of identifiable people.
- Links: only via the footer link "கோயில்கள்" (already present) + sitemap. Never add to the top menu or homepage body.
- desc: "✓" benefit style, all claims true for the page. Add 4–5 real FAQs. Fill "related" with slugs of existing posts that are nearby or similar.
- Test the post + /kovil/ in headless Chrome (desktop + 390px), no errors, no broken internal links, then commit and push (fetch + rebase first; never force-push).

## Order (marriage-related temples first, then famous temples)
| # | Temple | slug | Status |
|---|--------|------|--------|
| 1 | திருமணஞ்சேரி உத்வாகநாதர் | thirumanancheri | done 2026-12-13 |
| 2 | திருவிடந்தை நித்யகல்யாண பெருமாள் | thiruvidanthai | done 2026-12-13 |
| 3 | திருவேள்விக்குடி கல்யாணசுந்தரேஸ்வரர் | thiruvelvikudi | done 2026-12-14 |
| 4 | மதுரை மீனாட்சி அம்மன் (மீனாட்சி திருக்கல்யாணம்) | madurai-meenakshi | done 2026-12-14 |
| 5 | திருப்பரங்குன்றம் முருகன் (தெய்வானை திருமணம்) | thiruparankundram | done 2026-12-15 |
| 6 | திருக்கடையூர் அமிர்தகடேஸ்வரர் – அபிராமி | thirukadaiyur | done 2026-12-15 |
| 7 | வைத்தீஸ்வரன் கோயில் (செவ்வாய் தலம்) | vaitheeswaran-koil | done 2026-12-16 |
| 8 | திருநாகேஸ்வரம் (ராகு தலம்) | thirunageswaram | done 2026-12-16 |
| 9 | கீழப்பெரும்பள்ளம் (கேது தலம்) | keezhaperumpallam | done 2026-12-17 |
| 10 | திருச்செந்தூர் முருகன் | thiruchendur | done 2026-12-17 |
| 11 | பழனி தண்டாயுதபாணி | palani | done 2026-12-18 |
| 12 | சுவாமிமலை | swamimalai | done 2026-12-18 |
| 13 | ஸ்ரீரங்கம் ரங்கநாதர் | srirangam | done 2026-12-19 |
| 14 | தஞ்சை பெரிய கோயில் | thanjavur-brihadeeswarar | done 2026-12-19 |
| 15 | திருவண்ணாமலை அருணாசலேஸ்வரர் | thiruvannamalai | done 2026-12-20 |
| 16 | ராமேஸ்வரம் ராமநாதசுவாமி | rameswaram | done 2026-12-20 |
| 17 | காஞ்சி காமாட்சி அம்மன் | kanchi-kamakshi | done 2026-12-21 |
| 18 | காஞ்சி ஏகாம்பரேஸ்வரர் | kanchi-ekambareswarar | done 2026-12-21 |
| 19 | சிதம்பரம் நடராஜர் | chidambaram | done 2026-12-22 |
| 20 | மயிலாப்பூர் கபாலீஸ்வரர் | mylapore-kapaleeshwarar | done 2026-12-22 |
| 21 | திருவாரூர் தியாகராஜர் | thiruvarur | done 2026-12-23 |
| 22 | கும்பகோணம் சாரங்கபாணி | kumbakonam-sarangapani | done 2026-12-23 |
| 23 | சமயபுரம் மாரியம்மன் | samayapuram | done 2026-12-24 |
| 24 | திருவள்ளூர் வீரராகவப் பெருமாள் | thiruvallur-veeraraghava | done 2026-12-24 |
| 25 | திருத்தணி முருகன் | thiruthani | done 2026-12-25 |
| 26 | பழமுதிர்சோலை | pazhamudircholai | done 2026-12-25 |
| 27 | சூரியனார் கோயில் (நவக்கிரகம்) | suriyanar-koil | done 2026-12-26 |
| 28 | திங்களூர் (சந்திரன்) | thingalur | done 2026-12-26 |
| 29 | ஆலங்குடி (குரு) | alangudi | done 2026-12-27 |
| 30 | கஞ்சனூர் (சுக்கிரன்) | kanjanur | done 2026-12-27 |
| 31 | திருநள்ளாறு (சனி) | thirunallar | done 2026-12-28 |
| 32 | திருவெண்காடு (புதன்) | thiruvenkadu | done 2026-12-28 |
| 33 | ஒப்பிலியப்பன் கோயில் | oppiliappan | done 2026-12-29 |
| 34 | மதுரை கூடலழகர் | koodal-azhagar | done 2026-12-30 |
| 35 | ஸ்ரீவில்லிபுத்தூர் ஆண்டாள் | srivilliputhur-andal | todo |
