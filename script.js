(function () {
  'use strict';

  /* ═══════════════════════════════════════════════
     STARFIELD — four-pointed diamond sparkles
     Matches the POLARIS reference imagery
     ═══════════════════════════════════════════════ */

  var canvas = document.getElementById('starfield');
  if (!canvas) return;
  var ctx = canvas.getContext('2d');
  var dpr = Math.min(window.devicePixelRatio || 1, 2);
  var stars = [];
  var w, h;

  function resize() {
    w = window.innerWidth;
    h = document.documentElement.scrollHeight;
    canvas.width  = w * dpr;
    canvas.height = h * dpr;
    canvas.style.width  = w + 'px';
    canvas.style.height = h + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function seed() {
    stars = [];
    // Density: about 1 star per 12,000 px²
    var count = Math.floor((w * h) / 12000);
    count = Math.max(60, Math.min(count, 350));

    for (var i = 0; i < count; i++) {
      var size = Math.random();
      stars.push({
        x: Math.random() * w,
        y: Math.random() * h,
        // Most stars are tiny dots; a few are larger sparkles
        r: size < 0.85 ? 0.5 + Math.random() * 1 : 1.5 + Math.random() * 2.5,
        // Whether to draw as a four-pointed diamond (the larger ones)
        diamond: size > 0.82,
        // Whether to add a cross glow (the brightest ones, like the reference)
        glow: size > 0.95,
        // Base opacity
        alpha: 0.15 + Math.random() * 0.55,
        // Twinkle phase
        phase: Math.random() * Math.PI * 2,
        speed: 0.3 + Math.random() * 0.8,
      });
    }
  }

  /* Draw a four-pointed star / diamond shape */
  function drawDiamond(cx, cy, size) {
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);        // top
    ctx.lineTo(cx + size * 0.28, cy); // right
    ctx.lineTo(cx, cy + size);        // bottom
    ctx.lineTo(cx - size * 0.28, cy); // left
    ctx.closePath();
    ctx.fill();

    // Cross arms (horizontal)
    ctx.beginPath();
    ctx.moveTo(cx - size, cy);
    ctx.lineTo(cx - size * 0.28, cy - size * 0.08);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx - size * 0.28, cy + size * 0.08);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + size, cy);
    ctx.lineTo(cx + size * 0.28, cy - size * 0.08);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + size * 0.28, cy + size * 0.08);
    ctx.closePath();
    ctx.fill();
  }

  var lastTime = 0;
  function draw(time) {
    if (!time) time = 0;
    var dt = (time - lastTime) / 1000;
    lastTime = time;

    ctx.clearRect(0, 0, w, h);

    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      var twinkle = Math.sin(s.phase + time * 0.001 * s.speed);
      var alpha = s.alpha * (0.6 + 0.4 * twinkle);

      if (alpha < 0.02) continue;

      if (s.glow) {
        // Big cross-shaped glow — like the bright stars in the reference
        ctx.save();
        ctx.globalAlpha = alpha * 0.2;
        ctx.fillStyle = '#C8DAFF';
        drawDiamond(s.x, s.y, s.r * 4);
        ctx.restore();
      }

      ctx.globalAlpha = alpha;
      ctx.fillStyle = '#E8EEFF';

      if (s.diamond) {
        drawDiamond(s.x, s.y, s.r);
      } else {
        // Simple round dot
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(draw);
  }

  function init() {
    resize();
    seed();
    requestAnimationFrame(draw);
  }

  // Debounced resize
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () {
      resize();
      seed();
    }, 200);
  });

  init();


  /* ═══════════════════════════════════════════════
     SCROLL REVEAL
     ═══════════════════════════════════════════════ */

  if ('IntersectionObserver' in window) {
    var revealObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add('is-visible');
            revealObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
    );

    document.querySelectorAll('.reveal').forEach(function (el) {
      revealObs.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('is-visible');
    });
  }


  /* ═══════════════════════════════════════════════
     VOTING BAR ANIMATION
     ═══════════════════════════════════════════════ */

  document.querySelectorAll('.bar__fill').forEach(function (fill) {
    var targetW = fill.getAttribute('data-width');
    if (targetW) {
      fill.style.setProperty('--target-w', targetW + '%');
    }
  });

  if ('IntersectionObserver' in window) {
    var barObs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            var fill = e.target.querySelector('.bar__fill');
            if (fill) {
              // Small delay so the reveal animation starts first
              setTimeout(function () {
                fill.classList.add('is-animated');
              }, 400);
            }
            barObs.unobserve(e.target);
          }
        });
      },
      { threshold: 0.3 }
    );

    document.querySelectorAll('.bar').forEach(function (bar) {
      barObs.observe(bar);
    });
  }

})();
