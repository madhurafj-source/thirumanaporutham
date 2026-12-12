/*!
 * Thirumana Porutham engine — 10 poruthams (Dasa Porutham), South Indian / Tamil tradition.
 * Pure functions, no DOM. Used by app.js (UI) and the star-table tool.
 * Note: traditions differ between regions and astrologers; rules below follow the
 * most widely used Tamil Nadu tables. Tweak the tables here if your astrologer differs.
 */
(function (root) {
  'use strict';

  // ---------- Base data ----------
  var STARS = [
    ['அசுவினி', 'Ashwini'], ['பரணி', 'Bharani'], ['கார்த்திகை', 'Krithigai'],
    ['ரோகிணி', 'Rohini'], ['மிருகசீரிடம்', 'Mirugasirisham'], ['திருவாதிரை', 'Thiruvathirai'],
    ['புனர்பூசம்', 'Punarpoosam'], ['பூசம்', 'Poosam'], ['ஆயில்யம்', 'Ayilyam'],
    ['மகம்', 'Magam'], ['பூரம்', 'Pooram'], ['உத்திரம்', 'Uthiram'],
    ['அஸ்தம்', 'Hastham'], ['சித்திரை', 'Chithirai'], ['சுவாதி', 'Swathi'],
    ['விசாகம்', 'Visakam'], ['அனுஷம்', 'Anusham'], ['கேட்டை', 'Kettai'],
    ['மூலம்', 'Moolam'], ['பூராடம்', 'Pooradam'], ['உத்திராடம்', 'Uthiradam'],
    ['திருவோணம்', 'Thiruvonam'], ['அவிட்டம்', 'Avittam'], ['சதயம்', 'Sathayam'],
    ['பூரட்டாதி', 'Poorattathi'], ['உத்திரட்டாதி', 'Uthirattathi'], ['ரேவதி', 'Revathi']
  ].map(function (s, i) { return { id: i + 1, ta: s[0], en: s[1] }; });

  var RASIS = [
    ['மேஷம்', 'Mesham', 'Aries', 'mars'], ['ரிஷபம்', 'Rishabam', 'Taurus', 'venus'],
    ['மிதுனம்', 'Mithunam', 'Gemini', 'mercury'], ['கடகம்', 'Kadagam', 'Cancer', 'moon'],
    ['சிம்மம்', 'Simmam', 'Leo', 'sun'], ['கன்னி', 'Kanni', 'Virgo', 'mercury'],
    ['துலாம்', 'Thulam', 'Libra', 'venus'], ['விருச்சிகம்', 'Viruchigam', 'Scorpio', 'mars'],
    ['தனுசு', 'Dhanusu', 'Sagittarius', 'jupiter'], ['மகரம்', 'Makaram', 'Capricorn', 'saturn'],
    ['கும்பம்', 'Kumbam', 'Aquarius', 'saturn'], ['மீனம்', 'Meenam', 'Pisces', 'jupiter']
  ].map(function (r, i) { return { id: i + 1, ta: r[0], en: r[1], west: r[2], lord: r[3] }; });

  var PLANETS = {
    sun: { ta: 'சூரியன்', en: 'Sun' }, moon: { ta: 'சந்திரன்', en: 'Moon' },
    mars: { ta: 'செவ்வாய்', en: 'Mars' }, mercury: { ta: 'புதன்', en: 'Mercury' },
    jupiter: { ta: 'குரு', en: 'Jupiter' }, venus: { ta: 'சுக்கிரன்', en: 'Venus' },
    saturn: { ta: 'சனி', en: 'Saturn' }
  };

  // Natural planetary relationships (Parashara). 2 = friend, 1 = neutral, 0 = enemy
  var REL = {
    sun:     { moon: 2, mars: 2, jupiter: 2, mercury: 1, venus: 0, saturn: 0 },
    moon:    { sun: 2, mercury: 2, mars: 1, jupiter: 1, venus: 1, saturn: 1 },
    mars:    { sun: 2, moon: 2, jupiter: 2, venus: 1, saturn: 1, mercury: 0 },
    mercury: { sun: 2, venus: 2, mars: 1, jupiter: 1, saturn: 1, moon: 0 },
    jupiter: { sun: 2, moon: 2, mars: 2, saturn: 1, mercury: 0, venus: 0 },
    venus:   { mercury: 2, saturn: 2, mars: 1, jupiter: 1, sun: 0, moon: 0 },
    saturn:  { mercury: 2, venus: 2, jupiter: 1, sun: 0, moon: 0, mars: 0 }
  };

  // Gana: D = Deva, M = Manushya, R = Rakshasa (index = star id - 1)
  var GANA = 'DMRMDMDDRRMMDRDRDRRMMDRRMMD'.split('');
  var GANA_NAME = {
    D: { ta: 'தேவ கணம்', en: 'Deva' },
    M: { ta: 'மனித கணம்', en: 'Manushya' },
    R: { ta: 'ராட்சச கணம்', en: 'Rakshasa' }
  };

  // Yoni animal + gender per star
  var YONI = [
    ['horse', 'M'], ['elephant', 'M'], ['goat', 'F'], ['snake', 'M'], ['snake', 'F'], ['dog', 'F'],
    ['cat', 'F'], ['goat', 'M'], ['cat', 'M'], ['rat', 'M'], ['rat', 'F'], ['cow', 'M'],
    ['buffalo', 'F'], ['tiger', 'F'], ['buffalo', 'M'], ['tiger', 'M'], ['deer', 'F'], ['deer', 'M'],
    ['dog', 'M'], ['monkey', 'M'], ['mongoose', 'M'], ['monkey', 'F'], ['lion', 'F'], ['horse', 'F'],
    ['lion', 'M'], ['cow', 'F'], ['elephant', 'F']
  ];
  var YONI_NAME = {
    horse: ['குதிரை', 'Horse'], elephant: ['யானை', 'Elephant'], goat: ['ஆடு', 'Goat'],
    snake: ['பாம்பு', 'Serpent'], dog: ['நாய்', 'Dog'], cat: ['பூனை', 'Cat'], rat: ['எலி', 'Rat'],
    cow: ['பசு', 'Cow'], buffalo: ['எருமை', 'Buffalo'], tiger: ['புலி', 'Tiger'], deer: ['மான்', 'Deer'],
    monkey: ['குரங்கு', 'Monkey'], mongoose: ['கீரி', 'Mongoose'], lion: ['சிங்கம்', 'Lion']
  };
  var YONI_ENEMY = [
    ['horse', 'buffalo'], ['elephant', 'lion'], ['goat', 'monkey'], ['snake', 'mongoose'],
    ['dog', 'deer'], ['cat', 'rat'], ['cow', 'tiger']
  ];

  // Rajju: pattern Pada, Kati(Thodai), Nabhi(Vayiru), Kanda, Siras, Kanda, Nabhi, Kati, Pada ...
  var RAJJU_SEQ = ['pada', 'kati', 'nabhi', 'kanda', 'siras', 'kanda', 'nabhi', 'kati', 'pada'];
  var RAJJU_NAME = {
    siras: { ta: 'சிரசு ரஜ்ஜு', en: 'Siro (head)', eff: 'கணவனின் ஆயுள் பாதிப்பு என நம்பப்படுகிறது' },
    kanda: { ta: 'கண்ட ரஜ்ஜு', en: 'Kanda (neck)', eff: 'மனைவியின் நலம் பாதிப்பு என நம்பப்படுகிறது' },
    nabhi: { ta: 'நாபி (உதர) ரஜ்ஜு', en: 'Nabhi (navel)', eff: 'புத்திர பாக்கியம் பாதிப்பு என நம்பப்படுகிறது' },
    kati:  { ta: 'தொடை (ஊரு) ரஜ்ஜு', en: 'Kati (thigh)', eff: 'பொருளாதாரச் சிரமம் என நம்பப்படுகிறது' },
    pada:  { ta: 'பாத ரஜ்ஜு', en: 'Pada (foot)', eff: 'அலைச்சல், பிரிவு என நம்பப்படுகிறது' }
  };
  function rajjuOf(star) {
    var pos = (star - 1) % 9;
    var cycle = Math.floor((star - 1) / 9);
    // cycles 1 and 3 run forward, cycle 2 restarts — pattern above repeats every 9
    return RAJJU_SEQ[pos] || RAJJU_SEQ[cycle];
  }

  // Vedhai (mutually obstructing star pairs)
  var VEDHAI = [[1, 18], [2, 17], [3, 16], [4, 15], [5, 14], [14, 23], [5, 23], [6, 22], [7, 21],
    [8, 20], [9, 19], [10, 27], [11, 26], [12, 25], [13, 24]];

  // Vasiyam: girl rasi -> boy rasis that are "vasya"
  var VASIYA = {
    1: [5, 8], 2: [4, 7], 3: [6], 4: [8, 9], 5: [7], 6: [2, 12],
    7: [10], 8: [4], 9: [12], 10: [11], 11: [12], 12: [10]
  };

  // Same-star (ஏக நட்சத்திரம்) traditional grading
  var SAME_STAR_GOOD = [4, 6, 10, 13, 16, 22, 27];
  var SAME_STAR_MID = [1, 3, 5, 7, 8, 11, 12, 14, 17, 20, 21, 23];

  // Which rasis a star can belong to (by pada)
  function rasisForStar(star) {
    var out = [];
    for (var p = 0; p < 4; p++) {
      var r = Math.floor(((star - 1) * 4 + p) / 9) + 1;
      if (out.indexOf(r) === -1) out.push(r);
    }
    return out;
  }
  function rasiFor(star, pada) { return Math.floor(((star - 1) * 4 + (pada - 1)) / 9) + 1; }

  function countFrom(a, b, n) { return ((b - a + n) % n) + 1; }

  var U = 'uthamam', M = 'madhyamam', N = 'none';
  var STATUS = {
    uthamam:   { ta: 'உத்தமம்', en: 'Excellent', pts: 1 },
    madhyamam: { ta: 'மத்திமம்', en: 'Average', pts: 0.6 },
    none:      { ta: 'பொருத்தம் இல்லை', en: 'Not matching', pts: 0 }
  };

  // Weights out of 100 – Rajju & Vedhai carry most weight
  var WEIGHTS = { dinam: 10, ganam: 10, mahendram: 8, stree: 8, yoni: 10, rasi: 10, adhipathi: 8, vasiyam: 6, rajju: 20, vedhai: 10 };

  var INFO = {
    dinam:     { ta: 'தினப் பொருத்தம்', en: 'Dina Porutham', about: 'ஆரோக்கியம், நீண்ட ஆயுள், அன்றாட இல்லற மகிழ்ச்சி', aboutEn: 'Health, longevity and day-to-day harmony' },
    ganam:     { ta: 'கணப் பொருத்தம்', en: 'Gana Porutham', about: 'குணம், மனப்பான்மை ஒத்துப்போதல்', aboutEn: 'Temperament and nature' },
    mahendram: { ta: 'மகேந்திரப் பொருத்தம்', en: 'Mahendra Porutham', about: 'புத்திர பாக்கியம், குடும்ப வளர்ச்சி', aboutEn: 'Children and family growth' },
    stree:     { ta: 'ஸ்திரீ தீர்க்கப் பொருத்தம்', en: 'Stree Deergha', about: 'பெண்ணின் நலம், செல்வச் செழிப்பு', aboutEn: "Bride's wellbeing and prosperity" },
    yoni:      { ta: 'யோனிப் பொருத்தம்', en: 'Yoni Porutham', about: 'தாம்பத்திய ஒற்றுமை, உடல் இணக்கம்', aboutEn: 'Physical and intimate compatibility' },
    rasi:      { ta: 'ராசிப் பொருத்தம்', en: 'Rasi Porutham', about: 'வம்ச விருத்தி, குடும்ப ஒற்றுமை', aboutEn: 'Lineage and family harmony' },
    adhipathi: { ta: 'ராசி அதிபதிப் பொருத்தம்', en: 'Rasi Adhipathi', about: 'இரு குடும்ப நல்லுறவு, பொருளாதார நிலை', aboutEn: 'Understanding between families, finances' },
    vasiyam:   { ta: 'வசியப் பொருத்தம்', en: 'Vasya Porutham', about: 'கணவன் மனைவி அன்பு, ஈர்ப்பு', aboutEn: 'Mutual attraction and affection' },
    rajju:     { ta: 'ரஜ்ஜுப் பொருத்தம்', en: 'Rajju Porutham', about: 'மாங்கல்ய பலம் – மிக முக்கியமானது', aboutEn: 'Strength of the marital bond – most important', mandatory: true },
    vedhai:    { ta: 'வேதைப் பொருத்தம்', en: 'Vedha Porutham', about: 'துன்பம், தடைகள் இல்லா வாழ்க்கை', aboutEn: 'Freedom from afflictions', mandatory: true }
  };
  var ORDER = ['dinam', 'ganam', 'mahendram', 'stree', 'yoni', 'rasi', 'adhipathi', 'vasiyam', 'rajju', 'vedhai'];

  function starName(id) { return STARS[id - 1].ta; }
  function rasiName(id) { return RASIS[id - 1].ta; }

  // ---------- Individual poruthams ----------
  function dinam(b, g) {
    if (b.star === g.star) {
      var s = SAME_STAR_GOOD.indexOf(b.star) > -1 ? U : (SAME_STAR_MID.indexOf(b.star) > -1 ? M : N);
      return { status: s, ta: 'இருவருக்கும் ஒரே நட்சத்திரம் (' + starName(b.star) + ') – ஏக நட்சத்திர விதிப்படி', en: 'Same star for both – graded by the same-star rule' };
    }
    var c = countFrom(b.star, g.star, 27);
    var r = c % 9;
    var ok = [0, 2, 4, 6, 8].indexOf(r) > -1;
    return { status: ok ? U : N, count: c, ta: 'பெண் நட்சத்திரம் முதல் ஆண் நட்சத்திரம் ' + c + 'வது; 9-ஆல் வகுத்த மீதி ' + r + (ok ? ' – சுபம்' : ' – அசுபம்'), en: 'Count ' + c + ', remainder ' + r + ' after dividing by 9' };
  }

  function ganam(b, g) {
    var x = GANA[b.star - 1], y = GANA[g.star - 1];
    var s;
    if (x === y) s = U;
    else if ((x === 'D' && y === 'M') || (x === 'M' && y === 'D')) s = M;
    else s = N;
    var note = '';
    if (s === N && countFrom(b.star, g.star, 27) > 14) { s = M; note = ' (பெண் நட்சத்திரத்திலிருந்து 14க்கு மேல் – தோஷ நிவர்த்தி)'; }
    return { status: s, ta: 'பெண்: ' + GANA_NAME[x].ta + ', ஆண்: ' + GANA_NAME[y].ta + note, en: 'Bride ' + GANA_NAME[x].en + ', Groom ' + GANA_NAME[y].en };
  }

  function mahendram(b, g) {
    var c = countFrom(b.star, g.star, 27);
    var ok = [4, 7, 10, 13, 16, 19, 22, 25].indexOf(c) > -1;
    return { status: ok ? U : N, ta: 'ஆண் நட்சத்திரம் பெண் நட்சத்திரத்திலிருந்து ' + c + 'வது' + (ok ? ' (4, 7, 10, 13… வரிசையில் உள்ளது)' : ' (4, 7, 10, 13, 16, 19, 22, 25 இல் இல்லை)'), en: 'Count ' + c + (ok ? ' – in the 4/7/10… series' : ' – not in the 4/7/10… series') };
  }

  function stree(b, g) {
    var c = countFrom(b.star, g.star, 27);
    var s = c > 13 ? U : (c > 7 ? M : N);
    return { status: s, ta: 'பெண் நட்சத்திரம் முதல் ' + c + 'வது (13க்கு மேல் உத்தமம், 7க்கு மேல் மத்திமம்)', en: 'Count ' + c + ' (above 13 excellent, above 7 average)' };
  }

  function yoni(b, g) {
    var x = YONI[b.star - 1], y = YONI[g.star - 1];
    var enemy = YONI_ENEMY.some(function (p) { return (p[0] === x[0] && p[1] === y[0]) || (p[1] === x[0] && p[0] === y[0]); });
    var s = enemy ? N : ((x[0] === y[0] || (y[1] === 'M' && x[1] === 'F')) ? U : M);
    return { status: s, ta: 'பெண்: ' + YONI_NAME[x[0]][0] + ' (' + (x[1] === 'M' ? 'ஆண்' : 'பெண்') + '), ஆண்: ' + YONI_NAME[y[0]][0] + ' (' + (y[1] === 'M' ? 'ஆண்' : 'பெண்') + ')' + (enemy ? ' – பகை யோனி' : ''), en: 'Bride ' + YONI_NAME[x[0]][1] + ', Groom ' + YONI_NAME[y[0]][1] + (enemy ? ' – enemy animals' : '') };
  }

  function rasi(b, g) {
    var c = countFrom(b.rasi, g.rasi, 12);
    var s;
    if (c === 1) s = b.star === g.star ? M : U;
    else if (c >= 2 && c <= 6) s = N;
    else if (c === 8) s = (RASIS[b.rasi - 1].lord === RASIS[g.rasi - 1].lord) ? M : N;
    else if (c === 12) s = M;
    else s = U; // 7, 9, 10, 11
    var lbl = { 1: 'ஒரே ராசி', 2: '2ஆம் ராசி', 3: '3ஆம் ராசி', 4: '4ஆம் ராசி', 5: '5ஆம் ராசி', 6: '6ஆம் ராசி (சஷ்டாஷ்டகம்)', 7: '7ஆம் ராசி (சமசப்தமம்)', 8: '8ஆம் ராசி (அஷ்டமம்)' }[c] || (c + 'ஆம் ராசி');
    return { status: s, ta: 'பெண் ராசி ' + rasiName(b.rasi) + ' முதல் ஆண் ராசி ' + rasiName(g.rasi) + ' – ' + lbl, en: "Groom's rasi is " + c + ' from the bride\'s' };
  }

  function adhipathi(b, g) {
    var x = RASIS[b.rasi - 1].lord, y = RASIS[g.rasi - 1].lord;
    var s, sum;
    if (x === y) { s = U; sum = 4; }
    else {
      sum = REL[x][y] + REL[y][x];
      s = sum === 4 ? U : (sum >= 2 ? M : N);
    }
    var word = function (v) { return v === 2 ? 'நட்பு' : v === 1 ? 'சமம்' : 'பகை'; };
    var rel = x === y ? 'ஒரே அதிபதி' : PLANETS[x].ta + '→' + PLANETS[y].ta + ': ' + word(REL[x][y]) + ', ' + PLANETS[y].ta + '→' + PLANETS[x].ta + ': ' + word(REL[y][x]);
    return { status: s, ta: 'அதிபதிகள் ' + PLANETS[x].ta + ' & ' + PLANETS[y].ta + ' – ' + rel, en: 'Lords ' + PLANETS[x].en + ' & ' + PLANETS[y].en };
  }

  function vasiyam(b, g) {
    var s = N;
    if ((VASIYA[b.rasi] || []).indexOf(g.rasi) > -1) s = U;
    else if ((VASIYA[g.rasi] || []).indexOf(b.rasi) > -1) s = M;
    else if (b.rasi === g.rasi) s = M;
    return { status: s, ta: rasiName(b.rasi) + ' ராசிக்கு வசிய ராசிகள்: ' + VASIYA[b.rasi].map(rasiName).join(', '), en: 'Vasya check between ' + RASIS[b.rasi - 1].en + ' and ' + RASIS[g.rasi - 1].en };
  }

  function rajju(b, g) {
    var x = rajjuOf(b.star), y = rajjuOf(g.star);
    var same = x === y;
    return { status: same ? N : U, rajjuB: x, rajjuG: y, ta: 'பெண்: ' + RAJJU_NAME[x].ta + ', ஆண்: ' + RAJJU_NAME[y].ta + (same ? ' – ஒரே ரஜ்ஜு (' + RAJJU_NAME[x].eff + ')' : ' – வெவ்வேறு ரஜ்ஜு'), en: same ? 'Both in ' + RAJJU_NAME[x].en + ' rajju' : 'Different rajju (' + RAJJU_NAME[x].en + ' / ' + RAJJU_NAME[y].en + ')' };
  }

  function vedhai(b, g) {
    var hit = VEDHAI.some(function (p) { return (p[0] === b.star && p[1] === g.star) || (p[1] === b.star && p[0] === g.star); });
    return { status: hit ? N : U, ta: hit ? starName(b.star) + ' – ' + starName(g.star) + ' வேதை நட்சத்திரங்கள்' : 'இவ்விரு நட்சத்திரங்களுக்கும் வேதை இல்லை', en: hit ? 'These stars obstruct each other (vedha)' : 'No vedha between these stars' };
  }

  var FN = { dinam: dinam, ganam: ganam, mahendram: mahendram, stree: stree, yoni: yoni, rasi: rasi, adhipathi: adhipathi, vasiyam: vasiyam, rajju: rajju, vedhai: vedhai };

  // ---------- Main ----------
  function match(bride, groom) {
    var b = { star: +bride.star, rasi: +bride.rasi }, g = { star: +groom.star, rasi: +groom.rasi };
    var items = ORDER.map(function (k) {
      var r = FN[k](b, g);
      r.key = k; r.info = INFO[k]; r.weight = WEIGHTS[k];
      r.label = STATUS[r.status];
      return r;
    });
    var matched = items.filter(function (i) { return i.status !== N; }).length;
    var uthamam = items.filter(function (i) { return i.status === U; }).length;
    var score = Math.round(items.reduce(function (s, i) { return s + i.weight * STATUS[i.status].pts; }, 0));
    var rajjuOk = items[8].status !== N, vedhaiOk = items[9].status !== N;

    var v;
    if (!rajjuOk) v = { level: 'bad', ta: 'ரஜ்ஜு பொருத்தம் இல்லை – பொதுவாகப் பரிந்துரைக்கப்படுவதில்லை', en: 'Rajju dosham – usually not recommended', advice: 'ரஜ்ஜு பொருத்தம் இல்லாதபோது மற்ற பொருத்தங்கள் இருந்தாலும் திருமணம் செய்வது வழக்கமில்லை. சில விதிவிலக்குகள் உண்டு – முழு ஜாதகத்தை அனுபவமுள்ள ஜோதிடரிடம் காட்டி முடிவு செய்யவும்.' };
    else if (!vedhaiOk) v = { level: 'bad', ta: 'வேதை தோஷம் உள்ளது – பரிந்துரைக்கப்படவில்லை', en: 'Vedha dosham – not recommended', advice: 'வேதை நட்சத்திரங்கள் ஒன்றையொன்று பாதிப்பதாகக் கருதப்படுகிறது. ஜோதிடரின் ஆலோசனையின்றி தொடர வேண்டாம்.' };
    else if (score >= 75 && matched >= 7) v = { level: 'great', ta: 'மிகச் சிறந்த பொருத்தம் – திருமணத்திற்கு உகந்தது', en: 'Excellent match – favourable to proceed', advice: 'நட்சத்திரப் பொருத்தம் மிகச் சிறப்பாக உள்ளது. அடுத்து இருவரின் ஜாதகத்தில் செவ்வாய் தோஷம், தசா சந்திப்பு போன்றவற்றை ஒருமுறை சரிபார்த்து மகிழ்ச்சியுடன் தொடரலாம்.' };
    else if (score >= 60 && matched >= 6) v = { level: 'good', ta: 'நல்ல பொருத்தம் – தொடரலாம்', en: 'Good match – you may proceed', advice: 'முக்கியப் பொருத்தங்களான ரஜ்ஜு, வேதை இரண்டும் உள்ளன; பொருத்த எண்ணிக்கையும் போதுமானது. ஜாதக தோஷங்களைச் சரிபார்த்து முடிவு செய்யலாம்.' };
    else if (score >= 45) v = { level: 'ok', ta: 'சராசரிப் பொருத்தம் – ஜாதகம் பார்த்து முடிவு செய்யவும்', en: 'Average – check full horoscope before deciding', advice: 'ரஜ்ஜு, வேதை சரியாக உள்ளன, ஆனால் பல பொருத்தங்கள் குறைவு. இருவரின் முழு ஜாதகத்தையும் ஒப்பிட்டுப் பார்த்த பின்னரே முடிவு எடுப்பது நல்லது.' };
    else v = { level: 'low', ta: 'பொருத்தம் குறைவு – பரிந்துரைக்கப்படவில்லை', en: 'Low compatibility – not recommended', advice: 'பெரும்பாலான பொருத்தங்கள் இல்லை. வேறு வரன் பார்ப்பது நல்லது, அல்லது ஜோதிடரின் விரிவான ஆலோசனை பெறவும்.' };

    return { bride: b, groom: g, items: items, matched: matched, uthamam: uthamam, score: score, rajjuOk: rajjuOk, vedhaiOk: vedhaiOk, verdict: v };
  }

  root.Porutham = {
    STARS: STARS, RASIS: RASIS, PLANETS: PLANETS, INFO: INFO, ORDER: ORDER, STATUS: STATUS,
    GANA: GANA, GANA_NAME: GANA_NAME, YONI: YONI, YONI_NAME: YONI_NAME, RAJJU_NAME: RAJJU_NAME,
    rajjuOf: rajjuOf, rasisForStar: rasisForStar, rasiFor: rasiFor, match: match
  };
})(typeof window !== 'undefined' ? window : globalThis);
