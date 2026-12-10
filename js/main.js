(function () {
  'use strict';

  var cfg = window.STARLIGHT || {
    target: Date.parse('2026-12-11T00:00:00+02:00'),
    unlockedAtLoad: false
  };

  var TARGET = cfg.target;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  var mounted = false;
  var gateEl = document.getElementById('gate');
  var countdownTimer = 0;
  var starfield = null;

  function $(selector, root) {
    return (root || document).querySelector(selector);
  }

  function $$(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  /* ------------------------------------------------------------
     Countdown
     ------------------------------------------------------------ */

  var units = {
    days: document.getElementById('cd-days'),
    hours: document.getElementById('cd-hours'),
    minutes: document.getElementById('cd-minutes'),
    seconds: document.getElementById('cd-seconds')
  };

  function setText(el, value) {
    if (el && el.textContent !== value) el.textContent = value;
  }

  function paint(ms) {
    var total = Math.max(0, Math.floor(ms / 1000));
    var days = Math.floor(total / 86400);
    var hours = Math.floor((total % 86400) / 3600);
    var minutes = Math.floor((total % 3600) / 60);
    var seconds = total % 60;

    setText(units.days, pad(days));
    setText(units.hours, pad(hours));
    setText(units.minutes, pad(minutes));
    setText(units.seconds, pad(seconds));
  }

  function tick() {
    if (mounted) return;

    var diff = TARGET - Date.now();

    if (diff <= 0) {
      paint(0);
      openUniverse();
      return;
    }

    paint(diff);

    var delay = 1000 - (Date.now() % 1000) + 25;
    delay = Math.min(delay, Math.max(50, diff + 25));
    countdownTimer = window.setTimeout(tick, delay);
  }

  function checkNow() {
    if (mounted) return;
    window.clearTimeout(countdownTimer);
    tick();
  }

  /* ------------------------------------------------------------
     Starfield
     ------------------------------------------------------------ */

  function makeStarfield(canvas) {
    var ctx = canvas.getContext('2d');
    var stars = [];
    var shooting = null;
    var raf = 0;
    var running = false;
    var width = 0;
    var height = 0;
    var nextShoot = 0;

    function seed() {
      var count = Math.max(45, Math.min(150, Math.round((width * height) / 14000)));
      stars = [];

      for (var i = 0; i < count; i++) {
        stars.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 0.3 + Math.random() * 1.15,
          alpha: 0.14 + Math.random() * 0.5,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 1.3
        });
      }

      nextShoot = performance.now() + 4000 + Math.random() * 7000;
    }

    function draw(now) {
      if (!ctx) return;

      ctx.clearRect(0, 0, width, height);

      for (var i = 0; i < stars.length; i++) {
        var s = stars[i];
        var flicker = 0.7 + 0.3 * Math.sin(now * 0.001 * s.speed + s.phase);
        ctx.globalAlpha = Math.min(1, s.alpha * flicker);
        ctx.fillStyle = '#fff6e6';
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (!reduceMotion.matches) {
        if (shooting) {
          var age = now - shooting.start;
          if (age > shooting.life) {
            shooting = null;
          } else {
            var t = age / shooting.life;
            var x = shooting.x + shooting.vx * age;
            var y = shooting.y + shooting.vy * age;
            var tailX = x - shooting.vx * 110;
            var tailY = y - shooting.vy * 110;
            var gradient = ctx.createLinearGradient(x, y, tailX, tailY);
            gradient.addColorStop(0, 'rgba(255, 247, 226, ' + (0.85 * (1 - t)).toFixed(3) + ')');
            gradient.addColorStop(1, 'rgba(255, 247, 226, 0)');
            ctx.strokeStyle = gradient;
            ctx.lineWidth = 1.3;
            ctx.beginPath();
            ctx.moveTo(x, y);
            ctx.lineTo(tailX, tailY);
            ctx.stroke();
          }
        } else if (now > nextShoot) {
          shooting = {
            x: width * (0.15 + Math.random() * 0.6),
            y: height * (0.05 + Math.random() * 0.3),
            vx: 0.34 + Math.random() * 0.18,
            vy: 0.12 + Math.random() * 0.08,
            start: now,
            life: 1000 + Math.random() * 400
          };
          nextShoot = now + 8000 + Math.random() * 7000;
        }
      }
    }

    function loop(now) {
      if (!running) return;
      draw(now);
      raf = window.requestAnimationFrame(loop);
    }

    function resize() {
      var rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);

      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      seed();
      draw(performance.now());
    }

    function start() {
      if (reduceMotion.matches || running) {
        draw(performance.now());
        return;
      }
      running = true;
      raf = window.requestAnimationFrame(loop);
    }

    function stop() {
      running = false;
      window.cancelAnimationFrame(raf);
    }

    var resizeFrame = 0;
    window.addEventListener('resize', function () {
      window.cancelAnimationFrame(resizeFrame);
      resizeFrame = window.requestAnimationFrame(resize);
    });

    resize();

    return { start: start, stop: stop };
  }

  /* ------------------------------------------------------------
     Opening the gate
     ------------------------------------------------------------ */

  function openUniverse() {
    if (mounted) return;
    mounted = true;

    window.clearTimeout(countdownTimer);
    if (starfield) starfield.stop();

    if (!gateEl || reduceMotion.matches) {
      mountExperience();
      finishOpening(0);
      return;
    }

    gateEl.classList.add('is-midnight');

    var timeEl = document.getElementById('gate-time');
    if (timeEl) timeEl.hidden = false;

    paint(0);

    window.setTimeout(function () {
      mountExperience();
      window.scrollTo(0, 0);

      gateEl.classList.add('is-leaving');

      window.setTimeout(function () {
        finishOpening(0);
      }, 1000);
    }, 1150);
  }

  function finishOpening(delay) {
    window.setTimeout(function () {
      mounted = true;
      document.documentElement.dataset.state = 'birthday';
      if (gateEl) {
        gateEl.remove();
        gateEl = null;
      }
    }, delay);
  }

  /* ------------------------------------------------------------
     Birthday experience
     ------------------------------------------------------------ */

  function mountExperience() {
    if (document.getElementById('experience')) return;

    var template = document.getElementById('universe-template');
    if (!template) return;

    document.body.appendChild(template.content.cloneNode(true));
    document.title = 'Happy Birthday, Kim ✦ Starlight';

    initGallery();
    initReveals();
    initNav();
    initConstellation();
    initLetter();
    initFinalStar();
  }

  function initNav() {
    var nav = document.getElementById('site-nav');
    var progress = document.getElementById('nav-progress');
    if (!nav) return;

    var pending = false;

    function update() {
      var y = window.scrollY || window.pageYOffset;
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(100, Math.max(0, (y / max) * 100)) : 0;

      if (progress) progress.style.setProperty('--progress', pct.toFixed(2) + '%');
      nav.classList.toggle('is-visible', y > Math.min(window.innerHeight * 0.55, 460));
      pending = false;
    }

    window.addEventListener('scroll', function () {
      if (!pending) {
        pending = true;
        window.requestAnimationFrame(update);
      }
    }, { passive: true });

    window.addEventListener('resize', update);
    update();
  }

  function initReveals() {
    var reveals = $$('.reveal');
    if (!reveals.length) return;

    if (!('IntersectionObserver' in window) || reduceMotion.matches) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    reveals.forEach(function (el) { observer.observe(el); });
  }

  /* ------------------------------------------------------------
     Gallery + lightbox
     ------------------------------------------------------------ */

  var photos = [];
  var currentPhoto = 0;
  var lastFocus = null;
  var lightbox = null;

  function initGallery() {
    var buttons = $$('.shot__btn');

    photos = buttons.map(function (button) {
      var img = $('img', button);
      var fig = button.closest('figure');
      var caption = fig ? $('.shot__cap', fig) : null;

      return {
        src: img ? img.getAttribute('data-src') : '',
        alt: img ? img.alt : '',
        caption: caption ? caption.textContent : ''
      };
    });

    buttons.forEach(function (button) {
      button.addEventListener('click', function () {
        openLightbox(parseInt(button.dataset.index, 10) || 0);
      });
    });

    initLightbox();

    $$('img[data-src]').forEach(function (img) {
      img.src = img.getAttribute('data-src');
      img.removeAttribute('data-src');
    });
  }

  function initLightbox() {
    lightbox = document.getElementById('lightbox');
    if (!lightbox) return;

    var closeButton = document.getElementById('lightbox-close');
    var prevButton = document.getElementById('lightbox-prev');
    var nextButton = document.getElementById('lightbox-next');

    if (closeButton) closeButton.addEventListener('click', function () { lightbox.close(); });
    if (prevButton) prevButton.addEventListener('click', function () { stepPhoto(-1); });
    if (nextButton) nextButton.addEventListener('click', function () { stepPhoto(1); });

    lightbox.addEventListener('click', function (event) {
      if (event.target === lightbox) lightbox.close();
    });

    lightbox.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepPhoto(-1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepPhoto(1);
      }
    });

    lightbox.addEventListener('close', function () {
      document.body.style.overflow = '';
      if (lastFocus) lastFocus.focus();
    });
  }

  function openLightbox(index) {
    if (!lightbox || !photos.length) return;

    currentPhoto = (index + photos.length) % photos.length;
    lastFocus = document.activeElement;

    if (!lightbox.open) {
      lightbox.showModal();
      document.body.style.overflow = 'hidden';
    }

    paintLightbox();
  }

  function stepPhoto(direction) {
    if (!photos.length) return;
    currentPhoto = (currentPhoto + direction + photos.length) % photos.length;
    paintLightbox();
  }

  function paintLightbox() {
    var photo = photos[currentPhoto];
    var img = document.getElementById('lightbox-image');
    var caption = document.getElementById('lightbox-caption');
    var count = document.getElementById('lightbox-count');

    if (!photo || !img) return;

    img.src = photo.src;
    img.alt = photo.alt;
    if (caption) caption.textContent = photo.caption;
    if (count) count.textContent = pad(currentPhoto + 1) + ' / ' + pad(photos.length);
  }

  /* ------------------------------------------------------------
     Constellation
     ------------------------------------------------------------ */

  var starMessages = {
    kindness: {
      kicker: 'The star of kindness',
      text: 'You show up for people in quiet, consistent ways — the kind that are easy to miss and impossible to forget. I noticed. I still owe you for it.'
    },
    humour: {
      kicker: 'The star of humour',
      text: "Nobody turns an ordinary conversation into an entire drama series quite like you. It's a talent. Please never fix it."
    },
    determination: {
      kicker: 'The star of determination',
      text: "You keep going, even when things get heavy. You don't always give yourself credit for that — so here it is, in writing."
    },
    friendship: {
      kicker: 'The star of friendship',
      text: 'Somewhere between random conversations, Shona-English chaos and the never-ending Bruce updates, this became one of my favourite friendships.'
    },
    memories: {
      kicker: 'The star of memories',
      text: "The best moments with you were never planned. Here's to the unplanned ones still waiting for us."
    },
    future: {
      kicker: 'The star of the future',
      text: 'Whatever comes next — school, plans, detours — I hope you walk into it knowing you can handle it. Because you usually can.'
    }
  };

  var visitedStars = new Set();
  var finalRevealed = false;

  function initConstellation() {
    $$('.star').forEach(function (button) {
      button.addEventListener('click', function () {
        visitStar(button);
      });
    });
  }

  function visitStar(button) {
    var key = button.dataset.star;
    var message = starMessages[key];
    if (!message) return;

    visitedStars.add(key);
    button.classList.add('is-lit');
    button.setAttribute('aria-pressed', 'true');

    var kicker = document.getElementById('star-message-kicker');
    var text = document.getElementById('star-message-text');
    var panel = document.getElementById('star-message');

    if (kicker) kicker.textContent = message.kicker;
    if (text) text.textContent = message.text;

    if (panel) {
      var rect = panel.getBoundingClientRect();
      if (rect.top < 0 || rect.bottom > window.innerHeight) {
        panel.scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'nearest'
        });
      }
    }

    if (panel && !reduceMotion.matches && typeof panel.animate === 'function') {
      panel.animate(
        [{ opacity: 0.4 }, { opacity: 1 }],
        { duration: 420, easing: 'ease-out' }
      );
    }

    var progress = document.getElementById('sky-progress');
    if (progress) {
      var n = visitedStars.size;
      progress.textContent = n === 6 ? 'All six stars visited' : n + ' of 6 stars visited';
      progress.classList.toggle('is-complete', n === 6);
    }

    if (visitedStars.size === 6) completeConstellation();
  }

  function completeConstellation() {
    var starButton = document.getElementById('final-star');
    var hint = document.getElementById('final-hint');
    var link = document.getElementById('star-message-link');

    if (starButton) {
      starButton.classList.add('is-awake');
      starButton.setAttribute('aria-disabled', 'false');
    }
    if (hint && !finalRevealed) {
      hint.textContent = 'The last star is awake. It\'s yours when you\'re ready.';
    }
    if (link) link.hidden = false;
  }

  /* ------------------------------------------------------------
     The letter
     ------------------------------------------------------------ */

  function initLetter() {
    var button = document.getElementById('open-letter');
    var wrap = document.getElementById('letter-wrap');
    var paper = document.getElementById('letter-paper');
    if (!button || !wrap || !paper) return;

    button.addEventListener('click', function () {
      if (wrap.classList.contains('is-opening')) return;

      wrap.classList.add('is-opening');
      button.setAttribute('aria-expanded', 'true');

      var delay = reduceMotion.matches ? 0 : 900;

      window.setTimeout(function () {
        paper.hidden = false;
        wrap.classList.add('is-open');
        button.tabIndex = -1;
        paper.focus({ preventScroll: true });

        window.setTimeout(function () {
          paper.scrollIntoView({
            behavior: reduceMotion.matches ? 'auto' : 'smooth',
            block: 'start'
          });
        }, reduceMotion.matches ? 0 : 80);
      }, delay);
    });
  }

  /* ------------------------------------------------------------
     Final star
     ------------------------------------------------------------ */

  function initFinalStar() {
    var button = document.getElementById('final-star');
    var hint = document.getElementById('final-hint');
    var message = document.getElementById('final-message');
    if (!button || !hint || !message) return;

    button.addEventListener('click', function () {
      if (visitedStars.size < 6) {
        var left = 6 - visitedStars.size;
        hint.textContent = 'Not yet — ' + left + (left === 1 ? ' star is' : ' stars are') +
          ' still asleep in the constellation.';
        return;
      }

      if (finalRevealed) return;
      finalRevealed = true;

      button.classList.add('is-awake');
      button.setAttribute('aria-disabled', 'false');
      message.hidden = false;
      hint.textContent = 'Some things are worth keeping.';

      burst(button);

      window.setTimeout(function () {
        message.focus({ preventScroll: true });
        message.scrollIntoView({
          behavior: reduceMotion.matches ? 'auto' : 'smooth',
          block: 'nearest'
        });
      }, reduceMotion.matches ? 0 : 300);
    });
  }

  function burst(star) {
    if (reduceMotion.matches) return;

    var layer = document.getElementById('final-burst');
    var host = star.closest('.final');
    if (!layer || !host) return;

    var starRect = star.getBoundingClientRect();
    var hostRect = host.getBoundingClientRect();
    var cx = starRect.left - hostRect.left + starRect.width / 2;
    var cy = starRect.top - hostRect.top + starRect.height / 2;

    for (var i = 0; i < 22; i++) {
      var spark = document.createElement('span');
      spark.className = 'spark';

      var size = 2 + Math.random() * 5;
      spark.style.width = size + 'px';
      spark.style.height = size + 'px';
      spark.style.left = cx + 'px';
      spark.style.top = cy + 'px';
      layer.appendChild(spark);

      var angle = Math.random() * Math.PI * 2;
      var distance = 50 + Math.random() * 150;
      var dx = (Math.cos(angle) * distance).toFixed(1);
      var dy = (Math.sin(angle) * distance).toFixed(1);

      var animation = spark.animate(
        [
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 0.95 },
          { transform: 'translate(calc(-50% + ' + dx + 'px), calc(-50% + ' + dy + 'px)) scale(0)', opacity: 0 }
        ],
        { duration: 900 + Math.random() * 700, easing: 'cubic-bezier(.16, .7, .3, 1)' }
      );

      (function (node) {
        animation.onfinish = function () { node.remove(); };
      })(spark);
    }
  }

  /* ------------------------------------------------------------
     Boot
     ------------------------------------------------------------ */

  function boot() {
    if (cfg.unlockedAtLoad) {
      document.documentElement.dataset.state = 'birthday';
      if (gateEl) {
        gateEl.remove();
        gateEl = null;
      }
      mountExperience();
      window.scrollTo(0, 0);
      return;
    }

    document.documentElement.dataset.state = 'gate';
    paint(Math.max(0, TARGET - Date.now()));

    var canvas = document.getElementById('starfield');
    if (canvas) starfield = makeStarfield(canvas);
    if (starfield) starfield.start();

    tick();

    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        if (starfield) starfield.stop();
      } else {
        if (starfield && !mounted) starfield.start();
        checkNow();
      }
    });

    window.addEventListener('focus', checkNow);
  }

  boot();
})();
