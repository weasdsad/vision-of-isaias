/* What stands upon the ground in the tilted view: grass, reeds, bushes and trees, the hills,
   the towns of the lands, and the houses, walls and towers of Jerusalem.

   All of it is ornament, in the manner of the little pictures on an old map.  The plants are
   set down by rule (so many to a patch of ground, of a kind that suits the ground: reeds and
   palms by the great rivers, thorn in the sand), and by the same rule on every visit; they
   are not taken from any survey.  The hills stand where the flat map draws its rows of
   peaks, and the buildings where the flat plan of the city draws theirs. */
(function () {
  'use strict';

  var U = window.U, MAPS = window.MAPS, CITY = window.CITY, PAL = MAPS.PAL;
  var TAU = Math.PI * 2;
  var INK = '#4a3626', SOFT = 'rgba(74,54,38,0.55)';
  var RES = 3;                      // the little pictures are drawn three times as fine as they are named

  /* ------------------------------------------------------------- little pictures */

  var SPRITES = {};
  /* w, h: the size of the picture; the foot of the thing stands at the middle of its lower edge */
  function sprite(name, w, h, draw) {
    var cv = document.createElement('canvas');
    cv.width = Math.ceil(w * RES); cv.height = Math.ceil((h + 4) * RES);
    var c = cv.getContext('2d');
    c.scale(RES, RES);
    c.translate(w / 2, h);
    c.lineJoin = 'round'; c.lineCap = 'round';
    draw(c, w, h, U.rng(name.length * 131 + w * 7 + h));
    SPRITES[name] = { canvas: cv, w: w, h: h + 4, ax: w / 2, ay: h };
  }

  /* All the little pictures are then gathered on one sheet: a phone draws many pictures
     from one sheet far faster than from many. */
  function gather() {
    var names = Object.keys(SPRITES).sort(function (a, b) { return SPRITES[b].canvas.height - SPRITES[a].canvas.height; });
    var W = 1024, gap = 4, x = gap, y = gap, row = 0, places = {};
    names.forEach(function (n) {
      var cv = SPRITES[n].canvas;
      if (x + cv.width + gap > W) { x = gap; y += row + gap; row = 0; }
      places[n] = [x, y];
      x += cv.width + gap; row = Math.max(row, cv.height);
    });
    var sheet = document.createElement('canvas');
    sheet.width = W; sheet.height = y + row + gap;
    var c = sheet.getContext('2d');
    names.forEach(function (n) {
      var sp = SPRITES[n];
      c.drawImage(sp.canvas, places[n][0], places[n][1]);
      sp.sx = places[n][0]; sp.sy = places[n][1]; sp.sw = sp.canvas.width; sp.sh = sp.canvas.height;
      sp.canvas = sheet;
    });
  }
  function shade(c, rx, ry) {
    c.fillStyle = 'rgba(60,42,24,0.16)';
    c.beginPath(); c.ellipse(1, 0.5, rx, ry, 0, 0, TAU); c.fill();
  }

  function build() {
    /* grass: a few blades fanning from one root */
    ['tuftA', 'tuftB', 'tuftC'].forEach(function (name, k) {
      sprite(name, 18, 13, function (c, w, h, r) {
        shade(c, 6, 1.6);
        var n = 5 + k;
        for (var i = 0; i < n; i++) {
          var a = (i / (n - 1) - 0.5) * 1.5 + (r() - 0.5) * 0.25, len = 7 + r() * 5;
          c.strokeStyle = i % 2 ? '#6c7c3f' : '#8d9c57'; c.lineWidth = 1.15;
          c.beginPath(); c.moveTo((i / (n - 1) - 0.5) * 3, 0);
          c.quadraticCurveTo(Math.sin(a) * len * 0.5, -len * 0.7, Math.sin(a) * len * 1.05, -Math.cos(a) * len);
          c.stroke();
        }
      });
    });
    /* reeds by the water */
    sprite('reed', 16, 28, function (c, w, h, r) {
      shade(c, 6, 1.6);
      for (var i = 0; i < 6; i++) {
        var x = (i - 2.5) * 1.5, lean = (r() - 0.5) * 6, top = 17 + r() * 9;
        c.strokeStyle = i % 2 ? '#6c7c3f' : '#869552'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x + lean * 0.3, -top * 0.6, x + lean, -top); c.stroke();
        if (i % 2 === 0) { c.strokeStyle = '#7a5a34'; c.lineWidth = 2; c.beginPath(); c.moveTo(x + lean, -top); c.lineTo(x + lean * 1.08, -top - 3); c.stroke(); }
      }
    });
    /* a green bush */
    sprite('shrub', 18, 12, function (c, w, h, r) {
      shade(c, 7, 1.8);
      c.fillStyle = '#93a064'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-7, 0);
      c.quadraticCurveTo(-9, -6, -4, -7); c.quadraticCurveTo(-2, -11, 2, -8.5); c.quadraticCurveTo(7, -9, 7, -3.5); c.quadraticCurveTo(8.5, -1, 6.5, 0);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = 'rgba(74,54,38,0.45)'; c.lineWidth = 0.6;
      for (var i = 0; i < 5; i++) { var x = -5 + r() * 10, y = -2 - r() * 6; c.beginPath(); c.moveTo(x, y); c.lineTo(x + 1.6, y - 1.2); c.stroke(); }
    });
    /* thorn of the desert */
    sprite('thorn', 16, 10, function (c, w, h, r) {
      shade(c, 5, 1.3);
      c.strokeStyle = '#8a7046'; c.lineWidth = 0.9;
      for (var i = 0; i < 6; i++) {
        var a = (i / 5 - 0.5) * 2.2, len = 5 + r() * 4;
        c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.sin(a) * len, -Math.cos(a) * len * 0.8);
        c.lineTo(Math.sin(a) * len + (r() - 0.5) * 3, -Math.cos(a) * len * 0.8 - 2); c.stroke();
      }
    });
    /* stones */
    sprite('rock', 16, 9, function (c) {
      shade(c, 7, 1.6);
      c.fillStyle = '#d3c19a'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-6.5, 0); c.lineTo(-5, -4.5); c.lineTo(-1, -6); c.lineTo(2, -3.5); c.lineTo(2.5, 0); c.closePath(); c.fill(); c.stroke();
      c.beginPath(); c.moveTo(1, 0); c.lineTo(2.5, -3.2); c.lineTo(5.5, -3.6); c.lineTo(7, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = SOFT; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-1, -5); c.lineTo(0.5, -1); c.moveTo(-3, -4); c.lineTo(-2, -1); c.stroke();
    });
    /* a date palm */
    sprite('palm', 30, 46, function (c) {
      shade(c, 8, 2);
      c.strokeStyle = INK; c.lineWidth = 0.8; c.fillStyle = '#9a7a4c';
      c.beginPath(); c.moveTo(-1.8, 0); c.quadraticCurveTo(-0.5, -16, 1, -31); c.lineTo(3, -31); c.quadraticCurveTo(2.2, -16, 1.8, 0); c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = SOFT; c.lineWidth = 0.5;
      for (var y = -4; y > -30; y -= 3.4) { c.beginPath(); c.moveTo(-1.4 + (-y) * 0.07, y); c.lineTo(1.9 + (-y) * 0.03, y - 0.8); c.stroke(); }
      for (var i = 0; i < 8; i++) {
        var a = -Math.PI * 0.94 + i * Math.PI * 0.94 * 2 / 7 * 0.5 + (i > 3 ? 0.35 : 0), len = 13;
        var ex = 2 + Math.cos(a) * len, ey = -31 + Math.sin(a) * len * 0.75 + Math.abs(Math.cos(a)) * 5;
        c.fillStyle = i % 2 ? '#7f9458' : '#93a566'; c.strokeStyle = INK; c.lineWidth = 0.6;
        c.beginPath(); c.moveTo(2, -31); c.quadraticCurveTo(2 + Math.cos(a) * len * 0.5, -31 + Math.sin(a) * len * 0.9 - 3, ex, ey);
        c.quadraticCurveTo(2 + Math.cos(a) * len * 0.45, -31 + Math.sin(a) * len * 0.5 + 0.5, 2, -31); c.closePath(); c.fill(); c.stroke();
      }
      c.fillStyle = '#7a5a34'; c.beginPath(); c.arc(2, -30.5, 1.6, 0, TAU); c.fill();
    });
    /* an olive tree */
    sprite('olive', 32, 30, function (c, w, h, r) {
      shade(c, 10, 2.4);
      c.fillStyle = '#8b6f4a'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.moveTo(-2.2, 0); c.quadraticCurveTo(-0.5, -6, -3, -12); c.lineTo(2.5, -12); c.quadraticCurveTo(1, -6, 2.4, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = '#9aa673';
      c.beginPath(); c.moveTo(-11, -12);
      c.quadraticCurveTo(-15, -19, -9, -22); c.quadraticCurveTo(-8, -29, 0, -27); c.quadraticCurveTo(7, -31, 10, -23); c.quadraticCurveTo(15, -19, 11, -13); c.quadraticCurveTo(3, -9, -11, -12);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = 'rgba(74,84,48,0.28)';
      c.beginPath(); c.moveTo(1, -27); c.quadraticCurveTo(7, -31, 10, -23); c.quadraticCurveTo(15, -19, 11, -13); c.quadraticCurveTo(7, -11, 3, -11.5); c.quadraticCurveTo(8, -18, 1, -27); c.closePath(); c.fill();
      c.strokeStyle = 'rgba(74,54,38,0.4)'; c.lineWidth = 0.6;
      for (var i = 0; i < 7; i++) { var x = -8 + r() * 15, y = -14 - r() * 10; c.beginPath(); c.arc(x, y, 1.6, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); }
    });
    /* a cedar */
    sprite('cedar', 30, 42, function (c) {
      shade(c, 9, 2.2);
      c.fillStyle = '#8b6f4a'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.rect(-1.3, -14, 2.6, 14); c.fill(); c.stroke();
      [[13, -9, -15], [10.5, -17, -24], [7.5, -25, -32], [4.5, -32, -39]].forEach(function (t, i) {
        c.fillStyle = i % 2 ? '#7e9160' : '#6f8455';
        c.beginPath(); c.moveTo(-t[0], t[1]); c.quadraticCurveTo(0, t[1] + 3, t[0], t[1]); c.quadraticCurveTo(t[0] * 0.5, t[2] + 2, 0, t[2]); c.quadraticCurveTo(-t[0] * 0.5, t[2] + 2, -t[0], t[1]);
        c.closePath(); c.fill(); c.stroke();
      });
    });
    /* hills, as an old map draws them */
    ['hillA', 'hillB', 'hillC'].forEach(function (name, k) {
      sprite(name, 46, 30, function (c, w, h, r) {
        var top = 22 + k * 3, lean = (k - 1) * 3;
        c.fillStyle = 'rgba(60,42,24,0.13)'; c.beginPath(); c.ellipse(3, 0.5, 21, 2.4, 0, 0, TAU); c.fill();
        var g = c.createLinearGradient(-18, 0, 18, 0);
        g.addColorStop(0, '#f1e4c4'); g.addColorStop(0.55, '#e6d5ac'); g.addColorStop(1, '#cdb88a');
        c.fillStyle = g; c.strokeStyle = PAL.hill; c.lineWidth = 1;
        c.beginPath(); c.moveTo(-20, 0);
        c.quadraticCurveTo(-8 + lean, -top * 1.12, lean, -top);
        c.quadraticCurveTo(10 + lean * 0.4, -top * 0.5, 21, 0);
        c.closePath(); c.fill();
        c.beginPath(); c.moveTo(-20, 0); c.quadraticCurveTo(-8 + lean, -top * 1.12, lean, -top); c.quadraticCurveTo(10 + lean * 0.4, -top * 0.5, 21, 0); c.stroke();
        c.lineWidth = 0.7;
        for (var i = 0; i < 5; i++) {
          var t = 0.18 + i * 0.16, x = lean + (21 - lean) * t, y = -top * (1 - t) * (1 - t * 0.25);
          c.beginPath(); c.moveTo(x - 1.5, y + 1.5); c.lineTo(x + 2.5 + r() * 2, y + top * 0.26 * (1 - t * 0.3) + 2); c.stroke();
        }
      });
    });
    /* a village, a town, a great city */
    function house(c, x, w, h, door) {
      c.fillStyle = '#e3cc9c'; c.strokeStyle = INK; c.lineWidth = 0.8;
      c.beginPath(); c.rect(x, -h, w, h); c.fill(); c.stroke();
      c.fillStyle = 'rgba(74,54,38,0.22)'; c.beginPath(); c.rect(x + w * 0.62, -h, w * 0.38, h); c.fill();
      if (door) { c.fillStyle = INK; c.beginPath(); c.rect(x + w * 0.2, -h * 0.5, w * 0.16, h * 0.5); c.fill(); }
    }
    sprite('village', 20, 11, function (c) { shade(c, 8, 1.6); house(c, -8, 8, 6, true); house(c, -1, 9, 8.5, true); });
    sprite('town', 32, 16, function (c) {
      shade(c, 13, 2.2); house(c, -14, 9, 7, true); house(c, -6, 8, 12, false); house(c, 1, 12, 8.5, true); house(c, 7, 6, 5, false);
    });
    sprite('city', 50, 26, function (c) {
      shade(c, 22, 3);
      house(c, -12, 8, 17, false); house(c, -2, 10, 21, false); house(c, 6, 7, 15, false);
      c.fillStyle = '#d8c090'; c.strokeStyle = INK; c.lineWidth = 0.9;
      c.beginPath(); c.rect(-22, -9, 44, 9); c.fill(); c.stroke();
      [-23, -2.5, 18].forEach(function (x) { c.beginPath(); c.rect(x, -13, 5, 13); c.fill(); c.stroke(); });
      c.fillStyle = INK; c.beginPath(); c.moveTo(-9.5, 0); c.lineTo(-9.5, -4.5); c.arc(-7.5, -4.5, 2, Math.PI, 0); c.lineTo(-5.5, 0); c.closePath(); c.fill();
      c.strokeStyle = SOFT; c.lineWidth = 0.6;
      for (var x = -20; x < 21; x += 4) { c.beginPath(); c.moveTo(x, -9); c.lineTo(x, -7.2); c.stroke(); }
    });
    /* the pyramids by Memphis, and the tower of Babylon */
    sprite('pyramids', 48, 24, function (c) {
      shade(c, 21, 2.6);
      [[-20, 16, 14], [-7, 26, 22], [10, 14, 12]].forEach(function (p) {
        c.fillStyle = '#e6d2a6'; c.strokeStyle = INK; c.lineWidth = 0.9;
        c.beginPath(); c.moveTo(p[0], 0); c.lineTo(p[0] + p[1] / 2, -p[2]); c.lineTo(p[0] + p[1], 0); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = 'rgba(74,54,38,0.22)';
        c.beginPath(); c.moveTo(p[0] + p[1] / 2, -p[2]); c.lineTo(p[0] + p[1], 0); c.lineTo(p[0] + p[1] * 0.62, 0); c.closePath(); c.fill();
      });
    });
    sprite('ziggurat', 40, 30, function (c) {
      shade(c, 18, 2.6);
      c.strokeStyle = INK; c.lineWidth = 0.9;
      [[34, 7], [26, 7], [18, 6.5], [10, 6]].forEach(function (t, i) {
        var y = -[0, 7, 14, 20.5][i];
        c.fillStyle = '#dcc695'; c.beginPath(); c.rect(-t[0] / 2, y - t[1], t[0], t[1]); c.fill(); c.stroke();
        c.fillStyle = 'rgba(74,54,38,0.2)'; c.beginPath(); c.rect(t[0] * 0.18, y - t[1], t[0] * 0.32, t[1]); c.fill();
      });
      c.fillStyle = INK; c.beginPath(); c.rect(-1.6, -5, 3.2, 5); c.fill();
    });
    /* Jerusalem, as she is seen from the land: her wall, her houses, and the house on the hill */
    sprite('jerusalem', 62, 34, function (c) {
      shade(c, 28, 3.4);
      house(c, -18, 9, 16, false); house(c, -8, 8, 19, false); house(c, 13, 9, 15, false);
      c.fillStyle = '#c9a868'; c.strokeStyle = INK; c.lineWidth = 0.9;
      c.beginPath(); c.rect(0, -27, 12, 27); c.fill(); c.stroke();
      c.beginPath(); c.rect(2.5, -31, 7, 4); c.fill(); c.stroke();
      c.fillStyle = 'rgba(74,54,38,0.22)'; c.beginPath(); c.rect(7.5, -27, 4.5, 27); c.fill();
      c.fillStyle = '#d8c090';
      c.beginPath(); c.rect(-28, -10, 56, 10); c.fill(); c.stroke();
      [-29, -9, 9, 24].forEach(function (x) { c.beginPath(); c.rect(x, -14.5, 5.5, 14.5); c.fill(); c.stroke(); });
      c.fillStyle = INK; c.beginPath(); c.moveTo(-2.5, 0); c.lineTo(-2.5, -5); c.arc(0, -5, 2.5, Math.PI, 0); c.lineTo(2.5, 0); c.closePath(); c.fill();
      c.strokeStyle = SOFT; c.lineWidth = 0.6;
      for (var x = -26; x < 27; x += 4) { c.beginPath(); c.moveTo(x, -10); c.lineTo(x, -8); c.stroke(); }
    });
  }

  /* ------------------------------------------------------------------- plants */

  function hash(i, j, k) {
    var h = Math.imul(i, 374761393) ^ Math.imul(j, 668265263) ^ Math.imul(k, 1274126177);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }

  /* what grows on each kind of ground: [how likely a plant is at all, then pairs of name and share] */
  var GROWS = {
    2: [0.6, 'tuftA', 0.3, 'tuftB', 0.25, 'tuftC', 0.17, 'shrub', 0.13, 'rock', 0.06, 'olive', 0.09],
    3: [0.92, 'reed', 0.34, 'tuftA', 0.2, 'tuftC', 0.2, 'palm', 0.2, 'shrub', 0.06],
    4: [0.2, 'thorn', 0.6, 'rock', 0.4],
    5: [0.42, 'tuftB', 0.3, 'rock', 0.3, 'shrub', 0.2, 'cedar', 0.2],
    /* about the city: open ground outside the houses */
    9: [0.5, 'tuftA', 0.32, 'tuftB', 0.28, 'tuftC', 0.2, 'shrub', 0.12, 'rock', 0.08],
    /* and the country beyond the edge of the plan */
    10: [0.5, 'tuftA', 0.26, 'tuftB', 0.24, 'tuftC', 0.16, 'shrub', 0.14, 'rock', 0.1, 'olive', 0.1]
  };
  var BEYOND = 900;                 // how far past the edge of the city's plan the country is dressed
  var HEIGHT = { tuftA: 1, tuftB: 1, tuftC: 1, reed: 1.05, shrub: 1, thorn: 1, rock: 1, palm: 1.15, olive: 1.05, cedar: 1.1 };
  var SWAYS = { tuftA: 1, tuftB: 1, tuftC: 1, reed: 1.5, palm: 0.5, olive: 0.2, cedar: 0.15, shrub: 0.25 };

  function nearRoad(x, y) {
    var roads = CITY.roads;
    for (var r = 0; r < roads.length; r++) {
      var p = roads[r].p;
      for (var i = 1; i < p.length; i++) {
        var ax = p[i - 1][0], ay = p[i - 1][1], bx = p[i][0], by = p[i][1], dx = bx - ax, dy = by - ay;
        var t = U.clamp(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1), 0, 1);
        if (U.dist(x, y, ax + dx * t, ay + dy * t) < 9) return true;
      }
    }
    return false;
  }

  /* The plants that stand in sight.  view: { zoom, band: [y0, y1] on the map, row(y) -> [x0, x1],
     project(x, y) -> [sx, sy, scale], fade(scale) -> 0..1 }.  Each is given to emit(item). */
  function plants(mapId, view, emit) {
    var z = view.zoom, TARGET = 66;
    var lv = Math.log(TARGET / z) / Math.LN2, L = Math.floor(lv), t = lv - L;
    var map = MAPS[mapId], city = mapId === 'city';
    var grow = U.clamp(Math.pow(z * (city ? 9 : 1), 0.12), 0.85, 1.4);
    [[L, 1 - t], [L + 1, t]].forEach(function (lw) {
      var weight = lw[1];
      if (weight < 0.07) return;
      var g = Math.pow(2, lw[0]), j0 = Math.floor(view.band[0] / g), j1 = Math.floor(view.band[1] / g);
      if (j1 - j0 > 220) return;
      for (var j = j0; j <= j1; j++) {
        var row = view.row((j + 0.5) * g);
        if (!row) continue;
        var i0 = Math.floor(row[0] / g) - 1, i1 = Math.floor(row[1] / g) + 1;
        if (i1 - i0 > 400) continue;
        for (var i = i0; i <= i1; i++) {
          var h = hash(i, j, lw[0] + (city ? 40 : 0));
          var x = (i + (h & 1023) / 1024) * g, y = (j + ((h >>> 10) & 1023) / 1024) * g;
          var inside = x > 2 && y > 2 && x < map.width - 2 && y < map.height - 2;
          if (!inside && (!city || x < -BEYOND || y < -BEYOND || x > map.width + BEYOND || y > map.height + BEYOND)) continue;
          var kind = city ? (inside ? (map.built(x, y) ? 0 : 9) : 10) : map.kindAt(x, y);
          var table = GROWS[kind];
          if (!table) continue;
          var roll = ((h >>> 20) & 1023) / 1024;
          if (roll > table[0]) continue;
          var pick = (hash(i, j, lw[0] + 77) & 4095) / 4096, name = null, acc = 0;
          for (var k = 1; k < table.length; k += 2) { acc += table[k + 1]; if (pick < acc) { name = table[k]; break; } }
          if (!name) continue;
          if (city && inside && nearRoad(x, y)) continue;
          var p = view.project(x, y);
          if (p[0] < -40 || p[0] > view.width + 40 || p[1] < -10 || p[1] > view.height + 60) continue;
          var a = weight * view.fade(p[2]);
          if (a < 0.05) continue;
          emit({ y: y, sx: p[0], sy: p[1], s: p[2], sprite: name, size: grow * HEIGHT[name] * (0.85 + ((h >>> 5) & 31) / 31 * 0.4),
                 alpha: Math.min(1, a * 1.25), sway: p[2] > 0.72 ? (SWAYS[name] || 0) : 0, seed: (h & 255) / 255 });
        }
      }
    });
  }

  /* ---------------------------------------------------------------- the lands */

  var SPECIAL = { Memphis: 'pyramids', Babylon: 'ziggurat' };

  /* hills and towns of the world map that stand in sight */
  function lands(view, hidden, emit) {
    var z = view.zoom, peaks = MAPS.world.peaks;
    var show = U.clamp(0.3 + z * 0.2, 0.3, 1), base = 7.2 * Math.pow(z, 0.4) / 13;
    /* the peaks are kept in order from north to south: find the first that may be seen */
    var lo = 0, hi = peaks.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (peaks[mid].y < view.far[0]) lo = mid + 1; else hi = mid; }
    for (var i = lo; i < peaks.length && peaks[i].y <= view.far[1]; i++) {
      var g = peaks[i];
      if (g.lod > show) continue;
      var p = view.project(g.x, g.y);
      if (p[0] < -60 || p[0] > view.width + 60 || p[1] < -20 || p[1] > view.height + 60) continue;
      var a = view.fadeFar(p[2]);
      if (a < 0.05) continue;
      emit({ y: g.y, sx: p[0], sy: p[1], s: p[2], sprite: ['hillA', 'hillB', 'hillC'][i % 3], size: base * g.s * 0.74, alpha: a, sway: 0, seed: 0, far: true });
    }
    MAPS.world.towns.forEach(function (t) {
      if (t.portal || z < t.z * 0.78 || hidden[t.n]) return;
      var p = view.project(t.x, t.y);
      if (p[0] < -60 || p[0] > view.width + 60 || p[1] < -20 || p[1] > view.height + 60) return;
      var a = view.fadeFar(p[2]);
      if (a < 0.05) return;
      var name = SPECIAL[t.n] || (t.k === 2 ? 'city' : t.k === 1 ? 'town' : 'village');
      emit({ y: t.y, sx: p[0], sy: p[1], s: p[2], sprite: name, size: U.clamp(Math.pow(z, 0.3) * 0.62, 0.6, 1.25), alpha: a, sway: 0, seed: 0, far: true });
    });
  }

  /* -------------------------------------------------------------- the city */

  var cityCache = { key: null, list: null };

  function rectPts(x, y, w, h, a) {
    var c = Math.cos(a || 0), s = Math.sin(a || 0), hw = w / 2, hh = h / 2;
    var pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function (p) { return [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c]; });
    return pts;
  }
  function boxOf(pts, height, look) {
    var y = Math.max(pts[0][1], pts[1][1], pts[2][1], pts[3][1]);
    return { box: pts, y: y, h: height, look: look };
  }

  var LOOKS = {
    house:  { roof: '#e8d5a8', light: '#dcc592', dark: '#b89f6c' },
    house2: { roof: '#eedcb4', light: '#d6bd8c', dark: '#b09664' },
    palace: { roof: '#dcc08a', light: '#d2b47c', dark: '#a98c58' },
    temple: { roof: '#d9b872', light: '#cfac62', dark: '#a48445' },
    porch:  { roof: '#c9a455', light: '#c09a4e', dark: '#96763a' },
    altar:  { roof: '#e2cf9f', light: '#d8c090', dark: '#b29a68' },
    tower:  { roof: '#e6d3a4', light: '#d8c090', dark: '#ad9564' },
    gate:   { roof: '#e6d3a4', light: '#d8c090', dark: '#ad9564', door: true },
    broken: { roof: '#bfb096', light: '#b3a48a', dark: '#948670' }
  };

  /* Everything that stands in the city, in order from north to south. */
  function cityList(ruined) {
    var key = ruined ? 'ruined' : 'whole';
    if (cityCache.key === key) return cityCache.list;
    var list = [], C = MAPS.city, T = CITY.temple;

    /* the many houses are drawn into the ground (js/maps.js); what truly stands is what is
       great: the towers and the wall, the gates, the king's house, the house of the Lord */
    C.towers.forEach(function (t) {
      if (ruined && t.keep > 0.3) return;
      list.push(boxOf(rectPts(t.x, t.y, 15, 15, t.a), ruined ? 20 : 38, 'tower'));
    });
    C.wallPieces.forEach(function (w) {
      if (ruined && w.keep > 0.42) return;
      list.push({ wall: [w.x0, w.y0, w.x1, w.y1], y: w.y, h: ruined ? 6 + w.keep * 22 : 25, ruined: ruined });
    });
    CITY.gates.forEach(function (g) {
      if (!ruined) list.push(boxOf(rectPts(g.at[0], g.at[1], 20, 16, 0), 33, 'gate'));
    });
    CITY.palace.forEach(function (r) {
      if (!ruined) list.push(boxOf(rectPts(r[0] + r[2] / 2, r[1] + r[3] / 2, r[2], r[3], 0), 24, 'palace'));
    });
    if (ruined) {
      list.push(boxOf(rectPts(T.house[0] + T.house[2] / 2, T.house[1] + T.house[3] / 2, T.house[2], T.house[3], 0), 7, 'broken'));
    } else {
      list.push(boxOf(rectPts(T.house[0] + T.house[2] / 2, T.house[1] + T.house[3] / 2, T.house[2], T.house[3], 0), 50, 'temple'));
      list.push(boxOf(rectPts(T.porch[0] + T.porch[2] / 2, T.porch[1] + T.porch[3] / 2, T.porch[2], T.porch[3], 0), 64, 'porch'));
    }
    list.push(boxOf(rectPts(T.altar[0] + T.altar[2] / 2, T.altar[1] + T.altar[3] / 2, T.altar[2], T.altar[3], 0), 9, 'altar'));
    C.trees.forEach(function (t) { list.push({ tree: true, x: t.x, y: t.y, r: t.r }); });
    /* the hills that stand round about the city, beyond the edge of the plan */
    var rand = U.rng(125), W = C.width, H = C.height;
    for (var n = 0; n < 230; n++) {
      var hx = -BEYOND + rand() * (W + BEYOND * 2), hy = -BEYOND + rand() * (H + BEYOND * 2);
      var out = Math.max(-hx, hx - W, -hy, hy - H);
      if (out < 70) continue;
      list.push({ hill: n % 3, x: hx, y: hy, size: 0.7 + rand() * 0.5 + out / BEYOND * 0.5 });
    }

    list.sort(function (a, b) { return a.y - b.y; });
    cityCache.key = key; cityCache.list = list;
    return list;
  }

  /* what of the city stands in sight */
  function town(view, ruined, emit) {
    var list = cityList(ruined), z = view.zoom;
    var lo = 0, hi = list.length;
    while (lo < hi) { var mid = (lo + hi) >> 1; if (list[mid].y < view.far[0] - 80) lo = mid + 1; else hi = mid; }
    for (var i = lo; i < list.length && list[i].y <= view.far[1] + 20; i++) {
      var it = list[i];
      if (it.hill !== undefined) {
        var q = view.project(it.x, it.y);
        if (q[0] < -70 || q[0] > view.width + 70 || q[1] < -20 || q[1] > view.height + 60) continue;
        var f = view.fadeFar(q[2]);
        if (f > 0.05) emit({ y: it.y, sx: q[0], sy: q[1], s: q[2], sprite: ['hillA', 'hillB', 'hillC'][it.hill], size: it.size * U.clamp(z * 1.6, 0.8, 1.5), alpha: f, sway: 0, seed: 0, far: true });
        continue;
      }
      if (it.tree) {
        var p = view.project(it.x, it.y);
        if (p[0] < -40 || p[0] > view.width + 40 || p[1] < -10 || p[1] > view.height + 50) continue;
        var a = view.fadeFar(p[2]);
        if (a > 0.05) emit({ y: it.y, sx: p[0], sy: p[1], s: p[2], sprite: 'olive', size: it.r / 8 * U.clamp(z * 1.5, 0.75, 1.5), alpha: a, sway: 0, seed: 0, far: true });
        continue;
      }
      emit(it);
    }
  }

  /* -------------------------------------------------------------- drawing */

  /* A little picture, standing at (sx, sy).  skew leans its top to one side (grass in the wind).
     The canvas must stand at its plain scale (dpr) when this is called, and is left so. */
  function put(ctx, dpr, name, sx, sy, scale, skew) {
    var sp = SPRITES[name];
    if (!sp) return;
    if (skew) {
      var k = dpr * scale;
      ctx.setTransform(k, 0, k * skew, k, dpr * sx, dpr * sy);
      ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, -sp.ax, -sp.ay, sp.w, sp.h);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      ctx.drawImage(sp.canvas, sp.sx, sp.sy, sp.sw, sp.sh, sx - sp.ax * scale, sy - sp.ay * scale, sp.w * scale, sp.h * scale);
    }
  }

  /* A block standing on the ground.  P: the four corners of its foot on the screen, each
     [sx, sy, scale]; lift: how many pixels of height one unit of scale gives. */
  function block(ctx, P, lift, look, fine) {
    var L = LOOKS[look] || LOOKS.house, top = [], i, j;
    for (i = 0; i < 4; i++) top.push([P[i][0], P[i][1] - lift * P[i][2]]);
    ctx.lineWidth = 0.75; ctx.strokeStyle = 'rgba(62,44,30,0.62)'; ctx.lineJoin = 'round';
    for (i = 0; i < 4; i++) {
      j = (i + 1) % 4;
      var dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1];
      if (dx >= 0) continue;                       /* that side is turned away */
      ctx.fillStyle = dy > 0.25 * -dx ? L.dark : L.light;
      ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.lineTo(top[j][0], top[j][1]); ctx.lineTo(top[i][0], top[i][1]); ctx.closePath();
      ctx.fill(); if (fine) ctx.stroke();
      if (L.door && fine && Math.abs(dy) < -dx * 0.5) {
        var mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, w = -dx * 0.2, hgt = lift * P[i][2] * 0.5;
        ctx.fillStyle = 'rgba(46,32,22,0.85)';
        ctx.beginPath(); ctx.moveTo(mx - w, my); ctx.lineTo(mx - w, my - hgt); ctx.arc(mx, my - hgt, w, Math.PI, 0); ctx.lineTo(mx + w, my); ctx.closePath(); ctx.fill();
      }
    }
    ctx.fillStyle = L.roof;
    ctx.beginPath(); ctx.moveTo(top[0][0], top[0][1]); ctx.lineTo(top[1][0], top[1][1]); ctx.lineTo(top[2][0], top[2][1]); ctx.lineTo(top[3][0], top[3][1]); ctx.closePath();
    ctx.fill(); if (fine) ctx.stroke();
  }

  /* A length of wall: a (near end) and b, each [sx, sy, scale]. */
  function wall(ctx, a, b, lift, ruined, fine) {
    var ta = a[1] - lift * a[2], tb = b[1] - lift * b[2];
    var facing = Math.abs(b[0] - a[0]) > Math.abs(b[1] - a[1]) * 0.7;
    ctx.fillStyle = ruined ? (facing ? '#bfae8c' : '#a3936f') : (facing ? '#dcc695' : '#b9a172');
    ctx.strokeStyle = 'rgba(62,44,30,0.8)'; ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.lineTo(b[0], tb); ctx.lineTo(a[0], ta); ctx.closePath();
    ctx.fill(); if (fine) ctx.stroke();
    if (fine && !ruined) {
      /* the battlements: a second line under the top */
      var d = lift * (a[2] + b[2]) / 2 * 0.18;
      ctx.strokeStyle = 'rgba(62,44,30,0.4)'; ctx.lineWidth = 0.6;
      ctx.beginPath(); ctx.moveTo(a[0], ta + d); ctx.lineTo(b[0], tb + d); ctx.stroke();
    }
  }

  var built = false;
  window.Scenery = {
    ready: function () { if (!built) { build(); gather(); built = true; } },
    plants: plants, lands: lands, town: town, put: put, block: block, wall: wall,
    sprite: function (name) { return SPRITES[name]; }
  };
})();
