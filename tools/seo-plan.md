# Daily SEO plan – madhuraporutham.com (Dec 2026 – Jan 2027)

Rules for every task:
- Tamil-first content, accurate. Porutham data comes from assets/js/porutham.js, panchangam data from assets/js/panchangam.js.
  Any other fact (festival dates, muhurtham dates, traditions) must be checked against at least one reliable web source. Never invent.
- New SEO pages are linked ONLY from the site footer (owner's rule), plus sitemap.xml. Never add to the top menu or homepage body.
- Generated pages are built by tools/build-star-pages.js (extend it). Run with NODE_PATH pointing at astronomy-engine.
- Every page: unique <title> + meta description, canonical URL, BreadcrumbList + FAQPage schema, 3–5 FAQs, internal links to related pages, ad slots (data-place="top", "in_guide", "bottom"), CTA to /#check.
- Titles & meta descriptions are written for CLICKS (owner's request): title = main Tamil keyword first + benefit (e.g. "– பொருந்தும் நட்சத்திரங்கள் பட்டியல்"), short English keyword at the end. Description = 2–3 "✓" benefit points in Tamil (முற்றிலும் இலவசம், முழு விவரம் தமிழில், மதிப்பெண்ணுடன், WhatsApp-இல் பகிரலாம் ONLY if the page really has a WhatsApp share button) + a short English keyword phrase; keep it under ~160 characters' worth of text, and every claim must be true for that page. Live/daily values (times) must be inside an element with data-nosnippet.
- Test in headless Chrome (no console errors, no broken internal links) before pushing.

| # | Task | Status |
|---|------|--------|
| 1 | Rasi hub /rasi/ + 4 rasi porutham pages (மேஷம், ரிஷபம், மிதுனம், கடகம்) | done 2026-12-13 |
| 2 | 4 rasi pages (சிம்மம், கன்னி, துலாம், விருச்சிகம்) | done 2026-12-13 |
| 3 | 4 rasi pages (தனுசு, மகரம், கும்பம், மீனம்) – set RASI_BUILT = 12 in tools/build-star-pages.js and rebuild | done 2026-12-14 |
| 4 | /porutham/rajju/ – ரஜ்ஜு பொருத்தம் full guide with star table | done 2026-12-14 |
| 5 | /porutham/vedhai/ + /porutham/ganam/ | done 2026-12-15 |
| 6 | /porutham/yoni/ + /porutham/dinam/ | done 2026-12-16 |
| 7 | /porutham/rasi-porutham/ + /porutham/rasi-athipathi/ | done 2026-12-17 |
| 8 | /porutham/mahendram/ + /porutham/stree-deergham/ + /porutham/vasiyam/ + /porutham/ hub | done 2026-12-18 |
| 9 | Monthly muhurtham pages Jan–Apr 2027 (/muhurtham/2027/january/ …) | done 2026-12-19 |
| 10 | Monthly muhurtham pages May–Aug 2027 | done 2026-12-20 |
| 11 | Monthly muhurtham pages Sep–Dec 2027 – add entries 9–12 to MONTHS. NOTE: the Aavani dates in MUHURTHAM_2027 (Sep 3, 5, 12, 13) are Vakya dates, one day behind panchangam.js (Aavani 1 = Aug 17 Thirukanitham, Aug 18 Vakya), so the Tamil-date check will fail the build: show the computed date + dateNote as on the August page, and recheck the Sep rows on /muhurtham/2027/ | done 2026-12-21 |
| 12 | /rahu-kalam/ – ராகு காலம் weekly table (Chennai) + explanation | done 2026-12-22 |
| 13 | /emagandam/ + /kuligai/ pages | done 2026-12-22 |
| 14 | /gowri-panchangam/ – full weekly Gowri table + explanation | done 2026-12-23 |
| 15 | /chandrashtamam/ – this month's chandrashtamam dates for all 12 rasis (computed) | done 2026-12-24 |
| 16 | Article: செவ்வாய் தோஷம் என்றால் என்ன (verified sources) | done 2026-12-25 |
| 17 | Article: ராகு கேது தோஷம் (verified sources) – add as a new entry in ARTICLES in tools/katturai.js | done 2026-12-26 |
| 18 | Article: ஒரே நட்சத்திரம் திருமணம் செய்யலாமா (from engine rules) | done 2026-12-27 |
| 19 | Article: பொருத்தம் எத்தனை இருக்க வேண்டும் | done 2026-12-28 |
| 20 | Article: நட்சத்திரம் கண்டுபிடிப்பது எப்படி (birth details) | done 2026-12-29 |
| 21 | Star-pair pages batch 1: most searched pairs (e.g. rohini-uthiram) – 20 pages, unique computed content | done 2026-12-30 |
| 22 | Star-pair pages batch 2 – 20 pages | todo |
| 23 | Star-pair pages batch 3 – 20 pages | todo |
| 24 | Technical: per-page OG images (share card style), image alt text, lazy fonts, Lighthouse fixes | todo |
| 25 | Technical: internal linking pass (related pages blocks), breadcrumbs everywhere, 404 links | todo |
| 26 | Article: திருமணத்திற்கு முன் ஜாதகத்தில் பார்க்க வேண்டியவை | todo |
| 27 | Article: தமிழ் மாதங்களும் திருமணமும் (ஆடி, மார்கழி ஏன் இல்லை) | todo |
| 28 | 2027 Tamil festival dates page (verified against 2 sources) | todo |
| 29 | Content refresh: improve the 5 weakest pages, add FAQs | todo |
| 30 | Monthly report summary in tools/seo-log.md + next-month plan | todo |
