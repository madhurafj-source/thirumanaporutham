/* Thirumana Porutham – UI */
(function () {
  'use strict';
  var P = window.Porutham;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var form = $('#matchForm');
  var track = function (n, d) { if (window.SiteConfig) window.SiteConfig.track(n, d); };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };

  // ---------- selects ----------
  function starOptions(sel, placeholder) {
    sel.innerHTML = (placeholder ? '<option value="">— நட்சத்திரம் தேர்வு —</option>' : '') +
      P.STARS.map(function (s) { return '<option value="' + s.id + '">' + s.ta + ' (' + s.en + ')</option>'; }).join('');
  }
  function rasiOptions(sel, star) {
    var list = star ? P.rasisForStar(+star) : [];
    var prev = sel.value;
    sel.innerHTML = list.length ? (list.length > 1 ? '<option value="">— ராசி தேர்வு —</option>' : '') +
      list.map(function (r) { var R = P.RASIS[r - 1]; return '<option value="' + r + '">' + R.ta + ' (' + R.en + ')</option>'; }).join('')
      : '<option value="">— முதலில் நட்சத்திரம் —</option>';
    if (prev && list.indexOf(+prev) > -1) sel.value = prev;
    sel.disabled = !list.length;
  }
  ['b', 'g'].forEach(function (w) {
    var st = form[w + 'star'], ra = form[w + 'rasi'];
    starOptions(st, true);
    rasiOptions(ra, '');
    st.addEventListener('change', function () { rasiOptions(ra, st.value); if (!window.__starPicked) { window.__starPicked = 1; track('star_selected', { who: w }); } });
  });

  // time zones
  var TZ = [['5.5', 'இந்தியா / இலங்கை (IST +5:30)'], ['5.75', 'நேபாளம் (+5:45)'], ['8', 'சிங்கப்பூர் / மலேசியா (+8)'], ['4', 'UAE / ஓமன் (+4)'], ['3', 'சவுதி / கத்தார் / குவைத் (+3)'],
    ['0', 'UK – GMT (0)'], ['1', 'UK கோடை / ஐரோப்பா (+1)'], ['2', 'ஐரோப்பா கோடை (+2)'], ['-5', 'USA Eastern (−5)'], ['-4', 'USA Eastern கோடை (−4)'], ['-8', 'USA Pacific (−8)'], ['-7', 'USA Pacific கோடை (−7)'],
    ['-6', 'USA Central (−6)'], ['10', 'ஆஸ்திரேலியா – சிட்னி (+10)'], ['11', 'சிட்னி கோடை (+11)'], ['-3', 'கனடா / பிரேசில் (−3)'], ['6.5', 'மியான்மர் (+6:30)'], ['12', 'நியூசிலாந்து (+12)']];
  $$('select.tz').forEach(function (s) { s.innerHTML = TZ.map(function (t) { return '<option value="' + t[0] + '">' + t[1] + '</option>'; }).join(''); });

  // mode tabs
  $$('.person').forEach(function (fs) {
    $$('.mode button', fs).forEach(function (btn) {
      btn.addEventListener('click', function () {
        $$('.mode button', fs).forEach(function (b) { b.classList.toggle('on', b === btn); });
        var birth = btn.dataset.mode === 'birth';
        fs.dataset.mode = birth ? 'birth' : 'star';
        $('.mode-birth', fs).hidden = !birth;
        $('.mode-star', fs).hidden = birth;   // birth mode: no need to pick star/rasi
        if (birth) { loadAstro(); calcFor(fs.dataset.who, true); }
      });
    });
  });

  // ---------- birth details -> star (Moon sidereal longitude, Lahiri) ----------
  var astroP = null;
  function loadAstro() {
    if (astroP) return astroP;
    astroP = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'assets/vendor/astronomy.browser.min.js';
      s.onload = function () { res(window.Astronomy); };
      s.onerror = rej;
      document.head.appendChild(s);
    });
    return astroP;
  }
  function moonStar(dateStr, timeStr, tz) {
    var A = window.Astronomy;
    var p = dateStr.split('-').map(Number), t = (timeStr || '12:00').split(':').map(Number);
    var utcMs = Date.UTC(p[0], p[1] - 1, p[2], t[0], t[1]) - tz * 3600000;
    var time = A.MakeTime(new Date(utcMs));
    var lon = A.EclipticGeoMoon(time).lon;
    var ayan = 23.853 + 0.0139689 * (time.tt / 365.25); // Lahiri (Chitrapaksha) approx.
    var sid = ((lon - ayan) % 360 + 360) % 360;
    var span = 360 / 27, star = Math.floor(sid / span) + 1;
    var within = sid - (star - 1) * span;
    var pada = Math.floor(within / (span / 4)) + 1;
    var edge = Math.min(within, span - within) < 0.25; // ~ within 30 min of a star change
    return { star: star, pada: pada, rasi: Math.floor(sid / 30) + 1, edge: edge };
  }
  // Auto-calculate the star whenever birth date / time / zone changes
  function calcFor(w, quiet) {
    var fs = $('.person[data-who="' + w + '"]'), out = $('.calc-out', fs);
    var d = form[w + 'date'].value, tm = form[w + 'time'].value, tz = parseFloat(form[w + 'tz'].value);
    if (!d) {
      out.className = 'calc-out' + (quiet ? '' : ' warn');
      out.textContent = quiet ? 'பிறந்த தேதி, நேரம் கொடுத்தால் நட்சத்திரம் தானாக வரும்.' : 'பிறந்த தேதியைக் கொடுக்கவும்.';
      return Promise.resolve(false);
    }
    out.className = 'calc-out'; out.textContent = 'கணக்கிடுகிறது…';
    return loadAstro().then(function () {
      var r = moonStar(d, tm, tz);
      form[w + 'star'].value = r.star;
      rasiOptions(form[w + 'rasi'], r.star);
      form[w + 'rasi'].value = r.rasi;
      out.className = 'calc-out found' + (r.edge || !tm ? ' warn' : '');
      out.innerHTML = '<span class="found-star">⭐ ' + P.STARS[r.star - 1].ta + ' நட்சத்திரம் · ' + r.pada + 'ஆம் பாதம் · ' + P.RASIS[r.rasi - 1].ta + ' ராசி</span>' +
        (!tm ? '<br>⚠ நேரம் கொடுக்கவில்லை – நண்பகல் 12 மணி என எடுக்கப்பட்டது.' : '') +
        (r.edge ? '<br>⚠ நட்சத்திரம் மாறும் நேரத்திற்கு அருகில் – ஜாதகத்துடன் சரிபார்க்கவும்.' : '');
      track('star_from_birth');
      return true;
    }).catch(function () { out.className = 'calc-out warn'; out.textContent = 'கணக்கீடு ஏற்றப்படவில்லை. இணைய இணைப்பைச் சரிபார்க்கவும்.'; return false; });
  }
  ['b', 'g'].forEach(function (w) {
    ['date', 'time', 'tz'].forEach(function (f) {
      form[w + f].addEventListener('change', function () { calcFor(w, true); });
    });
  });

  // ---------- result ----------
  var ICON = { uthamam: '✓', madhyamam: '◐', none: '✗' };
  var last = null;

  function personLine(name, star, rasi, fallback) {
    return (name ? esc(name) : fallback);
  }

  function render(res, names) {
    last = { res: res, names: names };
    var b = res.bride, g = res.groom, v = res.verdict;
    var cfg = (window.SiteConfig && window.SiteConfig.config) || {};
    var pr = cfg.premium || {};
    var bn = personLine(names.b, b.star, b.rasi, 'மணமகள்'), gn = personLine(names.g, g.star, g.rasi, 'மணமகன்');
    var html = '<div class="res-card">' +
      '<div class="res-top">' +
        '<div class="ring" style="--p:' + res.score + '"><div><span>மதிப்பெண்</span><b>' + res.score + '</b><span>/ 100</span></div></div>' +
        '<div><p class="couple">' + gn + ' ❤ ' + bn + '</p>' +
        '<p class="couple-stars">' + P.STARS[g.star - 1].ta + ' · ' + P.RASIS[g.rasi - 1].ta + ' &nbsp;|&nbsp; ' + P.STARS[b.star - 1].ta + ' · ' + P.RASIS[b.rasi - 1].ta + '</p>' +
        '<span class="verdict ' + v.level + '">' + v.ta + '<span class="verdict-en">' + v.en + '</span></span>' +
        '<p class="counts">பொருத்தங்கள்: <b>' + res.matched + ' / 10</b> &nbsp;(உத்தமம் ' + res.uthamam + ', மத்திமம் ' + (res.matched - res.uthamam) + ')</p></div>' +
      '</div>' +
      '<p class="advice">💡 ' + v.advice + '</p>' +
      '<div class="must"><div class="' + (res.rajjuOk ? 'y' : 'n') + '">' + (res.rajjuOk ? '✓' : '✗') + ' ரஜ்ஜு</div><div class="' + (res.vedhaiOk ? 'y' : 'n') + '">' + (res.vedhaiOk ? '✓' : '✗') + ' வேதை</div></div>' +
      '<ol class="p-list">' + res.items.map(function (it) {
        return '<li class="p-item ' + it.status + '"><div class="p-head"><span class="p-name">' + it.info.ta + (it.info.mandatory ? '<span class="mand">கட்டாயம்</span>' : '') +
          '<small>' + it.info.en + '</small></span><span class="tag ' + it.status + '">' + ICON[it.status] + ' ' + (it.status === 'none' ? 'இல்லை' : it.label.ta) + '</span></div>' +
          '<p class="p-why">' + it.ta + '</p><p class="p-about">' + it.info.about + '</p></li>';
      }).join('') + '</ol>' +
      '<div class="actions">' +
        '<a class="btn-wa" id="waShare" href="#" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.1l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.2-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg> WhatsApp-இல் பகிர்</a>' +
        '<button type="button" class="btn-img" id="imgShare">🖼 படமாகப் பகிர்</button>' +
        '<button type="button" class="btn-sec" id="copyLink">🔗 இணைப்பை நகலெடு</button>' +
        '<button type="button" class="btn-sec" id="printRes">🖨 PDF / அச்சு</button>' +
        '<button type="button" class="btn-sec" id="again">↺ மீண்டும் பார்</button>' +
      '</div>' +
      (pr.enabled ? '<div class="premium"><div><b>' + esc(pr.title || '') + '</b><br><span>' + esc(pr.text || '') + '</span></div>' +
        (pr.link ? '<a href="' + esc(pr.link) + '" target="_blank" rel="noopener" id="premiumBtn">' + esc(pr.buttonText || 'Get report') + ' ' + esc(pr.price || '') + '</a>' : '<span><b>விரைவில்…</b></span>') + '</div>' : '') +
      '<div id="installSlot"></div><div id="locSlot"></div>' +
      '<p class="res-note">குறிப்பு: இது நட்சத்திரப் பொருத்தம் மட்டுமே. செவ்வாய் தோஷம், தசா சந்திப்பு போன்றவற்றிற்கு முழு ஜாதகத்தை ஜோதிடரிடம் காட்டவும். பகுதி வாரியாக விதிகள் சிறிது மாறுபடலாம்.</p>' +
    '</div>';
    var box = $('#result');
    box.innerHTML = html;
    box.hidden = false;

    var url = shareUrl(res, names);
    $('#waShare').href = 'https://wa.me/?text=' + encodeURIComponent(shareText(res, names, url));
    $('#waShare').addEventListener('click', function () { track('share_whatsapp', { score: res.score }); });
    $('#copyLink').addEventListener('click', function () {
      var done = function () { toast('இணைப்பு நகலெடுக்கப்பட்டது ✓'); };
      if (navigator.clipboard) navigator.clipboard.writeText(url).then(done, function () { prompt('Copy link:', url); });
      else prompt('Copy link:', url);
      track('share_copy');
    });
    $('#imgShare').addEventListener('click', function () { openImage(res, names); });
    $('#printRes').addEventListener('click', function () { track('print'); window.print(); });
    $('#again').addEventListener('click', function () { $('#check').scrollIntoView(); });
    var pb = $('#premiumBtn'); if (pb) pb.addEventListener('click', function () { track('premium_click'); });

    history.replaceState(null, '', url.replace(location.origin, '') );
    setupStickyShare();
    setTimeout(function () {
      if (!window.SiteConfig) return;
      if (window.SiteConfig.offerInstall) window.SiteConfig.offerInstall();
      var inst = $('#installSlot');
      if (inst && !inst.innerHTML.trim() && window.SiteConfig.offerLocation) window.SiteConfig.offerLocation($('#locSlot'));
    }, 1500);
    if (window.SiteConfig && window.SiteConfig.ready) window.SiteConfig.ready.then(function () { window.SiteConfig.fillDeferred('after_result'); });
  }

  function shareUrl(res, names) {
    var q = new URLSearchParams();
    q.set('b', res.bride.star + '.' + res.bride.rasi);
    q.set('g', res.groom.star + '.' + res.groom.rasi);
    if (names.b) q.set('bn', names.b);
    if (names.g) q.set('gn', names.g);
    return location.origin + location.pathname + '?' + q.toString() + '#result';
  }

  function shareText(res, names, url) {
    var b = res.bride, g = res.groom;
    var lines = res.items.map(function (it) { return (it.status === 'uthamam' ? '✅' : it.status === 'madhyamam' ? '🟡' : '❌') + ' ' + it.info.ta; });
    return '💍 *மதுரா திருமணப் பொருத்தம்*\n\n' +
      '🤵 ' + (names.g || 'மணமகன்') + ' – ' + P.STARS[g.star - 1].ta + ', ' + P.RASIS[g.rasi - 1].ta + '\n' +
      '👰 ' + (names.b || 'மணமகள்') + ' – ' + P.STARS[b.star - 1].ta + ', ' + P.RASIS[b.rasi - 1].ta + '\n\n' +
      '⭐ மதிப்பெண்: *' + res.score + '/100* · பொருத்தங்கள் ' + res.matched + '/10\n' +
      '📌 ' + res.verdict.ta + '\n\n' + lines.join('\n') +
      '\n\nமுழு விளக்கம் 👇\n' + url;
  }

  // ---------- mobile sticky share bar (only while the result is on screen) ----------
  var stickyIO = null;
  function setupStickyShare() {
    var bar = $('#stickyShare');
    if (!bar) {
      bar = document.createElement('div'); bar.id = 'stickyShare'; bar.className = 'sticky-share';
      bar.innerHTML = '<button type="button" data-act="wa">📲 WhatsApp</button><button type="button" data-act="img">🖼 படமாகப் பகிர்</button>';
      document.body.appendChild(bar);
      bar.addEventListener('click', function (e) {
        var act = e.target.closest('button') && e.target.closest('button').dataset.act;
        if (act === 'wa') { var w = $('#waShare'); if (w) { window.open(w.href, '_blank'); track('share_whatsapp', { from: 'sticky' }); } }
        if (act === 'img') { var im = $('#imgShare'); if (im) im.click(); }
      });
    }
    if (stickyIO || !('IntersectionObserver' in window)) return;
    stickyIO = new IntersectionObserver(function (en) {
      var actions = $('.actions');
      var resVisible = en.some(function (x) { return x.target.id === 'result' && x.isIntersecting; });
      var actVisible = actions && actions.getBoundingClientRect().top < window.innerHeight && actions.getBoundingClientRect().bottom > 0;
      bar.classList.toggle('show', resVisible && !actVisible);
    }, { threshold: [0, 0.05] });
    stickyIO.observe($('#result'));
    window.addEventListener('scroll', function () {
      var r = $('#result').getBoundingClientRect(), actions = $('.actions');
      if (!actions) return;
      var ar = actions.getBoundingClientRect();
      var show = r.top < window.innerHeight * 0.6 && r.bottom > 80 && !(ar.top < window.innerHeight && ar.bottom > 0);
      bar.classList.toggle('show', show);
    }, { passive: true });
  }

  // ---------- result as image ----------
  function openImage(res, names) {
    if (!window.ShareCard) return;
    var btn = $('#imgShare'); var label = btn.innerHTML; btn.innerHTML = '⏳ படம் தயாராகிறது…'; btn.disabled = true;
    window.ShareCard.make(res, names).then(function (out) {
      btn.innerHTML = label; btn.disabled = false;
      var fname = 'madhuraporutham-' + (names.g || 'groom') + '-' + (names.b || 'bride') + '.png';
      fname = fname.replace(/[^\w\u0B80-\u0BFF.-]+/g, '-');
      var file = null;
      try { file = new File([out.blob], fname, { type: 'image/png' }); } catch (e) {}
      var canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] }));
      var m = document.createElement('div');
      m.className = 'img-modal';
      m.innerHTML = '<div class="img-box" role="dialog" aria-label="பொருத்தப் படம்"><button class="img-x" aria-label="மூடு">✕</button>' +
        '<img src="' + out.url + '" alt="பொருத்த முடிவு படம்">' +
        '<div class="img-acts">' + (canShare ? '<button class="btn-wa" id="imgNative">📲 WhatsApp / Status-இல் பகிர்</button>' : '') +
        '<a class="btn-sec" id="imgDl" href="' + out.url + '" download="' + fname + '">⬇ படத்தைச் சேமி</a></div>' +
        (canShare ? '' : '<p class="img-tip">படத்தைச் சேமித்து WhatsApp-இல் அனுப்பலாம் அல்லது Status-இல் வைக்கலாம்.</p>') + '</div>';
      document.body.appendChild(m);
      var close = function () { m.remove(); };
      m.addEventListener('click', function (e) { if (e.target === m) close(); });
      $('.img-x', m).addEventListener('click', close);
      $('#imgDl', m).addEventListener('click', function () { track('share_image', { method: 'download' }); });
      var nb = $('#imgNative', m);
      if (nb) nb.addEventListener('click', function () {
        navigator.share({ files: [file], text: 'மதுரா திருமணப் பொருத்தம் – ' + shareUrl(res, names) }).then(function () { track('share_image', { method: 'share' }); }).catch(function () {});
      });
    }).catch(function () { btn.innerHTML = label; btn.disabled = false; toast('படம் உருவாக்க முடியவில்லை'); });
  }

  function toast(msg) {
    var t = document.createElement('div'); t.className = 'toast'; t.textContent = msg;
    document.body.appendChild(t); setTimeout(function () { t.remove(); }, 2200);
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var err = $('#formErr'); err.textContent = '';
    var pending = ['b', 'g'].filter(function (w) { return $('.person[data-who="' + w + '"]').dataset.mode === 'birth'; });
    if (pending.length) {
      Promise.all(pending.map(function (w) { return calcFor(w, false); })).then(function (oks) {
        if (oks.every(Boolean)) doMatch();
        else err.textContent = 'பிறந்த தேதியைக் கொடுக்கவும்.';
      });
      return;
    }
    doMatch();
  });

  function doMatch() {
    var err = $('#formErr');
    var bs = form.bstar.value, br = form.brasi.value, gs = form.gstar.value, gr = form.grasi.value;
    if (!bs || !br) { err.textContent = 'மணமகளின் நட்சத்திரம் மற்றும் ராசியைத் தேர்ந்தெடுக்கவும்.'; return; }
    if (!gs || !gr) { err.textContent = 'மணமகனின் நட்சத்திரம் மற்றும் ராசியைத் தேர்ந்தெடுக்கவும்.'; return; }
    var res = P.match({ star: bs, rasi: br }, { star: gs, rasi: gr });
    render(res, { b: form.bn.value.trim(), g: form.gn.value.trim() });
    track('porutham_check', { score: res.score, matched: res.matched, verdict: res.verdict.level, b_star: P.STARS[res.bride.star - 1].en, g_star: P.STARS[res.groom.star - 1].en, rajju: res.rajjuOk ? 'yes' : 'no', method: ($('.person[data-who="b"]').dataset.mode === 'birth' || $('.person[data-who="g"]').dataset.mode === 'birth') ? 'birth' : 'star' });
    $('#result').scrollIntoView({ behavior: 'smooth' });
    $('#result').focus({ preventScroll: true });
  }

  // visitors from ads: jump straight to the form (unless they opened a shared result)
  (function adLanding() {
    var q = new URLSearchParams(location.search);
    var fromAd = q.get('utm_medium') === 'paid_social' || q.has('fbclid') || /facebook|instagram|ig/i.test(q.get('utm_source') || '');
    if (!fromAd || q.get('b') || location.hash) return;
    document.documentElement.classList.add('from-ad');
    var go = function () { var f = $('#check'); if (f) f.scrollIntoView({ behavior: 'auto', block: 'start' }); };
    if (document.readyState === 'complete') go(); else window.addEventListener('load', go);
    track('ad_landing');
  })();

  // load shared link
  (function fromUrl() {
    var q = new URLSearchParams(location.search);
    var b = (q.get('b') || '').split('.'), g = (q.get('g') || '').split('.');
    var ok = function (a) { return a.length === 2 && +a[0] >= 1 && +a[0] <= 27 && P.rasisForStar(+a[0]).indexOf(+a[1]) > -1; };
    if (!ok(b) || !ok(g)) return;
    form.bstar.value = b[0]; rasiOptions(form.brasi, b[0]); form.brasi.value = b[1];
    form.gstar.value = g[0]; rasiOptions(form.grasi, g[0]); form.grasi.value = g[1];
    form.bn.value = (q.get('bn') || '').slice(0, 40); form.gn.value = (q.get('gn') || '').slice(0, 40);
    var res = P.match({ star: b[0], rasi: b[1] }, { star: g[0], rasi: g[1] });
    var go = function () { render(res, { b: form.bn.value, g: form.gn.value }); $('#result').scrollIntoView(); };
    if (window.SiteConfig && window.SiteConfig.ready) window.SiteConfig.ready.then(go); else go();
    track('shared_link_open');
  })();

  // ---------- guide ----------
  var GUIDE = {
    dinam: ['பெண்ணின் நட்சத்திரத்திலிருந்து ஆணின் நட்சத்திரம் வரை எண்ணி, அந்த எண்ணை 9-ஆல் வகுக்கும்போது மீதி 2, 4, 6, 8 அல்லது 0 வந்தால் தினப் பொருத்தம் உண்டு. இது தம்பதியரின் ஆரோக்கியம், ஆயுள், அன்றாட வாழ்வின் மகிழ்ச்சியைக் குறிக்கிறது.', 'எண்ணிக்கை ÷ 9 → மீதி 2,4,6,8,0 = பொருத்தம்'],
    ganam: ['27 நட்சத்திரங்களும் தேவ, மனித, ராட்சச என மூன்று கணங்களாகப் பிரிக்கப்பட்டுள்ளன. ஒரே கணம் உத்தமம்; தேவ–மனித மத்திமம்; ராட்சசக் கணம் மற்ற கணத்துடன் சேர்வது பொருத்தமில்லை. இது இருவரின் குணம், மனப்பான்மை ஒத்துப்போவதைக் காட்டுகிறது.', 'ஒரே கணம் = உத்தமம் · தேவ/மனித = மத்திமம்'],
    mahendram: ['பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் 4, 7, 10, 13, 16, 19, 22, 25 ஆக வந்தால் மகேந்திரப் பொருத்தம் உண்டு. இது புத்திர பாக்கியம், குடும்பச் செல்வம், வம்ச வளர்ச்சியைக் குறிக்கிறது.', '4, 7, 10, 13, 16, 19, 22, 25 = பொருத்தம்'],
    stree: ['பெண் நட்சத்திரத்திலிருந்து ஆண் நட்சத்திரம் 13-க்கு மேல் இருந்தால் உத்தமம், 7-க்கு மேல் மத்திமம். பெண்ணுக்கு நீண்ட சுமங்கலி வாழ்வு, செல்வ வளம் கிடைக்கும் என்பது நம்பிக்கை.', '13+ = உத்தமம் · 8–13 = மத்திமம்'],
    yoni: ['ஒவ்வொரு நட்சத்திரத்திற்கும் ஒரு விலங்கு (யோனி) உண்டு. பகை விலங்குகள் – குதிரை/எருமை, யானை/சிங்கம், ஆடு/குரங்கு, பாம்பு/கீரி, நாய்/மான், பூனை/எலி, பசு/புலி – ஆக இருந்தால் பொருத்தமில்லை. இது தாம்பத்திய இணக்கத்தைக் குறிக்கிறது.', 'பகை யோனி இல்லையெனில் பொருத்தம்'],
    rasi: ['பெண் ராசியிலிருந்து ஆண் ராசி 7 முதல் 12 வரை இருந்தால் நல்லது (8 தவிர). 2 முதல் 6 வரையும், 8ஆம் ராசியும் பொருத்தமில்லை எனப்படுகிறது. இது வம்ச விருத்தியையும் குடும்ப ஒற்றுமையையும் காட்டுகிறது.', '7, 9, 10, 11 = உத்தமம் · 12, ஒரே ராசி = நன்று'],
    adhipathi: ['இருவரின் ராசி அதிபதி கிரகங்களும் நட்பாகவோ ஒரே கிரகமாகவோ இருந்தால் உத்தமம்; சமம் என்றால் மத்திமம்; பகை என்றால் பொருத்தமில்லை. இரு குடும்பங்களுக்கிடையிலான நல்லுறவையும், பொருளாதார நிலையையும் குறிக்கிறது.', 'நட்பு/ஒரே அதிபதி = உத்தமம்'],
    vasiyam: ['ஒவ்வொரு ராசிக்கும் வசியமான ராசிகள் உண்டு (எ.கா. மேஷத்திற்கு சிம்மம், விருச்சிகம்). ஆணின் ராசி பெண் ராசிக்கு வசியமாக இருந்தால் கணவன் மனைவி இடையே அன்பும் ஈர்ப்பும் நிலைக்கும்.', 'ஆண் ராசி பெண்ணுக்கு வசியம் = உத்தமம்'],
    rajju: ['பத்துப் பொருத்தங்களில் மிக முக்கியமானது. நட்சத்திரங்கள் பாதம், தொடை, நாபி, கண்டம், சிரசு என ஐந்து ரஜ்ஜுக்களாகப் பிரிக்கப்பட்டுள்ளன. இருவரும் ஒரே ரஜ்ஜுவில் இருந்தால் பொருத்தமில்லை. மாங்கல்ய பலத்தைக் குறிப்பதால் இது கட்டாயமாகப் பார்க்கப்படுகிறது.', 'வெவ்வேறு ரஜ்ஜு = பொருத்தம் (கட்டாயம்)'],
    vedhai: ['சில நட்சத்திர ஜோடிகள் ஒன்றுக்கொன்று வேதை (தடை) உடையவை – எ.கா. அசுவினி–கேட்டை, ரோகிணி–சுவாதி, மிருகசீரிடம்–சித்திரை–அவிட்டம். இவை சேர்ந்தால் துன்பங்கள் ஏற்படும் என்பது நம்பிக்கை. இதுவும் கட்டாயப் பொருத்தமாகக் கருதப்படுகிறது.', 'வேதை ஜோடி இல்லையெனில் பொருத்தம் (கட்டாயம்)']
  };
  $('#guideGrid').innerHTML = P.ORDER.map(function (k, i) {
    var inf = P.INFO[k];
    return '<article class="g-card"><span class="g-num">' + (i + 1) + '</span><h3>' + inf.ta + (inf.mandatory ? ' <span class="mand">கட்டாயம்</span>' : '') +
      '<small>' + inf.en + ' – ' + inf.aboutEn + '</small></h3><p>' + GUIDE[k][0] + '</p><button type="button" class="g-more">மேலும் படிக்க ▾</button><div class="how">📐 ' + GUIDE[k][1] + '</div></article>';
  }).join('');

  $$('.g-more').forEach(function (b) {
    b.addEventListener('click', function () { var c = b.closest('.g-card'); c.classList.toggle('open'); b.textContent = c.classList.contains('open') ? 'சுருக்கு ▴' : 'மேலும் படிக்க ▾'; });
  });

  // ---------- star table ----------
  var ttWho = $('#ttWho'), ttStar = $('#ttStar'), ttRasi = $('#ttRasi'), ttTable = $('#ttTable');
  starOptions(ttStar, false);
  ttStar.value = 4;
  rasiOptions(ttRasi, 4);
  function drawTable() {
    var s = +ttStar.value, r = +ttRasi.value || P.rasisForStar(s)[0];
    var rows = [];
    P.STARS.forEach(function (o) {
      P.rasisForStar(o.id).forEach(function (orasi) {
        var me = { star: s, rasi: r }, other = { star: o.id, rasi: orasi };
        var res = ttWho.value === 'b' ? P.match(me, other) : P.match(other, me);
        rows.push({ o: o, rasi: orasi, res: res });
      });
    });
    rows.sort(function (a, b) { return (b.res.rajjuOk && b.res.vedhaiOk) - (a.res.rajjuOk && a.res.vedhaiOk) || b.res.score - a.res.score; });
    ttTable.innerHTML = '<thead><tr><th>' + (ttWho.value === 'b' ? 'மணமகன் நட்சத்திரம்' : 'மணமகள் நட்சத்திரம்') + '</th><th>ராசி</th><th>மதிப்பெண்</th><th>பொருத்தம்</th><th>ரஜ்ஜு</th><th>வேதை</th></tr></thead><tbody>' +
      rows.map(function (x) {
        var ok = x.res.rajjuOk && x.res.vedhaiOk;
        return '<tr class="' + (!ok ? 'bad' : (x.res.score >= 75 ? 'great' : '')) + '"><td>' + x.o.ta + ' <small>' + x.o.en + '</small></td><td>' + P.RASIS[x.rasi - 1].ta + '</td>' +
          '<td class="sc"><b>' + x.res.score + '</b><span class="bar" style="width:' + Math.round(x.res.score * 0.6) + 'px"></span></td><td>' + x.res.matched + '/10</td>' +
          '<td class="' + (x.res.rajjuOk ? 'yes' : 'no') + '">' + (x.res.rajjuOk ? '✓' : '✗') + '</td><td class="' + (x.res.vedhaiOk ? 'yes' : 'no') + '">' + (x.res.vedhaiOk ? '✓' : '✗') + '</td></tr>';
      }).join('') + '</tbody>';
  }
  ttStar.addEventListener('change', function () { rasiOptions(ttRasi, ttStar.value); if (!ttRasi.value) ttRasi.value = P.rasisForStar(+ttStar.value)[0]; drawTable(); });
  ttRasi.addEventListener('change', drawTable);
  ttWho.addEventListener('change', drawTable);
  if (!ttRasi.value) ttRasi.value = P.rasisForStar(4)[0];
  drawTable();

  var yr = $('#yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
