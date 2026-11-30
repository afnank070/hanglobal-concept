(function () {
  'use strict';

  var html = document.documentElement;
  var forced = html.classList.contains('force-motion');
  var reduced = !forced && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---------- Navigation ---------- */
  (function nav() {
    var burger = $('.burger');
    var panel = $('#mpanel');
    if (!burger || !panel) return;
    function setOpen(open) {
      panel.hidden = !open;
      burger.setAttribute('aria-expanded', open ? 'true' : 'false');
      burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }
    burger.addEventListener('click', function () { setOpen(panel.hidden); });
    $$('a', panel).forEach(function (a) { a.addEventListener('click', function () { setOpen(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setOpen(false); });
    window.addEventListener('resize', function () { if (window.innerWidth > 960) setOpen(false); });

    // highlight the link for the section in view
    var links = $$('.navlinks a');
    var map = {};
    links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (en.isIntersecting && map[en.target.id]) {
            links.forEach(function (l) { l.classList.remove('active'); });
            map[en.target.id].classList.add('active');
          }
        });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(map).forEach(function (id) { var el = document.getElementById(id); if (el) io.observe(el); });
    }

    // reading progress
    var bar = $('.progress i');
    var ticking = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var p = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
      if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  })();


  /* ---------- Work filter ---------- */
  (function filter() {
    var btns = $$('.fbtn');
    var cards = $$('#wgrid .work');
    var groups = $$('#wgrid .wgroup');
    if (!btns.length) return;
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-filter');
        btns.forEach(function (x) { x.classList.toggle('on', x === b); x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
        cards.forEach(function (c) {
          var show = f === 'all' || c.getAttribute('data-cat') === f;
          c.hidden = !show;
          if (show) { c.style.opacity = 1; c.style.transform = ''; }
        });
        groups.forEach(function (g) { g.hidden = f !== 'all'; });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      });
    });
  })();

  /* ---------- Contact form validation ---------- */
  (function contactForm() {
    var f = $('#cform'), note = $('#cf-note');
    if (!f) return;
    var trap = $('input[name="ref_code_x7"]', f);

    // Success state. It is shown only after a real send succeeds. The form does not
    // send anything yet, so nothing calls this and the panel stays hidden.
    function showSuccess() {
      var ok = $('#cf-success');
      if (!ok) return;
      f.hidden = true;
      ok.hidden = false;
      ok.focus();
    }

    f.addEventListener('submit', function (e) {
      e.preventDefault();
      // Spam trap: if the hidden field is filled in, do nothing and show nothing.
      if (trap && trap.value) return;
      if (window.hgTrack) window.hgTrack('form_submit_attempt', { form: 'inquiry' });
      var bad = 0;
      $$('[required]', f).forEach(function (i) {
        var ok = i.value.trim() && (i.type !== 'email' || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(i.value));
        i.setAttribute('aria-invalid', ok ? 'false' : 'true');
        if (!ok) bad++;
      });
      note.textContent = bad ? 'Please fill in your name and a valid work email.' : '';
      if (!bad && window.hgTrack) window.hgTrack('form_submission', { form: 'inquiry' });
    });
  })();


  /* ---------- Before/after bars ---------- */
  (function bars() {
    var els = $$('.ba');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('go'); }); return; }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('go'); io.unobserve(x.target); } });
    }, { threshold: 0.4 });
    els.forEach(function (e) { io.observe(e); });
  })();

  /* ---------- Hero console (typing, counter, leads) ---------- */
  (function consoleDemo() {
    var typed = $('#typed'), count = $('#count'), status = $('#status');
    var leads = $$('.c-leads li');
    if (!typed || !count || !status) return;
    var prompt = 'Read a new request, update the system, trigger the next step.';
    if (reduced) {
      typed.textContent = prompt;
      count.textContent = '128';
      status.textContent = 'Task complete';
      leads.forEach(function (l) { l.classList.add('on'); });
      return;
    }
    var hero = $('.hero');
    var visible = true;
    if ('IntersectionObserver' in window && hero) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }).observe(hero);
    }
    var tick = 0, L = 150;
    setInterval(function () {
      if (!visible || document.hidden) return;
      tick = (tick + 1) % L;
      var t = tick;
      typed.textContent = prompt.slice(0, Math.min(prompt.length, Math.floor(t * 0.9)));
      var prog = Math.max(0, Math.min(1, (t - 55) / 40));
      count.textContent = String(Math.round(prog * 128));
      status.textContent = t < 50 ? 'Reading task' : t < 130 ? 'Agent running' : 'Task complete';
      var at = [62, 74, 86];
      leads.forEach(function (l, i) { l.classList.toggle('on', t >= at[i]); });
    }, 110);
  })();

  /* ---------- Hero network canvas ---------- */
  (function network() {
    var c = $('#net');
    var hero = $('.hero');
    if (!c || !hero || reduced) return;
    var ctx = c.getContext('2d');
    var w = 0, h = 0, dpr = 1, nodes = [], raf = null, visible = true;
    var mouse = { x: -9999, y: -9999, on: false };

    function size() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = c.getBoundingClientRect();
      w = r.width; h = r.height;
      c.width = Math.round(w * dpr); c.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var n = Math.round(Math.min(72, Math.max(24, w / 22)));
      nodes = [];
      for (var i = 0; i < n; i++) {
        nodes.push({ x: Math.random() * w, y: Math.random() * h, vx: (Math.random() - 0.5) * 0.3, vy: (Math.random() - 0.5) * 0.3, r: Math.random() * 1.6 + 0.8 });
      }
    }

    function frame() {
      if (!visible || document.hidden) { raf = null; return; }
      ctx.clearRect(0, 0, w, h);
      var maxD = Math.min(150, Math.max(90, w / 8));
      var i, j, a, b, dx, dy, d, al;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        a.x += a.vx; a.y += a.vy;
        if (a.x < -10) a.x = w + 10; else if (a.x > w + 10) a.x = -10;
        if (a.y < -10) a.y = h + 10; else if (a.y > h + 10) a.y = -10;
        if (mouse.on) {
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 190) { a.x += dx * 0.0035; a.y += dy * 0.0035; }
        }
      }
      ctx.lineWidth = 1;
      for (i = 0; i < nodes.length; i++) {
        a = nodes[i];
        for (j = i + 1; j < nodes.length; j++) {
          b = nodes[j];
          dx = a.x - b.x; dy = a.y - b.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < maxD) {
            al = (1 - d / maxD) * 0.22;
            ctx.strokeStyle = 'rgba(13,229,158,' + al.toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
          }
        }
        if (mouse.on) {
          dx = mouse.x - a.x; dy = mouse.y - a.y; d = Math.sqrt(dx * dx + dy * dy);
          if (d < 190) {
            al = (1 - d / 190) * 0.55;
            ctx.strokeStyle = 'rgba(13,229,158,' + al.toFixed(3) + ')';
            ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
          }
        }
        ctx.fillStyle = 'rgba(160,255,222,0.75)';
        ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, 6.2832); ctx.fill();
      }
      raf = requestAnimationFrame(frame);
    }
    function start() { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); }

    size();
    var rt;
    window.addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(size, 200); });
    hero.addEventListener('pointermove', function (e) {
      var r = c.getBoundingClientRect();
      mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top; mouse.on = e.pointerType !== 'touch';
    });
    hero.addEventListener('pointerleave', function () { mouse.on = false; });
    document.addEventListener('visibilitychange', start);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (e) { visible = e[0].isIntersecting; start(); }).observe(hero);
    }
    start();
  })();

  /* ---------- Estimate calculator ---------- */
  (function calculator() {
    var leads = $('#leads'), mins = $('#mins'), share = $('#share');
    if (!leads || !mins || !share) return;
    var oL = $('#o-leads'), oM = $('#o-mins'), oS = $('#o-share'), hrs = $('#hours'), days = $('#days');
    function fill(el) {
      var p = (el.value - el.min) / (el.max - el.min) * 100;
      el.style.setProperty('--fill', p + '%');
    }
    function calc() {
      var l = Number(leads.value), m = Number(mins.value), s = Number(share.value) / 100;
      var hours = l * 52 / 12 * m / 60 * s;
      oL.textContent = l; oM.textContent = m + ' min'; oS.textContent = Math.round(s * 100) + '%';
      hrs.textContent = String(Math.round(hours));
      days.textContent = 'About ' + (Math.round(hours / 8 * 10) / 10) + ' working days a month, counted as 8-hour days.';
      [leads, mins, share].forEach(fill);
    }
    [leads, mins, share].forEach(function (el) { el.addEventListener('input', calc); });
    calc();
  })();

  /* ---------- Cookie notice, analytics and tracking points ----------
     ANALYTICS_ID is the only analytics setting on the site. Leave it empty:
     then no analytics script loads and tracking only logs to the console.
     Nothing loads and no cookies are set until the visitor clicks Accept.
     Decline keeps analytics off. */
  var ANALYTICS_ID = '';
  (function analytics() {
    var KEY = 'hg-consent';
    var choice = null;
    try { choice = window.localStorage.getItem(KEY); } catch (err) { choice = null; }
    var banner = null;

    function loadAnalytics() {
      if (!ANALYTICS_ID || window.gtag) return;
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag('js', new Date());
      window.gtag('config', ANALYTICS_ID);
      var s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(ANALYTICS_ID);
      document.head.appendChild(s);
    }

    // One function for every tracking point. Does nothing unless the visitor accepted.
    function track(name, params) {
      if (choice !== 'accepted') return;
      if (!ANALYTICS_ID) {
        if (window.console) console.info('[track]', name, params || {});
        return;
      }
      if (window.gtag) window.gtag('event', name, params || {});
    }
    window.hgTrack = track;

    // Removes any analytics cookies left by an earlier Accept (names starting with _ga)
    function clearAnalyticsCookies() {
      document.cookie.split(';').forEach(function (c) {
        var name = c.split('=')[0].trim();
        if (name.indexOf('_ga') === 0) document.cookie = name + '=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/';
      });
    }

    // While the strip is open, add page padding equal to its height so the end of the page can scroll above it.
    // Also sets scroll-padding so focused fields and links are scrolled above the strip, not under it.
    function fitPage() {
      if (!banner) return;
      var h = banner.hidden ? '' : banner.offsetHeight + 'px';
      document.body.style.paddingBottom = h;
      document.documentElement.style.scrollPaddingBottom = h;
    }

    function setChoice(value) {
      choice = value;
      try { window.localStorage.setItem(KEY, value); } catch (err) { /* storage blocked: choice applies to this page only */ }
      if (banner) banner.hidden = true;
      fitPage();
      if (value === 'accepted') loadAnalytics();
      if (value === 'declined') {
        clearAnalyticsCookies();
        // Analytics already loaded on this page: reload so it is removed completely.
        if (window.gtag) { window.location.reload(); return; }
      }
    }

    // Reopens the banner so the visitor can change the choice.
    function openBanner() {
      if (!banner) buildBanner();
      banner.hidden = false;
      fitPage();
    }

    // Footer link, added only when an analytics ID is set.
    function addSettingsLink() {
      var host = document.querySelector('footer.foot .legal') || document.querySelector('footer.foot');
      if (!host) return;
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'cookie-settings';
      b.textContent = 'Cookie settings';
      b.addEventListener('click', openBanner);
      host.appendChild(b);
    }

    function buildBanner() {
      banner = document.createElement('section');
      banner.className = 'consent';
      banner.setAttribute('aria-label', 'Cookie choices');
      banner.innerHTML =
        '<p>We would like to use analytics cookies to understand how this site is used. ' +
        'Choose Accept or Decline. Your choice is stored in this browser.</p>' +
        '<div class="consent-btns">' +
        '<button type="button" class="btn btn-neon btn-sm" data-consent="accepted">Accept</button>' +
        '<button type="button" class="btn btn-ghost btn-sm" data-consent="declined">Decline</button>' +
        '</div>';
      banner.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('[data-consent]') : null;
        if (b) setChoice(b.getAttribute('data-consent'));
      });
      document.body.appendChild(banner);
      fitPage();
      window.addEventListener('resize', fitPage);
    }

    if (choice === 'accepted') loadAnalytics();
    if (choice === 'declined') clearAnalyticsCookies();
    // No banner until an analytics ID is set: with an empty ID there is nothing to consent to.
    if (ANALYTICS_ID && choice !== 'accepted' && choice !== 'declined') buildBanner();
    if (ANALYTICS_ID) addSettingsLink();

    // Page visits: <body data-view="services"> or <body data-view="work">
    var view = document.body && document.body.getAttribute('data-view');
    if (view) track('page_view', { page: view });

    // Homepage scroll progress: <body data-scroll-track>
    if (document.body && document.body.hasAttribute('data-scroll-track')) {
      var marks = [25, 50, 75, 100], done = {};
      var onScroll = function () {
        if (choice !== 'accepted') return;
        var max = document.documentElement.scrollHeight - window.innerHeight;
        var p = max > 0 ? Math.round(window.scrollY / max * 100) : 100;
        marks.forEach(function (m) {
          if (p >= m && !done[m]) { done[m] = true; track('scroll_progress', { percent: m }); }
        });
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }

    // Keyboard focus on a field or link partly under the open strip: scroll it to the middle of the page.
    document.addEventListener('focusin', function (e) {
      if (!banner || banner.hidden || banner.contains(e.target) || !e.target.getBoundingClientRect) return;
      var r = e.target.getBoundingClientRect(), s = banner.getBoundingClientRect();
      if (r.bottom > s.top && r.top < s.bottom) e.target.scrollIntoView({ block: 'center' });
    });

    // Clicks: any element with data-track="event_name" and optional data-* values
    document.addEventListener('click', function (e) {
      var el = e.target.closest ? e.target.closest('[data-track]') : null;
      if (!el) return;
      var params = {};
      Array.prototype.forEach.call(el.attributes, function (a) {
        if (a.name.indexOf('data-') === 0 && a.name !== 'data-track' && a.name.indexOf('data-track') !== 0) {
          params[a.name.slice(5)] = a.value;
        }
      });
      track(el.getAttribute('data-track'), params);
    });

    // First input on a tool, e.g. <form data-track-input="calculator_use">; once per page view
    document.addEventListener('input', function (e) {
      var el = e.target.closest ? e.target.closest('[data-track-input]') : null;
      if (!el || choice !== 'accepted' || el.hasAttribute('data-tracked')) return;
      el.setAttribute('data-tracked', '1');
      track(el.getAttribute('data-track-input'), {});
    });
  })();


  /* ---------- Pointer effects (mouse only) ---------- */
  if (finePointer) {
    $$('.ind').forEach(function (el) {
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
        el.style.setProperty('--my', (e.clientY - r.top) + 'px');
      });
    });
    if (!reduced) {
      $$('.work').forEach(function (el) {
        el.addEventListener('pointermove', function (e) {
          var r = el.getBoundingClientRect();
          var px = (e.clientX - r.left) / r.width - 0.5;
          var py = (e.clientY - r.top) / r.height - 0.5;
          el.style.setProperty('--ry', (px * 6).toFixed(2) + 'deg');
          el.style.setProperty('--rx', (-py * 6).toFixed(2) + 'deg');
        });
        el.addEventListener('pointerleave', function () {
          el.style.setProperty('--ry', '0deg'); el.style.setProperty('--rx', '0deg');
        });
      });
    }
  }

  /* ---------- GSAP-powered motion ---------- */
  if (!window.gsap || !window.ScrollTrigger) {
    html.classList.remove('anim');
    return;
  }
  var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  // magnetic buttons
  if (finePointer && !reduced) {
    $$('.mag').forEach(function (el) {
      var qx = gsap.quickTo(el, 'x', { duration: 0.5, ease: 'power3.out' });
      var qy = gsap.quickTo(el, 'y', { duration: 0.5, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        qx((e.clientX - (r.left + r.width / 2)) * 0.25);
        qy((e.clientY - (r.top + r.height / 2)) * 0.35);
      });
      el.addEventListener('pointerleave', function () { qx(0); qy(0); });
    });
  }

  if (!reduced) {
    // reveal on scroll
    ScrollTrigger.batch('.rv', {
      start: 'top 90%',
      once: true,
      onEnter: function (els) {
        gsap.to(els, { opacity: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, overwrite: true });
      }
    });

    // count-up numbers
    $$('[data-count]').forEach(function (el) {
      var target = Number(el.getAttribute('data-count'));
      var suffix = el.getAttribute('data-suffix') || '';
      var o = { v: 0 };
      ScrollTrigger.create({
        trigger: el, start: 'top 90%', once: true,
        onEnter: function () {
          gsap.to(o, { v: target, duration: 1.6, ease: 'power2.out', onUpdate: function () { el.textContent = Math.round(o.v) + suffix; } });
        }
      });
      el.textContent = '0' + suffix;
    });

    // process line fills as you scroll
    var steps = $('#steps');
    if (steps) {
      var stepEls = $$('.step', steps);
      ScrollTrigger.create({
        trigger: steps, start: 'top 80%', end: 'bottom 65%', scrub: true,
        onUpdate: function (self) {
          steps.style.setProperty('--p', self.progress.toFixed(3));
          stepEls.forEach(function (s, i) { s.classList.toggle('on', self.progress >= i / stepEls.length - 0.001); });
        }
      });
    }
  } else {
    $$('.step').forEach(function (s) { s.classList.add('on'); });
  }

  ScrollTrigger.config({ ignoreMobileResize: true });
  var mm = gsap.matchMedia();

  // stacked service cards shrink slightly as the next one covers them
  mm.add(reduced ? '(max-width: 0px)' : '(min-width: 0px)', function () {
    var cards = $$('.stack .card');
    cards.forEach(function (card, i) {
      var next = cards[i + 1];
      if (!next) return;
      gsap.to(card, {
        scale: 0.94, ease: 'none',
        scrollTrigger: { trigger: next, start: 'top 82%', end: 'top 22%', scrub: true }
      });
    });
  });

  // the pinned "follow one lead" story
  function journey(mobile) { return function () {
    var section = $('.journey');
    var panels = $$('.panel');
    var stepEls = $$('.j-steps li');
    var meter = $('.j-meter i');
    var n = panels.length;
    if (!section || !n) return;

    html.classList.add('js-pin');
    if (mobile) html.classList.add('js-pin-m');
    var now = $('.j-now');

    gsap.set(panels, { yPercent: -50, autoAlpha: 0, y: 50, scale: 0.96 });
    gsap.set(panels[0], { autoAlpha: 1, y: 0, scale: 1 });
    panels.forEach(function (p) { gsap.set($$('[data-r]', p), { autoAlpha: 0, y: 16 }); });

    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: {
        trigger: section,
        start: 'top top',
        end: function () { return '+=' + Math.round(window.innerHeight * n * (mobile ? 0.8 : 0.95)); },
        pin: true,
        scrub: 0.6,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onUpdate: function () {
          var active = Math.min(n - 1, Math.max(0, Math.floor(tl.time() + 0.25)));
          stepEls.forEach(function (li, i) { li.classList.toggle('on', i === active); });
          if (now && stepEls[active]) now.textContent = stepEls[active].childNodes[1].textContent;
          if (meter) meter.style.transform = 'scaleX(' + tl.progress().toFixed(3) + ')';
        }
      }
    });

    panels.forEach(function (p, i) {
      var items = $$('[data-r]', p);
      tl.to(items, { autoAlpha: 1, y: 0, duration: 0.18, stagger: 0.1, ease: 'power2.out' }, i === 0 ? 0.05 : i - 0.1);
      if (i < n - 1) {
        tl.to(p, { autoAlpha: 0, y: -40, scale: 0.96, duration: 0.25 }, i + 0.75);
        tl.to(panels[i + 1], { autoAlpha: 1, y: 0, scale: 1, duration: 0.25 }, i + 0.8);
      }
    });
    tl.fromTo('.score .val', { strokeDashoffset: 157 }, { strokeDashoffset: 22, duration: 0.3, ease: 'power2.out' }, 1.25);
    tl.set({}, {}, n);

    return function () {
      html.classList.remove('js-pin', 'js-pin-m');
      gsap.set(panels, { clearProps: 'all' });
      panels.forEach(function (p) { gsap.set($$('[data-r]', p), { clearProps: 'all' }); });
      stepEls.forEach(function (li, i) { li.classList.toggle('on', i === 0); });
    };
  }; }
  mm.add(reduced ? '(max-width: 0px)' : '(min-width: 961px)', journey(false));
  mm.add(reduced ? '(max-width: 0px)' : '(max-width: 960px)', journey(true));

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { ScrollTrigger.refresh(); });
  }
  window.addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
