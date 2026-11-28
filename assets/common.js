(function () {
  'use strict';

  var lastTouchTime = 0;

  function storageGet(key, fallback) {
    try {
      var val = window.localStorage.getItem(key);
      if (val === null || val === undefined) {
        return fallback;
      }
      return val;
    } catch (e) {
      return fallback;
    }
  }

  function storageSet(key, val) {
    try {
      window.localStorage.setItem(key, String(val));
      return true;
    } catch (e) {
      return false;
    }
  }

  function getBest(gameId) {
    var raw = storageGet('pp_best_' + gameId, null);
    if (raw === null || raw === '') {
      return null;
    }
    var num = parseInt(raw, 10);
    if (isNaN(num)) {
      return null;
    }
    return num;
  }

  function setBest(gameId, score, lowerIsBetter) {
    var cur = getBest(gameId);
    var isNew = false;
    var best = cur;
    if (cur === null) {
      best = score;
      isNew = true;
    } else if (lowerIsBetter) {
      if (score < cur) {
        best = score;
        isNew = true;
      }
    } else {
      if (score > cur) {
        best = score;
        isNew = true;
      }
    }
    if (isNew) {
      storageSet('pp_best_' + gameId, best);
    }
    return {
      best: best,
      isNew: isNew
    };
  }

  function addClass(el, cls) {
    if (!el) { return; }
    if (el.className.indexOf(cls) === -1) {
      el.className = el.className ? el.className + ' ' + cls : cls;
    }
  }

  function removeClass(el, cls) {
    if (!el) { return; }
    el.className = el.className.replace(new RegExp('(?:^|\\s)' + cls + '(?!\\S)', 'g'), '');
  }

  function bindTap(el, fn) {
    if (!el) { return; }
    el.addEventListener('touchstart', function (e) {
      e.preventDefault();
      lastTouchTime = Date.now();
      addClass(el, 'is-active');
      fn(e);
    }, false);
    el.addEventListener('touchend', function (e) {
      e.preventDefault();
      removeClass(el, 'is-active');
    }, false);
    el.addEventListener('touchcancel', function () {
      removeClass(el, 'is-active');
    }, false);
    el.addEventListener('mousedown', function (e) {
      if (Date.now() - lastTouchTime < 500) {
        return;
      }
      addClass(el, 'is-active');
      fn(e);
    }, false);
    el.addEventListener('mouseup', function () {
      removeClass(el, 'is-active');
    }, false);
    el.addEventListener('mouseleave', function () {
      removeClass(el, 'is-active');
    }, false);
  }

  function bindHold(el, onDown, onUp) {
    if (!el) { return; }
    var holding = false;
    el.addEventListener('touchstart', function (e) {
      e.preventDefault();
      lastTouchTime = Date.now();
      if (!holding) {
        holding = true;
        addClass(el, 'is-active');
        if (onDown) { onDown(e); }
      }
    }, false);
    el.addEventListener('touchend', function (e) {
      e.preventDefault();
      if (holding) {
        holding = false;
        removeClass(el, 'is-active');
        if (onUp) { onUp(e); }
      }
    }, false);
    el.addEventListener('touchcancel', function () {
      if (holding) {
        holding = false;
        removeClass(el, 'is-active');
        if (onUp) { onUp(); }
      }
    }, false);
    el.addEventListener('mousedown', function (e) {
      if (Date.now() - lastTouchTime < 500) {
        return;
      }
      if (!holding) {
        holding = true;
        addClass(el, 'is-active');
        if (onDown) { onDown(e); }
      }
    }, false);
    el.addEventListener('mouseup', function (e) {
      if (holding) {
        holding = false;
        removeClass(el, 'is-active');
        if (onUp) { onUp(e); }
      }
    }, false);
    el.addEventListener('mouseleave', function (e) {
      if (holding) {
        holding = false;
        removeClass(el, 'is-active');
        if (onUp) { onUp(e); }
      }
    }, false);
  }

  function initMenuButton() {
    var btns = document.querySelectorAll('.btn-menu, .js-menu-link');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        function goBack(e) {
          if (e && e.preventDefault) { e.preventDefault(); }
          if (window.parent && window.parent !== window) {
            try {
              window.parent.postMessage('pocketplay_close_game', '*');
              return;
            } catch (err) {}
          }
          var href = btn.getAttribute('href');
          if (href) {
            window.location.href = href;
          }
        }
        btn.addEventListener('touchstart', goBack, false);
        btn.addEventListener('click', goBack, false);
      })(btns[i]);
    }
  }

  function initStandaloneLinks() {
    document.addEventListener('click', function (e) {
      var target = e.target;
      while (target && target.tagName !== 'A') {
        target = target.parentNode;
      }
      if (target && target.tagName === 'A') {
        var href = target.getAttribute('href');
        if (href && href.indexOf('http') !== 0 && href.indexOf('#') !== 0 && href.indexOf('javascript:') !== 0) {
          e.preventDefault();
          window.location.href = href;
        }
      }
    }, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function () {
      initMenuButton();
      initStandaloneLinks();
    }, false);
  } else {
    initMenuButton();
    initStandaloneLinks();
  }

  function preventScroll() {
    document.addEventListener('touchmove', function (e) {
      e.preventDefault();
    }, false);
    document.addEventListener('gesturestart', function (e) {
      e.preventDefault();
    }, false);
  }

  function raf(cb) {
    var fn = window.requestAnimationFrame ||
      window.webkitRequestAnimationFrame ||
      function (callback) {
        return window.setTimeout(function () {
          callback(Date.now());
        }, 16);
      };
    return fn(cb);
  }

  function cancelRaf(id) {
    var fn = window.cancelAnimationFrame ||
      window.webkitCancelAnimationFrame ||
      window.clearTimeout;
    fn(id);
  }

  function dpr() {
    var r = window.devicePixelRatio || 1;
    return r > 2 ? 2 : r;
  }

  function sizeCanvas(canvas, cssW, cssH) {
    var ratio = dpr();
    var w = Math.floor(cssW);
    var h = Math.floor(cssH);
    canvas.width = Math.floor(w * ratio);
    canvas.height = Math.floor(h * ratio);
    canvas.style.width = w + 'px';
    canvas.style.height = h + 'px';
    var ctx = canvas.getContext('2d');
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    return {
      ctx: ctx,
      w: w,
      h: h,
      dpr: ratio
    };
  }

  function drawBevelRect(ctx, x, y, w, h, fill, hi, lo) {
    var rx = Math.floor(x);
    var ry = Math.floor(y);
    var rw = Math.floor(w);
    var rh = Math.floor(h);
    if (rw <= 0 || rh <= 0) { return; }
    ctx.fillStyle = fill;
    ctx.fillRect(rx, ry, rw, rh);
    if (rw >= 4 && rh >= 4) {
      ctx.fillStyle = hi;
      ctx.fillRect(rx, ry, rw, 2);
      ctx.fillRect(rx, ry, 2, rh);
      ctx.fillStyle = lo;
      ctx.fillRect(rx, ry + rh - 2, rw, 2);
      ctx.fillRect(rx + rw - 2, ry, 2, rh);
    }
  }

  function showOverlay(title, scoreText, bestText, isNewRecord) {
    var ov = document.getElementById('game-overlay');
    if (!ov) { return; }
    var t = document.getElementById('ov-title');
    var s = document.getElementById('ov-score');
    var b = document.getElementById('ov-best');
    var n = document.getElementById('ov-new');
    if (t) { t.innerHTML = title; }
    if (s) { s.innerHTML = scoreText; }
    if (b) { b.innerHTML = bestText; }
    if (n) {
      if (isNewRecord) {
        addClass(n, 'is-visible');
      } else {
        removeClass(n, 'is-visible');
      }
    }
    addClass(ov, 'is-visible');
  }

  function hideOverlay() {
    var ov = document.getElementById('game-overlay');
    if (ov) {
      removeClass(ov, 'is-visible');
    }
  }

  window.PocketPlay = {
    storageGet: storageGet,
    storageSet: storageSet,
    getBest: getBest,
    setBest: setBest,
    addClass: addClass,
    removeClass: removeClass,
    bindTap: bindTap,
    bindHold: bindHold,
    initMenuButton: initMenuButton,
    preventScroll: preventScroll,
    raf: raf,
    cancelRaf: cancelRaf,
    dpr: dpr,
    sizeCanvas: sizeCanvas,
    drawBevelRect: drawBevelRect,
    showOverlay: showOverlay,
    hideOverlay: hideOverlay
  };
})();
