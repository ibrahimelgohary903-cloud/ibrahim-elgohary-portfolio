/* Phase 2 layer on the live portfolio app.
   Adds: the Selected work section on Home, a numbered sticky client bar on the market
   and identities pages (in place of the plain one), a "Case study" link on the seven
   clients that have a page, and a 404 panel for an unknown route.
   Nothing the app owns is rewritten: no content.json value is read or cached, no
   router state is forced, no React subtree is replaced. Everything here is additive
   and re-applies itself if the app re-renders. */
(function () {
  'use strict';

  var CASE = {
    rixos: 'work-rixos.html', aftersix: 'work-aftersix.html', ibsar: 'work-ibsar.html',
    bun: 'work-bun.html', cava: 'work-cava.html', fitfood: 'work-fitfood.html', pura: 'work-pura.html'
  };
  var KNOWN = { '': 1, gulf: 1, egypt: 1, identities: 1, partners: 1, about: 1, contact: 1 };
  var WORK_HTML = "<section class=\"pv2-work\" id=\"work\">\n<div class=\"pv2-work-head\"><div>\n<p class=\"ib-kicker\"><span class=\"ib-dot\"></span>Selected work</p>\n<h2 class=\"ib-h2\">Selected <em>work</em></h2>\n<p class=\"pv2-work-sub\">Seven projects, each with its own page: the cover, the role, the sector and one highlight.</p>\n</div></div>\n<div class=\"pv2-grid\">\n<a class=\"pv2-item pv2-a\" href=\"work-azul.html\">\n<span class=\"pv2-shot\"><img src=\"a/p07_1-CWKWWUF3.webp\" alt=\"Azul Diving Club, social post with three divers at the surface\" style=\"object-position:50% 50%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">01</span>\n<span class=\"pv2-cap\"><span><b>Azul Diving Club</b><small>Diving club \u00b7 Gulf market</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-b\" href=\"work-rixos.html\">\n<span class=\"pv2-shot\"><img src=\"a/p06_3-AMXCOSJC.webp\" alt=\"Rixos Obhur Jeddah, campaign visual\" style=\"object-position:50% 50%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">02</span>\n<span class=\"pv2-cap\"><span><b>Rixos Obhur Jeddah</b><small>Hospitality \u00b7 Gulf market</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-c\" href=\"work-aftersix.html\">\n<span class=\"pv2-shot\"><img src=\"a/p08_1-Q24T3JWK.webp\" alt=\"After Six Cafe, campaign visual\" style=\"object-position:50% 50%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">03</span>\n<span class=\"pv2-cap\"><span><b>After Six Cafe</b><small>Caf\u00e9 \u00b7 Gulf market</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-d\" href=\"work-ibsar.html\">\n<span class=\"pv2-shot\"><img src=\"a/p15_3-A4XOVF6L.webp\" alt=\"Ibsar Specialist Center, Arabic social media design\" style=\"object-position:50% 50%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">04</span>\n<span class=\"pv2-cap\"><span><b>Ibsar Specialist Center</b><small>Healthcare \u00b7 Gulf market</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-e\" href=\"work-cava.html\">\n<span class=\"pv2-shot\"><img src=\"a/p31_4-JVNTJYI4.webp\" alt=\"CAVA, social media design\" style=\"object-position:50% 50%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">05</span>\n<span class=\"pv2-cap\"><span><b>CAVA</b><small>Coffee \u00b7 Egyptian market</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-f\" href=\"work-fitfood.html\">\n<span class=\"pv2-shot\"><img src=\"a/257639877_01-QIR357F3.webp\" alt=\"Fit Food, brand identity\" style=\"object-position:50% 45%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">06</span>\n<span class=\"pv2-cap\"><span><b>Fit Food</b><small>Food brand \u00b7 Visual identities</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n<a class=\"pv2-item pv2-g\" href=\"work-pura.html\">\n<span class=\"pv2-shot\"><img src=\"a/248651651_01-WXMS3GHE.webp\" alt=\"Pura, brand identity\" style=\"object-position:50% 42%\" loading=\"lazy\" decoding=\"async\"></span>\n<span class=\"pv2-idx\">07</span>\n<span class=\"pv2-cap\"><span><b>Pura</b><small>Fashion \u00b7 Visual identities</small></span><span class=\"pv2-cs\" aria-hidden=\"true\">\u2192</span></span>\n</a>\n</div>\n</section>";
  var PANEL_HTML = "<div class=\"pv2-404\">\n<p class=\"ib-kicker\"><span class=\"ib-dot\"></span>404</p>\n<h1>This page <em>doesn&rsquo;t exist</em>.</h1>\n<p>The link may be old, or the address has a typo. Every project is one click from here.</p>\n<div class=\"pv2-404-links\">\n<a class=\"pri\" href=\"/\">Back to home</a>\n<a href=\"/#work\">See selected work</a>\n<a href=\"/#/partners\">All partners</a>\n</div>\n</div>";

  function q(sel, root) { return (root || document).querySelector(sel); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* An anchor-only hash (#work, #rixos) is an unknown route to the app's router and
     would render a blank body. Clear it before the app boots and scroll later. */
  var pendingAnchor = null;
  function normalizeHash() {
    var h = location.hash || '';
    if (!h || h.indexOf('#/') === 0) return;
    pendingAnchor = h.slice(1);
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  }
  normalizeHash();

  /* ---- Selected work on Home ---- */
  function ensureWork() {
    var m = q('main.ib-home');
    if (!m || m.querySelector('#work')) return;
    var marq = m.querySelector('.ib-marq') || m.querySelector('.ib-cards');
    var tmp = document.createElement('div');
    tmp.innerHTML = WORK_HTML;
    var sec = tmp.firstElementChild;
    if (!sec) return;
    if (marq && marq.parentNode === m) m.insertBefore(sec, marq);
    else {
      var st = m.querySelector('.ib-stats');
      if (st) st.insertAdjacentElement('afterend', sec); else m.appendChild(sec);
    }
  }

  /* ---- Case study links on the clients that have a page ---- */
  function ensureCaseLinks() {
    var m = q('main.ib-page');
    if (!m) return;
    var secs = m.querySelectorAll('section.ib-client[id]');
    for (var i = 0; i < secs.length; i++) {
      var s = secs[i], href = CASE[s.id];
      if (!href) continue;
      var head = s.querySelector('.ib-client-head');
      if (!head || head.querySelector('.pv2-case-link')) continue;
      var a = document.createElement('a');
      a.className = 'pv2-case-link';
      a.href = href;
      a.innerHTML = 'Case study <span>\u2192</span>';
      head.appendChild(a);
    }
  }

  /* ---- Numbered sticky client bar ---- */
  var scrollBound = false;
  function ensureJump() {
    var m = q('main.ib-page');
    if (!m) return;
    var secs = m.querySelectorAll('section.ib-client[id]');
    var bar = m.querySelector('.pv2-jump');
    if (secs.length < 3) { if (bar) bar.remove(); return; }

    var idx = m.querySelector('.ib-index');
    if (idx) idx.style.display = 'none';

    if (!bar) {
      bar = document.createElement('div');
      bar.className = 'pv2-jump';
      bar.setAttribute('role', 'navigation');
      bar.setAttribute('aria-label', 'Jump to a client');
    }
    var sig = [];
    for (var i = 0; i < secs.length; i++) sig.push(secs[i].id);
    sig = sig.join('|');
    if (bar.getAttribute('data-sig') !== sig) {
      var out = '';
      for (var k = 0; k < secs.length; k++) {
        var s = secs[k], lg = s.querySelector('.ib-logo'), num = s.querySelector('.ib-num');
        var name = (lg && lg.alt) || s.id;
        var n = ((num && num.textContent) || '').trim() || ('0' + (k + 1)).slice(-2);
        out += '<a href="#' + esc(s.id) + '" data-t="' + esc(s.id) + '"><i>' + esc(n) + '</i> ' + esc(name) + '</a>';
      }
      bar.innerHTML = out;
      bar.setAttribute('data-sig', sig);
    }
    if (!bar.parentNode) {
      var head = m.querySelector('.ib-pagehead');
      var ref = (idx && idx.parentNode === m) ? idx : (head ? head.nextSibling : m.firstChild);
      m.insertBefore(bar, ref || null);
    }
    if (!bar.getAttribute('data-bound')) {
      bar.setAttribute('data-bound', '1');
      bar.addEventListener('click', function (e) {
        var a = e.target && e.target.closest ? e.target.closest('a[data-t]') : null;
        if (!a) return;
        var t = document.getElementById(a.getAttribute('data-t'));
        if (!t) return;
        e.preventDefault();
        var off = (bar.getBoundingClientRect().height || 60) + 96;
        window.scrollTo({ top: Math.max(0, t.getBoundingClientRect().top + window.scrollY - off + 8), behavior: 'smooth' });
        try { a.focus({ preventScroll: true }); } catch (err) {}
      });
    }
    if (!scrollBound) {
      scrollBound = true;
      var tick = false;
      window.addEventListener('scroll', function () {
        if (tick) return;
        tick = true;
        requestAnimationFrame(function () {
          tick = false;
          var b = document.querySelector('.pv2-jump');
          if (!b) return;
          var links = b.querySelectorAll('a');
          var off = (b.getBoundingClientRect().height || 60) + 96;
          var y = window.scrollY + off + 12, active = 0;
          for (var i2 = 0; i2 < links.length; i2++) {
            var t2 = document.getElementById(links[i2].getAttribute('data-t'));
            if (t2 && t2.getBoundingClientRect().top + window.scrollY <= y) active = i2;
          }
          for (var j2 = 0; j2 < links.length; j2++) links[j2].classList.toggle('is-active', j2 === active);
          var a2 = links[active];
          if (a2 && b.scrollWidth > b.clientWidth + 4) {
            var r = a2.getBoundingClientRect(), br = b.getBoundingClientRect();
            if (r.left < br.left + 10 || r.right > br.right - 10) {
              b.scrollLeft += (r.left - br.left) - (br.width - r.width) / 2;
            }
          }
        });
      }, { passive: true });
    }
  }

  /* ---- Unknown route: the app renders an empty page, show the 404 panel ---- */
  function ensure404() {
    var h = location.hash || '';
    var root = document.getElementById('root');
    if (!root) return;
    var existing = root.querySelector('.pv2-404-wrap');
    var isUnknown = false;
    if (h.indexOf('#/') === 0) {
      var r = h.slice(2).split(/[?\/]/)[0].replace(/\.html$/, '').toLowerCase();
      isUnknown = !Object.prototype.hasOwnProperty.call(KNOWN, r);
    }
    var hasMain = !!root.querySelector('main');
    if (!isUnknown || hasMain) { if (existing) existing.remove(); return; }
    if (existing) return;
    var wrap = document.createElement('div');
    wrap.className = 'pv2-404-wrap';
    wrap.innerHTML = PANEL_HTML;
    var shell = root.querySelector('.ib-root') || root;
    var foot = shell.querySelector('footer');
    if (foot) shell.insertBefore(wrap, foot); else shell.appendChild(wrap);
  }

  /* ---- an anchor hash the app reads as an unknown route: send it back home ---- */
  var recoveries = 0;
  function ensureHome() {
    if (!pendingAnchor || recoveries > 2) return;
    var root = document.getElementById('root');
    if (!root || !root.querySelector('.ib-root')) return;
    if (root.querySelector('main') || root.querySelector('.pv2-404-wrap')) return;
    recoveries++;
    location.hash = '#/';
  }

  /* ---- anchor scrolling (#work). The app paints in stages, so re-apply for a moment. ---- */
  var anchorUntil = 0;
  function ensureAnchor() {
    if (!pendingAnchor) return;
    if (!anchorUntil) anchorUntil = Date.now() + 2600;
    var el = document.getElementById(pendingAnchor);
    if (el) {
      var bar = q('.pv2-jump');
      var off = (bar ? bar.getBoundingClientRect().height : 0) + 96;
      window.scrollTo({ top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - off + 8), behavior: 'auto' });
    }
    if (Date.now() > anchorUntil) { pendingAnchor = null; anchorUntil = 0; }
    else setTimeout(schedule, 350);
  }

  var queued = false;
  function pass() {
    queued = false;
    try { ensureWork(); ensureCaseLinks(); ensureJump(); ensure404(); ensureHome(); ensureAnchor(); } catch (e) {}
  }
  function schedule() {
    if (queued) return;
    queued = true;
    requestAnimationFrame(pass);
  }

  function start() {
    pass();
    try {
      new MutationObserver(schedule).observe(document.documentElement, { childList: true, subtree: true });
    } catch (e) {}
    window.addEventListener('hashchange', function () {
      normalizeHash();
      setTimeout(schedule, 30);
      setTimeout(schedule, 300);
    });
    setTimeout(schedule, 400);
    setTimeout(schedule, 1200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})();
