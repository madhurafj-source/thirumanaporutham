/*!
 * Loads config/site-config.json (edited from /admin) and injects:
 *  - Google Analytics 4 (gtag.js) from a Measurement ID
 *  - Google AdSense auto/head script from a Publisher ID
 *  - Meta Pixel from a Pixel ID
 *  - Any custom <head> scripts
 *  - Ad units into <div data-place="..."> placeholders (lazy loaded, space reserved)
 * Add ?adslots=1 to any page URL to see where each ad slot sits.
 */
(function () {
  'use strict';
  var me = document.currentScript;
  var BASE = me ? me.src.replace(/assets\/js\/site-config\.js.*$/, '') : '/';
  var params = new URLSearchParams(location.search);
  var previewSlots = params.has('adslots');
  var noAds = params.has('noads');

  window.SiteConfig = { ready: null, track: track, config: null };

  // Analytics event helper – safe to call even if GA/Pixel are not configured
  function track(name, data) {
    try { if (window.gtag) window.gtag('event', name, data || {}); } catch (e) {}
    try { if (window.fbq) window.fbq('trackCustom', name, data || {}); } catch (e) {}
  }

  function addScript(src, attrs) {
    var s = document.createElement('script');
    s.async = true; s.src = src;
    Object.keys(attrs || {}).forEach(function (k) { s.setAttribute(k, attrs[k]); });
    document.head.appendChild(s);
    return s;
  }

  // Insert HTML and make any <script> tags inside actually run
  function injectHTML(target, html) {
    var tpl = document.createElement('div');
    tpl.innerHTML = html;
    Array.prototype.slice.call(tpl.childNodes).forEach(function (node) {
      if (node.nodeName === 'SCRIPT') {
        target.appendChild(cloneScript(node));
      } else {
        if (node.querySelectorAll) {
          Array.prototype.slice.call(node.querySelectorAll('script')).forEach(function (old) {
            old.parentNode.replaceChild(cloneScript(old), old);
          });
        }
        target.appendChild(node);
      }
    });
  }
  function cloneScript(old) {
    var s = document.createElement('script');
    Array.prototype.slice.call(old.attributes).forEach(function (a) { s.setAttribute(a.name, a.value); });
    s.text = old.text;
    return s;
  }

  function setupGA(id) {
    if (!/^G-[A-Z0-9]+$/i.test(id)) return;
    addScript('https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id));
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () { window.dataLayer.push(arguments); };
    window.gtag('js', new Date());
    window.gtag('config', id, { anonymize_ip: true });
  }

  function setupAdsense(pub) {
    if (!/^ca-pub-\d+$/.test(pub)) return;
    addScript('https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=' + pub, { crossorigin: 'anonymous' });
  }

  function setupPixel(id) {
    if (!/^\d+$/.test(id)) return;
    /* eslint-disable */
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    /* eslint-enable */
    window.fbq('init', id);
    window.fbq('track', 'PageView');
  }

  function deviceOK(showOn) {
    var mobile = window.matchMedia('(max-width: 760px)').matches;
    if (showOn === 'mobile') return mobile;
    if (showOn === 'desktop') return !mobile;
    return true;
  }

  function fillSlot(el, slot, cfg) {
    if (el.dataset.filled) return;
    el.dataset.filled = '1';
    var code = slot.code || '';
    // Shortcut: AdSense unit by slot id
    if (!code && slot.adsenseSlot && cfg.adsense && cfg.adsense.publisherId) {
      code = '<ins class="adsbygoogle" style="display:block" data-ad-client="' + cfg.adsense.publisherId +
        '" data-ad-slot="' + slot.adsenseSlot + '" data-ad-format="auto" data-full-width-responsive="true"></ins>' +
        '<script>(adsbygoogle=window.adsbygoogle||[]).push({});<\/script>';
    }
    if (!code) { el.remove(); return; }
    el.classList.add('ad-live');
    var label = document.createElement('div');
    label.className = 'ad-label';
    label.textContent = 'விளம்பரம் · Advertisement';
    el.appendChild(label);
    var box = document.createElement('div');
    box.className = 'ad-box';
    el.appendChild(box);
    injectHTML(box, code);
  }

  function setupSlots(cfg) {
    var nodes = Array.prototype.slice.call(document.querySelectorAll('[data-place]'));
    if (previewSlots) {
      nodes.forEach(function (el) {
        el.classList.add('ad-preview');
        el.textContent = 'AD SLOT: ' + el.dataset.place;
      });
      return;
    }
    var slots = (cfg.ads && cfg.ads.slots) || {};
    var enabled = cfg.ads && cfg.ads.enabled && !noAds;
    var io = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { io.unobserve(en.target); fillSlot(en.target, en.target._slot, cfg); }
      });
    }, { rootMargin: '300px 0px' }) : null;

    nodes.forEach(function (el) {
      var slot = slots[el.dataset.place];
      if (!enabled || !slot || !slot.enabled || !deviceOK(slot.showOn) || (!slot.code && !slot.adsenseSlot)) {
        el.remove();
        return;
      }
      if (el.hasAttribute('data-place-deferred')) return; // filled later (e.g. after result shows)
      el._slot = slot;
      if (io && cfg.ads.lazyLoad !== false) io.observe(el); else fillSlot(el, slot, cfg);
    });
  }

  // Used by app.js to fill the result slot once the result is visible
  window.SiteConfig.fillDeferred = function (name) {
    var cfg = window.SiteConfig.config;
    var el = document.querySelector('[data-place="' + name + '"]');
    if (!cfg || !el || previewSlots) return;
    var slot = cfg.ads && cfg.ads.slots && cfg.ads.slots[name];
    if (cfg.ads.enabled && !noAds && slot && slot.enabled && deviceOK(slot.showOn)) fillSlot(el, slot, cfg);
  };

  function applyAnnouncement(cfg) {
    var a = cfg.site && cfg.site.announcement;
    var bar = document.getElementById('announce');
    if (bar && a && a.enabled && a.text) { bar.textContent = a.text; bar.hidden = false; }
  }


  // Mobile menu: adds a ☰ button that opens the existing top menu on small screens
  function setupMenu() {
    var nav = document.querySelector('.site-head .nav'), row = document.querySelector('.site-head .head-row');
    if (!nav || !row || row.querySelector('.menu-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'menu-btn'; btn.setAttribute('aria-label', 'மெனு'); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<span></span><span></span><span></span>';
    row.appendChild(btn);
    var close = function () { nav.classList.remove('open'); btn.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var open = !nav.classList.contains('open');
      nav.classList.toggle('open', open); btn.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open));
    });
    nav.addEventListener('click', function (e) { if (e.target.tagName === 'A') close(); });
    document.addEventListener('click', function (e) { if (!nav.contains(e.target)) close(); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', setupMenu); else setupMenu();


  // ---------- Installable app (PWA) ----------
  var installEvt = null;
  var standalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  var isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  if ('serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('/sw.js').catch(function () {}); });
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); installEvt = e; });
  window.addEventListener('appinstalled', function () { track('app_installed'); });
  if (standalone) { document.documentElement.classList.add('is-app'); track('app_open'); }

  // Fills <div id="installSlot"> (shown under a result) with an install offer, at most once every 10 days
  window.SiteConfig.offerInstall = function () {
    var slot = document.getElementById('installSlot');
    if (!slot || standalone) return;
    var last = 0; try { last = +localStorage.getItem('pwa_offer') || 0; } catch (e) {}
    if (Date.now() - last < 10 * 86400000) return;
    var html;
    if (installEvt) html = '<span>📲 இந்தத் தளத்தை உங்கள் மொபைலில் <b>App-ஆக</b> வைத்துக்கொள்ளுங்கள்</span><button type="button" class="inst-go">நிறுவு</button>';
    else if (isIOS) html = '<span>📲 <b>App-ஆகச் சேர்க்க:</b> கீழே உள்ள <b>Share</b> <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" style="vertical-align:-3px"><path d="M12 3v12M7 8l5-5 5 5M5 13v6h14v-6"/></svg> → <b>Add to Home Screen</b></span>';
    else return;
    slot.innerHTML = '<div class="install-offer">' + html + '<button type="button" class="inst-x" aria-label="மூடு">✕</button></div>';
    var remember = function () { try { localStorage.setItem('pwa_offer', String(Date.now())); } catch (e) {} };
    slot.querySelector('.inst-x').addEventListener('click', function () { remember(); slot.innerHTML = ''; });
    var go = slot.querySelector('.inst-go');
    if (go) go.addEventListener('click', function () {
      remember(); installEvt.prompt();
      installEvt.userChoice.then(function (c) { track('install_prompt', { outcome: c.outcome }); installEvt = null; slot.innerHTML = ''; });
    });
    track('install_offer_shown', { ios: isIOS });
  };


  // where this visit came from (read at page load, before any script tidies the URL); kept for the tab session
  var LANDING_SRC = (function () {
    var v = '';
    try { v = sessionStorage.getItem('mp_src') || ''; } catch (e) {}
    if (!v) {
      var q = new URLSearchParams(location.search), ref = '';
      try { ref = document.referrer ? new URL(document.referrer).hostname : ''; } catch (e) {}
      if (ref === location.hostname) ref = '';
      v = q.get('utm_source') || (q.get('fbclid') ? 'facebook' : '') || ref || 'direct';
      try { sessionStorage.setItem('mp_src', v); } catch (e) {}
    }
    return v;
  })();

  // ---------- Optional visitor location (only with the visitor's consent) ----------
  // Shown as a card; nothing is sent unless the visitor taps "share" AND allows the browser prompt.
  window.SiteConfig.offerLocation = function (slot, opts) {
    opts = opts || {};
    var cfg = window.SiteConfig.config || {}, L = cfg.location || {};
    if (!slot || !L.enabled || !L.endpoint || !('geolocation' in navigator)) return;
    if (!(location.protocol === 'https:' || location.hostname === 'localhost')) return;
    var last = 0; try { last = +localStorage.getItem('loc_asked') || 0; } catch (e) {}
    if (Date.now() - last < 60 * 86400000) return;
    slot.innerHTML = '<div class="loc-offer"><p>📍 <b>உங்கள் இருப்பிடத்தைப் பகிர விருப்பமா?</b> ' + (opts.benefit ? opts.benefit + ' ' : '') +
      'எந்தெந்தப் பகுதிகளிலிருந்து மக்கள் எங்கள் தளத்தைப் பயன்படுத்துகிறார்கள் என்று அறிய மட்டுமே (சுமார் 100 மீ அளவு). பெயர், நட்சத்திரம் போன்ற எதுவும் சேமிக்கப்படாது. ' +
      '<a href="/privacy.html#location" target="_blank">விவரம்</a></p><div class="loc-btns"><button type="button" class="loc-yes">சரி, பகிர்கிறேன்</button><button type="button" class="loc-no">வேண்டாம்</button></div></div>';
    var remember = function () { try { localStorage.setItem('loc_asked', String(Date.now())); } catch (e) {} };
    track('location_offer_shown');
    slot.querySelector('.loc-no').addEventListener('click', function () { remember(); slot.innerHTML = ''; track('location_declined'); });
    slot.querySelector('.loc-yes').addEventListener('click', function () {
      remember();
      slot.querySelector('.loc-btns').innerHTML = '<span>⏳ …</span>';
      navigator.geolocation.getCurrentPosition(function (pos) {
        var c = pos.coords, vid = '';
        try { vid = localStorage.getItem('mp_vid') || ''; if (!vid) { vid = Math.random().toString(36).slice(2, 12); localStorage.setItem('mp_vid', vid); } } catch (e) {}
        var src = LANDING_SRC;
        var body = { lat: c.latitude, lon: c.longitude, acc: c.accuracy, page: location.pathname, src: src,
          device: window.matchMedia('(max-width: 760px)').matches ? 'mobile' : 'desktop', vid: vid };
        fetch(L.endpoint, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(body) }).catch(function () {});
        track('location_shared');
        slot.innerHTML = '<div class="loc-offer loc-done">🙏 நன்றி! ' + (opts.thanks || '') + '</div>';
        if (opts.onCoords) opts.onCoords(c.latitude, c.longitude);
        setTimeout(function () { slot.innerHTML = ''; }, 6000);
      }, function () {
        track('location_declined', { by: 'browser' });
        slot.innerHTML = '';
      }, { enableHighAccuracy: false, timeout: 15000, maximumAge: 600000 });
    });
  };

  // Cache-bust every 5 minutes so admin changes appear quickly
  var v = Math.floor(Date.now() / 300000);
  window.SiteConfig.ready = fetch(BASE + 'config/site-config.json?v=' + v)
    .then(function (r) { return r.ok ? r.json() : {}; })
    .catch(function () { return {}; })
    .then(function (cfg) {
      window.SiteConfig.config = cfg;
      var an = cfg.analytics || {};
      if (an.ga4Id) setupGA(an.ga4Id.trim());
      if (an.metaPixelId) setupPixel(an.metaPixelId.trim());
      if (cfg.ads && cfg.ads.enabled && !noAds && cfg.adsense && cfg.adsense.publisherId && cfg.adsense.autoScript !== false) {
        setupAdsense(cfg.adsense.publisherId.trim());
      }
      (cfg.headScripts || []).forEach(function (h) { if (h.enabled && h.code) injectHTML(document.head, h.code); });
      var run = function () { setupSlots(cfg); applyAnnouncement(cfg); };
      if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run); else run();
      return cfg;
    });
})();
