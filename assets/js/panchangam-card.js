/* Draws a shareable "today's panchangam" image (1080x1350 PNG). Used by the panchangam page
   share button and by tools/make-daily-card.py (daily social post kit). No external libraries. */
(function () {
  'use strict';
  var W = 1080, H = 1350, DOMAIN = 'madhuraporutham.com';
  var C = { maroon: '#7a1020', deep: '#4f0a15', gold: '#d99a14', goldSoft: '#f6dc9a', sandal: '#fbf3e4', ink: '#2b1a12', muted: '#6e5a4c', leaf: '#2f6b2a', ok: '#1d5a20', bad: '#b3122e', line: '#ecd9b8' };
  var SERIF = '"Noto Serif Tamil", "Catamaran", serif', SANS = '"Catamaran", "Noto Sans Tamil", sans-serif';
  var MONTHS = ['ஜனவரி', 'பிப்ரவரி', 'மார்ச்', 'ஏப்ரல்', 'மே', 'ஜூன்', 'ஜூலை', 'ஆகஸ்ட்', 'செப்டம்பர்', 'அக்டோபர்', 'நவம்பர்', 'டிசம்பர்'];

  function rr(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function fit(ctx, text, max, size, weight, fam) { var s = size; do { ctx.font = weight + ' ' + s + 'px ' + fam; s -= 2; } while (ctx.measureText(text).width > max && s > 14); }
  function tm(ms, tz) {
    if (!ms) return '–';
    var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes();
    var part = h < 4 ? 'அதிகாலை' : h < 12 ? 'காலை' : h < 16 ? 'மதியம்' : h < 19 ? 'மாலை' : 'இரவு';
    return part + ' ' + (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m;
  }
  function short(ms, tz) { var d = new Date(ms + tz * 3600000), h = d.getUTCHours(), m = d.getUTCMinutes(); return (h % 12 || 12) + ':' + (m < 10 ? '0' : '') + m; }
  function range(a, tz) { return tm(a[0], tz) + ' – ' + short(a[1], tz); }
  function leaf(ctx, x, y, s) { ctx.save(); ctx.translate(x, y); ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-s * .55, s * .45, -s * .4, s * 1.1, 0, s * 1.5); ctx.bezierCurveTo(s * .4, s * 1.1, s * .55, s * .45, 0, 0); ctx.fill(); ctx.restore(); }
  function loadImg(src) { return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; }); }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t = 'இன்றைய பஞ்சாங்கம் 0123';
    return Promise.all(['800 40px "Noto Serif Tamil"', '400 30px Catamaran', '600 30px Catamaran', '800 30px Catamaran'].map(function (f) { return document.fonts.load(f, t).catch(function () {}); }));
  }
  function goodTimes(r) {
    var bad = function (g) { return (g.from < r.rahu[1] && g.to > r.rahu[0]) || (g.from < r.yamagandam[1] && g.to > r.yamagandam[0]); };
    return r.gowriDay.filter(function (g) { return g.good && !bad(g); }).concat(r.gowriNight.slice(0, 3).filter(function (g) { return g.good; }));
  }

  function draw(r, cityName, logo) {
    var tz = r.tz, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d'), cx = W / 2;
    ctx.fillStyle = C.sandal; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(217,154,20,.16)';
    for (var dy = 300; dy < 1220; dy += 30) for (var dx = 15; dx < W; dx += 30) { ctx.beginPath(); ctx.arc(dx, dy, 1.5, 0, 7); ctx.fill(); }

    // header
    var hg = ctx.createLinearGradient(0, 0, W, 270); hg.addColorStop(0, C.maroon); hg.addColorStop(1, C.deep);
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, 270);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(W, 8); ctx.stroke();
    for (var lx = 30; lx < W; lx += 60) { leaf(ctx, lx, 10, 24); ctx.fillStyle = '#e8742a'; ctx.beginPath(); ctx.arc(lx + 30, 14, 6, 0, 7); ctx.fill(); }
    if (logo) ctx.drawImage(logo, 60, 78, 104, 104);
    ctx.textAlign = 'left'; ctx.fillStyle = '#fff'; ctx.font = '800 60px ' + SERIF; ctx.fillText('இன்றைய பஞ்சாங்கம்', 190, 140);
    ctx.fillStyle = C.goldSoft; ctx.font = '600 28px ' + SANS; ctx.fillText('மதுரா திருமணப் பொருத்தம் · ' + cityName, 192, 182);
    var p = r.date.split('-').map(Number);
    ctx.textAlign = 'center'; ctx.fillStyle = '#fff'; fit(ctx, p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] + ' · ' + r.weekdayTa, 960, 40, '800', SANS);
    ctx.fillText(p[2] + ' ' + MONTHS[p[1] - 1] + ' ' + p[0] + ' · ' + r.weekdayTa, cx, 238);

    // tamil date + sun
    ctx.fillStyle = C.maroon; fit(ctx, 'x', 900, 36, '800', SERIF);
    ctx.fillText(r.tamil.year + ' வருடம் · ' + r.tamil.month + ' ' + (r.tamil.day || ''), cx, 330);
    ctx.fillStyle = C.muted; ctx.font = '600 28px ' + SANS;
    ctx.fillText('சூரிய உதயம் ' + short(r.sunrise, tz) + '   ·   அஸ்தமனம் ' + short(r.sunset, tz), cx, 374);

    // tithi / star boxes
    function box(x, y, w, h, label, val, sub, bg, fg) {
      ctx.fillStyle = bg || '#fff'; rr(ctx, x, y, w, h, 18); ctx.fill(); ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.textAlign = 'left'; ctx.fillStyle = C.muted; ctx.font = '700 24px ' + SANS; ctx.fillText(label, x + 22, y + 38);
      ctx.fillStyle = fg || C.maroon; fit(ctx, val, w - 44, 38, '800', SERIF); ctx.fillText(val, x + 22, y + 84);
      if (sub) { ctx.fillStyle = C.ink; fit(ctx, sub, w - 44, 23, '600', SANS); ctx.fillText(sub, x + 22, y + 118); }
    }
    box(60, 404, 470, 138, 'திதி', r.tithi.name, tm(r.tithi.end, tz) + ' வரை');
    box(550, 404, 470, 138, 'நட்சத்திரம்', r.nakshatram.name, tm(r.nakshatram.end, tz) + ' வரை');

    // nalla neram
    var good = goodTimes(r).slice(0, 4);
    ctx.fillStyle = '#eef8ec'; rr(ctx, 60, 566, 960, 250, 20); ctx.fill(); ctx.strokeStyle = '#b9dcb2'; ctx.lineWidth = 3; ctx.stroke();
    ctx.textAlign = 'left'; ctx.fillStyle = C.ok; ctx.font = '800 36px ' + SERIF; ctx.fillText('✨ நல்ல நேரம்', 90, 618);
    good.forEach(function (g, i) {
      var col = i % 2, row = Math.floor(i / 2), x = 90 + col * 465, y = 650 + row * 78;
      ctx.fillStyle = '#fff'; rr(ctx, x, y, 435, 66, 14); ctx.fill(); ctx.strokeStyle = '#b9dcb2'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.ok; fit(ctx, range([g.from, g.to], tz), 300, 28, '800', SANS); ctx.fillText(range([g.from, g.to], tz), x + 18, y + 43);
      ctx.textAlign = 'right'; ctx.fillStyle = C.muted; ctx.font = '600 22px ' + SANS; ctx.fillText(g.name, x + 418, y + 42); ctx.textAlign = 'left';
    });

    // avoid times
    var av = [['⛔ ராகு காலம்', r.rahu], ['⛔ எமகண்டம்', r.yamagandam], ['⚠ குளிகை', r.kuligai]];
    av.forEach(function (a, i) {
      var x = 60 + i * 325, y = 840;
      ctx.fillStyle = '#fff5f6'; rr(ctx, x, y, 310, 120, 16); ctx.fill(); ctx.strokeStyle = '#f4c9cf'; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = C.bad; rr(ctx, x, y, 8, 120, 4); ctx.fill();
      ctx.textAlign = 'left'; ctx.fillStyle = C.bad; ctx.font = '800 25px ' + SANS; ctx.fillText(a[0], x + 24, y + 42);
      ctx.fillStyle = C.ink; fit(ctx, range(a[1], tz), 270, 28, '800', SANS); ctx.fillText(range(a[1], tz), x + 24, y + 88);
    });

    // chandrashtamam + soolam
    box(60, 984, 960, 130, 'சந்திராஷ்டமம்  ·  சூலம்: ' + r.soolam, r.chandrashtamam.rasi + ' ராசி', r.chandrashtamam.stars.join(', '), '#fff');

    // footer
    var fy = 1170, fg = ctx.createLinearGradient(0, fy, W, H); fg.addColorStop(0, C.maroon); fg.addColorStop(1, C.deep);
    ctx.fillStyle = fg; ctx.fillRect(0, fy, W, H - fy);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, fy); ctx.lineTo(W, fy); ctx.stroke();
    ctx.textAlign = 'center'; ctx.fillStyle = C.goldSoft; ctx.font = '800 50px ' + SANS; ctx.fillText(DOMAIN, cx, fy + 78);
    ctx.fillStyle = '#fff'; ctx.font = '600 26px ' + SANS; ctx.fillText('தினமும் பஞ்சாங்கம் · திருமணப் பொருத்தம் – இலவசம்', cx, fy + 122);
    return cv;
  }

  window.PanchangamCard = {
    goodTimes: goodTimes,
    make: function (r, cityName) {
      var logoSrc = (document.querySelector('link[rel=icon][type="image/svg+xml"]') || {}).href || '/assets/img/favicon.svg';
      return Promise.all([fontsReady(), loadImg(logoSrc)]).then(function (x) {
        var cv = draw(r, cityName, x[1]);
        return new Promise(function (ok) { cv.toBlob(function (b) { ok({ blob: b, url: cv.toDataURL('image/png') }); }, 'image/png'); });
      });
    }
  };
})();
