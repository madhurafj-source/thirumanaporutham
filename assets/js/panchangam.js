/*!
 * Tamil Panchangam engine. Needs Astronomy Engine (window.Astronomy / require('astronomy-engine'))
 * and porutham.js (for star / rasi names).
 * All times are returned as UTC milliseconds; format them with the city's offset.
 */
(function (root) {
  'use strict';
  var A = root.Astronomy || (typeof require === 'function' ? require('astronomy-engine') : null);
  var P = root.Porutham;
  var H = 3600000, D = 86400000, NAK = 360 / 27;

  var TITHI = ['பிரதமை', 'துவிதியை', 'திருதியை', 'சதுர்த்தி', 'பஞ்சமி', 'சஷ்டி', 'சப்தமி', 'அஷ்டமி', 'நவமி', 'தசமி', 'ஏகாதசி', 'துவாதசி', 'திரயோதசி', 'சதுர்த்தசி'];
  var YOGA = ['விஷ்கம்பம்', 'ப்ரீதி', 'ஆயுஷ்மான்', 'சௌபாக்கியம்', 'சோபனம்', 'அதிகண்டம்', 'சுகர்மம்', 'திருதி', 'சூலம்', 'கண்டம்', 'விருத்தி', 'துருவம்', 'வியாகாதம்', 'ஹர்ஷணம்', 'வஜ்ரம்', 'சித்தி', 'வியதீபாதம்', 'வரியான்', 'பரிகம்', 'சிவம்', 'சித்தம்', 'சாத்தியம்', 'சுபம்', 'சுப்பிரம்', 'பிராம்யம்', 'ஐந்திரம்', 'வைதிருதி'];
  var KARANA_MOV = ['பவம்', 'பாலவம்', 'கௌலவம்', 'தைதுலம்', 'கரசை', 'வணிசை', 'பத்திரை'];
  var TAMIL_MONTH = ['சித்திரை', 'வைகாசி', 'ஆனி', 'ஆடி', 'ஆவணி', 'புரட்டாசி', 'ஐப்பசி', 'கார்த்திகை', 'மார்கழி', 'தை', 'மாசி', 'பங்குனி'];
  var YEARS = ['பிரபவ', 'விபவ', 'சுக்ல', 'பிரமோதூத', 'பிரசோற்பத்தி', 'ஆங்கீரச', 'ஸ்ரீமுக', 'பவ', 'யுவ', 'தாது', 'ஈஸ்வர', 'வெகுதானிய', 'பிரமாதி', 'விக்கிரம', 'விஷு', 'சித்திரபானு', 'சுபானு', 'தாரண', 'பார்த்திப', 'விய',
    'சர்வஜித்', 'சர்வதாரி', 'விரோதி', 'விக்ருதி', 'கர', 'நந்தன', 'விஜய', 'ஜய', 'மன்மத', 'துன்முகி', 'ஹேவிளம்பி', 'விளம்பி', 'விகாரி', 'சார்வரி', 'பிலவ', 'சுபகிருது', 'சோபகிருது', 'குரோதி', 'விசுவாவசு', 'பராபவ',
    'பிலவங்க', 'கீலக', 'சௌமிய', 'சாதாரண', 'விரோதகிருது', 'பரிதாபி', 'பிரமாதீச', 'ஆனந்த', 'ராட்சச', 'நள', 'பிங்கள', 'காளயுக்தி', 'சித்தார்த்தி', 'ரௌத்திரி', 'துன்மதி', 'துந்துபி', 'ருத்ரோத்காரி', 'ரக்தாட்சி', 'குரோதன', 'அட்சய'];
  var WEEKDAY = ['ஞாயிறு', 'திங்கள்', 'செவ்வாய்', 'புதன்', 'வியாழன்', 'வெள்ளி', 'சனி'];
  var SOOLAM = ['மேற்கு', 'கிழக்கு', 'வடக்கு', 'வடக்கு', 'தெற்கு', 'மேற்கு', 'கிழக்கு'];
  // 1-based eighth of the day (sunrise→sunset) for each weekday, Sun..Sat
  var RAHU = [8, 2, 7, 5, 6, 4, 3], YAMA = [5, 4, 3, 2, 1, 7, 6], KULIGAI = [7, 6, 5, 4, 3, 2, 1];

  // Gowri Panchangam (Pambu Panchangam pattern). A=Amirdha U=Uthi L=Laabam D=Dhanam S=Sugam R=Rogam O=Soram V=Visham
  var GOWRI_DAY = ['UARLDSOV', 'AVRLDSOU', 'RLDSOUVA', 'LDSOVUAR', 'DSOUAVRL', 'SOUVARLD', 'OUVARLDS'];
  var GOWRI_NIGHT = ['DSOVUARL', 'SOUAVRLD', 'OUVARLDS', 'UARLDSOV', 'AVRLDSOU', 'RLDSOUVA', 'LDSOUVAR'];
  var GOWRI_NAME = { A: ['அமிர்தம்', true], U: ['உத்தி', true], L: ['லாபம்', true], D: ['தனம்', true], S: ['சுகம்', true], R: ['ரோகம்', false], O: ['சோரம்', false], V: ['விஷம்', false] };

  function T(ms) { return A.MakeTime(new Date(ms)); }
  function ayan(t) { return 23.853 + 0.0139689 * (t.tt / 365.25); } // Lahiri
  function norm(x) { return ((x % 360) + 360) % 360; }
  function moonTrop(ms) { return A.EclipticGeoMoon(T(ms)).lon; }
  function sunTrop(ms) { return A.SunPosition(T(ms)).elon; }
  function moonSid(ms) { var t = T(ms); return norm(A.EclipticGeoMoon(t).lon - ayan(t)); }
  function sunSid(ms) { var t = T(ms); return norm(A.SunPosition(t).elon - ayan(t)); }
  function elong(ms) { return norm(moonTrop(ms) - sunTrop(ms)); }
  function yogaLon(ms) { return norm(moonSid(ms) + sunSid(ms)); }

  // first time after t0 (within maxH hours) when angle fn crosses target (increasing)
  function findCross(fn, target, t0, maxH, step) {
    step = step || H;
    var diff = function (t) { return ((fn(t) - target + 540) % 360) - 180; };
    var a = t0, da = diff(a);
    for (var t = t0 + step; t <= t0 + maxH * H; t += step) {
      var d = diff(t);
      if (da < 0 && d >= 0 && d - da < 180) {
        var lo = a, hi = t;
        for (var i = 0; i < 30 && hi - lo > 20000; i++) { var m = (lo + hi) / 2; if (diff(m) < 0) lo = m; else hi = m; }
        return hi;
      }
      a = t; da = d;
    }
    return null;
  }

  function riseSet(obs, dir, fromMs) {
    var r = A.SearchRiseSet(A.Body.Sun, obs, dir, T(fromMs), 1.5);
    return r ? r.date.getTime() : null;
  }

  function localMidnight(y, m, d, tz) { return Date.UTC(y, m - 1, d) - tz * H; }

  function compute(dateStr, city) {
    var p = dateStr.split('-').map(Number), tz = city.tz;
    var obs = new A.Observer(city.lat, city.lon, 0);
    var mid = localMidnight(p[0], p[1], p[2], tz);
    var weekday = new Date(Date.UTC(p[0], p[1] - 1, p[2])).getUTCDay();

    var sunrise = riseSet(obs, +1, mid), sunset = riseSet(obs, -1, sunrise), nextRise = riseSet(obs, +1, sunset);
    var dayLen = sunset - sunrise, nightLen = nextRise - sunset, part = dayLen / 8;
    var seg = function (n) { return [sunrise + (n - 1) * part, sunrise + n * part]; };

    // Tithi
    var el = elong(sunrise), ti = Math.floor(el / 12);
    var tithiEnd = A.SearchMoonPhase(((ti + 1) * 12) % 360, T(sunrise), 3);
    var tithiName = function (i) { return i === 14 ? 'பௌர்ணமி' : i === 29 ? 'அமாவாசை' : TITHI[i % 15]; };
    var paksha = ti < 15 ? 'வளர்பிறை (சுக்ல பட்சம்)' : 'தேய்பிறை (கிருஷ்ண பட்சம்)';

    // Nakshatram
    var ms = moonSid(sunrise), ni = Math.floor(ms / NAK);
    var nakEnd = findCross(moonSid, ((ni + 1) * NAK) % 360, sunrise, 36);
    // Yogam
    var yl = yogaLon(sunrise), yi = Math.floor(yl / NAK);
    var yogaEnd = findCross(yogaLon, ((yi + 1) * NAK) % 360, sunrise, 36);
    // Karanam
    var ki = Math.floor(el / 6);
    var karName = function (k) { return k === 0 ? 'கிம்ஸ்துக்னம்' : k === 57 ? 'சகுனி' : k === 58 ? 'சதுஷ்பாதம்' : k === 59 ? 'நாகவம்' : KARANA_MOV[(k - 1) % 7]; };
    var karEnd = A.SearchMoonPhase(((ki + 1) * 6) % 360, T(sunrise), 2);

    // Moon rasi & chandrashtamam
    var moonRasi = Math.floor(ms / 30) + 1;
    var moonRasiEnd = findCross(moonSid, (moonRasi * 30) % 360, sunrise, 60);
    var chRasi = ((moonRasi - 1 - 7 + 12) % 12) + 1;
    var chStars = P.STARS.filter(function (s) { return P.rasisForStar(s.id).indexOf(chRasi) > -1; }).map(function (s) { return s.ta; });

    // Tamil month & date (sun's sidereal rasi; month starts the day of sankranti if before sunset)
    var sm = Math.floor(sunSid(sunset) / 30);
    var sank = findCross(sunSid, sm * 30, sunset - 33 * D, 33 * 24 + 2, 6 * H);
    var tamilDay = null;
    if (sank) {
      var sl = new Date(sank + tz * H), sy = sl.getUTCFullYear(), smo = sl.getUTCMonth() + 1, sd = sl.getUTCDate();
      var sMid = localMidnight(sy, smo, sd, tz), sSet = riseSet(obs, -1, riseSet(obs, +1, sMid));
      var day1 = sank <= sSet ? sMid : sMid + D;
      tamilDay = Math.round((mid - day1) / D) + 1;
    }
    var cycleYear = (p[1] <= 4 && sm >= 8) ? p[0] - 1 : p[0];
    var tamilYear = YEARS[((cycleYear - 1987) % 60 + 60) % 60];

    var gowri = function (pattern, start, len) {
      return pattern.split('').map(function (c, i) { return { name: GOWRI_NAME[c][0], good: GOWRI_NAME[c][1], best: c === 'A', from: start + i * len / 8, to: start + (i + 1) * len / 8 }; });
    };
    var noon = (sunrise + sunset) / 2;

    return {
      date: dateStr, city: city, tz: tz, weekday: weekday, weekdayTa: WEEKDAY[weekday],
      sunrise: sunrise, sunset: sunset, nextSunrise: nextRise,
      tamil: { year: tamilYear, month: TAMIL_MONTH[sm], day: tamilDay },
      tithi: { name: tithiName(ti), paksha: paksha, end: tithiEnd ? tithiEnd.date.getTime() : null, next: tithiName((ti + 1) % 30) },
      nakshatram: { id: ni + 1, name: P.STARS[ni].ta, end: nakEnd, next: P.STARS[(ni + 1) % 27].ta },
      yogam: { name: YOGA[yi], end: yogaEnd, next: YOGA[(yi + 1) % 27] },
      karanam: { name: karName(ki), end: karEnd ? karEnd.date.getTime() : null, next: karName((ki + 1) % 60) },
      moonRasi: { name: P.RASIS[moonRasi - 1].ta, end: moonRasiEnd, next: P.RASIS[moonRasi % 12].ta },
      chandrashtamam: { rasi: P.RASIS[chRasi - 1].ta, stars: chStars },
      rahu: seg(RAHU[weekday]), yamagandam: seg(YAMA[weekday]), kuligai: seg(KULIGAI[weekday]),
      abhijit: [noon - dayLen / 30, noon + dayLen / 30],
      brahma: [sunrise - 96 * 60000, sunrise - 48 * 60000],
      soolam: SOOLAM[weekday],
      gowriDay: gowri(GOWRI_DAY[weekday], sunrise, dayLen),
      gowriNight: gowri(GOWRI_NIGHT[weekday], sunset, nightLen)
    };
  }

  // Janma nakshatram for one instant (UTC ms): Moon's sidereal longitude (Lahiri) -> star, pada, rasi.
  // Place does not enter here; the caller converts local birth time to UTC with the birth time zone.
  function birthStar(ms) {
    var lon = moonSid(ms), ni = Math.floor(lon / NAK);
    var within = lon - ni * NAK;
    var pada = Math.floor(within / (NAK / 4)) + 1;
    var rasi = Math.floor(lon / 30) + 1;
    return {
      lon: lon,
      starId: ni + 1, star: P.STARS[ni].ta, starEn: P.STARS[ni].en,
      pada: pada,
      rasiId: rasi, rasi: P.RASIS[rasi - 1].ta, rasiEn: P.RASIS[rasi - 1].en,
      edge: Math.min(within, NAK - within) < 0.25, // ~30 min of Moon travel from a star change
      end: findCross(moonSid, ((ni + 1) * NAK) % 360, ms, 36),
      nextStar: P.STARS[(ni + 1) % 27].ta
    };
  }

  root.Panchangam = { compute: compute, birthStar: birthStar, WEEKDAY: WEEKDAY };
})(typeof window !== 'undefined' ? window : globalThis);
