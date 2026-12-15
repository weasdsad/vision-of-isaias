/* The two maps: the lands of the Bible, and the city of Jerusalem.
   Each knows how to draw its unchanging ground (coast, rivers, hills, walls, names)
   and where a traveller on foot may go.  Markers, the traveller and the trail are
   drawn over it by view.js.

   A map can be drawn in two ways.  Flat, as a sheet seen from above, everything is drawn
   into the ground.  Tilted (opt.tilt), the ground is laid back like a map upon a table:
   then only what lies flat is drawn here, and the names and whatever stands up (hills,
   trees, houses, walls) are given to view.js to be drawn standing. */
(function () {
  'use strict';

  var U = window.U, GEO = window.GEO, PLACES = window.PLACES, CITY = window.CITY, Lang = window.Lang;
  var TAU = Math.PI * 2;

  var PAL = {
    sea: '#bdcdc7', seaDeep: '#aebfba', shore: 'rgba(240,246,238,0.34)', land: '#ecdcb7', landWarm: '#e6d2a6',
    ink: '#4a3626', inkSoft: 'rgba(74,54,38,0.55)', river: '#6f8fa2', green: 'rgba(110,132,64,0.16)',
    sand: 'rgba(150,118,66,0.34)', hill: '#6d5338', label: 'rgba(96,70,44,0.78)', labelSea: 'rgba(66,98,116,0.78)',
    outside: '#201812', built: '#e3cc9c', house: '#d6bd8c', wall: '#3e2c1e', water: '#8fb0bd', ash: '#b9aa90',
    /* in the tilted view the sheet does not end in darkness: beyond its border lies bare paper, which runs off into the haze */
    beyond: '#dccba2'
  };

  var FONT = {
    sc: '"Fell SC", "IM Fell English SC", Georgia, serif',
    it: 'italic 1em "Fell", "IM Fell English", Georgia, serif',
    rm: '"Fell", "IM Fell English", Georgia, serif',
    /* Chinese is written in the letters of the reader's own device: a Song face for the
       upright hand, and a Kai face where the English slants */
    song: '"Songti SC", "STSong", "Noto Serif CJK SC", "Noto Serif SC", "Source Han Serif SC", "SimSun", serif',
    kai: '"Kaiti SC", "STKaiti", "KaiTi", "Noto Serif CJK SC", "Noto Serif SC", "Songti SC", "SimSun", serif'
  };
  /* The font for a piece of lettering on a map, in the language in use. */
  FONT.face = function (px, italic) {
    if (Lang && Lang.zh()) return px + 'px "Fell SC", "IM Fell English SC", ' + (italic ? FONT.kai : FONT.song);
    return (italic ? 'italic ' : '') + px + 'px ' + (italic ? FONT.rm : FONT.sc);
  };
  function nameOf(text) { return Lang ? Lang.name(text) : text; }

  /* ------------------------------------------------------------------ textures */

  function texture(size, draw) {
    var cv = document.createElement('canvas');
    cv.width = cv.height = size;
    draw(cv.getContext('2d'), size);
    return cv;
  }

  var TEX = {
    paper: texture(256, function (c, n) {
      var r = U.rng(11);
      c.fillStyle = '#ffffff'; c.fillRect(0, 0, n, n);
      for (var i = 0; i < 2600; i++) {
        var v = 170 + Math.floor(r() * 70);
        c.fillStyle = 'rgba(' + v + ',' + (v - 14) + ',' + (v - 44) + ',' + (0.05 + r() * 0.10) + ')';
        var s = 1 + r() * 3.2;
        c.fillRect(r() * n, r() * n, s, s * (0.5 + r()));
      }
      for (var k = 0; k < 26; k++) {
        c.strokeStyle = 'rgba(120,90,50,' + (0.03 + r() * 0.04) + ')';
        c.lineWidth = 0.6;
        c.beginPath(); var y = r() * n; c.moveTo(0, y); c.bezierCurveTo(n * 0.3, y + r() * 14 - 7, n * 0.6, y + r() * 14 - 7, n, y); c.stroke();
      }
    }),
    sand: texture(96, function (c, n) {
      var r = U.rng(5);
      for (var i = 0; i < 46; i++) { c.fillStyle = PAL.sand; c.beginPath(); c.arc(r() * n, r() * n, 0.55 + r() * 0.55, 0, TAU); c.fill(); }
    }),
    waves: texture(120, function (c, n) {
      var r = U.rng(3);
      c.strokeStyle = 'rgba(86,118,128,0.20)'; c.lineWidth = 0.9; c.lineCap = 'round';
      for (var i = 0; i < 7; i++) {
        var x = r() * (n - 26) + 4, y = r() * (n - 8) + 4;
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 4.5, y - 3.2, x + 9, y); c.quadraticCurveTo(x + 13.5, y + 3.2, x + 18, y); c.stroke();
      }
    })
  };

  var patternCache = new WeakMap();
  function pattern(ctx, name, scale) {
    var set = patternCache.get(ctx);
    if (!set) { set = {}; patternCache.set(ctx, set); }
    if (!set[name]) set[name] = ctx.createPattern(TEX[name], 'repeat');
    var p = set[name];
    if (p.setTransform) p.setTransform(new DOMMatrix().scale(scale || 1));
    return p;
  }

  /* How wide letter-spaced lettering will stand.  Chinese names are few characters long
     and are set a little wider apart. */
  function gapOf(text, px, opt) { return ((opt.sp || 0) + (Lang && Lang.zh() && opt.sp ? 0.35 : 0)) * px; }
  function measure(ctx, text, px, opt) {
    opt = opt || {};
    ctx.font = FONT.face(px, opt.italic);
    var total = 0;
    for (var i = 0; i < text.length; i++) total += ctx.measureText(text[i]).width;
    return total + gapOf(text, px, opt) * (text.length - 1);
  }

  /* Letter-spaced lettering along a straight baseline, centred on (x, y);
     with opt.align 'left' it begins there instead. */
  function spaced(ctx, text, x, y, px, opt) {
    opt = opt || {};
    ctx.save();
    ctx.translate(x, y);
    if (opt.angle) ctx.rotate(opt.angle * Math.PI / 180);
    ctx.font = FONT.face(px, opt.italic);
    ctx.fillStyle = opt.color || PAL.label;
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    var gap = gapOf(text, px, opt), widths = [], total = 0, i;
    for (i = 0; i < text.length; i++) { widths[i] = ctx.measureText(text[i]).width; total += widths[i]; }
    total += gap * (text.length - 1);
    var cx = opt.align === 'left' ? 0 : -total / 2;
    if (opt.halo) { ctx.strokeStyle = opt.halo; ctx.lineWidth = opt.haloWidth || Math.max(2, px * 0.22); ctx.lineJoin = 'round'; }
    var at = cx;
    if (opt.halo) for (i = 0; i < text.length; i++) { ctx.strokeText(text[i], at, 0); at += widths[i] + gap; }
    for (i = 0, at = cx; i < text.length; i++) { ctx.fillText(text[i], at, 0); at += widths[i] + gap; }
    ctx.restore();
    return total;
  }

  /* ================================================================ THE LANDS */

  var frame = GEO.frame;                                  // west, south, east, north
  var KX = Math.cos(32 * Math.PI / 180) * 100, KY = 100;  // map units per degree
  var WW = (frame[2] - frame[0]) * KX, WH = (frame[3] - frame[1]) * KY;

  function px(lon) { return (lon - frame[0]) * KX; }
  function py(lat) { return (frame[3] - lat) * KY; }
  function proj(ll) { return [px(ll[0]), py(ll[1])]; }
  function unproj(x, y) { return [x / KX + frame[0], frame[3] - y / KY]; }

  function pathOf(flat, close, into) {
    var p = into || new Path2D();
    p.moveTo(px(flat[0] / 1000), py(flat[1] / 1000));
    for (var i = 2; i < flat.length; i += 2) p.lineTo(px(flat[i] / 1000), py(flat[i + 1] / 1000));
    if (close) p.closePath();
    return p;
  }
  function pathLL(points, close, into) {
    var p = into || new Path2D();
    p.moveTo(px(points[0][0]), py(points[0][1]));
    for (var i = 1; i < points.length; i++) p.lineTo(px(points[i][0]), py(points[i][1]));
    if (close) p.closePath();
    return p;
  }

  var land = new Path2D();
  GEO.land.forEach(function (rings) { rings.forEach(function (ring) { pathOf(ring, true, land); }); });
  var lakes = new Path2D();
  GEO.lakes.forEach(function (l) { pathOf(l.p, true, lakes); });

  var great = new Path2D(), middling = new Path2D(), small = new Path2D(), fertile = new Path2D();
  GEO.rivers.forEach(function (r) {
    var isGreat = r.n === 'Nile' || r.n === 'Euphrates' || r.n === 'Tigris';
    pathOf(r.p, false, isGreat && r.r <= 7 ? great : (r.r <= 7 ? middling : small));
    if (isGreat || r.n === 'Jordan') pathOf(r.p, false, fertile);
  });
  PLACES.rivers.forEach(function (r) { pathLL(r.p, false, small); });
  /* the Delta */
  pathLL([[31.2, 30.1], [30.4, 31.2]], false, fertile);
  pathLL([[31.2, 30.1], [31.9, 31.3]], false, fertile);

  var deserts = new Path2D();
  PLACES.deserts.forEach(function (poly) { pathLL(poly, true, deserts); });

  /* little peaks along the ranges */
  var peaks = [];
  (function () {
    var rand = U.rng(1749);
    PLACES.mountains.forEach(function (m) {
      var line = m.p.map(proj), len = U.lineLength(line), half = m.w * KY;
      var count = Math.max(2, Math.round(len / 7 * m.d * (1 + half / 26)));
      for (var i = 0; i < count; i++) {
        var at = U.along(line, rand() * len), off = (rand() * 2 - 1) * half;
        peaks.push({ x: at[0] - Math.sin(at[2]) * off, y: at[1] + Math.cos(at[2]) * off, s: 0.75 + rand() * 0.6, lod: rand() });
      }
    });
    peaks.sort(function (a, b) { return a.y - b.y; });
  })();

  /* a coarse picture of land and water, to keep the traveller off the sea */
  var maskScale = 0.5, maskW = Math.ceil(WW * maskScale), maskH = Math.ceil(WH * maskScale), mask;
  (function () {
    var cv = document.createElement('canvas');
    cv.width = maskW; cv.height = maskH;
    var c = cv.getContext('2d', { willReadFrequently: true });
    c.scale(maskScale, maskScale);
    c.fillStyle = '#000'; c.fillRect(0, 0, WW, WH);
    c.fillStyle = '#fff'; c.fill(land, 'evenodd');
    c.fillStyle = '#000'; c.fill(lakes);
    var data = c.getImageData(0, 0, maskW, maskH).data;
    mask = new Uint8Array(maskW * maskH);
    for (var i = 0; i < mask.length; i++) mask[i] = data[i * 4] > 127 ? 1 : 0;
  })();
  function isLand(x, y) {
    var mx = Math.floor(x * maskScale), my = Math.floor(y * maskScale);
    if (mx < 0 || my < 0 || mx >= maskW || my >= maskH) return false;
    return mask[my * maskW + mx] === 1;
  }

  /* a second coarse picture, of what grows where: 1 = sea, 2 = common land, 3 = by the
     great rivers, 4 = sand, 5 = among the hills */
  var groundKind = null;
  function kindAt(x, y) {
    if (!groundKind) {
      var cv = document.createElement('canvas');
      cv.width = maskW; cv.height = maskH;
      var c = cv.getContext('2d', { willReadFrequently: true });
      c.scale(maskScale, maskScale);
      c.fillStyle = '#000'; c.fillRect(0, 0, WW, WH);
      c.fillStyle = '#f00'; c.fill(deserts);
      c.strokeStyle = '#0f0'; c.lineWidth = 13; c.lineCap = 'round'; c.lineJoin = 'round'; c.stroke(fertile);
      c.strokeStyle = '#00f'; c.lineCap = 'round';
      PLACES.mountains.forEach(function (m) { c.lineWidth = m.w * KY * 2.2; c.stroke(pathLL(m.p, false)); });
      var data = c.getImageData(0, 0, maskW, maskH).data;
      groundKind = new Uint8Array(maskW * maskH);
      for (var i = 0; i < groundKind.length; i++) {
        var r = data[i * 4], g = data[i * 4 + 1], b = data[i * 4 + 2];
        groundKind[i] = !mask[i] ? 1 : (b > 127 ? 5 : (g > 127 ? 3 : (r > 127 ? 4 : 2)));
      }
    }
    var mx = Math.floor(x * maskScale), my = Math.floor(y * maskScale);
    if (mx < 0 || my < 0 || mx >= maskW || my >= maskH) return 0;
    return groundKind[my * maskW + mx];
  }

  var regions = {
    juda: PLACES.regions.juda.map(proj),
    'return': PLACES.regions['return'].map(proj)
  };

  var labels = PLACES.labels.map(function (l) { var p = proj(l.at); return Object.assign({}, l, { x: p[0], y: p[1] }); });
  var towns = PLACES.towns.map(function (t) { var p = proj(t.at); return Object.assign({}, t, { x: p[0], y: p[1] }); });

  function drawPeaks(ctx, z) {
    var size = 7.2 / Math.pow(z, 0.6), show = U.clamp(0.3 + z * 0.2, 0.3, 1);
    ctx.lineWidth = 1 / z; ctx.strokeStyle = PAL.hill; ctx.fillStyle = PAL.land; ctx.lineJoin = 'round';
    var shade = new Path2D();
    for (var i = 0; i < peaks.length; i++) {
      var g = peaks[i];
      if (g.lod > show) continue;
      var s = size * g.s, x = g.x, y = g.y;
      ctx.beginPath();
      ctx.moveTo(x - s, y);
      ctx.quadraticCurveTo(x - s * 0.35, y - s * 1.3, x, y - s * 1.12);
      ctx.quadraticCurveTo(x + s * 0.5, y - s * 0.62, x + s * 1.08, y);
      ctx.fill(); ctx.stroke();
      shade.moveTo(x + s * 0.12, y - s * 0.86); shade.lineTo(x + s * 0.34, y - s * 0.16);
      shade.moveTo(x + s * 0.4, y - s * 0.6); shade.lineTo(x + s * 0.62, y - s * 0.1);
    }
    ctx.lineWidth = 0.7 / z; ctx.stroke(shade);
  }

  function drawCompass(ctx, z) {
    var c = proj([26.9, 23.6]), r = 46;
    ctx.save();
    ctx.translate(c[0], c[1]);
    ctx.globalAlpha = 0.55;
    ctx.strokeStyle = PAL.ink; ctx.fillStyle = PAL.ink; ctx.lineWidth = 0.9 / z;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 0, r * 0.84, 0, TAU); ctx.stroke();
    for (var i = 0; i < 8; i++) {
      var a = i * Math.PI / 4, long = i % 2 === 0, len = long ? r * 1.22 : r * 0.7, w = long ? r * 0.16 : r * 0.1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - Math.PI / 2) * len, Math.sin(a - Math.PI / 2) * len);
      ctx.lineTo(Math.cos(a) * w, Math.sin(a) * w);
      ctx.lineTo(0, 0);
      ctx.closePath(); ctx.fill();
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - Math.PI / 2) * len, Math.sin(a - Math.PI / 2) * len);
      ctx.lineTo(-Math.cos(a) * w, -Math.sin(a) * w);
      ctx.lineTo(0, 0);
      ctx.closePath(); ctx.stroke();
    }
    ctx.globalAlpha = 0.7;
    ctx.font = FONT.face(r * 0.36, false); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(nameOf('N'), 0, -r * 1.48);
    ctx.restore();
  }

  /* The names upon the world map, for a given nearness: emit(text, x, y, size, style) is
     called for each, with the place and the size in the units of the map.  `hide` lists
     town names to leave unlabelled. */
  function worldLetters(z, opt, emit) {
    var sizes = [11, 14, 19, 27], grow = U.clamp(Math.pow(z, 0.34), 0.85, 2.3);
    labels.forEach(function (l) {
      if (z < l.z[0] || z > l.z[1]) return;
      emit(nameOf(l.t), l.x, l.y, sizes[l.s] * grow / z, { angle: l.a, sp: l.sp, italic: l.italic, color: l.sea ? PAL.labelSea : PAL.label, arrow: l.arrow });
    });
    var hide = (opt && opt.hide) || {};
    towns.forEach(function (t) {
      if (t.portal || z < t.z || hide[t.n]) return;
      var r = townRadius(t, z);
      var size = (t.k === 2 ? 14 : 12) * U.clamp(Math.pow(z, 0.2), 0.9, 1.5) / z;
      emit(nameOf(t.n), t.x + r + 3 / z, t.y, size, { italic: true, align: 'left', color: PAL.ink, halo: 'rgba(236,220,183,0.85)', haloWidth: 2.6 / z, town: t });
    });
  }
  function townRadius(t, z) { return (t.k === 2 ? 3.4 : t.k === 1 ? 2.5 : 1.7) * U.clamp(Math.pow(z, 0.25), 0.8, 1.8) / z; }

  /* Draw the unchanging ground of the world map. */
  function drawWorld(ctx, cam, vw, vh, opt) {
    var z = cam.zoom;
    opt = opt || {};
    var lod = opt.lod || z;         // the nearness by which it is decided what is shown at all
    ctx.fillStyle = opt.tilt ? PAL.beyond : PAL.outside; ctx.fillRect(0, 0, vw, vh);
    ctx.save();
    ctx.translate(vw / 2 - cam.x * z, vh / 2 - cam.y * z);
    ctx.scale(z, z);
    ctx.beginPath(); ctx.rect(0, 0, WW, WH); ctx.clip();

    ctx.fillStyle = PAL.sea; ctx.fillRect(0, 0, WW, WH);
    ctx.fillStyle = pattern(ctx, 'waves', 1 / z); ctx.fillRect(0, 0, WW, WH);

    ctx.lineJoin = 'round'; ctx.lineCap = 'round';
    [18, 11, 5].forEach(function (w) { ctx.lineWidth = w / z; ctx.strokeStyle = PAL.shore; ctx.stroke(land); });

    ctx.fillStyle = PAL.land; ctx.fill(land, 'evenodd');

    ctx.save();
    ctx.clip(land, 'evenodd');
    var band = Math.min(24, 46 / z);
    ctx.strokeStyle = 'rgba(110,132,64,0.10)'; ctx.lineWidth = band; ctx.stroke(fertile);
    ctx.strokeStyle = PAL.green; ctx.lineWidth = band * 0.45; ctx.stroke(fertile);
    ctx.fillStyle = pattern(ctx, 'sand', 1 / z); ctx.fill(deserts);
    ctx.restore();

    ctx.fillStyle = PAL.sea; ctx.fill(lakes);
    ctx.strokeStyle = PAL.river;
    var k = U.clamp(Math.pow(z, 0.3), 0.9, 2.2);
    ctx.lineWidth = 1.9 * k / z; ctx.stroke(great);
    ctx.lineWidth = 1.3 * k / z; ctx.stroke(middling);
    ctx.lineWidth = 0.9 * k / z; ctx.stroke(small);

    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1.15 / z; ctx.stroke(land);
    ctx.lineWidth = 0.9 / z; ctx.stroke(lakes);

    if (!opt.tilt) drawPeaks(ctx, z);
    if (lod < 3.2) drawCompass(ctx, z);

    /* towns: a ring on the ground */
    towns.forEach(function (t) {
      if (t.portal || lod < t.z * 0.78) return;
      var r = townRadius(t, z);
      ctx.fillStyle = PAL.land; ctx.strokeStyle = PAL.ink; ctx.lineWidth = 1 / z;
      ctx.beginPath(); ctx.arc(t.x, t.y, r, 0, TAU); ctx.fill(); ctx.stroke();
      if (t.k > 0) { ctx.fillStyle = PAL.ink; ctx.beginPath(); ctx.arc(t.x, t.y, r * 0.42, 0, TAU); ctx.fill(); }
    });

    /* names of lands, waters and towns */
    if (!opt.tilt) worldLetters(z, opt, function (text, x, y, size, o) {
      spaced(ctx, text, x, y, size, o);
      if (o.arrow) arrow(ctx, x, y, size, text.length, o.arrow, 1 / z);
    });

    /* the frame */
    ctx.strokeStyle = PAL.ink; ctx.lineWidth = 2.2 / z; ctx.strokeRect(0, 0, WW, WH);
    ctx.lineWidth = 0.8 / z; ctx.strokeRect(7 / z, 7 / z, WW - 14 / z, WH - 14 / z);
    ctx.restore();
  }

  /* the little arrow beside a name that points off the map */
  function arrow(ctx, x, y, size, letters, way, width) {
    ctx.save(); ctx.translate(x, y); ctx.strokeStyle = PAL.label; ctx.lineWidth = width;
    var d = size * 1.2, dir = way === 'down' ? [0, 1] : [-1, 0];
    var ox = way === 'down' ? 0 : -size * letters * 0.28 - d * 0.6, oy = way === 'down' ? size * 0.9 : 0;
    ctx.beginPath(); ctx.moveTo(ox, oy); ctx.lineTo(ox + dir[0] * d, oy + dir[1] * d);
    ctx.moveTo(ox + dir[0] * d - (dir[0] - dir[1]) * d * 0.3, oy + dir[1] * d - (dir[1] + dir[0]) * d * 0.3);
    ctx.lineTo(ox + dir[0] * d, oy + dir[1] * d);
    ctx.lineTo(ox + dir[0] * d - (dir[0] + dir[1]) * d * 0.3, oy + dir[1] * d - (dir[1] - dir[0]) * d * 0.3);
    ctx.stroke(); ctx.restore();
  }

  var world = {
    id: 'world', width: WW, height: WH, maxZoom: 20,
    proj: proj, unproj: unproj, isLand: isLand, kindAt: kindAt, regions: regions, towns: towns, peaks: peaks,
    letters: worldLetters, townRadius: townRadius,
    draw: drawWorld,
    canWalk: function (x, y, act) {
      if (x < 4 || y < 4 || x > WW - 4 || y > WH - 4) return false;
      return U.inPoly(x, y, act === 2 ? regions['return'] : regions.juda) && isLand(x, y);
    },
    jerusalem: proj(CITY.world)
  };

  /* ================================================================= THE CITY */

  var CW = CITY.width, CH = CITY.height;

  function polyPath(points, close, into) {
    var p = into || new Path2D();
    p.moveTo(points[0][0], points[0][1]);
    for (var i = 1; i < points.length; i++) p.lineTo(points[i][0], points[i][1]);
    if (close) p.closePath();
    return p;
  }
  function inRect(x, y, r, pad) { return x > r[0] - pad && x < r[0] + r[2] + pad && y > r[1] - pad && y < r[1] + r[3] + pad; }

  var houses = [], towers = [], trees = [], hatch = new Path2D(), builtPath = new Path2D();
  (function () {
    var rand = U.rng(701);
    CITY.quarters.forEach(function (q) {
      polyPath(q.poly, true, builtPath);
      if (!q.houses) return;
      var xs = q.poly.map(function (p) { return p[0]; }), ys = q.poly.map(function (p) { return p[1]; });
      var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
      var tries = Math.round((x1 - x0) * (y1 - y0) / 330 * q.houses);
      for (var i = 0; i < tries; i++) {
        var x = x0 + rand() * (x1 - x0), y = y0 + rand() * (y1 - y0);
        var inset = [[x - 12, y - 10], [x + 12, y - 10], [x - 12, y + 10], [x + 12, y + 10]];
        if (!inset.every(function (p) { return U.inPoly(p[0], p[1], q.poly); })) continue;
        if (CITY.palace.some(function (r) { return inRect(x, y, r, 16); })) continue;
        if (CITY.waters.some(function (w) { return w.rect && inRect(x, y, w.rect, 16); })) continue;
        houses.push({ x: x, y: y, w: 10 + rand() * 12, h: 8 + rand() * 9, a: (rand() - 0.5) * 0.5, keep: rand(), standing: q.standing === undefined ? 1 : q.standing,
                      low: houses.length % 4 === 3 });
      }
    });
    houses.forEach(function (h) {
      var c = Math.cos(h.a), s = Math.sin(h.a), hw = h.w / 2, hh = h.h / 2;
      h.pts = [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function (p) { return [h.x + p[0] * c - p[1] * s, h.y + p[0] * s + p[1] * c]; });
      h.south = Math.max(h.pts[0][1], h.pts[1][1], h.pts[2][1], h.pts[3][1]);
    });
    CITY.walls.forEach(function (wall) {
      var len = U.lineLength(wall.p), n = Math.floor(len / 96);
      for (var i = 0; i <= n; i++) { var at = U.along(wall.p, i * len / Math.max(1, n)); towers.push({ x: at[0], y: at[1], a: at[2], keep: rand() }); }
    });
    var eastRoad = CITY.roads[4].p, cedron = CITY.valleys[0].p;
    for (var t = 0; t < 420; t++) {
      var tx = 1500 + rand() * 660, ty = 60 + rand() * 1560;
      var near = false, j;
      for (j = 1; j < eastRoad.length && !near; j++) {
        var mx = (eastRoad[j][0] + eastRoad[j - 1][0]) / 2, my = (eastRoad[j][1] + eastRoad[j - 1][1]) / 2;
        if (U.dist(tx, ty, mx, my) < 70 || U.dist(tx, ty, eastRoad[j][0], eastRoad[j][1]) < 60) near = true;
      }
      var cx = 0;
      for (j = 1; j < cedron.length; j++) if (ty >= cedron[j - 1][1] && ty <= cedron[j][1]) cx = U.lerp(cedron[j - 1][0], cedron[j][0], (ty - cedron[j - 1][1]) / (cedron[j][1] - cedron[j - 1][1]));
      if (near || tx < cx + 90) continue;
      if (rand() < 0.42) trees.push({ x: tx, y: ty, r: 6 + rand() * 5 });
    }
    trees.sort(function (a, b) { return a.y - b.y; });
    CITY.hills.forEach(function (h) {
      var len = U.lineLength(h.p);
      for (var d = 0; d < len; d += 17) {
        var at = U.along(h.p, d), nx = -Math.sin(at[2]), ny = Math.cos(at[2]);
        [-1, 1].forEach(function (side) {
          [0.45, 0.72, 1].forEach(function (f, i) {
            if (rand() < 0.2) return;
            var bx = at[0] + nx * side * h.w * f + (rand() - 0.5) * 6, by = at[1] + ny * side * h.w * f + (rand() - 0.5) * 6;
            var l = 9 + i * 3;
            hatch.moveTo(bx, by); hatch.lineTo(bx + nx * side * l, by + ny * side * l);
          });
        });
      }
    });
  })();

  /* the walls cut into short lengths, so that when they stand up each can be set in its
     place among the houses */
  var wallPieces = [];
  CITY.walls.forEach(function (wall) {
    var len = U.lineLength(wall.p), n = Math.max(1, Math.round(len / 34)), rand = U.rng(Math.round(len));
    for (var i = 0; i < n; i++) {
      var a = U.along(wall.p, i * len / n), b = U.along(wall.p, (i + 1) * len / n);
      wallPieces.push({ x0: a[0], y0: a[1], x1: b[0], y1: b[1], y: Math.max(a[1], b[1]), keep: rand() });
    }
  });

  /* the names upon the plan of the city */
  function cityLetters(z, opt, emit) {
    var grow = U.clamp(Math.pow(z, -0.45), 0.8, 1.7), sizes = [15, 20, 28];
    function name(t, x, y, o) {
      /* point: the name of one spot (a gate, a pool), which the tilted view sets upright; the
         names of quarters, valleys and roads lie along the ground */
      emit(nameOf(t), x, y, (o.px || 14) * grow, { angle: o.a, sp: o.sp, italic: o.italic, color: o.color || 'rgba(74,54,38,0.86)', halo: 'rgba(236,220,183,0.7)',
                                                  point: o.point || (!o.a && !(o.sp >= 0.3)) });
    }
    CITY.labels.forEach(function (l) { name(l.t, l.at[0], l.at[1], { px: sizes[l.s], a: l.a, sp: l.sp, italic: l.italic }); });
    CITY.valleys.forEach(function (v) { if (v.n) name(v.n, v.label[0], v.label[1], { px: 15, a: v.a, italic: true, color: 'rgba(66,98,116,0.9)' }); });
    CITY.waters.forEach(function (w) { if (w.n) name(w.n, w.label[0], w.label[1], { px: 14, italic: true, color: 'rgba(66,98,116,0.95)' }); });
    CITY.gates.forEach(function (g) { name(g.n, g.label[0], g.label[1], { px: 13, italic: true }); });
    CITY.roads.forEach(function (r) { if (!r.exit) name(r.n, r.label[0], r.label[1], { px: 13, a: r.a, italic: true }); });
  }

  /* A house as the old picture-maps draw one: its roof lifted towards the north, and the
     walls that look south drawn in under it.  Laid on the tilted ground, it seems to stand.
     (The many houses are drawn so, into the ground; the great buildings truly stand, in view.js.) */
  var housesSouthward = houses.slice().sort(function (a, b) { return a.south - b.south; });
  function standingHouse(ctx, h) {
    var P = h.pts, lift = (8 + h.keep * 8) * 1.5, i, j;
    ctx.fillStyle = 'rgba(74,54,38,0.17)';
    ctx.beginPath(); ctx.moveTo(P[0][0] + 3, P[0][1] + 2.5); ctx.lineTo(P[1][0] + 3, P[1][1] + 2.5); ctx.lineTo(P[2][0] + 3, P[2][1] + 2.5); ctx.lineTo(P[3][0] + 3, P[3][1] + 2.5); ctx.closePath(); ctx.fill();
    for (i = 0; i < 4; i++) {
      j = (i + 1) % 4;
      var dx = P[j][0] - P[i][0], dy = P[j][1] - P[i][1];
      if (dx >= 0) continue;                         /* that wall looks north: it is hidden */
      ctx.fillStyle = dy > 0.25 * -dx ? '#b29866' : '#d2ba87';
      ctx.beginPath(); ctx.moveTo(P[i][0], P[i][1]); ctx.lineTo(P[j][0], P[j][1]); ctx.lineTo(P[j][0], P[j][1] - lift); ctx.lineTo(P[i][0], P[i][1] - lift); ctx.closePath();
      ctx.fill(); ctx.stroke();
    }
    ctx.fillStyle = h.keep > 0.66 ? '#eedcb4' : '#e6d2a4';
    ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1] - lift); ctx.lineTo(P[1][0], P[1][1] - lift); ctx.lineTo(P[2][0], P[2][1] - lift); ctx.lineTo(P[3][0], P[3][1] - lift); ctx.closePath();
    ctx.fill(); ctx.stroke();
  }

  var exits = CITY.roads.filter(function (r) { return r.exit; }).map(function (r) {
    var end = r.p[r.p.length - 1], len = U.lineLength(r.p), post = U.along(r.p, len - 95);
    return { side: r.exit, n: r.n, end: end, post: [post[0], post[1]] };
  });

  function rubble(ctx, x, y, w, h, seed) {
    var r = U.rng(seed);
    ctx.fillStyle = 'rgba(74,54,38,0.42)';
    for (var i = 0; i < 4; i++) { ctx.beginPath(); ctx.arc(x + (r() - 0.5) * w, y + (r() - 0.5) * h, 1 + r() * 1.6, 0, TAU); ctx.fill(); }
  }

  function drawCity(ctx, cam, vw, vh, opt) {
    var z = cam.zoom, ruined = !!(opt && opt.ruined), tilt = !!(opt && opt.tilt);
    /* tilted, the country goes on beyond the edge of the plan: the same open ground, without a border */
    ctx.fillStyle = tilt ? PAL.land : PAL.outside; ctx.fillRect(0, 0, vw, vh);
    ctx.save();
    ctx.translate(vw / 2 - cam.x * z, vh / 2 - cam.y * z);
    ctx.scale(z, z);
    ctx.beginPath(); ctx.rect(0, 0, CW, CH); ctx.clip();
    ctx.lineJoin = 'round'; ctx.lineCap = 'round';

    ctx.fillStyle = PAL.land; ctx.fillRect(0, 0, CW, CH);

    /* valleys: a soft shadow, then the torrent bed */
    CITY.valleys.forEach(function (v) {
      var p = polyPath(v.p, false);
      ctx.strokeStyle = 'rgba(120,96,60,' + (v.faint ? 0.05 : 0.075) + ')'; ctx.lineWidth = v.faint ? 54 : 96; ctx.stroke(p);
      ctx.lineWidth = v.faint ? 24 : 46; ctx.stroke(p);
      if (!v.faint) {
        ctx.strokeStyle = 'rgba(111,143,162,0.75)'; ctx.lineWidth = 2.2; ctx.setLineDash([14, 9]); ctx.stroke(p); ctx.setLineDash([]);
      }
    });

    ctx.strokeStyle = 'rgba(109,83,56,0.34)'; ctx.lineWidth = 1.1; ctx.stroke(hatch);

    /* roads */
    CITY.roads.forEach(function (r) {
      var p = polyPath(r.p, false);
      ctx.strokeStyle = 'rgba(74,54,38,0.5)'; ctx.lineWidth = 9; ctx.stroke(p);
      ctx.strokeStyle = '#f1e4c4'; ctx.lineWidth = 6.4; ctx.stroke(p);
    });

    /* olive trees */
    if (!tilt) {
      ctx.strokeStyle = 'rgba(74,54,38,0.7)'; ctx.lineWidth = 0.9;
      trees.forEach(function (t) {
        ctx.fillStyle = 'rgba(124,138,82,0.55)';
        ctx.beginPath(); ctx.arc(t.x, t.y - t.r * 0.6, t.r, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(t.x, t.y + t.r * 0.4); ctx.lineTo(t.x, t.y + t.r * 1.2); ctx.stroke();
      });
    } else {
      /* where a tree stands, its shade */
      ctx.fillStyle = 'rgba(74,54,38,0.13)';
      trees.forEach(function (t) { ctx.beginPath(); ctx.ellipse(t.x + t.r * 0.5, t.y + t.r * 0.9, t.r * 1.1, t.r * 0.7, 0, 0, TAU); ctx.fill(); });
    }

    /* built ground, houses */
    ctx.fillStyle = ruined ? 'rgba(190,172,140,0.5)' : PAL.built; ctx.fill(builtPath);
    (tilt ? housesSouthward : houses).forEach(function (h, i) {
      var up = !ruined || h.keep < h.standing;
      if (up && tilt && !h.low) {
        ctx.strokeStyle = 'rgba(74,54,38,0.7)'; ctx.lineWidth = 0.8; ctx.lineJoin = 'round';
        standingHouse(ctx, h);
        return;
      }
      ctx.save(); ctx.translate(h.x, h.y); ctx.rotate(h.a);
      if (up && tilt) {
        /* a low court, lying open */
        ctx.fillStyle = 'rgba(214,189,140,0.6)'; ctx.strokeStyle = 'rgba(74,54,38,0.45)'; ctx.lineWidth = 0.8;
        ctx.fillRect(-h.w / 2, -h.h / 2, h.w, h.h); ctx.strokeRect(-h.w / 2, -h.h / 2, h.w, h.h);
      } else if (up) {
        ctx.fillStyle = PAL.house; ctx.strokeStyle = 'rgba(74,54,38,0.8)'; ctx.lineWidth = 0.9;
        ctx.fillRect(-h.w / 2, -h.h / 2, h.w, h.h); ctx.strokeRect(-h.w / 2, -h.h / 2, h.w, h.h);
      } else if (h.keep < 0.72) {
        ctx.strokeStyle = 'rgba(74,54,38,0.34)'; ctx.lineWidth = 0.9;
        ctx.beginPath(); ctx.moveTo(-h.w / 2, h.h / 2); ctx.lineTo(-h.w / 2, -h.h / 2); ctx.lineTo(h.w * 0.1, -h.h / 2); ctx.stroke();
        rubble(ctx, 0, 0, h.w, h.h, i + 3);
      }
      ctx.restore();
    });

    /* the king's house */
    CITY.palace.forEach(function (r, i) {
      if (ruined) {
        ctx.strokeStyle = 'rgba(62,44,30,0.5)'; ctx.lineWidth = 1.4; ctx.setLineDash([7, 6]); ctx.strokeRect(r[0], r[1], r[2], r[3]); ctx.setLineDash([]);
        rubble(ctx, r[0] + r[2] / 2, r[1] + r[3] / 2, r[2], r[3], 40 + i);
      } else if (tilt) {
        ctx.fillStyle = 'rgba(74,54,38,0.22)'; ctx.fillRect(r[0] + 2, r[1] + 2, r[2] + 3, r[3] + 5);
      } else {
        ctx.fillStyle = '#cdb07a'; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.6;
        ctx.fillRect(r[0], r[1], r[2], r[3]); ctx.strokeRect(r[0], r[1], r[2], r[3]);
        ctx.lineWidth = 0.7; ctx.strokeRect(r[0] + 5, r[1] + 5, r[2] - 10, r[3] - 10);
      }
    });

    /* the house of the Lord */
    var T = CITY.temple;
    ctx.strokeStyle = 'rgba(62,44,30,0.75)'; ctx.lineWidth = 1.2;
    if (ruined) ctx.setLineDash([9, 7]);
    ctx.strokeRect(T.court[0], T.court[1], T.court[2], T.court[3]);
    ctx.setLineDash([]);
    if (ruined) {
      ctx.fillStyle = 'rgba(120,108,92,0.35)'; ctx.fillRect(T.house[0], T.house[1], T.house[2], T.house[3]);
      ctx.strokeStyle = 'rgba(62,44,30,0.6)'; ctx.lineWidth = 1.6; ctx.setLineDash([8, 6]); ctx.strokeRect(T.house[0], T.house[1], T.house[2], T.house[3]); ctx.setLineDash([]);
      rubble(ctx, T.house[0] + 30, T.house[1] + 22, 60, 30, 91); rubble(ctx, T.house[0] + 70, T.house[1] + 22, 50, 30, 92);
    } else if (tilt) {
      ctx.fillStyle = 'rgba(74,54,38,0.24)';
      ctx.fillRect(T.house[0] + 2, T.house[1] + 3, T.house[2] + T.porch[2] + 4, T.house[3] + 8);
    } else {
      ctx.fillStyle = '#c9a868'; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 2;
      ctx.fillRect(T.house[0], T.house[1], T.house[2], T.house[3]); ctx.strokeRect(T.house[0], T.house[1], T.house[2], T.house[3]);
      ctx.lineWidth = 0.9; ctx.strokeRect(T.house[0] + 6, T.house[1] + 6, T.house[2] - 12, T.house[3] - 12);
      ctx.beginPath(); ctx.moveTo(T.house[0] + 30, T.house[1] + 6); ctx.lineTo(T.house[0] + 30, T.house[1] + T.house[3] - 6); ctx.stroke();
      ctx.fillStyle = '#b8955a'; ctx.lineWidth = 1.4;
      ctx.fillRect(T.porch[0], T.porch[1], T.porch[2], T.porch[3]); ctx.strokeRect(T.porch[0], T.porch[1], T.porch[2], T.porch[3]);
      ctx.fillStyle = PAL.wall;
      ctx.beginPath(); ctx.arc(T.porch[0] + T.porch[2] + 5, T.porch[1] + 7, 3, 0, TAU); ctx.fill();
      ctx.beginPath(); ctx.arc(T.porch[0] + T.porch[2] + 5, T.porch[1] + T.porch[3] - 7, 3, 0, TAU); ctx.fill();
    }
    ctx.fillStyle = '#d8c090'; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.4;
    ctx.fillRect(T.altar[0], T.altar[1], T.altar[2], T.altar[3]); ctx.strokeRect(T.altar[0], T.altar[1], T.altar[2], T.altar[3]);
    ctx.lineWidth = 0.8;
    ctx.beginPath(); ctx.moveTo(T.altar[0], T.altar[1]); ctx.lineTo(T.altar[0] + T.altar[2], T.altar[1] + T.altar[3]);
    ctx.moveTo(T.altar[0] + T.altar[2], T.altar[1]); ctx.lineTo(T.altar[0], T.altar[1] + T.altar[3]); ctx.stroke();

    /* waters */
    CITY.waters.forEach(function (w) {
      if (w.kind === 'pool') {
        ctx.fillStyle = PAL.water; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.3;
        ctx.fillRect(w.rect[0], w.rect[1], w.rect[2], w.rect[3]); ctx.strokeRect(w.rect[0], w.rect[1], w.rect[2], w.rect[3]);
        ctx.strokeStyle = 'rgba(255,255,255,0.6)'; ctx.lineWidth = 0.9;
        for (var yy = w.rect[1] + 8; yy < w.rect[1] + w.rect[3] - 3; yy += 9) {
          ctx.beginPath(); ctx.moveTo(w.rect[0] + 6, yy); ctx.quadraticCurveTo(w.rect[0] + w.rect[2] / 2, yy - 4, w.rect[0] + w.rect[2] - 6, yy); ctx.stroke();
        }
      } else if (w.kind === 'spring') {
        ctx.fillStyle = PAL.water; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(w.at[0], w.at[1], 9, 0, TAU); ctx.fill(); ctx.stroke();
        ctx.strokeStyle = 'rgba(111,143,162,0.7)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.arc(w.at[0], w.at[1], 15, 0, TAU); ctx.stroke();
      } else {
        ctx.strokeStyle = PAL.river; ctx.lineWidth = w.kind === 'tunnel' ? 2 : 2.6;
        if (w.kind === 'tunnel') ctx.setLineDash([5, 6]);
        ctx.stroke(polyPath(w.p, false)); ctx.setLineDash([]);
      }
    });

    /* walls and towers */
    CITY.walls.forEach(function (wall) {
      var p = polyPath(wall.p, false);
      if (tilt) {
        /* the wall stands up in view.js; its foot, and the shade it casts */
        ctx.strokeStyle = 'rgba(62,44,30,0.2)'; ctx.lineWidth = 12; ctx.stroke(p);
        ctx.strokeStyle = 'rgba(62,44,30,0.5)'; ctx.lineWidth = ruined ? 2 : 3; ctx.stroke(p);
      } else if (ruined) {
        ctx.strokeStyle = 'rgba(62,44,30,0.72)'; ctx.lineWidth = 5; ctx.setLineDash([26, 20, 9, 16]); ctx.stroke(p); ctx.setLineDash([]);
      } else {
        ctx.strokeStyle = PAL.wall; ctx.lineWidth = 6.5; ctx.stroke(p);
        ctx.strokeStyle = '#d8c090'; ctx.lineWidth = 2.2; ctx.stroke(p);
      }
    });
    towers.forEach(function (t, i) {
      if (ruined && t.keep > 0.3) { rubble(ctx, t.x, t.y, 22, 22, 300 + i); return; }
      if (tilt) return;
      ctx.save(); ctx.translate(t.x, t.y); ctx.rotate(t.a);
      ctx.fillStyle = '#d8c090'; ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.6;
      ctx.fillRect(-7, -7, 14, 14); ctx.strokeRect(-7, -7, 14, 14);
      ctx.restore();
    });
    CITY.gates.forEach(function (g) {
      ctx.fillStyle = '#f1e4c4'; ctx.beginPath(); ctx.arc(g.at[0], g.at[1], 9, 0, TAU); ctx.fill();
      ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.6; ctx.stroke();
    });

    /* the sepulchres in the cliff */
    ctx.strokeStyle = PAL.wall; ctx.lineWidth = 1.2; ctx.fillStyle = '#cdb98f';
    CITY.tombs.forEach(function (t) {
      ctx.beginPath(); ctx.moveTo(t[0] - 6, t[1] + 6); ctx.lineTo(t[0] - 6, t[1] - 2); ctx.arc(t[0], t[1] - 2, 6, Math.PI, 0); ctx.lineTo(t[0] + 6, t[1] + 6); ctx.closePath(); ctx.fill(); ctx.stroke();
    });

    /* lettering */
    if (!tilt) cityLetters(z, opt, function (text, x, y, size, o) { spaced(ctx, text, x, y, size, o); });

    /* a north point */
    ctx.save(); ctx.translate(250, 1700); ctx.globalAlpha = 0.6; ctx.strokeStyle = PAL.ink; ctx.fillStyle = PAL.ink; ctx.lineWidth = 1.2;
    ctx.beginPath(); ctx.moveTo(0, 46); ctx.lineTo(0, -46); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, -60); ctx.lineTo(-9, -36); ctx.lineTo(9, -36); ctx.closePath(); ctx.fill();
    ctx.beginPath(); ctx.moveTo(-26, 0); ctx.lineTo(26, 0); ctx.stroke();
    ctx.font = FONT.face(26, false); ctx.textAlign = 'center'; ctx.fillText(nameOf('N'), 0, -70);
    ctx.restore();

    if (!tilt) {
      ctx.strokeStyle = PAL.ink; ctx.lineWidth = 3; ctx.strokeRect(0, 0, CW, CH);
      ctx.lineWidth = 1; ctx.strokeRect(9, 9, CW - 18, CH - 18);
    }
    ctx.restore();
  }

  /* the colour of the bare table under each sheet in the tilted view */
  world.table = PAL.beyond;
  var city = {
    id: 'city', width: CW, height: CH, maxZoom: 3.2, exits: exits, table: PAL.land,
    houses: houses, towers: towers, trees: trees, wallPieces: wallPieces, letters: cityLetters,
    /* is this ground built upon?  (no grass grows among the houses) */
    built: function (x, y) { return CITY.quarters.some(function (q) { return U.inPoly(x, y, q.poly); }); },
    draw: drawCity,
    canWalk: function (x, y) { return x > 14 && y > 14 && x < CW - 14 && y < CH - 14; }
  };

  function paper(ctx, vw, vh) {
    ctx.save();
    ctx.globalCompositeOperation = 'multiply';
    ctx.fillStyle = pattern(ctx, 'paper', 1.6);
    ctx.fillRect(0, 0, vw, vh);
    ctx.restore();
  }

  window.MAPS = { world: world, city: city, PAL: PAL, FONT: FONT, spaced: spaced, measure: measure, arrow: arrow, paper: paper };
})();
