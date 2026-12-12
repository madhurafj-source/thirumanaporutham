/* Draws the shareable result image (1080x1350 PNG) on a canvas. No external libraries. */
(function () {
  'use strict';
  var DOMAIN = 'madhuraporutham.com';
  var W = 1080, H = 1350;
  var C = { maroon: '#7a1020', deep: '#4f0a15', gold: '#d99a14', goldSoft: '#f6dc9a', sandal: '#fbf3e4', paper: '#fffaf1', ink: '#2b1a12', muted: '#6e5a4c', leaf: '#2f6b2a', ok: '#2f7d32', mid: '#c27c0e', bad: '#b3122e', line: '#ecd9b8' };
  var SERIF = '"Noto Serif Tamil", "Catamaran", serif', SANS = '"Catamaran", "Noto Sans Tamil", sans-serif';
  var SHORT = { dinam: 'தினம்', ganam: 'கணம்', mahendram: 'மகேந்திரம்', stree: 'ஸ்திரீ தீர்க்கம்', yoni: 'யோனி', rasi: 'ராசி', adhipathi: 'ராசி அதிபதி', vasiyam: 'வசியம்', rajju: 'ரஜ்ஜு', vedhai: 'வேதை' };
  var STAT = { uthamam: { c: C.ok, bg: '#e5f4e2', t: 'உத்தமம்' }, madhyamam: { c: C.mid, bg: '#fff2d6', t: 'மத்திமம்' }, none: { c: C.bad, bg: '#fde3e6', t: 'இல்லை' } };
  var VERD = { great: ['#e5f4e2', '#1d5a20'], good: ['#e5f4e2', '#1d5a20'], ok: ['#fff2d6', '#7a4b00'], bad: ['#fde3e6', '#8c0f22'], low: ['#fde3e6', '#8c0f22'] };

  function rr(x, y, w, h, r, ctx) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function fit(ctx, text, max, size, weight, family) {
    var s = size;
    do { ctx.font = weight + ' ' + s + 'px ' + family; s -= 2; } while (ctx.measureText(text).width > max && s > 14);
  }
  function leaf(ctx, x, y, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = C.leaf; ctx.beginPath(); ctx.moveTo(0, 0);
    ctx.bezierCurveTo(-s * .55, s * .45, -s * .4, s * 1.1, 0, s * 1.5); ctx.bezierCurveTo(s * .4, s * 1.1, s * .55, s * .45, 0, 0); ctx.fill();
    ctx.strokeStyle = '#85b46b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, s * .15); ctx.lineTo(0, s * 1.35); ctx.stroke();
    ctx.restore();
  }
  function icon(ctx, x, y, r, status) {
    var st = STAT[status];
    ctx.fillStyle = st.c; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.lineWidth = r * .28; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath();
    if (status === 'uthamam') { ctx.moveTo(x - r * .45, y + r * .02); ctx.lineTo(x - r * .1, y + r * .38); ctx.lineTo(x + r * .48, y - r * .35); }
    else if (status === 'none') { ctx.moveTo(x - r * .38, y - r * .38); ctx.lineTo(x + r * .38, y + r * .38); ctx.moveTo(x + r * .38, y - r * .38); ctx.lineTo(x - r * .38, y + r * .38); }
    else { ctx.moveTo(x - r * .42, y); ctx.lineTo(x + r * .42, y); }
    ctx.stroke();
  }
  function heart(ctx, x, y, s) {
    ctx.save(); ctx.fillStyle = '#d8344f'; ctx.beginPath(); ctx.moveTo(x, y + s * .3);
    ctx.bezierCurveTo(x, y, x - s * .5, y, x - s * .5, y + s * .3); ctx.bezierCurveTo(x - s * .5, y + s * .6, x, y + s * .8, x, y + s);
    ctx.bezierCurveTo(x, y + s * .8, x + s * .5, y + s * .6, x + s * .5, y + s * .3); ctx.bezierCurveTo(x + s * .5, y, x, y, x, y + s * .3); ctx.fill(); ctx.restore();
  }
  function loadImg(src) {
    return new Promise(function (res) { var i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = src; });
  }
  function fontsReady() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var sample = 'திருமணப் பொருத்தம் 0123';
    return Promise.all(['800 40px "Noto Serif Tamil"', '600 40px "Noto Serif Tamil"', '400 30px Catamaran', '600 30px Catamaran', '800 30px Catamaran']
      .map(function (f) { return document.fonts.load(f, sample).catch(function () {}); }));
  }

  function draw(res, names, logo) {
    var P = window.Porutham, b = res.bride, g = res.groom;
    var cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    var ctx = cv.getContext('2d');
    ctx.textBaseline = 'alphabetic';

    // background + kolam dots
    ctx.fillStyle = C.sandal; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(217,154,20,.18)';
    for (var dy = 250; dy < 1200; dy += 30) for (var dx = 15; dx < W; dx += 30) { ctx.beginPath(); ctx.arc(dx, dy, 1.6, 0, 7); ctx.fill(); }

    // header band
    var hg = ctx.createLinearGradient(0, 0, W, 230); hg.addColorStop(0, C.maroon); hg.addColorStop(1, C.deep);
    ctx.fillStyle = hg; ctx.fillRect(0, 0, W, 230);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(W, 8); ctx.stroke();
    for (var lx = 30; lx < W; lx += 60) { leaf(ctx, lx, 10, 26); ctx.fillStyle = '#e8742a'; ctx.beginPath(); ctx.arc(lx + 30, 14, 6, 0, 7); ctx.fill(); }
    if (logo) ctx.drawImage(logo, 64, 82, 120, 120);
    ctx.fillStyle = '#fff'; fit(ctx, 'மதுரா திருமணப் பொருத்தம்', 800, 58, '800', SERIF); ctx.textAlign = 'left';
    ctx.fillText('மதுரா திருமணப் பொருத்தம்', 210, 145);
    ctx.fillStyle = C.goldSoft; ctx.font = '600 30px ' + SANS; ctx.fillText('நட்சத்திரப் பொருத்த அறிக்கை', 212, 190);

    // couple
    ctx.textAlign = 'center';
    var gn = names.g || 'மணமகன்', bn = names.b || 'மணமகள்';
    fit(ctx, gn + '      ' + bn, 960, 56, '800', SERIF);
    var wG = ctx.measureText(gn).width, gap = 90, wB = ctx.measureText(bn).width, total = wG + gap + wB, sx = (W - total) / 2;
    ctx.fillStyle = C.maroon; ctx.textAlign = 'left';
    ctx.fillText(gn, sx, 315); ctx.fillText(bn, sx + wG + gap, 315);
    heart(ctx, sx + wG + gap / 2, 275, 44);
    ctx.textAlign = 'center'; ctx.fillStyle = C.muted;
    fit(ctx, 'x', 900, 32, '600', SANS);
    ctx.fillText(P.STARS[g.star - 1].ta + ' · ' + P.RASIS[g.rasi - 1].ta + '      |      ' + P.STARS[b.star - 1].ta + ' · ' + P.RASIS[b.rasi - 1].ta, W / 2, 370);

    // score ring
    var cx = W / 2, cy = 545, R = 140;
    ctx.lineWidth = 30; ctx.lineCap = 'round';
    ctx.strokeStyle = '#efe2c6'; ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
    var rg = ctx.createLinearGradient(cx - R, cy - R, cx + R, cy + R); rg.addColorStop(0, '#f3c04a'); rg.addColorStop(1, '#b9780c');
    ctx.strokeStyle = rg; ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * res.score / 100); ctx.stroke();
    ctx.fillStyle = C.maroon; ctx.beginPath(); ctx.arc(cx, cy, R - 26, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = C.goldSoft; ctx.font = '600 28px ' + SANS; ctx.fillText('மதிப்பெண்', cx, cy - 52);
    ctx.fillStyle = '#fff'; ctx.font = '800 104px ' + SERIF; ctx.fillText(String(res.score), cx, cy + 38);
    ctx.fillStyle = C.goldSoft; ctx.font = '600 28px ' + SANS; ctx.fillText('/ 100', cx, cy + 82);

    // verdict pill
    var v = res.verdict, vc = VERD[v.level] || VERD.ok;
    fit(ctx, v.ta, 900, 40, '800', SANS);
    var vw = Math.min(980, ctx.measureText(v.ta).width + 80);
    ctx.fillStyle = vc[0]; rr(cx - vw / 2, 718, vw, 76, 38, ctx); ctx.fill();
    ctx.fillStyle = vc[1]; ctx.fillText(v.ta, cx, 770);
    ctx.fillStyle = C.ink; ctx.font = '600 31px ' + SANS;
    ctx.fillText('பொருத்தங்கள்: ' + res.matched + ' / 10   ·   ரஜ்ஜு ' + (res.rajjuOk ? '✓' : '✗') + '   ·   வேதை ' + (res.vedhaiOk ? '✓' : '✗'), cx, 845);

    // 10 porutham grid
    var colW = 470, rowH = 60, x0 = (W - colW * 2 - 20) / 2, y0 = 872;
    res.items.forEach(function (it, i) {
      var col = i % 2, row = Math.floor(i / 2), x = x0 + col * (colW + 20), y = y0 + row * (rowH + 9), st = STAT[it.status];
      ctx.fillStyle = '#fff'; rr(x, y, colW, rowH, 14, ctx); ctx.fill();
      ctx.strokeStyle = C.line; ctx.lineWidth = 2; ctx.stroke();
      ctx.fillStyle = st.c; rr(x, y, 8, rowH, 4, ctx); ctx.fill();
      icon(ctx, x + 44, y + rowH / 2, 19, it.status);
      ctx.textAlign = 'left'; ctx.fillStyle = C.ink; ctx.font = '800 30px ' + SANS;
      ctx.fillText(SHORT[it.key], x + 78, y + 41);
      ctx.textAlign = 'right'; ctx.font = '600 24px ' + SANS;
      var tw = ctx.measureText(st.t).width;
      ctx.fillStyle = st.bg; rr(x + colW - tw - 34, y + 12, tw + 22, 36, 18, ctx); ctx.fill();
      ctx.fillStyle = st.c; ctx.fillText(st.t, x + colW - 23, y + 39);
    });

    // footer with domain
    var fy = 1255;
    var fg = ctx.createLinearGradient(0, fy, W, H); fg.addColorStop(0, C.maroon); fg.addColorStop(1, C.deep);
    ctx.fillStyle = fg; ctx.fillRect(0, fy - 18, W, H - fy + 18);
    ctx.strokeStyle = C.gold; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, fy - 18); ctx.lineTo(W, fy - 18); ctx.stroke();
    ctx.textAlign = 'center';
    ctx.fillStyle = C.goldSoft; ctx.font = '800 50px ' + SANS; ctx.fillText(DOMAIN, cx, fy + 40);
    ctx.fillStyle = '#fff'; ctx.font = '600 25px ' + SANS; ctx.fillText('உங்கள் ஜோடிக்கும் இலவசமாகப் பொருத்தம் பாருங்கள்', cx, fy + 78);
    return cv;
  }

  window.ShareCard = {
    make: function (res, names) {
      var logoSrc = (document.querySelector('link[rel=icon]') || {}).href || 'assets/img/favicon.svg';
      return Promise.all([fontsReady(), loadImg(logoSrc)]).then(function (r) {
        var cv = draw(res, names, r[1]);
        return new Promise(function (ok) { cv.toBlob(function (bl) { ok({ blob: bl, url: cv.toDataURL('image/png') }); }, 'image/png'); });
      });
    }
  };
})();
