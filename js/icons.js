/* Line emblems for the places, drawn on a 48-unit grid centred on (0, 0).
   The same drawings are used on the map and in the pages of the game. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  /* helpers: each takes the 2D context first */
  function line(c, pts, close) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    if (close) c.closePath();
    c.stroke();
  }
  function shape(c, pts) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath(); c.fill(); c.stroke();
  }
  function ring(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.stroke(); }
  function dot(c, x, y, r) { var f = c.fillStyle; c.fillStyle = c.strokeStyle; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = f; }
  function disc(c, x, y, r) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.stroke(); }
  function curve(c, x0, y0, cx, cy, x1, y1) { c.beginPath(); c.moveTo(x0, y0); c.quadraticCurveTo(cx, cy, x1, y1); c.stroke(); }
  function leaf(c, x0, y0, x1, y1, bulge) {
    var mx = (x0 + x1) / 2, my = (y0 + y1) / 2, nx = -(y1 - y0), ny = x1 - x0;
    var l = Math.sqrt(nx * nx + ny * ny) || 1; nx = nx / l * bulge; ny = ny / l * bulge;
    c.beginPath(); c.moveTo(x0, y0);
    c.quadraticCurveTo(mx + nx, my + ny, x1, y1);
    c.quadraticCurveTo(mx - nx * 0.25, my - ny * 0.25, x0, y0);
    c.fill(); c.stroke();
  }
  function wave(c, x0, x1, y, amp) {
    c.beginPath(); c.moveTo(x0, y);
    var step = (x1 - x0) / 4;
    for (var i = 0; i < 4; i++) c.quadraticCurveTo(x0 + step * (i + 0.5), y + (i % 2 ? amp : -amp), x0 + step * (i + 1), y);
    c.stroke();
  }
  function rays(c, x, y, r0, r1, n, from, to) {
    for (var i = 0; i < n; i++) {
      var a = from + (to - from) * (n === 1 ? 0 : i / (n - 1));
      c.beginPath(); c.moveTo(x + Math.cos(a) * r0, y + Math.sin(a) * r0); c.lineTo(x + Math.cos(a) * r1, y + Math.sin(a) * r1); c.stroke();
    }
  }

  var I = {};

  I.seraph = function (c) {
    leaf(c, 0, 0, -17, -15, 6); leaf(c, 0, 0, 17, -15, -6);
    leaf(c, 0, 1, -20, 3, 5); leaf(c, 0, 1, 20, 3, -5);
    leaf(c, 0, 2, -11, 19, 5); leaf(c, 0, 2, 11, 19, -5);
    disc(c, 0, 0, 4.2);
  };
  I.temple = function (c) {
    shape(c, [-18, -5, 0, -18, 18, -5]);
    [-13, -4.5, 4.5, 13].forEach(function (x) { line(c, [x, -5, x, 13]); });
    line(c, [-19, 13, 19, 13]); line(c, [-21, 17, 21, 17]);
  };
  I.city = function (c) {
    shape(c, [-19, 17, -19, -3, -15, -3, -15, -7, -11, -7, -11, -3, -6, -3, -6, -12, -2, -12, -2, -16, 2, -16, 2, -12, 6, -12, 6, -3, 11, -3, 11, -7, 15, -7, 15, -3, 19, -3, 19, 17]);
    c.beginPath(); c.moveTo(-4, 17); c.lineTo(-4, 8); c.arc(0, 8, 4, Math.PI, 0); c.lineTo(4, 17); c.stroke();
  };
  I.vine = function (c) {
    [[-5, -3], [1, -3], [7, -3], [-2, 3], [4, 3], [1, 9]].forEach(function (p) { disc(c, p[0], p[1], 3.4); });
    curve(c, 1, -6, 0, -14, -8, -17);
    leaf(c, 0, -11, 13, -16, -6);
  };
  I.pool = function (c) {
    c.beginPath(); c.ellipse(0, 4, 19, 10, 0, 0, TAU); c.fill(); c.stroke();
    wave(c, -11, 11, 2, 2.2); wave(c, -8, 8, 8, 2);
    line(c, [-19, -10, -9, -14, 9, -14, 19, -10]);
  };
  I.scroll = function (c) {
    shape(c, [-13, -14, 13, -14, 13, 14, -13, 14]);
    disc(c, -15, -14, 3); disc(c, 15, -14, 3); disc(c, -15, 14, 3); disc(c, 15, 14, 3);
    [-7, -2, 3, 8].forEach(function (y) { line(c, [-8, y, 8, y]); });
  };
  I.star = function (c) {
    shape(c, [0, -19, 4, -5, 18, -2, 6, 4, 9, 18, 0, 9, -9, 18, -6, 4, -18, -2, -4, -5]);
  };
  I.stump = function (c) {
    shape(c, [-12, 18, -8, 4, 8, 4, 12, 18]);
    line(c, [-17, 18, 17, 18]);
    curve(c, 2, 4, 6, -6, 1, -14);
    leaf(c, 3, -3, 12, -8, -4); leaf(c, 3, -8, -7, -12, 4);
    disc(c, 0, -17, 3);
  };
  I.spring = function (c) {
    shape(c, [-19, 17, -14, 4, -5, 8, 1, 0, 9, 7, 15, 3, 19, 17]);
    curve(c, 1, -1, -3, -12, -10, -8); curve(c, 1, -1, 5, -14, 12, -9); curve(c, 1, -1, 1, -15, 1, -18);
    wave(c, -12, 12, 13, 1.6);
  };
  I.tower = function (c) {
    shape(c, [-9, 18, -7, -8, -11, -8, -11, -17, -6, -17, -6, -13, -2, -13, -2, -17, 2, -17, 2, -13, 6, -13, 6, -17, 11, -17, 11, -8, 7, -8, 9, 18]);
    line(c, [0, -3, 0, 3]); line(c, [-3, 18, -3, 11, 3, 11, 3, 18]);
  };
  I.key = function (c) {
    ring(c, -10, -9, 6.5); ring(c, -10, -9, 2.5);
    line(c, [-5, -4, 15, 16]); line(c, [9, 10, 14, 5]); line(c, [13, 14, 18, 9]);
  };
  I.gate = function (c) {
    c.beginPath(); c.moveTo(-15, 18); c.lineTo(-15, -4); c.arc(0, -4, 15, Math.PI, 0); c.lineTo(15, 18); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.moveTo(-8, 18); c.lineTo(-8, -3); c.arc(0, -3, 8, Math.PI, 0); c.lineTo(8, 18); c.stroke();
    line(c, [0, -11, 0, 18]);
  };
  I.stone = function (c) {
    shape(c, [-17, -3, -3, -12, 17, -6, 17, 10, 3, 17, -17, 11]);
    line(c, [-17, -3, 3, 3, 17, -6]); line(c, [3, 3, 3, 17]);
  };
  I.altar = function (c) {
    shape(c, [-14, 18, -14, 2, 14, 2, 14, 18]);
    line(c, [-17, 2, -17, -4, -11, 2]); line(c, [17, 2, 17, -4, 11, 2]);
    c.beginPath(); c.moveTo(-6, 2); c.quadraticCurveTo(-8, -8, 0, -18); c.quadraticCurveTo(8, -8, 6, 2); c.stroke();
    curve(c, 0, 2, 3, -4, 0, -9);
  };
  I.palm = function (c) {
    curve(c, -2, 19, 3, 4, 0, -7);
    curve(c, 0, -7, -8, -17, -18, -9); curve(c, 0, -7, 8, -17, 18, -9);
    curve(c, 0, -7, -12, -9, -17, 1); curve(c, 0, -7, 12, -9, 17, 1); curve(c, 0, -7, 0, -16, 3, -19);
    line(c, [-12, 19, 10, 19]);
  };
  I.crown = function (c) {
    shape(c, [-16, 12, -18, -8, -8, 2, 0, -14, 8, 2, 18, -8, 16, 12]);
    line(c, [-16, 7, 16, 7]);
    dot(c, -18, -10, 2); dot(c, 0, -16, 2); dot(c, 18, -10, 2);
  };
  I.sword = function (c) {
    shape(c, [0, -20, 3.5, -15, 3.5, 6, -3.5, 6, -3.5, -15]);
    line(c, [-10, 6, 10, 6]); line(c, [0, 6, 0, 16]); disc(c, 0, 18, 2.4);
  };
  I.flower = function (c) {
    leaf(c, 0, -2, 0, -19, 5); leaf(c, 0, -2, -13, -13, 5); leaf(c, 0, -2, 13, -13, -5);
    line(c, [0, -2, 0, 19]);
    leaf(c, 0, 8, -11, 3, 3); leaf(c, 0, 13, 11, 8, -3);
  };
  I.tents = function (c) {
    shape(c, [-20, 16, -9, -8, 2, 16]); line(c, [-9, -8, -9, -13]); line(c, [-9, 16, -9, 4]);
    shape(c, [-2, 16, 9, -3, 20, 16]); line(c, [9, -3, 9, -8]); line(c, [9, 16, 9, 7]);
  };
  I.letter = function (c) {
    shape(c, [-15, -13, 15, -13, 15, 13, -15, 13]);
    [-7, -2, 3].forEach(function (y) { line(c, [-9, y, 9, y]); });
    disc(c, 8, 9, 3.6);
    curve(c, -15, -13, -19, -15, -15, -17); curve(c, 15, 13, 19, 15, 15, 17);
  };
  I.sundial = function (c) {
    line(c, [-19, 18, -19, 12, -12, 12, -12, 6, -5, 6, -5, 0, 2, 0, 2, -6, 9, -6, 9, 18, -19, 18]);
    disc(c, 12, -13, 4); rays(c, 12, -13, 6, 9, 7, Math.PI * 0.6, Math.PI * 2.1);
    line(c, [9, -6, -14, 12]);
  };
  I.jar = function (c) {
    c.beginPath(); c.moveTo(-5, -17); c.lineTo(5, -17); c.lineTo(4, -11);
    c.quadraticCurveTo(15, -4, 11, 9); c.quadraticCurveTo(8, 17, 0, 18); c.quadraticCurveTo(-8, 17, -11, 9);
    c.quadraticCurveTo(-15, -4, -4, -11); c.closePath(); c.fill(); c.stroke();
    curve(c, -5, -11, -13, -12, -11, -2); curve(c, 5, -11, 13, -12, 11, -2);
  };
  I.ziggurat = function (c) {
    shape(c, [-19, 18, -19, 8, 19, 8, 19, 18]);
    shape(c, [-13, 8, -13, -2, 13, -2, 13, 8]);
    shape(c, [-7, -2, -7, -11, 7, -11, 7, -2]);
    shape(c, [-3, -11, -3, -17, 3, -17, 3, -11]);
    line(c, [-2, 18, -1, -2]); line(c, [2, 18, 1, -2]);
  };
  I.idol = function (c) {
    shape(c, [-11, 18, -11, 12, 11, 12, 11, 18]);
    shape(c, [-6, 12, -6, -6, 6, -6, 6, 12]);
    disc(c, 0, -12, 5);
    line(c, [-6, -2, -13, 4]); line(c, [6, -2, 13, 4]);
    line(c, [-3, -13, -1, -13]); line(c, [1, -13, 3, -13]);
  };
  I.eagle = function (c) {
    c.beginPath(); c.moveTo(0, -2); c.quadraticCurveTo(-8, -16, -21, -9); c.quadraticCurveTo(-12, -6, -9, 2);
    c.quadraticCurveTo(-4, 2, 0, 8); c.quadraticCurveTo(4, 2, 9, 2); c.quadraticCurveTo(12, -6, 21, -9);
    c.quadraticCurveTo(8, -16, 0, -2); c.closePath(); c.fill(); c.stroke();
    line(c, [0, 8, -4, 17]); line(c, [0, 8, 4, 17]); line(c, [0, 8, 0, 18]);
    dot(c, 0, -5, 1.6);
  };
  I.lamb = function (c) {
    c.beginPath(); c.ellipse(-1, 2, 12, 8, 0, 0, TAU); c.fill(); c.stroke();
    disc(c, 13, -5, 5);
    line(c, [-8, 9, -8, 18]); line(c, [-3, 10, -3, 18]); line(c, [4, 10, 4, 18]); line(c, [8, 8, 8, 18]);
    curve(c, -13, 0, -18, -2, -17, 4);
    line(c, [10, -9, 8, -13]); line(c, [15, -10, 17, -13]);
  };
  I.hand = function (c) {
    c.beginPath(); c.moveTo(-10, 18); c.lineTo(-11, 2); c.lineTo(-11, -9); c.lineTo(-7, -9); c.lineTo(-7, 0);
    c.lineTo(-6, -15); c.lineTo(-2, -15); c.lineTo(-2, -1); c.lineTo(-1, -18); c.lineTo(3, -18); c.lineTo(3, -1);
    c.lineTo(5, -14); c.lineTo(9, -14); c.lineTo(8, 2); c.lineTo(14, -3); c.lineTo(17, 0); c.lineTo(9, 12); c.lineTo(8, 18);
    c.closePath(); c.fill(); c.stroke();
    line(c, [-4, 6, 4, 6]); line(c, [0, 2, 0, 10]);
  };
  I.mountain = function (c) {
    shape(c, [-20, 17, -6, -14, 2, 2, 8, -6, 20, 17]);
    line(c, [-10, -5, -6, -8, -3, -4]); line(c, [5, -2, 8, 0, 11, -1]);
  };
  I.ruin = function (c) {
    line(c, [-20, 17, 20, 17]);
    shape(c, [-15, 17, -15, -13, -9, -9, -9, 17]);
    shape(c, [-3, 17, -3, -3, 0, -6, 3, -2, 3, 17]);
    shape(c, [9, 17, 9, 6, 13, 9, 15, 5, 15, 17]);
    line(c, [-17, -13, -7, -13]);
    dot(c, -6, 14, 1.6); dot(c, 6, 15, 1.4); dot(c, 18, 14, 1.2);
  };
  I.bread = function (c) {
    c.beginPath(); c.ellipse(0, 4, 18, 11, 0, 0, TAU); c.fill(); c.stroke();
    curve(c, -11, 0, 0, -8, 11, 0); line(c, [0, -6, 0, 14]); line(c, [-13, 5, 13, 5]);
  };
  I.sunrise = function (c) {
    c.beginPath(); c.arc(0, 8, 10, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
    rays(c, 0, 8, 13, 20, 7, Math.PI * 1.08, Math.PI * 1.92);
    line(c, [-21, 8, 21, 8]);
    line(c, [-17, 14, -9, 14]); line(c, [-3, 14, 5, 14]); line(c, [11, 14, 17, 14]);
  };
  I.dove = function (c) {
    c.beginPath(); c.moveTo(0, 17); c.quadraticCurveTo(-5, 8, -3, 0); c.quadraticCurveTo(-14, -3, -20, -14);
    c.quadraticCurveTo(-8, -12, -2, -7); c.quadraticCurveTo(0, -12, 0, -18); c.quadraticCurveTo(0, -12, 2, -7);
    c.quadraticCurveTo(8, -12, 20, -14); c.quadraticCurveTo(14, -3, 3, 0); c.quadraticCurveTo(5, 8, 0, 17);
    c.closePath(); c.fill(); c.stroke();
    dot(c, 0, 11, 1.4);
  };
  I.press = function (c) {
    shape(c, [-17, 18, -17, 2, 17, 2, 17, 18]);
    line(c, [-17, 8, 17, 8]);
    [[-7, -5], [0, -5], [7, -5], [-3.5, -11], [3.5, -11], [0, -17]].forEach(function (p) { disc(c, p[0], p[1], 3.1); });
    line(c, [20, 14, 20, 18]);
  };
  I.newearth = function (c) {
    disc(c, 0, -8, 6); rays(c, 0, -8, 9, 13, 8, 0, TAU * 7 / 8);
    curve(c, -21, 16, 0, 2, 21, 16);
    dot(c, -16, -13, 1.6); dot(c, 16, -15, 1.6); dot(c, -11, -2, 1.3); dot(c, 13, -3, 1.3);
    line(c, [-21, 18, 21, 18]);
  };
  I.throne = function (c) {
    shape(c, [-11, 6, -11, -18, 11, -18, 11, 6]);
    shape(c, [-15, 12, -15, 4, 15, 4, 15, 12]);
    line(c, [-13, 12, -13, 18]); line(c, [13, 12, 13, 18]);
    line(c, [-15, 4, -15, -6]); line(c, [15, 4, 15, -6]);
    shape(c, [-7, 19, -7, 15, 7, 15, 7, 19]);
    line(c, [-6, -13, 6, -13]);
  };
  I.pyramid = function (c) {
    shape(c, [-20, 16, -3, -15, 14, 16]);
    line(c, [-3, -15, 4, 16]);
    shape(c, [6, 16, 14, 2, 21, 16]);
    disc(c, 15, -12, 3.4);
  };
  I.ship = function (c) {
    c.beginPath(); c.moveTo(-19, 4); c.quadraticCurveTo(-12, 16, 0, 16); c.quadraticCurveTo(12, 16, 19, 4); c.closePath(); c.fill(); c.stroke();
    line(c, [0, 4, 0, -18]);
    c.beginPath(); c.moveTo(0, -16); c.quadraticCurveTo(15, -10, 13, 1); c.lineTo(0, 1); c.closePath(); c.fill(); c.stroke();
    wave(c, -20, 20, 20, 1.6);
  };
  I.axe = function (c) {
    line(c, [-12, 19, 6, -17]);
    c.beginPath(); c.moveTo(2, -9); c.quadraticCurveTo(14, -19, 19, -6); c.quadraticCurveTo(13, -2, 8, 3); c.closePath(); c.fill(); c.stroke();
  };
  I.serpent = function (c) {
    c.beginPath(); c.moveTo(-15, 17); c.bezierCurveTo(12, 19, 14, 6, -2, 4); c.bezierCurveTo(-16, 2, -12, -11, 4, -10); c.bezierCurveTo(10, -10, 13, -13, 12, -17); c.stroke();
    disc(c, 12, -17, 2.8); line(c, [14, -19, 18, -21]); line(c, [15, -17, 19, -16]);
  };
  I.fire = function (c) {
    c.beginPath(); c.moveTo(0, -19); c.quadraticCurveTo(14, -4, 11, 8); c.quadraticCurveTo(8, 18, 0, 18);
    c.quadraticCurveTo(-8, 18, -11, 8); c.quadraticCurveTo(-13, -1, -5, -8); c.quadraticCurveTo(-4, -1, 0, 0);
    c.quadraticCurveTo(4, -8, 0, -19); c.closePath(); c.fill(); c.stroke();
    curve(c, -3, 14, -5, 6, 1, 4); curve(c, 4, 14, 6, 9, 3, 6);
  };
  I.river = function (c) {
    wave(c, -20, 20, 0, 3); wave(c, -20, 20, 8, 3); wave(c, -20, 20, 16, 3);
    line(c, [-8, -3, -10, -19]); line(c, [-10, -19, -15, -12]); line(c, [-10, -15, -5, -10]);
    line(c, [7, -3, 8, -15]); line(c, [8, -15, 13, -9]);
  };
  I.tree = function (c) {
    line(c, [0, 19, 0, 2]); line(c, [-7, 19, 7, 19]);
    shape(c, [0, -19, 9, -8, 4, -8, 13, 2, 5, 2, 14, 11, -14, 11, -5, 2, -13, 2, -4, -8, -9, -8]);
  };
  I.wall = function (c) {
    shape(c, [-19, 18, -19, -4, -12, -10, -5, -4, 2, -12, 8, -2, 14, -7, 19, 2, 19, 18]);
    line(c, [-19, 4, 19, 4]); line(c, [-19, 11, 19, 11]);
    line(c, [-9, -2, -9, 4]); line(c, [3, -3, 3, 4]); line(c, [-14, 4, -14, 11]); line(c, [-2, 4, -2, 11]); line(c, [10, 4, 10, 11]);
    line(c, [-8, 11, -8, 18]); line(c, [5, 11, 5, 18]);
  };
  I.feet = function (c) {
    c.beginPath(); c.ellipse(-8, 4, 5.5, 10, -0.12, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(8, -3, 5.5, 10, 0.12, 0, TAU); c.fill(); c.stroke();
    [-12, -9, -6, -3].forEach(function (x, i) { dot(c, x, -10 + i * 0.4, 1.5); });
    [4, 7, 10, 13].forEach(function (x, i) { dot(c, x, -16.4 - i * 0.4 + 1.2, 1.5); });
  };
  I.reed = function (c) {
    line(c, [-10, 19, -8, -2, 3, -14]);
    line(c, [0, 19, 1, -17]); line(c, [9, 19, 8, -9]);
    leaf(c, 1, -17, 2, -8, 2.5); leaf(c, 8, -9, 9, -1, 2.5);
    wave(c, -18, 18, 19, 1.5);
  };
  I.scales = function (c) {
    line(c, [0, -18, 0, 16]); line(c, [-9, 17, 9, 17]); line(c, [-17, -12, 17, -12]);
    line(c, [-17, -12, -21, 2]); line(c, [-17, -12, -13, 2]); line(c, [17, -12, 13, 2]); line(c, [17, -12, 21, 2]);
    c.beginPath(); c.arc(-17, 2, 5, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    c.beginPath(); c.arc(17, 2, 5, 0, Math.PI); c.closePath(); c.fill(); c.stroke();
    disc(c, 0, -18, 2);
  };
  I.road = function (c) {
    c.beginPath(); c.moveTo(-14, 19); c.bezierCurveTo(-6, 6, 12, 6, 2, -6); c.bezierCurveTo(-3, -12, 2, -15, 5, -18); c.stroke();
    c.beginPath(); c.moveTo(6, 19); c.bezierCurveTo(8, 10, 21, 4, 9, -8); c.bezierCurveTo(6, -12, 8, -15, 9, -18); c.stroke();
    line(c, [-20, -18, 20, -18]);
    disc(c, -12, -8, 3);
  };
  I.vessel = function (c) {
    c.beginPath(); c.moveTo(-13, -15); c.lineTo(13, -15); c.quadraticCurveTo(12, 2, 0, 3); c.quadraticCurveTo(-12, 2, -13, -15); c.closePath(); c.fill(); c.stroke();
    line(c, [0, 3, 0, 13]); shape(c, [-9, 18, -5, 13, 5, 13, 9, 18]);
    wave(c, -9, 9, -10, 1.4);
  };
  I.beast = function (c) {
    c.beginPath(); c.moveTo(-15, 4); c.quadraticCurveTo(-13, -5, -5, -4); c.quadraticCurveTo(-1, -13, 4, -4);
    c.quadraticCurveTo(10, -4, 11, -13); c.lineTo(17, -15); c.lineTo(18, -10); c.lineTo(14, -9); c.quadraticCurveTo(14, 2, 9, 5);
    c.closePath(); c.fill(); c.stroke();
    line(c, [-12, 4, -13, 18]); line(c, [-7, 5, -7, 18]); line(c, [5, 5, 5, 18]); line(c, [9, 4, 10, 18]);
    shape(c, [-6, -5, -6, -11, 3, -11, 3, -5]);
  };
  I.eye = function (c) {
    c.beginPath(); c.moveTo(-19, 0); c.quadraticCurveTo(0, -17, 19, 0); c.quadraticCurveTo(0, 17, -19, 0); c.closePath(); c.fill(); c.stroke();
    ring(c, 0, 0, 6.5); dot(c, 0, 0, 2.6);
  };
  I.book = function (c) {
    shape(c, [-19, -13, -2, -10, -2, 16, -19, 13]);
    shape(c, [19, -13, 2, -10, 2, 16, 19, 13]);
    [-5, 0, 5].forEach(function (y) { line(c, [-15, y - 2, -6, y]); line(c, [15, y - 2, 6, y]); });
  };
  I.note = function (c) {
    line(c, [-5, 12, -5, -14, 12, -18, 12, 8]);
    c.beginPath(); c.ellipse(-10, 13, 5.5, 4, -0.3, 0, TAU); c.fill(); c.stroke();
    c.beginPath(); c.ellipse(7, 9, 5.5, 4, -0.3, 0, TAU); c.fill(); c.stroke();
  };
  I.menu = function (c) { line(c, [-15, -10, 15, -10]); line(c, [-15, 0, 15, 0]); line(c, [-15, 10, 15, 10]); };
  I.walls2 = I.wall;

  var ICONS = {
    names: Object.keys(I),

    /* Draw an emblem centred on (x, y), `size` pixels across. */
    draw: function (ctx, name, x, y, size, ink, fill) {
      var f = I[name] || I.star;
      var k = size / 48;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(k, k);
      ctx.lineWidth = Math.max(1.5, 1.15 / k);
      ctx.lineJoin = 'round'; ctx.lineCap = 'round';
      ctx.strokeStyle = ink || '#3a2a1c';
      ctx.fillStyle = fill || 'rgba(0,0,0,0)';
      f(ctx);
      ctx.restore();
    },

    /* A ready-made canvas, for use in the pages of the game. */
    canvas: function (name, px, ink, fill) {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var cv = document.createElement('canvas');
      cv.width = cv.height = Math.round(px * dpr);
      cv.style.width = cv.style.height = px + 'px';
      var ctx = cv.getContext('2d');
      ctx.scale(dpr, dpr);
      ICONS.draw(ctx, name, px / 2, px / 2, px * 0.82, ink, fill);
      return cv;
    }
  };

  window.ICONS = ICONS;
})();
