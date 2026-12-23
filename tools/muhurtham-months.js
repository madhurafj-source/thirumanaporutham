/*
 * Monthly muhurtham pages (/muhurtham/2027/<month>/) – used by tools/build-star-pages.js.
 * A month is published when it has an entry in MONTHS below. Valarpirai dates come from MUHURTHAM_2027
 * (passed in); theipirai dates are listed here. Every date must appear in several published Tamil
 * calendars; the build fails if the paksha or Tamil date disagrees with panchangam.js.
 * Tithi, star, nalla neram, rahu kalam, chandrashtamam are computed with panchangam.js for Chennai.
 * Fields: thei (days), also (days found only in some calendars), lead + more (HTML), faq ([q, a], month-specific).
 * Optional: noValar / noThei (text when a paksha has no dates), titleBit, h1Bit, dateNote (day → text on its card),
 * note (HTML, shown under the cards), sources (defaults to SOURCES).
 * A valarpirai date whose Vakya Tamil date (in MUHURTHAM_2027) differs from panchangam.js needs a dateNote ending in that date.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const YEAR = 2027;
const EN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const SLUG = EN.map(m => m.toLowerCase());
const SOURCES = [
  ['nammacalendar.com (வாக்கியம்)', 'https://nammacalendar.com/pdf/muhurtham-2027.pdf'],
  ['dailycalendartamil.com', 'https://www.dailycalendartamil.com/muhurtham-dates-2027/'],
  ['calendar.tamildot.com', 'https://calendar.tamildot.com/subha-muhurtham-dates'],
  ['tamilcalendar365.com', 'https://tamilcalendar365.com/tamil-muhurtham-dates-2027/']
];

// May–August were checked in these five (2026-12-20); all agree on every listed date
const SOURCES_MAY_AUG = [
  ['nammacalendar.com (வாக்கியம்)', 'https://nammacalendar.com/en/muhurtham/2027/'],
  SOURCES[1], SOURCES[2],
  ['monthlytamilcalendar.com', 'https://monthlytamilcalendar.com/tamil-muhurtham/'],
  ['indianweddingplanners.in', 'https://www.indianweddingplanners.in/Blogs/Tamil-Muhurtham-Dates-2027']
];

// September–December were checked in these six (2026-12-21). The first five agree on every listed date;
// calendartamil.co.in follows Thirukanitha Tamil dates and leaves out Sep 17, Oct 28 and Dec 16.
const SOURCES_SEP_DEC = SOURCES_MAY_AUG.concat([['calendartamil.co.in', 'https://calendartamil.co.in/tamil-muhurtham-date/']]);

// key = month number
const MONTHS = {
  1: {
    thei: [28], also: [],
    lead: 'ஜனவரி 2027-இன் முதல் பாதி மார்கழி மாதம் என்பதால் முகூர்த்த நாட்கள் இல்லை. ஜனவரி 15 தைப்பொங்கலுக்குப் பிறகுதான் திருமண நாட்கள் தொடங்குகின்றன: வளர்பிறையில் ஒரு நாள், தேய்பிறையில் ஒரு நாள்.',
    more: 'இம்மாதம் இரண்டே நாட்கள் என்பதால் மண்டபம், சமையல், புகைப்படக் கலைஞர் ஆகியோரை முன்கூட்டியே பதிவு செய்வது நல்லது. இந்த நாட்கள் ஒத்துவரவில்லை என்றால், தை மாதத்திலேயே பிப்ரவரி 12 வரை மேலும் சில முகூர்த்தங்கள் உள்ளன.',
    faq: [['பொங்கலுக்கு முன் ஜனவரி 2027-இல் முகூர்த்தம் உண்டா?', 'இல்லை. ஜனவரி 14 வரை மார்கழி மாதம்; மார்கழியில் திருமணங்கள் நடத்தும் வழக்கம் இல்லை. தை பிறந்த பின் முதல் முகூர்த்த நாள் ஜனவரி 20 புதன்கிழமை.']]
  },
  2: {
    thei: [1, 5, 25, 26], also: [12],
    lead: 'பிப்ரவரி 2027-இல் தை மாதக் கடைசி நாட்களும் மாசி மாதத் தொடக்கமும் சேர்ந்து வருகின்றன. வளர்பிறையில் நான்கு, தேய்பிறையில் நான்கு என எட்டு முகூர்த்த நாட்கள் உள்ளன.',
    more: 'பிப்ரவரி 8, 10, 11 ஆகிய மூன்று வளர்பிறை முகூர்த்தங்களும் ஒரே வாரத்தில் வருவதால், அந்த வாரத்தில் மண்டபங்களுக்குப் போட்டி இருக்கலாம். மாசியில் வளர்பிறை முகூர்த்தம் வேண்டுமென்றால் பிப்ரவரி 18 வியாழக்கிழமை உள்ளது.',
    faq: [['பிப்ரவரி 2027-இல் தை மாத முகூர்த்தங்கள் எவை?', 'தை மாதம் பிப்ரவரி 12 வரை உள்ளது. அதற்குள் வரும் முகூர்த்தங்கள்: வளர்பிறையில் பிப்ரவரி 8, 10, 11; தேய்பிறையில் பிப்ரவரி 1, 5. பிப்ரவரி 18, 25, 26 ஆகியவை மாசி மாத முகூர்த்தங்கள்.']]
  },
  3: {
    thei: [4, 24, 25], also: [12, 15],
    lead: 'மார்ச் 2027-இல் மாசி மாதப் பிற்பகுதியும் பங்குனி மாத முற்பகுதியும் வருகின்றன. வளர்பிறையில் நான்கு, தேய்பிறையில் மூன்று என ஏழு முகூர்த்த நாட்கள் உள்ளன.',
    more: 'ஏழு நாட்களும் புதன் அல்லது வியாழக்கிழமையில் வருகின்றன. வெளியூர் உறவினர்கள் விடுப்பு எடுக்க வேண்டியிருக்கும் என்பதால் அழைப்பிதழை முன்கூட்டியே அனுப்புவது உதவும். மார்ச் 10–11, 17–18, 24–25 என அடுத்தடுத்த நாட்கள் வருவதால், நிச்சயதார்த்தம் அல்லது வரவேற்பைச் சேர்த்துத் திட்டமிடவும் வசதி உள்ளது.',
    faq: [['மார்ச் 2027-இல் பங்குனி மாத முகூர்த்தங்கள் எவை?', 'பங்குனி மாதம் மார்ச் 15 அன்று பிறக்கிறது. வளர்பிறையில் மார்ச் 17, 18; தேய்பிறையில் மார்ச் 24, 25 ஆகியவை பங்குனி முகூர்த்தங்கள். மார்ச் 4, 10, 11 ஆகியவை மாசி மாதத்தில் வருகின்றன.']]
  },
  4: {
    thei: [1, 4, 23, 26], also: [8],
    lead: 'ஏப்ரல் 2027-இல் பங்குனிக் கடைசி முகூர்த்தங்களும், ஏப்ரல் 14 தமிழ்ப் புத்தாண்டுக்குப் பிறகு சித்திரை மாத முதல் முகூர்த்தங்களும் வருகின்றன. வளர்பிறையில் மூன்று, தேய்பிறையில் நான்கு என ஏழு நாட்கள் உள்ளன.',
    more: 'ஆண்டின் முதல் மூன்று மாதங்களில் ஞாயிற்றுக்கிழமை முகூர்த்தமே இல்லாத நிலையில், ஏப்ரலில் 4, 11, 18 என மூன்று ஞாயிற்றுக்கிழமைகள் முகூர்த்த நாட்களாக அமைகின்றன. விடுமுறை நாளில் திருமணம் நடத்த விரும்புவோர் இவற்றை முதலில் பரிசீலிக்கலாம்.',
    faq: [['சித்திரை மாதத்தில் ஏப்ரல் 2027-இல் முகூர்த்தம் உண்டா?', 'உண்டு. சித்திரை மாதம் ஏப்ரல் 14 அன்று பிறக்கிறது. வளர்பிறையில் ஏப்ரல் 18 (சித்திரை 5), தேய்பிறையில் ஏப்ரல் 23 (சித்திரை 10), ஏப்ரல் 26 (சித்திரை 13) ஆகியவை முகூர்த்த நாட்கள்.']]
  },
  5: {
    thei: [3, 23, 26, 27], also: [], sources: SOURCES_MAY_AUG,
    lead: 'மே 2027-இல் ஒன்பது முகூர்த்த நாட்கள் உள்ளன – ஜனவரி முதல் ஆகஸ்ட் வரையிலான மாதங்களில் இதுவே அதிகம். சித்திரைக் கடைசியில் மூன்று, மே 15 அன்று பிறக்கும் வைகாசியில் ஆறு. வளர்பிறையில் ஐந்து, தேய்பிறையில் நான்கு.',
    more: 'மே 16 ஞாயிறு, மே 17 திங்கள், மே 19 புதன் என ஒரே வாரத்தில் மூன்று வளர்பிறை முகூர்த்தங்கள் வருகின்றன. பள்ளி விடுமுறைக் காலம் என்பதால் வெளியூர் உறவினர்கள் வருவது எளிது; அதே காரணத்தால் மண்டபங்களுக்கும் பயணச்சீட்டுக்கும் தேவை அதிகமாக இருக்கலாம். கோடை வெயிலையும் மனதில் வைத்து காலை முகூர்த்தம், குடிநீர், நிழல் வசதிகளைத் திட்டமிடுங்கள்.',
    faq: [['வைகாசி மாத முகூர்த்தங்கள் மே 2027-இல் எவை?', 'வைகாசி மாதம் மே 15 அன்று பிறக்கிறது. வளர்பிறையில் மே 16, 17, 19; தேய்பிறையில் மே 23, 26, 27 ஆகியவை வைகாசி முகூர்த்தங்கள். மே 3, 9, 12 ஆகியவை சித்திரை மாதத்தில் வருகின்றன.']]
  },
  6: {
    thei: [24, 25], also: [14, 23], sources: SOURCES_MAY_AUG,
    lead: 'ஜூன் 2027-இன் முதல் பாதியில் வைகாசி, ஜூன் 16 முதல் ஆனி. வளர்பிறையில் நான்கு, தேய்பிறையில் இரண்டு என ஆறு முகூர்த்த நாட்கள் உள்ளன.',
    more: 'ஜூன் மாதத்தில் ஒரே ஞாயிற்றுக்கிழமை முகூர்த்தம் ஜூன் 13; மற்ற ஐந்தும் திங்கள், வியாழன், வெள்ளியில் வருகின்றன. ஜூன் 24 வியாழன், 25 வெள்ளி அடுத்தடுத்த நாட்கள் என்பதால் நிச்சயதார்த்தம், திருமணம் இரண்டையும் சேர்த்துத் திட்டமிட வசதி உண்டு. பள்ளி, கல்லூரி திறக்கும் காலம் என்பதால் குடும்பத்தினரின் விடுப்பை முன்கூட்டியே கேட்டுக்கொள்ளுங்கள்.',
    faq: [['ஆனி மாதத்தில் ஜூன் 2027-இல் முகூர்த்தம் உண்டா?', 'உண்டு. ஆனி மாதம் ஜூன் 16 அன்று பிறக்கிறது. வளர்பிறையில் ஜூன் 17 (ஆனி 2), தேய்பிறையில் ஜூன் 24 (ஆனி 9), ஜூன் 25 (ஆனி 10) ஆகியவை முகூர்த்த நாட்கள். ஜூன் 7, 10, 13 ஆகியவை வைகாசி முகூர்த்தங்கள்.']]
  },
  7: {
    thei: [], also: [7], sources: SOURCES_MAY_AUG,
    titleBit: 'ஆனி மாத வளர்பிறை தேதிகள்', h1Bit: 'Aani Valarpirai',
    noThei: 'ஜூலை 2027-இல் தேய்பிறை முகூர்த்த நாட்கள் இல்லை. ஜூலை 17 முதல் ஆடி மாதம் என்பதால், மாதத்தின் பிற்பகுதியில் வரும் தேய்பிறை நாட்கள் முகூர்த்தப் பட்டியல்களில் இடம்பெறுவதில்லை.',
    lead: 'ஜூலை 2027-இல் மூன்று முகூர்த்த நாட்கள் உள்ளன; மூன்றுமே ஆனி மாத வளர்பிறையில் வருகின்றன. ஜூலை 17 அன்று ஆடி பிறப்பதால், அதற்குப் பிறகு இம்மாதம் முகூர்த்தம் இல்லை.',
    more: 'ஜூலை 14 புதன்கிழமையைத் தவறவிட்டால் அடுத்த முகூர்த்தம் ஆவணியில், ஆகஸ்ட் 20 அன்றுதான். ஆடிக்கு முன் திருமணத்தை முடிக்க விரும்பும் குடும்பங்கள் இந்த மூன்று நாட்களையே நாடும் என்பதால் மண்டபத்தைச் சீக்கிரம் உறுதி செய்யுங்கள்.',
    faq: [['ஆடி மாதத்துக்கு முன் கடைசி முகூர்த்தம் எது?', 'ஜூலை 14 புதன்கிழமை (ஆனி 29, வளர்பிறை). ஆடி மாதம் ஜூலை 17 அன்று பிறக்கிறது. ஆடியில் திருமணங்கள் நடத்துவது வழக்கமில்லை என்பதால், அடுத்த முகூர்த்தம் ஆவணி மாதத்தில் ஆகஸ்ட் 20 அன்று வருகிறது.']]
  },
  8: {
    thei: [20, 29], also: [22], sources: SOURCES_MAY_AUG,
    titleBit: 'ஆவணி மாத தேய்பிறை தேதிகள்', h1Bit: 'Aavani Theipirai',
    noValar: 'ஆகஸ்ட் 2027-இல் வளர்பிறை முகூர்த்த நாட்கள் இல்லை. இம்மாத வளர்பிறை ஆடி மாதத்திலேயே வந்துவிடுகிறது; ஆவணி பிறந்த பிறகு மாதக் கடைசி வரை தேய்பிறைதான். அடுத்த வளர்பிறை முகூர்த்தம் செப்டம்பர் 3 வெள்ளிக்கிழமை.',
    lead: 'ஆகஸ்ட் 2027-இன் முதல் பாதி ஆடி மாதம் என்பதால் முகூர்த்தம் இல்லை. ஆவணி பிறந்த பிறகு இரண்டு முகூர்த்த நாட்கள் உள்ளன; இரண்டும் தேய்பிறையில் வருகின்றன.',
    more: 'ஆகஸ்ட் 29 ஞாயிற்றுக்கிழமை என்பதால் விடுமுறை நாள் தேடுவோருக்கு ஏற்றது. வளர்பிறையில்தான் நடத்த வேண்டும் என்ற குடும்ப வழக்கம் இருந்தால் செப்டம்பர் 3, 5, 12, 13 ஆகிய நாட்களைப் பார்க்கலாம்.',
    dateNote: { 20: 'வாக்கியக் காலண்டரில் ஆவணி 3', 29: 'வாக்கியக் காலண்டரில் ஆவணி 12' },
    note: '<b>ஆவணி 1 எப்போது?</b> சூரியன் சிம்ம ராசிக்குள் நுழைவது ஆகஸ்ட் 17 பிற்பகலில். அதனால் திருக்கணிதப்படி ஆவணி 1 ஆகஸ்ட் 17; வாக்கியக் காலண்டர்களில் ஆகஸ்ட் 18. தமிழ்த் தேதி ஒரு நாள் மாறினாலும் ஆங்கிலத் தேதியும் கிழமையும் ஒன்றே. மேலும், nammacalendar.com குறிப்பின்படி திருக்கணித பஞ்சாங்கத்தில் ஆகஸ்ட் 20 முகூர்த்த நாளாக இல்லை; திருக்கணிதம் பின்பற்றுவோர் ஜோதிடரிடம் கேட்டு உறுதி செய்யுங்கள்.',
    faq: [
      ['ஆடி முடிந்த பின் முதல் முகூர்த்தம் எப்போது?', 'ஆகஸ்ட் 20 வெள்ளிக்கிழமை (ஆவணி, தேய்பிறை). வளர்பிறையில் முதல் முகூர்த்தம் செப்டம்பர் 3 வெள்ளிக்கிழமை.']]
  },
  9: {
    thei: [17], also: [], sources: SOURCES_SEP_DEC,
    lead: 'செப்டம்பர் 2027-இல் ஆவணி மாதத்தின் கடைசி இரண்டு வாரங்களில் ஐந்து முகூர்த்த நாட்கள் உள்ளன: வளர்பிறையில் நான்கு, தேய்பிறையில் ஒன்று. அதன் பிறகு புரட்டாசி மாதம் என்பதால் அக்டோபர் 20 வரை முகூர்த்தம் இல்லை.',
    more: 'செப்டம்பர் 5, 12 இரண்டும் ஞாயிற்றுக்கிழமைகள் – ஆடிக்குப் பிறகு வரும் முதல் ஞாயிறு வளர்பிறை முகூர்த்தங்கள் இவை. புரட்டாசிக்கு முன் திருமணத்தை முடிக்க விரும்பும் பல குடும்பங்கள் இதே நாட்களைத் தேர்வு செய்யும் என்பதால் மண்டபத்தையும் சமையல் ஏற்பாட்டையும் முன்கூட்டியே உறுதி செய்யுங்கள்.',
    dateNote: { 3: 'வாக்கியக் காலண்டரில் ஆவணி 17', 5: 'வாக்கியக் காலண்டரில் ஆவணி 19', 12: 'வாக்கியக் காலண்டரில் ஆவணி 26', 13: 'வாக்கியக் காலண்டரில் ஆவணி 27', 17: 'வாக்கியக் காலண்டரில் ஆவணி 31' },
    note: '<b>தமிழ்த் தேதி ஏன் ஒரு நாள் வேறுபடுகிறது?</b> திருக்கணிதப்படி ஆவணி 1 ஆகஸ்ட் 17; வாக்கியக் காலண்டர்களில் ஆகஸ்ட் 18. அதனால் இம்மாதத் தமிழ்த் தேதிகள் வாக்கியக் காலண்டரில் ஒரு நாள் குறைவாக இருக்கும்; ஆங்கிலத் தேதியும் கிழமையும் ஒன்றே. சூரியன் கன்னி ராசிக்குள் நுழைவது செப்டம்பர் 17 பிற்பகலில் என்பதால், திருக்கணிதக் காலண்டர்கள் அந்த நாளையே புரட்டாசி 1 எனக் குறிக்கின்றன; வாக்கியக் காலண்டர்களில் அது ஆவணி 31. மேலும், nammacalendar.com குறிப்பின்படி செப்டம்பர் 13, 17 ஆகிய நாட்கள் திருக்கணித பஞ்சாங்கத்தில் முகூர்த்த நாட்களாக இல்லை; திருக்கணிதம் பின்பற்றுவோர் ஜோதிடரிடம் கேட்டு உறுதி செய்யுங்கள்.',
    faq: [['புரட்டாசிக்கு முன் கடைசி முகூர்த்தம் எது?', 'வாக்கியக் காலண்டர்களின்படி செப்டம்பர் 17 வெள்ளிக்கிழமை (ஆவணி 31, தேய்பிறை). திருக்கணிதம் பின்பற்றுவோருக்கு, nammacalendar.com குறிப்பின்படி செப்டம்பர் 13, 17 முகூர்த்த நாட்களாக இல்லை; அவர்களுக்குக் கடைசி நாள் செப்டம்பர் 12 ஞாயிறு. புரட்டாசி முடிந்த பின் அடுத்த முகூர்த்தம் அக்டோபர் 20 புதன்கிழமை.']]
  },
  10: {
    thei: [20, 22, 27, 28], also: [], sources: SOURCES_SEP_DEC,
    titleBit: 'ஐப்பசி மாத தேய்பிறை தேதிகள்', h1Bit: 'Aippasi Theipirai',
    noValar: 'அக்டோபர் 2027-இல் வளர்பிறை முகூர்த்த நாட்கள் இல்லை. இம்மாத வளர்பிறை (அக்டோபர் 1–15) புரட்டாசி மாதத்தில் வருகிறது; புரட்டாசியில் முகூர்த்த நாட்கள் குறிக்கப்படுவதில்லை. அடுத்த வளர்பிறை முகூர்த்தம் நவம்பர் 1 திங்கள்கிழமை.',
    lead: 'அக்டோபர் 2027-இன் முதல் பாதி புரட்டாசி மாதம் என்பதால் முகூர்த்தம் இல்லை. அக்டோபர் 18 அன்று ஐப்பசி பிறந்த பிறகு நான்கு முகூர்த்த நாட்கள் உள்ளன; நான்கும் தேய்பிறையில் வருகின்றன.',
    more: 'நான்கு நாட்களும் புதன், வியாழன், வெள்ளிக்கிழமைகளில் வருகின்றன. அக்டோபர் 27 புதன், 28 வியாழன் அடுத்தடுத்த நாட்கள் என்பதால் நிச்சயதார்த்தம், திருமணம் இரண்டையும் சேர்த்துத் திட்டமிடலாம். வளர்பிறையில்தான் நடத்த வேண்டும் என்ற குடும்ப வழக்கம் இருந்தால் நவம்பர் 1, 5, 10, 11 ஆகிய நாட்களைப் பார்க்கலாம்.',
    note: 'இந்த நான்கு நாட்களும் வாக்கியம், திருக்கணிதம் இரண்டு வகைக் காலண்டர்களிலும் ஐப்பசி மாதத்திலேயே வருகின்றன. ஒப்பிட்ட ஆறு காலண்டர்களில் ஐந்தில் நான்கு நாட்களும் உள்ளன; calendartamil.co.in பட்டியலில் அக்டோபர் 28 இல்லை.',
    faq: [['புரட்டாசி முடிந்த பின் முதல் முகூர்த்தம் எப்போது?', 'ஐப்பசி மாதம் அக்டோபர் 18 அன்று பிறக்கிறது. முதல் முகூர்த்தம் அக்டோபர் 20 புதன்கிழமை (ஐப்பசி 3, தேய்பிறை). வளர்பிறையில் முதல் முகூர்த்தம் நவம்பர் 1 திங்கள்கிழமை.']]
  },
  11: {
    thei: [18, 25], also: [8, 12, 15], sources: SOURCES_SEP_DEC,
    lead: 'நவம்பர் 2027-இல் ஐப்பசி வளர்பிறையில் நான்கு, நவம்பர் 17 அன்று பிறக்கும் கார்த்திகை மாதத் தேய்பிறையில் இரண்டு என ஆறு முகூர்த்த நாட்கள் உள்ளன.',
    more: 'நவம்பர் 10 புதன், 11 வியாழன் அடுத்தடுத்த வளர்பிறை நாட்கள் என்பதால் நிச்சயதார்த்தம், திருமணம் இரண்டையும் சேர்த்துத் திட்டமிடலாம். இம்மாதம் சனி, ஞாயிறு முகூர்த்தம் இல்லை; வெளியூர் உறவினர்கள் விடுப்பு எடுக்க வேண்டியிருக்கும் என்பதால் அழைப்பிதழை முன்கூட்டியே அனுப்புங்கள். மழைக் காலம் என்பதால் மழைக்கு ஏற்ற மண்டபம், வாகன வசதியையும் திட்டமிடுங்கள்.',
    faq: [['கார்த்திகை மாத முகூர்த்தங்கள் நவம்பர் 2027-இல் எவை?', 'கார்த்திகை மாதம் நவம்பர் 17 அன்று பிறக்கிறது. நவம்பர் 18 (கார்த்திகை 2), நவம்பர் 25 (கார்த்திகை 9) ஆகிய இரண்டு வியாழக்கிழமைகளும் தேய்பிறை முகூர்த்தங்கள். நவம்பர் 1, 5, 10, 11 ஆகியவை ஐப்பசி வளர்பிறை முகூர்த்தங்கள்.']]
  },
  12: {
    thei: [16], also: [], sources: SOURCES_SEP_DEC,
    lead: 'டிசம்பர் 2027-இல் கார்த்திகை மாதத்தில் நான்கு முகூர்த்த நாட்கள் உள்ளன: வளர்பிறையில் மூன்று, தேய்பிறையில் ஒன்று. அதன் பிறகு மார்கழி மாதம் என்பதால் இவ்வாண்டு வேறு முகூர்த்தம் இல்லை.',
    more: 'நான்கு நாட்களும் புதன் அல்லது வியாழக்கிழமையில் வருகின்றன. டிசம்பர் 8 புதன், 9 வியாழன் அடுத்தடுத்த வளர்பிறை நாட்கள். 2027-இல் திருமணத்தை முடிக்க வேண்டுமென்றால் இவையே கடைசி வாய்ப்புகள்; இல்லையெனில் மார்கழி முடிந்து தை பிறந்த பிறகுதான் அடுத்த முகூர்த்தங்கள்.',
    dateNote: { 16: 'வாக்கியக் காலண்டரில் கார்த்திகை 30' },
    note: '<b>டிசம்பர் 16 – கார்த்திகையா, மார்கழியா?</b> சூரியன் தனுசு ராசிக்குள் நுழைவது டிசம்பர் 16 மாலையில். அதனால் திருக்கணிதக் காலண்டர்கள் அந்த நாளையே மார்கழி 1 எனக் குறிக்கின்றன; வாக்கியக் காலண்டர்களில் அது கார்த்திகை 30, முகூர்த்த நாள். nammacalendar.com குறிப்பின்படி திருக்கணித பஞ்சாங்கத்தில் டிசம்பர் 16 முகூர்த்த நாளாக இல்லை; calendartamil.co.in பட்டியலிலும் இல்லை. திருக்கணிதம் பின்பற்றுவோர் ஜோதிடரிடம் கேட்டு உறுதி செய்யுங்கள்.',
    faq: [['மார்கழிக்கு முன் 2027-இன் கடைசி முகூர்த்தம் எது?', 'வாக்கியக் காலண்டர்களின்படி டிசம்பர் 16 வியாழக்கிழமை (கார்த்திகை 30, தேய்பிறை). திருக்கணிதம் பின்பற்றுவோருக்கு அந்த நாள் மார்கழி 1 என்பதால், அவர்களுக்குக் கடைசி முகூர்த்தம் டிசம்பர் 9 வியாழக்கிழமை (கார்த்திகை 23, வளர்பிறை).']]
  }
};
const BUILT = Object.keys(MONTHS).map(Number).sort((a, b) => a - b);

function build({ ROOT, SITE, BRAND, MONTHS_TA, muhurtham, layout, faqHtml, faqSchema, crumbSchema, starSlugs, rasiSlugs }) {
  require(path.join(ROOT, 'assets/js/panchangam.js'));
  const P = globalThis.Porutham, CHENNAI = { lat: 13.0827, lon: 80.2707, tz: 5.5 }, OFF = 5.5 * 3600000, D = 86400000;
  const prefix = '../../../';
  const iso = (m, d) => `${YEAR}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const pc = d => globalThis.Panchangam.compute(d, CHENNAI);
  const local = ms => new Date(ms + OFF);
  const partOf = h => h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
  const hm = x => `${x.getUTCHours() % 12 || 12}:${String(x.getUTCMinutes()).padStart(2, '0')}`;
  const clock = ms => partOf(local(ms).getUTCHours()) + ' ' + hm(local(ms));
  const range = ([a, b]) => { const pa = partOf(local(a).getUTCHours()), pb = partOf(local(b).getUTCHours()); return `${pa} ${hm(local(a))} – ${pa === pb ? '' : pb + ' '}${hm(local(b))}`; };
  const until = (d, ms) => (local(ms).toISOString().slice(0, 10) === d ? '' : 'மறுநாள் ') + clock(ms) + ' வரை';
  // a tithi/star that ends before sunset is followed by the next one
  const then = (x, o) => o.end < x.r.sunset ? `, பின் ${o.next}` : '';
  const hits = (g, r) => g.from < r[1] && g.to > r[0];
  // same rule as assets/js/panchangam-page.js: good Gowri slots that do not touch rahu kalam / emagandam
  const nalla = r => r.gowriDay.filter(g => g.good && !hits(g, r.rahu) && !hits(g, r.yamagandam))
    .reduce((a, g) => { const l = a[a.length - 1]; if (l && Math.abs(l[1] - g.from) < 1000) l[1] = g.to; else a.push([g.from, g.to]); return a; }, []);

  function info(m, d, pirai) {
    const date = iso(m, d), r = pc(date);
    if (!r.tithi.paksha.startsWith(pirai)) throw new Error(`muhurtham: ${date} is not ${pirai}`);
    return { date, day: d, pirai, r };
  }

  function page(m) {
    const conf = MONTHS[m], mn = MONTHS_TA[m - 1], url = `${SITE}/muhurtham/${YEAR}/${SLUG[m - 1]}/`, name = `${mn} ${YEAR}`;
    const valar = muhurtham.map(l => l.split(' ')).filter(x => +x[0].slice(5, 7) === m).map(([d, tm, td]) => {
      const x = info(m, +d.slice(8), 'வளர்பிறை');
      // a Vakya Tamil date may differ from the computed (Thirukanitha) one only if the card says so in dateNote
      if ((x.r.tamil.month !== tm || x.r.tamil.day !== +td) && !(conf.dateNote && (conf.dateNote[x.day] || '').endsWith(tm + ' ' + td)))
        throw new Error('muhurtham: Tamil date mismatch ' + d);
      return x;
    });
    const thei = conf.thei.map(d => info(m, d, 'தேய்பிறை'));
    const all = valar.concat(thei).sort((a, b) => a.day - b.day);
    const days = l => l.map(x => x.day).join(', ');
    const sundays = all.filter(x => x.r.weekday === 0), weekend = all.filter(x => x.r.weekday === 0 || x.r.weekday === 6);
    const tm = x => x.r.tamil.month + ' ' + x.r.tamil.day;
    if (!valar.length && !conf.noValar || !thei.length && !conf.noThei) throw new Error('muhurtham: empty paksha needs noValar/noThei text, month ' + m);
    const list = l => l.length ? mn + ' ' + days(l) : 'இல்லை';
    const n = new Date(Date.UTC(YEAR, m, 0)).getUTCDate();
    const spans = [];
    for (let d = 1; d <= n; d++) { const t = pc(iso(m, d)).tamil.month, l = spans[spans.length - 1]; if (l && l.t === t) l.to = d; else spans.push({ t, from: d, to: d }); }

    const href = d => `${prefix}panchangam/?date=${d}&amp;city=chennai`;
    const starBy = nm => P.STARS.find(s => s.ta === nm), rasiBy = nm => P.RASIS.find(r => r.ta === nm);
    const starL = nm => `<a href="${prefix}natchathiram/${starSlugs[starBy(nm).id - 1]}/">${nm}</a>`;
    const rasiL = nm => `<a href="${prefix}rasi/${rasiSlugs[rasiBy(nm).id - 1]}/">${nm}</a>`;
    const card = x => `<a class="mu-day" href="${href(x.date)}"><span class="mu-num">${x.day}</span><span class="mu-info"><b>${mn} ${x.day}, ${x.r.weekdayTa}</b><span>${tm(x)} · ${x.pirai}</span>${conf.dateNote && conf.dateNote[x.day] ? `<small>${conf.dateNote[x.day]}</small>` : ''}<small>${x.r.tithi.name} (${until(x.date, x.r.tithi.end)}${then(x, x.r.tithi)})</small><small>${x.r.nakshatram.name} (${until(x.date, x.r.nakshatram.end)}${then(x, x.r.nakshatram)})</small></span></a>`;
    const grid = l => `<div class="mu-grid">${l.map(card).join('')}</div>`;

    const timeTable = `<div class="tt-wrap" data-nosnippet><table class="tt"><thead><tr><th>தேதி</th><th>நல்ல நேரம் (பகல்)</th><th>ராகு காலம்</th><th>எமகண்டம்</th></tr></thead><tbody>${all.map(x =>
      `<tr><td><a href="${href(x.date)}">${mn} ${x.day}</a><br><small>${x.r.weekdayTa}</small></td><td>${nalla(x.r).map(range).join('<br>')}</td><td>${range(x.r.rahu)}</td><td>${range(x.r.yamagandam)}</td></tr>`).join('')}</tbody></table></div>`;

    // chandrashtama rasi at sunrise; second one if the Moon changes rasi before sunset
    const chandra = x => {
      const first = rasiBy(x.r.chandrashtamam.rasi), out = [[first, '']];
      if (x.r.moonRasi.end && x.r.moonRasi.end < x.r.sunset) {
        out[0][1] = ' – ' + until(x.date, x.r.moonRasi.end);
        out.push([P.RASIS[first.id % 12], ' – ' + clock(x.r.moonRasi.end) + ' முதல்']);
      }
      return out;
    };
    const starsIn = rasi => P.STARS.filter(s => P.rasisForStar(s.id).includes(rasi.id)).map(s => {
      const c = [1, 2, 3, 4].filter(p => P.rasiFor(s.id, p) === rasi.id);
      return s.ta + (c.length === 4 ? '' : ` (பாதம் ${c.length > 1 ? c[0] + '–' + c[c.length - 1] : c[0]})`);
    }).join(', ');
    const chTable = `<div class="tt-wrap"><table class="tt"><thead><tr><th>தேதி</th><th>அன்றைய நட்சத்திரம்</th><th>சந்திராஷ்டம ராசி</th><th>அந்த ராசியின் நட்சத்திரங்கள்</th></tr></thead><tbody>${all.map(x => {
      const c = chandra(x);
      return `<tr><td>${mn} ${x.day}</td><td>${starL(x.r.nakshatram.name)}${x.r.nakshatram.end < x.r.sunset ? ` <span style="font-size:13px">(${until(x.date, x.r.nakshatram.end)})</span><br>${starL(x.r.nakshatram.next)}` : ''}</td><td>${c.map(([r, t]) => rasiL(r.ta) + (t ? `<span style="font-size:13px">${t}</span>` : '')).join('<br>')}</td><td>${c.map(([r]) => starsIn(r)).join('<br>')}</td></tr>`;
    }).join('')}</tbody></table></div>`;

    const faq = [
      [`${name}-இல் திருமண முகூர்த்த நாட்கள் எவை?`, `மொத்தம் ${all.length} நாட்கள். வளர்பிறை: ${list(valar)}. தேய்பிறை: ${list(thei)}.`],
      ...conf.faq,
      [`${name}-இல் சனி, ஞாயிறு முகூர்த்தம் உண்டா?`, weekend.length
        ? `${weekend.map(x => `${mn} ${x.day} ${x.r.weekdayTa} (${x.pirai})`).join(', ')} ஆகிய நாட்கள் உள்ளன.${weekend.length === sundays.length ? ' சனிக்கிழமை முகூர்த்தம் இல்லை.' : ''}`
        : `இல்லை. இம்மாத முகூர்த்தங்கள் எல்லாம் வார நாட்களில் வருகின்றன: ${all.map(x => `${mn} ${x.day} ${x.r.weekdayTa}`).join(', ')}.`],
      ['தேய்பிறை முகூர்த்தத்தில் திருமணம் செய்யலாமா?', 'செய்யலாம். தமிழ்க் காலண்டர்கள் தேய்பிறை நாட்களையும் சுப முகூர்த்தங்களாக வெளியிடுகின்றன. பலர் வளர்பிறைக்கு முன்னுரிமை தருகிறார்கள்; எந்த நாள் மணமக்களின் ஜாதகத்துக்கு ஏற்றது என்பதை குடும்ப ஜோதிடரிடம் கேட்டு முடிவு செய்யுங்கள்.'],
      ['பட்டியலில் உள்ள நாளில் எந்த நேரத்திலும் திருமணம் நடத்தலாமா?', 'இல்லை. முகூர்த்த நேரத்தை (லக்னத்தை) மணமக்களின் நட்சத்திரம், ராசியைப் பார்த்து ஜோதிடர் குறித்துத் தருவார். ராகு காலம், எமகண்டம் தவிர்க்கப்படும். இந்தப் பக்கத்தில் உள்ள நல்ல நேரம் பொதுவான வழிகாட்டி மட்டுமே.']
    ];

    const shareList = (t, l) => l.length ? `${t}:\n${l.map(x => `${mn} ${x.day} ${x.r.weekdayTa} (${tm(x)})`).join('\n')}\n\n` : '';
    const share = `💍 *${name} திருமண முகூர்த்த நாட்கள்*\n\n${shareList('வளர்பிறை', valar)}${shareList('தேய்பிறை', thei)}முழு விவரம் 👇\n${url}`;
    const chips = `<div class="star-chips">${BUILT.map(k => `<a href="${prefix}muhurtham/${YEAR}/${SLUG[k - 1]}/"${k === m ? ' aria-current="page"' : ''}>${MONTHS_TA[k - 1]}</a>`).join('')}<a href="${prefix}muhurtham/${YEAR}/">${YEAR} முழு ஆண்டு</a></div>`;
    const cal = iso(m, 1).slice(0, 7), hasCal = fs.existsSync(path.join(ROOT, 'content/calendar', cal + '.json'));
    const prev = BUILT.includes(m - 1) ? m - 1 : 0, next = BUILT.includes(m + 1) ? m + 1 : 0;
    const facts = [['வளர்பிறை', list(valar)], ['தேய்பிறை', list(thei)], ['ஞாயிறு முகூர்த்தம்', sundays.length ? mn + ' ' + days(sundays) : 'இல்லை'],
      ['தமிழ் மாதங்கள்', spans.map(s => `${s.t} (${s.from}–${s.to})`).join(', ')]];

    const body = `
<nav class="crumbs"><a href="${prefix}">முகப்பு</a> › <a href="${prefix}muhurtham/${YEAR}/">${YEAR} முகூர்த்த நாட்கள்</a> › ${mn}</nav>
<article class="star-page">
  <h1 class="sp-title">${name} முகூர்த்த நாட்கள்<small>${EN[m - 1]} ${YEAR} Tamil Muhurtham Dates · ${conf.h1Bit || 'Valarpirai &amp; Theipirai'}</small></h1>
  <p class="sp-lead">${conf.lead}</p>
  <div class="sp-facts">${facts.map(([l, v]) => `<div><span>${l}</span><b>${v}</b></div>`).join('')}</div>
  <div class="pc-share"><a class="btn-wa" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(share)}">📲 ${name} முகூர்த்த நாட்களை WhatsApp-இல் பகிர்</a></div>
  <div class="ad-slot" data-place="top"></div>
  <h2 class="sp-h" id="valarpirai">${name} வளர்பிறை முகூர்த்த நாட்கள்</h2>
  ${valar.length ? grid(valar) : `<p>${conf.noValar}</p>`}
  <h2 class="sp-h" id="theipirai">${name} தேய்பிறை முகூர்த்த நாட்கள்</h2>
  ${thei.length ? grid(thei) : `<p>${conf.noThei}</p>`}
  <p>${conf.more}</p>
${conf.note ? `  <p>${conf.note}</p>\n` : ''}  <p class="pc-note">திதி, நட்சத்திரம் ஆகியவை சூரிய உதயத்தில் நடப்பவை; அடைப்புக்குறிக்குள் அவை முடியும் நேரம். ஒரு நாளைத் தொட்டால் அன்றைய முழு பஞ்சாங்கம் திறக்கும்.</p>
  <div class="ad-slot" data-place="in_guide"></div>
  <h2 class="sp-h" id="neram">முகூர்த்த நாட்களில் நல்ல நேரம், ராகு காலம், எமகண்டம்</h2>
  <p>கௌரி பஞ்சாங்கத்தின் நல்ல நேரங்களில், ராகு காலமோ எமகண்டமோ குறுக்கிடாதவை மட்டும் கீழே உள்ளன. இது சென்னை நேரம்; மற்ற ஊர்களுக்கு <a href="${prefix}panchangam/">பஞ்சாங்கம்</a> பக்கத்தில் ஊரை மாற்றிப் பாருங்கள்.</p>
  ${timeTable}
  <h2 class="sp-h" id="chandrashtamam">எந்த ராசிக்கு எந்த நாளில் சந்திராஷ்டமம்?</h2>
  <p>சந்திரன் ஒருவரின் ராசிக்கு எட்டாம் ராசியில் இருக்கும் காலம் சந்திராஷ்டமம். மணமகன் அல்லது மணமகளின் ராசி கீழே இருந்தால், அந்த நாளைக் குறிக்கும் முன் ஜோதிடரிடம் கேளுங்கள். ${YEAR} முழு ஆண்டுக்கும் ராசி வாரியான நேரங்கள்: <a href="${prefix}chandrashtamam/">சந்திராஷ்டமம் அட்டவணை</a>.</p>
  ${chTable}
  <div class="sp-cta"><div><b>நாள் குறிக்கும் முன் பொருத்தம் பார்த்தீர்களா?</b><br><span>மணமக்களின் நட்சத்திரம் கொடுத்து 10 பொருத்தமும் மதிப்பெண்ணுடன் இலவசமாகப் பாருங்கள்.</span></div><a href="${prefix}#check">பொருத்தம் பார் →</a></div>
  ${faqHtml(faq)}
  <h2 class="sp-h">மற்ற மாத முகூர்த்த நாட்கள்</h2>
  ${chips}
  ${hasCal ? `<p><a href="${prefix}calendar/${cal}/">${name} தமிழ் காலண்டர் – விரத நாட்கள், பண்டிகைகள் →</a></p>` : ''}
  <p class="pc-note">${conf.also.length ? `<b>காலண்டருக்குக் காலண்டர் வித்தியாசம்:</b> ${mn} ${conf.also.join(', ')} சில காலண்டர்களில் மட்டும் முகூர்த்த நாளாக உள்ளது; பல காலண்டர்கள் ஒத்துப்போகாததால் பட்டியலில் சேர்க்கவில்லை. ` : ''}முகூர்த்தத் தேதிகள் வெளியான தமிழ்க் காலண்டர்களுடன் ஒப்பிடப்பட்டவை. நேரங்கள் சென்னைக்குத் திருக்கணித முறையில் கணக்கிடப்பட்டவை; வாக்கியப் பஞ்சாங்கத்தில் திதி, நட்சத்திர நேரம் மாறலாம். இறுதி முடிவை குடும்ப ஜோதிடரிடம் உறுதி செய்யுங்கள்.</p>
  ${prev || next ? `<nav class="sp-nav">${prev ? `<a href="${prefix}muhurtham/${YEAR}/${SLUG[prev - 1]}/">← ${MONTHS_TA[prev - 1]} ${YEAR}</a>` : '<span></span>'}${next ? `<a href="${prefix}muhurtham/${YEAR}/${SLUG[next - 1]}/">${MONTHS_TA[next - 1]} ${YEAR} →</a>` : ''}</nav>` : ''}
  <div class="kv-src"><b>ஆதாரங்கள்:</b> ${(conf.sources || SOURCES).map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener nofollow">${t}</a>`).join(' · ')}</div>
</article>`;
    return layout({ prefix, title: `${name} முகூர்த்த நாட்கள் – ${conf.titleBit || 'வளர்பிறை, தேய்பிறை தேதிகள்'} | ${EN[m - 1]} ${YEAR} Muhurtham Dates`,
      desc: `✓ ${name}-இன் ${all.length} திருமண முகூர்த்த நாட்கள்: ${days(all)} ✓ நல்ல நேரம், ராகு காலம், சந்திராஷ்டம ராசியுடன் ✓ WhatsApp-இல் பகிரலாம். ${EN[m - 1]} ${YEAR} Tamil wedding dates.`,
      canonical: url, body, schema: [crumbSchema([[BRAND, SITE + '/'], [`${YEAR} முகூர்த்த நாட்கள்`, `${SITE}/muhurtham/${YEAR}/`], [`${name} முகூர்த்த நாட்கள்`, url]]), faqSchema(faq)] });
  }

  return BUILT.map(m => {
    const dir = path.join(ROOT, 'muhurtham', String(YEAR), SLUG[m - 1]);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), page(m));
    return [`/muhurtham/${YEAR}/${SLUG[m - 1]}/`, '0.9', 'monthly'];
  });
}

module.exports = { build, BUILT, SLUG, MONTHS };
