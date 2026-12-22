/* Confetti burst on CTA hover/click. No dependencies. */
(function () {
  'use strict';
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (typeof Element.prototype.animate !== 'function') return;

  var COLORS = ['#f7c948', '#ffe76a', '#081447', '#5680ff', '#ffffff'];
  var MAX_LIVE = 120;
  var live = 0;
  var layer = null;

  function getLayer() {
    if (!layer) {
      layer = document.createElement('div');
      layer.setAttribute('aria-hidden', 'true');
      layer.style.cssText =
        'position:fixed;inset:0;pointer-events:none;z-index:150;overflow:hidden;';
      document.body.appendChild(layer);
    }
    return layer;
  }

  function rand(min, max) { return min + Math.random() * (max - min); }

  function particle(x, y) {
    if (live >= MAX_LIVE) return;
    live++;
    var p = document.createElement('span');
    var size = rand(5, 10);
    var round = Math.random() < 0.35;
    p.style.cssText =
      'position:absolute;left:' + x + 'px;top:' + y + 'px;' +
      'width:' + size + 'px;height:' + (round ? size : size * 0.6) + 'px;' +
      'background:' + COLORS[(Math.random() * COLORS.length) | 0] + ';' +
      (round ? 'border-radius:50%;' : 'border-radius:1px;') +
      'will-change:transform,opacity;';
    getLayer().appendChild(p);

    var angle = rand(-Math.PI, Math.PI);
    var speed = rand(60, 240);
    var dx = Math.cos(angle) * speed;
    var dy = Math.sin(angle) * speed - rand(80, 160); // launch upward-ish
    var fall = rand(160, 320);                        // gravity pull-down
    var spin = rand(-540, 540);
    var ms = rand(700, 1100);

    var anim = p.animate(
      [
        { transform: 'translate(0,0) rotate(0deg)', opacity: 1 },
        { transform: 'translate(' + dx * 0.6 + 'px,' + dy * 0.6 + 'px) rotate(' + spin * 0.5 + 'deg)', opacity: 1, offset: 0.45 },
        { transform: 'translate(' + dx + 'px,' + (dy + fall) + 'px) rotate(' + spin + 'deg)', opacity: 0 }
      ],
      { duration: ms, easing: 'cubic-bezier(.16,.8,.4,1)' }
    );
    anim.onfinish = function () { p.remove(); live--; };
    anim.oncancel = anim.onfinish;
  }

  function burst(x, y, count) {
    for (var i = 0; i < count; i++) particle(x, y);
  }

  function centerOf(el) {
    var r = el.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  }

  var SELECTOR = '.btn-primary, .nav-cta';

  document.addEventListener('click', function (e) {
    var cta = e.target.closest && e.target.closest(SELECTOR);
    if (!cta) return;
    var c = centerOf(cta);
    burst(e.clientX || c.x, e.clientY || c.y, 26);
  });

  // small spark on hover, throttled per element; skipped on touch devices
  if (window.matchMedia('(hover: hover)').matches) {
    document.addEventListener('mouseenter', function (e) {
      var cta = e.target.closest && e.target.closest(SELECTOR);
      if (!cta) return;
      var now = Date.now();
      var last = +(cta.dataset.lastSpark || 0);
      if (now - last < 1500) return;
      cta.dataset.lastSpark = String(now);
      var c = centerOf(cta);
      burst(c.x, c.y, 8);
    }, true);
  }
})();

export {}
