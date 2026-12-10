/* Birthday state — single source of truth, resolved before first paint. */
(function () {
  'use strict';

  var BIRTHDAY_ISO = '2026-12-11T00:00:00+02:00';
  var target = Date.parse(BIRTHDAY_ISO);

  var isLocal = location.protocol === 'file:' ||
    location.hostname === 'localhost' ||
    location.hostname === '127.0.0.1' ||
    location.hostname === '';

  var mode = 'auto';

  if (isLocal) {
    try {
      var params = new URLSearchParams(location.search);

      if (params.get('state') === 'birthday') {
        target = Date.now() - 1000;
        mode = 'preview-birthday';
      } else if (params.get('state') === 'gate') {
        target = Date.now() + 86400000;
        mode = 'preview-gate';
      }

      var seconds = parseInt(params.get('in'), 10);
      if (!isNaN(seconds)) {
        target = Date.now() + Math.max(0, seconds) * 1000;
        mode = 'preview-countdown';
      }
    } catch (err) {
      /* no preview controls */
    }
  }

  window.STARLIGHT = {
    target: target,
    mode: mode,
    unlockedAtLoad: Date.now() >= target
  };

  document.documentElement.dataset.state =
    window.STARLIGHT.unlockedAtLoad ? 'birthday' : 'gate';
})();
