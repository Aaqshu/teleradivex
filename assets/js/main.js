(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Shared form helpers ---------- */
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  function field(id) {
    return {
      input: document.getElementById(id),
      error: document.getElementById(id + '-error')
    };
  }

  function setError(f, message) {
    if (!f.input || !f.error) return !message;
    f.error.textContent = message;
    f.error.classList.toggle('show', Boolean(message));
    if (message) {
      f.input.setAttribute('aria-invalid', 'true');
    } else {
      f.input.removeAttribute('aria-invalid');
    }
    return !message;
  }

  /* ---------- Header: mobile menu ---------- */
  var header = document.getElementById('siteHeader');
  var menuBtn = document.getElementById('menuBtn');
  var mobileMenu = document.getElementById('mobileMenu');

  if (header && menuBtn && mobileMenu) {
    var setMenu = function (open) {
      header.setAttribute('data-open', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    menuBtn.addEventListener('click', function () {
      setMenu(header.getAttribute('data-open') !== 'true');
    });

    mobileMenu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && header.getAttribute('data-open') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });

    document.addEventListener('click', function (e) {
      if (header.getAttribute('data-open') !== 'true') return;
      if (!header.contains(e.target)) setMenu(false);
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth >= 960) setMenu(false);
    });

    /* ---------- Header: shadow on scroll ---------- */
    var ticking = false;
    var onScroll = function () {
      header.classList.toggle('is-scrolled', window.scrollY > 8);
      ticking = false;
    };
    window.addEventListener('scroll', function () {
      if (!ticking) { window.requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if ('IntersectionObserver' in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        io.unobserve(entry.target);
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    revealEls.forEach(function (el) {
      // Stagger siblings within the same grid for a calm cascade
      var siblings = Array.prototype.slice.call(el.parentElement.children);
      var i = siblings.indexOf(el);
      el.style.setProperty('--d', Math.min(i, 5) * 70 + 'ms');
      io.observe(el);
    });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-in'); });
  }

  /* ---------- Count-up stats ---------- */
  function formatCount(value, decimals) {
    var n = decimals ? value : Math.round(value);
    return n.toLocaleString('en-US', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    });
  }

  function animateCount(el) {
    var target = parseFloat(el.getAttribute('data-count'));
    if (isNaN(target)) return;
    var decimals = parseInt(el.getAttribute('data-decimals'), 10) || 0;
    if (reduceMotion) { el.textContent = formatCount(target, decimals); return; }

    var start = null;
    var duration = 900;
    function tick(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / duration, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = formatCount(target * eased, decimals);
      if (p < 1) window.requestAnimationFrame(tick);
    }
    window.requestAnimationFrame(tick);
  }

  if ('IntersectionObserver' in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        animateCount(entry.target);
        countIO.unobserve(entry.target);
      });
    }, { threshold: 0.6 });
    document.querySelectorAll('[data-count]').forEach(function (el) { countIO.observe(el); });
  }

  /* ---------- Scan-to-report workflow (how it works) ---------- */
  var scanflow = document.getElementById('scanflow');

  if (scanflow) {
    (function () {
      var messages = {
        1: 'Step 01 · Seamless PACS and DICOM bridge connected',
        2: 'Step 02 · Encrypted study transfer with priority triage',
        3: 'Step 03 · Subspecialty radiologist matched and reviewing',
        4: 'Step 04 · Signed structured report delivered to EHR'
      };
      var labels = { 1: 'Connect', 2: 'Send', 3: 'Review', 4: 'Receive' };
      var cards = Array.prototype.slice.call(scanflow.querySelectorAll('.s2r-card'));
      var dots = Array.prototype.slice.call(scanflow.querySelectorAll('.s2r-dot'));
      var statusText = scanflow.querySelector('.s2r-status-text');
      var announce = scanflow.querySelector('.s2r-announce');
      var activeStep = 1;
      var userPaused = false;
      var inView = false;
      var timer = null;
      var motion = window.matchMedia('(prefers-reduced-motion: reduce)');

      function setStep(step, shouldAnnounce) {
        activeStep = Number(step) || 1;

        cards.forEach(function (card) {
          var isActive = Number(card.getAttribute('data-step')) === activeStep;
          card.classList.toggle('is-active', isActive);
          card.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        dots.forEach(function (dot) {
          var isActive = Number(dot.getAttribute('data-step')) === activeStep;
          dot.classList.toggle('is-active', isActive);
          dot.setAttribute('aria-pressed', isActive ? 'true' : 'false');
        });

        if (statusText) statusText.textContent = messages[activeStep];

        /* Only announce changes the visitor made themselves */
        if (shouldAnnounce && announce) {
          announce.textContent = 'Step ' + activeStep + ' of 4: ' + labels[activeStep] + '. ' +
            messages[activeStep].replace(/^Step \d+ · /, '');
        }
      }

      function canPlay() {
        if (motion.matches || userPaused || !inView || document.hidden) return false;
        if (typeof scanflow.matches === 'function' && scanflow.matches(':hover')) return false;
        return !scanflow.contains(document.activeElement);
      }

      function tick() {
        if (!canPlay()) return;
        setStep(activeStep === 4 ? 1 : activeStep + 1, false);
      }

      function start() {
        if (timer) return;
        timer = window.setInterval(tick, 3200);
      }

      function stop() {
        if (!timer) return;
        window.clearInterval(timer);
        timer = null;
      }

      function sync() {
        if (canPlay()) start(); else stop();
      }

      function select(step) {
        userPaused = true;
        setStep(step, true);
        stop();
      }

      cards.forEach(function (card) {
        var step = card.getAttribute('data-step');
        card.addEventListener('mouseenter', function () { setStep(step, false); });
        card.addEventListener('click', function () { select(step); });
      });

      dots.forEach(function (dot) {
        dot.addEventListener('click', function () { select(dot.getAttribute('data-step')); });
      });

      scanflow.addEventListener('mouseenter', stop);
      scanflow.addEventListener('mouseleave', sync);
      scanflow.addEventListener('focusin', stop);
      scanflow.addEventListener('focusout', function () {
        window.setTimeout(sync, 0);
      });

      if ('IntersectionObserver' in window) {
        var flowIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            sync();
          });
        }, { threshold: 0.2 });
        flowIO.observe(scanflow);
      } else {
        inView = true;
      }

      document.addEventListener('visibilitychange', sync);

      var onMotionChange = function () { sync(); };
      if (typeof motion.addEventListener === 'function') {
        motion.addEventListener('change', onMotionChange);
      } else if (typeof motion.addListener === 'function') {
        motion.addListener(onMotionChange);
      }

      setStep(1, false);
      sync();
    })();
  }

  /* ---------- Global reporting network (home page) ---------- */
  var worldMapSvg = document.getElementById('worldMapSvg');

  if (worldMapSvg) {
    (function () {
      var svgNS = 'http://www.w3.org/2000/svg';
      var xlinkNS = 'http://www.w3.org/1999/xlink';

      function project(lon, lat) {
        var x = ((lon + 170) / 355) * 1140 + 30;
        var y = ((78 - lat) / 136) * 560 + 20;
        return [x, y];
      }

      var worldPolygons = [
        [
          [-168, 65], [-162, 70], [-140, 70], [-125, 71], [-110, 70], [-95, 70],
          [-82, 63], [-78, 52], [-65, 60], [-55, 52], [-60, 46], [-67, 45],
          [-70, 42], [-75, 35], [-81, 31], [-80, 25], [-82, 27], [-84, 30],
          [-90, 29], [-97, 26], [-96, 19], [-90, 21], [-87, 21], [-88, 16],
          [-83, 14], [-83, 10], [-78, 8], [-80, 9], [-85, 11], [-92, 15],
          [-105, 20], [-110, 24], [-114, 31], [-117, 32], [-122, 37], [-124, 42],
          [-124, 48], [-130, 54], [-140, 60], [-152, 60], [-162, 55], [-166, 60]
        ],
        [[-52, 60], [-42, 60], [-33, 68], [-20, 74], [-22, 81], [-45, 83], [-68, 77], [-56, 68]],
        [
          [-78, 9], [-72, 12], [-62, 10], [-50, 1], [-35, -6], [-38, -13],
          [-40, -22], [-48, -26], [-53, -33], [-58, -38], [-65, -43], [-68, -54],
          [-74, -52], [-73, -42], [-71, -30], [-70, -18], [-77, -12], [-81, -5], [-79, 2]
        ],
        [[-6, 50], [1, 51], [1, 53], [-2, 58], [-6, 57], [-5, 54]],
        [[-10, 52], [-6, 52], [-6, 55], [-10, 54]],
        [
          [-9, 37], [-9, 43], [-2, 43], [-4, 48], [2, 51], [9, 54], [14, 54],
          [21, 55], [28, 60], [40, 60], [40, 46], [30, 46], [28, 41], [23, 38],
          [21, 39], [18, 40], [15, 38], [13, 41], [9, 44], [4, 43], [0, 38], [-5, 36]
        ],
        [[5, 60], [10, 58], [13, 56], [18, 59], [22, 65], [29, 70], [20, 70], [12, 66], [6, 62]],
        [
          [-17, 15], [-16, 21], [-12, 28], [-6, 35], [10, 37], [11, 33], [20, 32],
          [32, 31], [35, 27], [40, 16], [43, 12], [51, 12], [49, 5], [41, -2],
          [40, -11], [35, -20], [32, -27], [28, -33], [19, -35], [15, -26],
          [12, -16], [12, -6], [9, 4], [2, 6], [-8, 5], [-14, 10]
        ],
        [[49, -12], [50, -18], [47, -25], [44, -25], [44, -18]],
        [
          [27, 41], [36, 42], [41, 41], [40, 47], [48, 46], [52, 55], [60, 65],
          [70, 72], [95, 76], [125, 73], [155, 70], [178, 66], [163, 60], [160, 52],
          [142, 54], [140, 48], [132, 43], [128, 39], [128, 35], [125, 39], [121, 39],
          [122, 32], [118, 25], [109, 20], [109, 12], [104, 10], [102, 13], [103, 2],
          [100, 5], [98, 12], [96, 16], [92, 21], [88, 22], [80, 14], [77, 8],
          [72, 20], [68, 23], [62, 25], [56, 26], [50, 29], [56, 23], [59, 22],
          [54, 17], [45, 13], [41, 16], [35, 29], [35, 36], [27, 37]
        ],
        [[130, 32], [136, 34], [141, 38], [145, 44], [141, 45], [139, 39], [132, 34]],
        [[95, 5], [99, 3], [105, -5], [102, -5], [97, 1]],
        [[109, 1], [115, 6], [118, 5], [116, -3], [110, -3]],
        [[106, -6], [114, -7], [114, -8.5], [106, -7.5]],
        [[120, 18], [122, 18], [126, 8], [122, 6], [120, 14]],
        [
          [114, -22], [122, -17], [130, -12], [136, -12], [136, -15], [141, -16],
          [142, -11], [146, -18], [153, -26], [150, -37], [141, -38], [136, -35],
          [129, -32], [121, -34], [115, -34], [113, -26]
        ],
        [[173, -35], [178, -38], [175, -42], [168, -46], [166, -45], [172, -40]]
      ];

      var indiaPolygon = [
        [68, 24], [71, 28], [74, 32], [75, 36], [79, 34], [81, 30], [88, 27],
        [92, 28], [96, 28], [95, 24], [92, 22], [89, 22], [87, 21], [85, 19],
        [80, 14], [79, 10], [77, 8], [75, 12], [73, 18], [72, 21], [69, 22]
      ];

      var projectedWorld = worldPolygons.map(function (poly) {
        return poly.map(function (pt) { return project(pt[0], pt[1]); });
      });
      var projectedIndia = indiaPolygon.map(function (pt) {
        return project(pt[0], pt[1]);
      });

      function pointInPolygon(x, y, poly) {
        var inside = false;
        for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
          var xi = poly[i][0], yi = poly[i][1];
          var xj = poly[j][0], yj = poly[j][1];
          var intersect = ((yi > y) !== (yj > y)) &&
            (x < ((xj - xi) * (y - yi)) / ((yj - yi) || 1e-9) + xi);
          if (intersect) inside = !inside;
        }
        return inside;
      }

      function addCircle(layer, cx, cy, r, fill, opacity) {
        var dot = document.createElementNS(svgNS, 'circle');
        dot.setAttribute('cx', cx);
        dot.setAttribute('cy', cy);
        dot.setAttribute('r', r);
        dot.setAttribute('fill', fill);
        if (opacity) dot.setAttribute('opacity', opacity);
        layer.appendChild(dot);
        return dot;
      }

      var mapDotsLayer = document.getElementById('mapDotsLayer');
      var indiaDotsLayer = document.getElementById('indiaDotsLayer');
      var arcsLayer = document.getElementById('arcsLayer');
      var citiesLayer = document.getElementById('citiesLayer');
      var burstsLayer = document.getElementById('burstsLayer');
      var cardsLayer = document.getElementById('cardsLayer');
      var hubLayer = document.getElementById('hubLayer');

      if (!mapDotsLayer || !indiaDotsLayer || !arcsLayer || !citiesLayer ||
          !burstsLayer || !cardsLayer || !hubLayer) return;

      /* Dot-matrix landmasses, with India picked out in brand blue */
      var step = 7.2;
      for (var x = 25; x <= 1175; x += step) {
        for (var y = 18; y <= 585; y += step) {
          if (pointInPolygon(x, y, projectedIndia)) {
            addCircle(indiaDotsLayer, x.toFixed(1), y.toFixed(1), '2.15', '#0369a1', '0.88');
            continue;
          }
          var inWorld = false;
          for (var p = 0; p < projectedWorld.length; p++) {
            if (pointInPolygon(x, y, projectedWorld[p])) { inWorld = true; break; }
          }
          if (inWorld) {
            addCircle(mapDotsLayer, x.toFixed(1), y.toFixed(1), '1.75', '#c3cad4');
          }
        }
      }

      /* Hub target and the southern tip used for the callout pointer */
      var hubPoint = project(79.0, 21.2);
      var hubX = hubPoint[0];
      var hubY = hubPoint[1];
      var southPoint = project(78.5, 7.5);
      var indiaSouthX = southPoint[0];
      var indiaSouthY = southPoint[1];

      var origins = [
        { name: 'LOS ANGELES, USA', lon: -118.2, lat: 34.0, dx: -10, dy: 15, anchor: 'end', type: 'MRI', curve: -95 },
        { name: 'TORONTO, CA', lon: -79.4, lat: 43.7, dx: 0, dy: -12, anchor: 'middle', type: 'X-RAY', curve: -120 },
        { name: 'NEW YORK, USA', lon: -74.0, lat: 40.7, dx: 8, dy: 13, anchor: 'start', type: 'CT', curve: -105 },
        { name: 'SÃO PAULO, BR', lon: -46.6, lat: -23.5, dx: 10, dy: 12, anchor: 'start', type: 'CT', curve: -110 },
        { name: 'LONDON, UK', lon: -0.1, lat: 51.5, dx: -8, dy: -10, anchor: 'end', type: 'MRI', curve: -85 },
        { name: 'BERLIN, DE', lon: 13.4, lat: 52.5, dx: 8, dy: -10, anchor: 'start', type: 'CT', curve: -78 },
        { name: 'CAIRO, EG', lon: 31.2, lat: 30.0, dx: -8, dy: 14, anchor: 'end', type: 'X-RAY', curve: -55 },
        { name: 'JOHANNESBURG, ZA', lon: 28.0, lat: -26.2, dx: 0, dy: 16, anchor: 'middle', type: 'CT', curve: -75 },
        { name: 'DUBAI, UAE', lon: 55.3, lat: 25.2, dx: -10, dy: 13, anchor: 'end', type: 'MRI', curve: -42 },
        { name: 'SINGAPORE, SG', lon: 103.8, lat: 1.3, dx: 30, dy: 16, anchor: 'start', type: 'MRI', curve: -55 },
        { name: 'TOKYO, JP', lon: 139.7, lat: 35.7, dx: 10, dy: -6, anchor: 'start', type: 'CT', curve: -95 },
        { name: 'SYDNEY, AU', lon: 151.2, lat: -33.9, dx: 8, dy: 14, anchor: 'start', type: 'X-RAY', curve: -85 }
      ];

      var routes = origins.map(function (city, idx) {
        var start = project(city.lon, city.lat);
        var sx = start[0], sy = start[1];
        var mx = (sx + hubX) / 2;
        var my = (sy + hubY) / 2 + city.curve;

        var path = document.createElementNS(svgNS, 'path');
        path.setAttribute('d', 'M ' + sx + ' ' + sy + ' Q ' + mx + ' ' + my + ' ' + hubX + ' ' + hubY);
        path.setAttribute('class', 'arc-path');
        arcsLayer.appendChild(path);

        addCircle(citiesLayer, sx, sy, '6', '#059669', '0.16');
        addCircle(citiesLayer, sx, sy, '3.2', '#047857');

        var label = document.createElementNS(svgNS, 'text');
        label.setAttribute('x', sx + city.dx);
        label.setAttribute('y', sy + city.dy);
        label.setAttribute('text-anchor', city.anchor);
        label.setAttribute('class', 'city-label');
        label.textContent = city.name;
        citiesLayer.appendChild(label);

        return {
          sx: sx, sy: sy, mx: mx, my: my,
          type: city.type,
          progress: idx / origins.length,
          speed: 0.0048 + (idx % 3) * 0.00075
        };
      });

      /* India hub: ambient glow, pulsing rings and core */
      addCircle(hubLayer, hubX, hubY, '68', 'url(#netIndiaGlow)');
      [ 'hub-ring', 'hub-ring hub-ring-delayed' ].forEach(function (cls) {
        var ring = addCircle(hubLayer, hubX, hubY, '12', 'none');
        ring.setAttribute('stroke', '#0ea5e9');
        ring.setAttribute('stroke-width', '1.6');
        ring.setAttribute('class', cls);
      });
      addCircle(hubLayer, hubX, hubY, '9.5', '#38bdf8', '0.4');
      var coreInner = addCircle(hubLayer, hubX, hubY, '5.5', '#0369a1');
      coreInner.setAttribute('stroke', '#ffffff');
      coreInner.setAttribute('stroke-width', '1.8');

      /* Dashed pointer down to the hub label */
      var badgeX = hubX;
      var badgeY = indiaSouthY + 34;

      var pointerLine = document.createElementNS(svgNS, 'line');
      pointerLine.setAttribute('x1', indiaSouthX);
      pointerLine.setAttribute('y1', indiaSouthY + 4);
      pointerLine.setAttribute('x2', badgeX);
      pointerLine.setAttribute('y2', badgeY - 22);
      pointerLine.setAttribute('stroke', '#0369a1');
      pointerLine.setAttribute('stroke-width', '1.4');
      pointerLine.setAttribute('stroke-dasharray', '3 3');
      pointerLine.setAttribute('class', 'hub-pointer');
      hubLayer.appendChild(pointerLine);

      var badgeGroup = document.createElementNS(svgNS, 'g');
      badgeGroup.setAttribute('class', 'hub-callout');

      var pill = document.createElementNS(svgNS, 'rect');
      pill.setAttribute('x', badgeX - 104);
      pill.setAttribute('y', badgeY - 20);
      pill.setAttribute('width', '208');
      pill.setAttribute('height', '40');
      pill.setAttribute('rx', '20');
      pill.setAttribute('fill', 'url(#netHubBadgeGrad)');
      pill.setAttribute('stroke', '#bae6fd');
      pill.setAttribute('stroke-width', '1.5');
      badgeGroup.appendChild(pill);

      var liveDot = document.createElementNS(svgNS, 'circle');
      liveDot.setAttribute('cx', badgeX - 84);
      liveDot.setAttribute('cy', badgeY - 7);
      liveDot.setAttribute('r', '4');
      liveDot.setAttribute('fill', '#a5f3fc');
      badgeGroup.appendChild(liveDot);

      var titleText = document.createElementNS(svgNS, 'text');
      titleText.setAttribute('x', badgeX + 6);
      titleText.setAttribute('y', badgeY - 2);
      titleText.setAttribute('text-anchor', 'middle');
      titleText.setAttribute('class', 'hub-title');
      titleText.textContent = 'TeleRadiVex Hub';
      badgeGroup.appendChild(titleText);

      var subText = document.createElementNS(svgNS, 'text');
      subText.setAttribute('x', badgeX + 4);
      subText.setAttribute('y', badgeY + 12.5);
      subText.setAttribute('text-anchor', 'middle');
      subText.setAttribute('class', 'hub-sub');
      subText.textContent = 'INDIA • GLOBAL REPORTING HUB';
      badgeGroup.appendChild(subText);

      hubLayer.appendChild(badgeGroup);

      /* Static map for reduced-motion visitors — no moving cards */
      if (reduceMotion) return;

      var cardNodes = routes.map(function (route, idx) {
        var g = document.createElementNS(svgNS, 'g');
        var useEl = document.createElementNS(svgNS, 'use');
        useEl.setAttributeNS(xlinkNS, 'xlink:href', '#netRadiologyCard');
        useEl.setAttribute('href', '#netRadiologyCard');
        g.appendChild(useEl);

        var tag = document.createElementNS(svgNS, 'text');
        tag.setAttribute('x', '0');
        tag.setAttribute('y', '7.3');
        tag.setAttribute('class', 'card-tag');
        tag.textContent = route.type;
        g.appendChild(tag);

        g.setAttribute('opacity', '0');
        g.setAttribute('transform', 'translate(' + route.sx.toFixed(2) + ', ' + route.sy.toFixed(2) + ') scale(0.65)');
        cardsLayer.appendChild(g);
        return g;
      });

      function spawnArrivalBurst() {
        var burst = addCircle(burstsLayer, hubX, hubY, '5', 'none');
        burst.setAttribute('class', 'arrival-burst');
        window.setTimeout(function () {
          if (burst.parentNode) burst.parentNode.removeChild(burst);
        }, 920);
      }

      function getQuadPoint(t, sx, sy, mx, my, ex, ey) {
        var inv = 1 - t;
        return {
          x: inv * inv * sx + 2 * inv * t * mx + t * t * ex,
          y: inv * inv * sy + 2 * inv * t * my + t * t * ey
        };
      }

      var running = false;
      var inView = false;
      var rafId = 0;
      var lastTime = 0;

      function animate(now) {
        if (!running) return;
        var dt = lastTime ? Math.min(now - lastTime, 50) : 16.67;
        lastTime = now;

        routes.forEach(function (route, i) {
          route.progress += route.speed * (dt / 16.67);
          if (route.progress >= 1) {
            route.progress -= 1;
            spawnArrivalBurst();
          }

          var t = route.progress;
          var pos = getQuadPoint(t, route.sx, route.sy, route.mx, route.my, hubX, hubY);
          var opacity = 1;
          var scale = 0.92;

          if (t < 0.12) {
            opacity = t / 0.12;
            scale = 0.65 + (t / 0.12) * 0.27;
          } else if (t > 0.86) {
            var rem = (1 - t) / 0.14;
            opacity = rem;
            scale = 0.55 + rem * 0.37;
          }

          var node = cardNodes[i];
          node.setAttribute('transform', 'translate(' + pos.x.toFixed(2) + ', ' + pos.y.toFixed(2) + ') scale(' + scale.toFixed(3) + ')');
          node.setAttribute('opacity', opacity.toFixed(3));
        });

        rafId = window.requestAnimationFrame(animate);
      }

      function start() {
        if (running || document.hidden) return;
        running = true;
        lastTime = 0;
        rafId = window.requestAnimationFrame(animate);
      }

      function stop() {
        running = false;
        if (rafId) window.cancelAnimationFrame(rafId);
        rafId = 0;
      }

      /* Only animate while the map is on screen */
      if ('IntersectionObserver' in window) {
        var mapIO = new IntersectionObserver(function (entries) {
          entries.forEach(function (entry) {
            inView = entry.isIntersecting;
            if (inView) start(); else stop();
          });
        }, { threshold: 0.05 });
        mapIO.observe(worldMapSvg.parentElement || worldMapSvg);
      } else {
        inView = true;
        start();
      }

      document.addEventListener('visibilitychange', function () {
        if (document.hidden) stop();
        else if (inView) start();
      });
    })();
  }

  /* ---------- Enquiry form (contact page) ---------- */
  var form = document.getElementById('leadForm');

  if (form) {
    var submitBtn = document.getElementById('submitBtn');

    function validate(id, value) {
      var f = field(id);
      var v = (value || '').trim();

      if (id === 'name') return setError(f, v ? '' : 'Please enter your name.');
      if (id === 'email') {
        if (!v) return setError(f, 'Please enter your email address.');
        return setError(f, emailRe.test(v) ? '' : 'Enter a valid email, like you@centre.com.');
      }
      if (id === 'phone') {
        var digits = v.replace(/[^\d]/g, '');
        if (!v) return setError(f, 'Please enter a phone number.');
        return setError(f, digits.length >= 7 ? '' : 'Enter a valid phone number, including country code.');
      }
      return true;
    }

    ['name', 'email', 'phone'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('blur', function () {
        if (input.value.trim()) validate(id, input.value);
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validate(id, input.value);
      });
    });

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var results = ['name', 'email', 'phone'].map(function (id) {
        return validate(id, document.getElementById(id).value);
      });

      var firstInvalid = form.querySelector('[aria-invalid="true"]');
      if (results.indexOf(false) !== -1) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var value = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var lines = [
        'Hello TeleRadiVex,',
        'Name: ' + value('name'),
        'Email: ' + value('email'),
        'Phone: ' + value('phone'),
        value('centre') ? 'Centre: ' + value('centre') : '',
        value('message') ? 'Message: ' + value('message') : ''
      ].filter(Boolean).join('\n');

      submitBtn.disabled = true;
      window.open('https://wa.me/919045115114?text=' + encodeURIComponent(lines), '_blank', 'noopener');
      window.setTimeout(function () { submitBtn.disabled = false; }, 1200);
    });
  }

  /* ---------- Career form (careers page) ---------- */
  var careerForm = document.getElementById('careerForm');

  if (careerForm) {
    var careerSubmit = document.getElementById('careerSubmit');
    var posRadios = Array.prototype.slice.call(careerForm.querySelectorAll('input[name="position"]'));
    var posOtherText = document.getElementById('positionOther');
    var posError = document.getElementById('position-error');

    function setPositionError(message) {
      posError.textContent = message;
      posError.classList.toggle('show', Boolean(message));
      posRadios.forEach(function (r) {
        if (message) {
          r.setAttribute('aria-invalid', 'true');
        } else {
          r.removeAttribute('aria-invalid');
        }
      });
      return !message;
    }

    function selectedPosition() {
      return posRadios.filter(function (r) { return r.checked; })[0] || null;
    }

    function validatePosition() {
      var chosen = selectedPosition();
      if (!chosen) return setPositionError('Please choose a position.');
      if (chosen.value === 'Other' && !posOtherText.value.trim()) {
        return setPositionError('Tell us the role you’re applying for.');
      }
      return setPositionError('');
    }

    posRadios.forEach(function (radio) {
      radio.addEventListener('change', function () {
        var isOther = radio.value === 'Other';
        posOtherText.disabled = !isOther;
        if (isOther) posOtherText.focus();
        if (posError.classList.contains('show')) validatePosition();
      });
    });

    posOtherText.addEventListener('input', function () {
      if (posError.classList.contains('show')) validatePosition();
    });

    function validateCareer(id) {
      var f = field(id);
      var v = f.input.value.trim();

      if (id === 'cName') return setError(f, v ? '' : 'Please enter your name.');
      if (id === 'cEmail') {
        if (!v) return setError(f, 'Please enter your email address.');
        return setError(f, emailRe.test(v) ? '' : 'Enter a valid email, like you@example.com.');
      }
      if (id === 'cSubject') {
        return setError(f, v ? '' : 'Please add a subject, like “Application — Radiologist”.');
      }
      return true;
    }

    ['cName', 'cEmail', 'cSubject'].forEach(function (id) {
      var input = document.getElementById(id);
      if (!input) return;
      input.addEventListener('blur', function () {
        if (input.value.trim()) validateCareer(id);
      });
      input.addEventListener('input', function () {
        if (input.getAttribute('aria-invalid') === 'true') validateCareer(id);
      });
    });

    careerForm.addEventListener('submit', function (e) {
      e.preventDefault();

      var results = ['cName', 'cEmail', 'cSubject'].map(validateCareer);
      var positionOk = validatePosition();

      if (results.indexOf(false) !== -1 || !positionOk) {
        var firstInvalid = careerForm.querySelector('[aria-invalid="true"]');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var value = function (id) {
        var el = document.getElementById(id);
        return el ? el.value.trim() : '';
      };
      var chosen = selectedPosition();
      var position = chosen.value === 'Other'
        ? 'Other — ' + posOtherText.value.trim()
        : chosen.value;

      var lines = [
        'Hello TeleRadiVex,',
        "I'd like to apply for a position.",
        'Name: ' + value('cName'),
        'Email: ' + value('cEmail'),
        'Subject: ' + value('cSubject'),
        'Position: ' + position,
        value('cMessage') ? 'Message: ' + value('cMessage') : ''
      ].filter(Boolean).join('\n');

      careerSubmit.disabled = true;
      window.open('https://wa.me/919045115114?text=' + encodeURIComponent(lines), '_blank', 'noopener');
      window.setTimeout(function () { careerSubmit.disabled = false; }, 1200);
    });

    careerForm.addEventListener('reset', function () {
      window.setTimeout(function () {
        ['cName', 'cEmail', 'cSubject'].forEach(function (id) {
          setError(field(id), '');
        });
        setPositionError('');
        posOtherText.value = '';
        posOtherText.disabled = true;
      }, 0);
    });
  }
})();
