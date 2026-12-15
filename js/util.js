/* Small helpers shared by every module. */
(function () {
  'use strict';

  var U = {};

  U.clamp = function (v, lo, hi) { return v < lo ? lo : v > hi ? hi : v; };
  U.lerp = function (a, b, t) { return a + (b - a) * t; };
  U.dist = function (ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); };
  U.ease = function (t) { return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2; };

  /* A small seeded generator, so that the hand-drawn details are the same on every visit. */
  U.rng = function (seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };

  /* Is the point inside the polygon?  poly is [[x, y], ...]. */
  U.inPoly = function (x, y, poly) {
    var inside = false;
    for (var i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][0], yi = poly[i][1], xj = poly[j][0], yj = poly[j][1];
      if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
    }
    return inside;
  };

  /* Total length of a polyline, and the point a given distance along it. */
  U.lineLength = function (p) {
    var n = 0;
    for (var i = 1; i < p.length; i++) n += U.dist(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]);
    return n;
  };
  U.along = function (p, d) {
    for (var i = 1; i < p.length; i++) {
      var seg = U.dist(p[i - 1][0], p[i - 1][1], p[i][0], p[i][1]);
      if (d <= seg || i === p.length - 1) {
        var t = seg ? U.clamp(d / seg, 0, 1) : 0;
        return [U.lerp(p[i - 1][0], p[i][0], t), U.lerp(p[i - 1][1], p[i][1], t), Math.atan2(p[i][1] - p[i - 1][1], p[i][0] - p[i - 1][0])];
      }
      d -= seg;
    }
    return [p[0][0], p[0][1], 0];
  };

  /* Build a DOM element:  el('div.card', {onclick: f}, [child, 'text'])  */
  U.el = function (spec, attrs, kids) {
    var parts = spec.split('.');
    var node = document.createElement(parts[0] || 'div');
    if (parts.length > 1) node.className = parts.slice(1).join(' ');
    if (attrs) {
      for (var k in attrs) {
        if (k === 'html') node.innerHTML = attrs[k];
        else if (k === 'text') node.textContent = attrs[k];
        else if (k.slice(0, 2) === 'on') node.addEventListener(k.slice(2), attrs[k]);
        else if (attrs[k] !== null && attrs[k] !== undefined) node.setAttribute(k, attrs[k]);
      }
    }
    (kids || []).forEach(function (kid) {
      if (kid === null || kid === undefined) return;
      node.appendChild(typeof kid === 'string' ? document.createTextNode(kid) : kid);
    });
    return node;
  };

  U.shuffle = function (list, rand) {
    var a = list.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor((rand || Math.random)() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  };

  /* "6:1" and "6:13" -> "6:1–13";  "24:1" and "25:12" -> "24:1 – 25:12" */
  U.span = function (from, to) {
    var a = from.split(':'), b = to.split(':');
    if (from === to) return from;
    return a[0] === b[0] ? from + '–' + b[1] : from + ' – ' + to;
  };

  window.U = U;
})();
