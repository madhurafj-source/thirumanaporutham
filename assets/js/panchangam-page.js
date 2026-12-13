/* Panchangam page UI */
(function () {
  'use strict';
  var $ = function (s) { return document.querySelector(s); };
  var CITIES = [
    ['chennai', 'சென்னை', 13.0827, 80.2707, 5.5], ['madurai', 'மதுரை', 9.9252, 78.1198, 5.5], ['coimbatore', 'கோயம்புத்தூர்', 11.0168, 76.9558, 5.5],
    ['trichy', 'திருச்சி', 10.7905, 78.7047, 5.5], ['salem', 'சேலம்', 11.6643, 78.146, 5.5], ['tirunelveli', 'திருநெல்வேலி', 8.7139, 77.7567, 5.5],
    ['thanjavur', 'தஞ்சாவூர்', 10.787, 79.1378, 5.5], ['vellore', 'வேலூர்', 12.9165, 79.1325, 5.5], ['erode', 'ஈரோடு', 11.341, 77.7172, 5.5],
    ['nagercoil', 'நாகர்கோவில்', 8.1833, 77.4119, 5.5], ['puducherry', 'புதுச்சேரி', 11.9416, 79.8083, 5.5], ['bengaluru', 'பெங்களூரு', 12.9716, 77.5946, 5.5],
    ['hyderabad', 'ஹைதராபாத்', 17.385, 78.4867, 5.5], ['mumbai', 'மும்பை', 19.076, 72.8777, 5.5], ['delhi', 'டெல்லி', 28.6139, 77.209, 5.5],
    ['colombo', 'கொழும்பு', 6.9271, 79.8612, 5.5], ['jaffna', 'யாழ்ப்பாணம்', 9.6615, 80.0255, 5.5], ['singapore', 'சிங்கப்பூர்', 1.3521, 103.8198, 8],
    ['kualalumpur', 'கோலாலம்பூர்', 3.139, 101.6869, 8], ['dubai', 'துபாய்', 25.2048, 55.2708, 4]
  ].map(function (c) { return { id: c[0], ta: c[1], lat: c[2], lon: c[3], tz: c[4] }; });

  var selCity = $('#pCity'), inDate = $('#pDate'), out = $('#pOut');
  selCity.innerHTML = CITIES.map(function (c) { return '<option value="' + c.id + '">' + c.ta + '</option>'; }).join('');

  function todayIn(tz) { return new Date(Date.now() + tz * 3600000).toISOString().slice(0, 10); }
  function addDays(ds, n) { var d = new Date(ds + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function city() { return CITIES.filter(function (c) { return c.id === selCity.value; })[0] || CITIES[0]; }

  var q = new URLSearchParams(location.search), saved = null;
  try { saved = localStorage.getItem('pc_city'); } catch (e) {}
  selCity.value = (q.get('city') && CITIES.some(function (c) { return c.id === q.get('city'); })) ? q.get('city') : (saved || 'chennai');
  inDate.value = /^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '') ? q.get('date') : todayIn(city().tz);

  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];
  function t(ms, tz, refDate) {
    if (!ms) return '–';
    var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes();
    var part = h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    var hh = h % 12 || 12, s = part + ' ' + hh + ':' + (m < 10 ? '0' : '') + m;
    var ds = d.toISOString().slice(0, 10);
    if (refDate && ds !== refDate) s += ' <small>(' + d.getUTCDate() + ' ' + MONTHS[d.getUTCMonth()] + ')</small>';
    return s;
  }
  function plain(ms, tz) { return t(ms, tz).replace(/<[^>]+>/g, ''); }
  function range(r, tz, ref) { return t(r[0], tz, ref) + ' – ' + t(r[1], tz, ref); }

  function render() {
    var c = city(), ds = inDate.value;
    try { localStorage.setItem('pc_city', c.id); } catch (e) {}
    var r = window.Panchangam.compute(ds, c), tz = c.tz;
    var dd = new Date(ds + 'T00:00:00Z');
    var dateLabel = dd.getUTCDate() + ' ' + MONTHS[dd.getUTCMonth()] + ' ' + dd.getUTCFullYear();
    var now = Date.now();
    var isToday = ds === todayIn(tz);
    var nallaDay = r.gowriDay.filter(function (g) { return g.good && !(g.from < r.rahu[1] && g.to > r.rahu[0]) && !(g.from < r.yamagandam[1] && g.to > r.yamagandam[0]); });
    var nallaEve = r.gowriNight.slice(0, 3).filter(function (g) { return g.good; });

    var cell = function (label, val, sub) { return '<div class="pc-cell"><span>' + label + '</span><b>' + val + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; };
    var gRow = function (g) {
      var live = isToday && now >= g.from && now < g.to;
      return '<li class="' + (g.good ? 'g-good' : 'g-bad') + (g.best ? ' g-best' : '') + (live ? ' g-live' : '') + '"><span>' + g.name + (live ? ' <em>இப்போது</em>' : '') + '</span><span>' + range([g.from, g.to], tz, ds) + '</span></li>';
    };

    out.innerHTML =
      '<div class="pc-head"><div><p class="pc-date">' + dateLabel + ' · ' + r.weekdayTa + '</p>' +
      '<p class="pc-tamil">' + r.tamil.year + ' வருடம் · ' + r.tamil.month + ' ' + (r.tamil.day || '') + '</p></div>' +
      '<div class="pc-sun"><span>🌅 ' + t(r.sunrise, tz) + '</span><span>🌇 ' + t(r.sunset, tz) + '</span></div></div>' +

      '<div class="pc-nalla"><h2>✨ இன்றைய நல்ல நேரம்</h2><div class="pc-nalla-list">' +
        (nallaDay.concat(nallaEve).map(function (g) { return '<div><b>' + range([g.from, g.to], tz, ds) + '</b><span>' + g.name + '</span></div>'; }).join('') || '<div>–</div>') +
      '</div><p class="pc-note">கௌரி பஞ்சாங்கப்படி (ராகு காலம், எமகண்டம் நீக்கப்பட்டது)</p></div>' +

      '<div class="pc-avoid">' +
        '<div><span>⛔ ராகு காலம்</span><b>' + range(r.rahu, tz, ds) + '</b></div>' +
        '<div><span>⛔ எமகண்டம்</span><b>' + range(r.yamagandam, tz, ds) + '</b></div>' +
        '<div><span>⚠ குளிகை</span><b>' + range(r.kuligai, tz, ds) + '</b></div>' +
      '</div>' +

      '<h2 class="sp-h">பஞ்சாங்கம்</h2><div class="pc-grid">' +
        cell('திதி', r.tithi.name, r.tithi.paksha + '<br>' + t(r.tithi.end, tz, ds) + ' வரை, பின் ' + r.tithi.next) +
        cell('நட்சத்திரம்', r.nakshatram.name, t(r.nakshatram.end, tz, ds) + ' வரை, பின் ' + r.nakshatram.next) +
        cell('யோகம்', r.yogam.name, t(r.yogam.end, tz, ds) + ' வரை, பின் ' + r.yogam.next) +
        cell('கரணம்', r.karanam.name, t(r.karanam.end, tz, ds) + ' வரை, பின் ' + r.karanam.next) +
        cell('சந்திர ராசி', r.moonRasi.name, t(r.moonRasi.end, tz, ds) + ' வரை, பின் ' + r.moonRasi.next) +
        cell('சந்திராஷ்டமம்', r.chandrashtamam.rasi + ' ராசி', r.chandrashtamam.stars.join(', ') + ' நட்சத்திரங்கள்') +
        cell('சூலம்', r.soolam, 'இந்தத் திசையில் பயணம் தவிர்க்கவும்') +
        cell('அபிஜித் முகூர்த்தம்', range(r.abhijit, tz, ds), 'நண்பகல் சுப நேரம்') +
        cell('பிரம்ம முகூர்த்தம்', range(r.brahma, tz, ds), 'அதிகாலை வழிபாட்டுக்கு உகந்தது') +
      '</div>' +

      '<div class="pc-share"><a class="btn-wa" id="pcWa" target="_blank" rel="noopener" href="#">📲 இன்றைய பஞ்சாங்கம் WhatsApp-இல் பகிர்</a><button type="button" class="btn-img" id="pcImg">🖼 படமாகப் பகிர் (Status-க்கு)</button></div>' +

      '<h2 class="sp-h">கௌரி பஞ்சாங்கம்</h2><div class="pc-gowri"><div><h3>☀ பகல்</h3><ul>' + r.gowriDay.map(gRow).join('') + '</ul></div>' +
      '<div><h3>🌙 இரவு</h3><ul>' + r.gowriNight.map(gRow).join('') + '</ul></div></div>' +
      '<p class="pc-note">பச்சை = நல்ல நேரம் (அமிர்தம், உத்தி, லாபம், தனம், சுகம்) · சிவப்பு = தவிர்க்கவும் (ரோகம், சோரம், விஷம்)</p>';

    var url = location.origin + location.pathname + '?date=' + ds + '&city=' + c.id;
    var txt = '📅 *இன்றைய பஞ்சாங்கம் – ' + dateLabel + ', ' + r.weekdayTa + '*\n' +
      r.tamil.year + ' வருடம் ' + r.tamil.month + ' ' + (r.tamil.day || '') + ' (' + c.ta + ')\n\n' +
      '🌙 திதி: ' + r.tithi.name + ' (' + plain(r.tithi.end, tz) + ' வரை)\n' +
      '⭐ நட்சத்திரம்: ' + r.nakshatram.name + ' (' + plain(r.nakshatram.end, tz) + ' வரை)\n\n' +
      '✨ நல்ல நேரம்: ' + nallaDay.map(function (g) { return plain(g.from, tz) + '–' + plain(g.to, tz).replace(/^\S+ /, ''); }).join(', ') + '\n' +
      '⛔ ராகு காலம்: ' + plain(r.rahu[0], tz) + ' – ' + plain(r.rahu[1], tz).replace(/^\S+ /, '') + '\n' +
      '⛔ எமகண்டம்: ' + plain(r.yamagandam[0], tz) + ' – ' + plain(r.yamagandam[1], tz).replace(/^\S+ /, '') + '\n' +
      '🔸 சந்திராஷ்டமம்: ' + r.chandrashtamam.rasi + '\n\n' +
      'தினமும் பஞ்சாங்கம் பார்க்க 👇\n' + url;
    $('#pcWa').href = 'https://wa.me/?text=' + encodeURIComponent(txt);
    $('#pcWa').addEventListener('click', function () { if (window.SiteConfig) window.SiteConfig.track('share_panchangam'); });
    window.__pc = { r: r, city: c };
    $('#pcImg').addEventListener('click', function () { openCard(r, c, dateLabel); });

    $('#pTitleDate').textContent = isToday ? 'இன்று' : dateLabel;
    history.replaceState(null, '', '?date=' + ds + '&city=' + c.id);
    if (window.SiteConfig) window.SiteConfig.track('panchangam_view', { city: c.id, day: isToday ? 'today' : 'other' });
    document.title = (isToday ? 'இன்றைய' : dateLabel) + ' பஞ்சாங்கம் – நல்ல நேரம், ராகு காலம் | மதுரா';
  }

  function openCard(r, c, dateLabel) {
    if (!window.PanchangamCard) return;
    var btn = $('#pcImg'), label = btn.innerHTML; btn.innerHTML = '⏳ படம் தயாராகிறது…'; btn.disabled = true;
    window.PanchangamCard.make(r, c.ta).then(function (out) {
      btn.innerHTML = label; btn.disabled = false;
      var fname = 'panchangam-' + r.date + '-' + c.id + '.png', file = null;
      try { file = new File([out.blob], fname, { type: 'image/png' }); } catch (e) {}
      var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
      var m = document.createElement('div'); m.className = 'img-modal';
      m.innerHTML = '<div class="img-box" role="dialog" aria-label="பஞ்சாங்கப் படம்"><button class="img-x" aria-label="மூடு">✕</button><img src="' + out.url + '" alt="இன்றைய பஞ்சாங்கம் படம்"><div class="img-acts">' +
        (canShare ? '<button class="btn-wa" id="pcNative">📲 WhatsApp / Status-இல் பகிர்</button>' : '') +
        '<a class="btn-sec" id="pcDl" href="' + out.url + '" download="' + fname + '">⬇ படத்தைச் சேமி</a></div>' +
        (canShare ? '' : '<p class="img-tip">படத்தைச் சேமித்து WhatsApp Status-இல் வைக்கலாம்.</p>') + '</div>';
      document.body.appendChild(m);
      var close = function () { m.remove(); };
      m.addEventListener('click', function (e) { if (e.target === m) close(); });
      m.querySelector('.img-x').addEventListener('click', close);
      m.querySelector('#pcDl').addEventListener('click', function () { if (window.SiteConfig) window.SiteConfig.track('share_panchangam_image', { method: 'download' }); });
      var nb = m.querySelector('#pcNative');
      if (nb) nb.addEventListener('click', function () {
        navigator.share({ files: [file], text: 'இன்றைய பஞ்சாங்கம் – ' + location.origin + '/panchangam/' }).then(function () { if (window.SiteConfig) window.SiteConfig.track('share_panchangam_image', { method: 'share' }); }).catch(function () {});
      });
    }).catch(function () { btn.innerHTML = label; btn.disabled = false; });
  }

  function go() {
    out.innerHTML = '<p class="pc-loading">கணக்கிடுகிறது…</p>';
    setTimeout(function () {
      try { render(); } catch (e) { out.innerHTML = '<p class="form-err">கணக்கிட முடியவில்லை. பக்கத்தை மீண்டும் ஏற்றவும்.</p>'; }
    }, 10);
  }
  selCity.addEventListener('change', go);
  inDate.addEventListener('change', function () { if (inDate.value) go(); });
  $('#pPrev').addEventListener('click', function () { inDate.value = addDays(inDate.value, -1); go(); });
  $('#pNext').addEventListener('click', function () { inDate.value = addDays(inDate.value, 1); go(); });
  $('#pToday').addEventListener('click', function () { inDate.value = todayIn(city().tz); go(); });
  go();

  // Optional: visitor can share location → we pick the nearest city for them (and log the area, with consent)
  function nearestCity(lat, lon) {
    var best = null, bd = 1e9;
    CITIES.forEach(function (c) { var d = Math.pow(c.lat - lat, 2) + Math.pow((c.lon - lon) * Math.cos(lat * Math.PI / 180), 2); if (d < bd) { bd = d; best = c; } });
    return best;
  }
  var slot = $('#locSlotPc');
  if (slot && window.SiteConfig && window.SiteConfig.ready) window.SiteConfig.ready.then(function () {
    window.SiteConfig.offerLocation(slot, {
      benefit: 'உங்கள் அருகிலுள்ள ஊருக்கான நேரங்கள் தானாகக் காட்டப்படும்.',
      thanks: 'அருகிலுள்ள ஊருக்கான பஞ்சாங்கம் காட்டப்படுகிறது.',
      onCoords: function (lat, lon) { var c = nearestCity(lat, lon); if (c && c.id !== selCity.value) { selCity.value = c.id; go(); } }
    });
  });
})();
