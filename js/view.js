/* The window on the map: the eye, the ground, and everything that moves over it.

   The map can be looked at in two ways.
   - Flat: a sheet seen from straight above, as an old map lies on a desk.
   - Tilted: the sheet laid back, so that it runs away to a horizon under a sky.  The ground
     is still the same old map (js/ground.js lays it down in perspective), but the traveller,
     the lamps, the hills, the trees and the great buildings stand upright upon it
     (js/scenery.js), and the names of the lands lie on the ground.
   View.toScreen() and View.toMap() turn a place on the map into a place on the screen and
   back, in whichever way is in use; the rest of the game goes through them.

   A phone must draw all this many times a second, so whatever does not change from one
   picture to the next is drawn once and kept: the ground, the sky, the sign of each place,
   each name. */
(function () {
  'use strict';

  var U = window.U, MAPS = window.MAPS, ICONS = window.ICONS, PAL = MAPS.PAL, FONT = MAPS.FONT;
  var Lang = window.Lang, Figure = window.Figure, Scenery = window.Scenery, Ground = window.Ground;
  var TAU = Math.PI * 2;
  var MARGIN = 170;

  var canvas, ctx, glCanvas = null, dpr = 1, vw = 0, vh = 0;
  var cache = { canvas: null, ctx: null, x: 0, y: 0, zoom: 0, key: '', w: 0, h: 0, at: 0 };
  var stars = [];

  /* ---- the eye of the tilted view.
     (fx, fy): the point of the screen that the eye looks at, where the traveller stands.
     hf: how far above that point the horizon lies.  c: how much the ground is flattened
     there (1 would be straight down).  u: how much of its height a standing thing keeps.
     A thing on the ground at distance Y beyond the point is drawn at scale 1 / (1 + k Y). */
  var P = { on: false, fx: 0, fy: 0, hf: 1, c: 0.5, u: 0.87, k: 0, horizon: 0, bottom: 2 };
  var S_FAR = 0.27;       // the scale at which the ground is lost in the haze
  var S_HAZE = 0.5;       // where the haze begins
  var S_SEAM = 0.62;      // nearer than this the ground is drawn fine; beyond it, coarse
  var COARSE = 2.5;       // how much coarser
  var canTilt = false;
  var layers = { near: layer(), far: layer() };
  var drift = { x: 0, y: 0, lx: NaN, ly: NaN };     // the way the eye is travelling over the map
  var items = [], actors = [], waiting = [], points = [];
  /* things drawn once and kept */
  var letters = new Map(), signs = new Map(), nameplates = new Map();
  var heaven = { canvas: null, key: '', at: 0 }, glow = null, table = { key: '' };

  /* how long each part of a tilted picture takes, when someone is measuring (View.timing = {}) */
  var clock = 0;
  function lap(name) {
    if (!View.timing) return;
    var now = performance.now();
    View.timing[name] = (View.timing[name] || 0) + now - clock;
    clock = now;
  }

  function layer() { return { canvas: document.createElement('canvas'), ctx: null, rect: null, zoom: 0, key: '', at: 0, tex: null, epoch: 0, fade: 0 }; }

  function layout() {
    var tall = vh >= vw;
    P.fx = vw / 2;
    P.fy = vh * (tall ? 0.6 : 0.64);
    P.hf = vh * (tall ? 0.44 : 0.5);
    P.c = 0.5; P.u = Math.sqrt(1 - P.c * P.c);
    P.k = P.c / P.hf;
    P.horizon = P.fy - P.hf;
    P.bottom = (vh - P.horizon) / P.hf;
  }

  var View = {
    cam: { x: 0, y: 0, zoom: 1 },
    width: 0, height: 0,
    hover: null,
    timing: null,

    init: function (el) {
      canvas = el;
      ctx = canvas.getContext('2d');
      cache.canvas = document.createElement('canvas');
      cache.ctx = cache.canvas.getContext('2d');
      var rand = U.rng(77);
      for (var i = 0; i < 90; i++) stars.push({ x: rand(), y: rand(), r: 0.5 + rand() * 1.3, p: rand() * TAU, s: 0.6 + rand() * 1.6 });
      /* a second canvas beneath the first, on which the tilted ground is laid */
      if (Ground && el.parentNode) {
        glCanvas = document.createElement('canvas');
        glCanvas.id = 'ground';
        glCanvas.setAttribute('aria-hidden', 'true');
        el.parentNode.insertBefore(glCanvas, el);
        canTilt = Ground.init(glCanvas);
        if (!canTilt) { glCanvas.remove(); glCanvas = null; }
      }
      layers.near.fade = 0.07;
      View.resize();
    },

    resize: function () {
      vw = canvas.clientWidth; vh = canvas.clientHeight;
      dpr = Math.min(window.devicePixelRatio || 1, vw < 900 ? 2 : 1.5);
      canvas.width = Math.round(vw * dpr); canvas.height = Math.round(vh * dpr);
      View.width = vw; View.height = vh;
      layout();
      if (glCanvas) Ground.size(canvas.width, canvas.height);
      View.invalidate();
    },

    /* what is kept ready-drawn must be drawn again: the letters have arrived, the language
       has changed, or the book, or the size of the window */
    invalidate: function () {
      cache.key = ''; layers.near.key = ''; layers.far.key = ''; heaven.key = '';
      letters.clear(); signs.clear(); nameplates.clear(); glow = null;
    },

    canTilt: function () { return canTilt; },
    tilted: function () { return P.on; },
    setTilt: function (on) {
      P.on = !!on && canTilt;
      if (glCanvas) glCanvas.style.display = P.on ? 'block' : 'none';
      if (P.on) Scenery.ready(); else if (canTilt) Ground.clear();
      document.body.classList.toggle('tilt', P.on);
      View.invalidate();
    },

    /* A place on the map -> [x, y] on the screen, and the scale at which things there are drawn. */
    toScreen: function (x, y) {
      var c = View.cam;
      if (!P.on) return [(x - c.x) * c.zoom + vw / 2, (y - c.y) * c.zoom + vh / 2, 1];
      var X = (x - c.x) * c.zoom, Y = (y - c.y) * c.zoom, w = 1 - P.k * Y;
      if (w < 0.08) w = 0.08;                   /* behind the eye: thrown far below the screen */
      return [P.fx + X / w, P.fy + P.c * Y / w, 1 / w];
    },
    /* A place on the screen -> the place on the map that lies under it. */
    toMap: function (sx, sy) {
      var c = View.cam;
      if (!P.on) return [(sx - vw / 2) / c.zoom + c.x, (sy - vh / 2) / c.zoom + c.y];
      var h = Math.max(sy - P.horizon, P.hf * (S_FAR + 0.03));   /* the sky is not ground: nothing lies beyond the haze */
      var s = h / P.hf;
      return [c.x + (sx - P.fx) / s / c.zoom, c.y + (h - P.hf) / (P.c * s) / c.zoom];
    },

    /* The smallest zoom at which the map still fills the window. */
    minZoom: function (mapId) {
      var m = MAPS[mapId];
      return Math.max(vw / m.width, vh / m.height);
    },

    clamp: function (mapId) {
      var m = MAPS[mapId], c = View.cam;
      c.zoom = U.clamp(c.zoom, View.minZoom(mapId), m.maxZoom);
      if (P.on) {
        /* the point the eye looks at stays on the map; what lies beyond its border is bare paper */
        var pad = 4 / c.zoom;
        c.x = U.clamp(c.x, pad, m.width - pad); c.y = U.clamp(c.y, pad, m.height - pad);
        return;
      }
      var hx = vw / 2 / c.zoom, hy = vh / 2 / c.zoom;
      c.x = hx * 2 >= m.width ? m.width / 2 : U.clamp(c.x, hx, m.width - hx);
      c.y = hy * 2 >= m.height ? m.height / 2 : U.clamp(c.y, hy, m.height - hy);
    },

    render: function (G, now) {
      if (P.on) { tilted(G, now); return; }
      ground(G, now);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (G.view.vision) {
        ctx.fillStyle = 'rgba(12,18,46,0.66)'; ctx.fillRect(0, 0, vw, vh);
        starlight(ctx, now, vw, vh);
      }
      trails(G);
      var names = [], taken = [];
      G.markers().forEach(function (m) { marker(G, m, now, names, taken); });
      plates(names, taken);
      travellers(G, now).forEach(function (a) { a.draw(); });
      vignette(G);
    },

    /* What is under this point of the screen?  Returns a marker or null. */
    pick: function (G, sx, sy) {
      var best = null, bestD = 30;
      G.markers().forEach(function (m) {
        var q = spot(m), d = Math.min(U.dist(sx, sy, q.x, q.y), P.on ? U.dist(sx, sy, q.bx, q.by) + 6 : 1e9);
        if (d < bestD) { bestD = d; best = m; }
      });
      return best;
    },

    /* for looking in from outside, when testing */
    state: function () {
      return { tilt: P.on, canTilt: canTilt, eye: { fx: P.fx, fy: P.fy, horizon: P.horizon, bottom: P.bottom },
               near: layers.near.rect && { w: layers.near.canvas.width, h: layers.near.canvas.height },
               far: layers.far.rect && { w: layers.far.canvas.width, h: layers.far.canvas.height },
               standing: items.length, kept: { letters: letters.size, signs: signs.size, names: nameplates.size } };
    }
  };

  function starlight(c, now, w, h) {
    c.fillStyle = '#f6e6b0';
    for (var i = 0; i < stars.length; i++) {
      var s = stars[i];
      c.globalAlpha = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(now / 900 * s.s + s.p));
      c.beginPath(); c.arc(s.x * w, s.y * h, s.r, 0, TAU); c.fill();
    }
    c.globalAlpha = 1;
  }

  function vignette(G) {
    var g = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.42, vw / 2, vh / 2, Math.max(vw, vh) * 0.78);
    g.addColorStop(0, 'rgba(30,20,10,0)'); g.addColorStop(1, G.view.vision ? 'rgba(4,6,20,0.62)' : 'rgba(30,20,10,0.34)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, vw, vh);
  }

  /* ================================================================ THE FLAT MAP */

  /* the unchanging ground, kept in an off-screen picture and redrawn only when needed */
  function ground(G, now) {
    var cam = View.cam, map = MAPS[G.view.map];
    var key = G.view.map + '|' + G.act.id + '|' + (G.fonts ? 1 : 0) + '|' + Lang.code();
    var cw = vw + MARGIN * 2, ch = vh + MARGIN * 2;
    var same = Math.abs(cache.zoom - cam.zoom) < 1e-7;
    var dx = (cache.x - cam.x) * cam.zoom, dy = (cache.y - cam.y) * cam.zoom;
    var fresh = cache.key === key && cache.w === vw && cache.h === vh;
    var covered = fresh && cache.zoom > 0 &&
      Math.abs(cam.x - cache.x) + vw / 2 / cam.zoom <= cw / 2 / cache.zoom + 0.01 &&
      Math.abs(cam.y - cache.y) + vh / 2 / cam.zoom <= ch / 2 / cache.zoom + 0.01;
    var ratio = cache.zoom ? cam.zoom / cache.zoom : 0;
    var redraw = !fresh || !covered || (!same && (now - cache.at > 90 || ratio > 1.6 || ratio < 0.62));
    if (!redraw && !same && G.settled && now - G.settled > 60) redraw = true;

    if (redraw) {
      if (cache.canvas.width !== Math.round(cw * dpr) || cache.canvas.height !== Math.round(ch * dpr)) {
        cache.canvas.width = Math.round(cw * dpr); cache.canvas.height = Math.round(ch * dpr);
      }
      var c = cache.ctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      map.draw(c, cam, cw, ch, { ruined: G.act.ruined, hide: G.hiddenTowns });
      MAPS.paper(c, cw, ch);
      cache.x = cam.x; cache.y = cam.y; cache.zoom = cam.zoom; cache.key = key; cache.w = vw; cache.h = vh; cache.at = now;
      dx = 0; dy = 0; same = true;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (same) {
      ctx.drawImage(cache.canvas, Math.round((dx - MARGIN) * dpr) / dpr, Math.round((dy - MARGIN) * dpr) / dpr, cw, ch);
    } else {
      var s = cam.zoom / cache.zoom;
      ctx.fillStyle = PAL.outside; ctx.fillRect(0, 0, vw, vh);
      ctx.drawImage(cache.canvas, (cache.x - cam.x) * cam.zoom + vw / 2 - cw / 2 * s, (cache.y - cam.y) * cam.zoom + vh / 2 - ch / 2 * s, cw * s, ch * s);
    }
  }

  /* ============================================================ BOTH WAYS OF SEEING */

  /* The road already walked, and in vision the line of sight. */
  function trails(G) {
    var list = G.trail[G.view.map] || [];
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    function line(points) {
      ctx.beginPath();
      for (var i = 0; i < points.length; i++) { var p = View.toScreen(points[i][0], points[i][1]); if (i) ctx.lineTo(p[0], p[1]); else ctx.moveTo(p[0], p[1]); }
      ctx.stroke();
    }
    if (list.length > 1) {
      ctx.strokeStyle = G.view.vision ? 'rgba(74,54,38,0.25)' : 'rgba(110,40,30,0.55)';
      ctx.lineWidth = 2; ctx.setLineDash([1, 7]);
      line(list); ctx.setLineDash([]);
    }
    if (G.view.vision && G.sight.length > 1) {
      ctx.strokeStyle = 'rgba(246,214,130,0.7)'; ctx.lineWidth = 1.6; ctx.setLineDash([6, 7]);
      line(G.sight); ctx.setLineDash([]);
    }
  }

  /* A name with a pale edge about it, drawn once and kept. */
  function nameplate(text, opt) {
    var px = Math.round((opt.px || 12.5) * 2) / 2;
    var key = px + (opt.italic ? 'i' : 'r') + '|' + (opt.color || '') + '|' + (opt.halo || '') + '|' + text;
    var got = nameplates.get(key);
    if (got) return got;
    if (nameplates.size > 320) nameplates.clear();
    var cv = document.createElement('canvas'), c = cv.getContext('2d');
    c.font = FONT.face(px, opt.italic);
    var tw = c.measureText(text).width, w = Math.ceil(tw) + 12, h = Math.ceil(px * 1.6) + 8;
    cv.width = Math.ceil(w * dpr); cv.height = Math.ceil(h * dpr);
    c.scale(dpr, dpr);
    c.font = FONT.face(px, opt.italic);
    c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = 3.4;
    c.strokeStyle = opt.halo || 'rgba(240,228,196,0.92)';
    c.strokeText(text, w / 2, h / 2);
    c.fillStyle = opt.color || '#3a2a1c';
    c.fillText(text, w / 2, h / 2);
    got = { canvas: cv, w: w, h: h, bw: tw / 2 + 4, bh: px / 2 + 3 };
    nameplates.set(key, got);
    return got;
  }

  /* the names of the places, the weightier first; one that would cover another, or a lamp, is left out */
  function plates(names, taken) {
    names.sort(function (a, b) { return b.rank - a.rank; });
    for (var i = 0; i < names.length; i++) {
      var l = names[i], np = nameplate(l.text, l.opt);
      var x0 = l.x - np.bw, y0 = l.y - np.bh, x1 = l.x + np.bw, y1 = l.y + np.bh, clash = false;
      if (l.rank < 100) for (var t = 0; t < taken.length && !clash; t++) { var k = taken[t]; clash = !(x1 < k[0] || x0 > k[2] || y1 < k[1] || y0 > k[3]); }
      if (clash) continue;
      taken.push([x0, y0, x1, y1]);
      ctx.drawImage(np.canvas, Math.round((l.x - np.w / 2) * dpr) / dpr, Math.round((l.y - np.h / 2) * dpr) / dpr, np.w, np.h);
    }
  }

  /* A round sign, drawn once and kept.  key names it; r is its radius; paint(c, x, y) draws it. */
  function sign(key, r, paint) {
    var got = signs.get(key);
    if (got) return got;
    if (signs.size > 320) signs.clear();
    var half = r + 4, cv = document.createElement('canvas');
    cv.width = cv.height = Math.ceil(half * 2 * dpr);
    var c = cv.getContext('2d');
    c.scale(dpr, dpr);
    paint(c, half, half);
    got = { canvas: cv, half: half };
    signs.set(key, got);
    return got;
  }
  function putSign(s, x, y) { ctx.drawImage(s.canvas, x - s.half, y - s.half, s.half * 2, s.half * 2); }

  /* the light about a lamp */
  function shine(x, y, r, alpha) {
    if (!glow) {
      glow = document.createElement('canvas'); glow.width = glow.height = 128;
      var c = glow.getContext('2d'), g = c.createRadialGradient(64, 64, 14, 64, 64, 64);
      g.addColorStop(0, 'rgba(255,214,120,1)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      c.fillStyle = g; c.fillRect(0, 0, 128, 128);
    }
    var a = ctx.globalAlpha;
    ctx.globalAlpha = a * alpha;
    ctx.drawImage(glow, x - r, y - r, r * 2, r * 2);
    ctx.globalAlpha = a;
  }

  /* Where a marker is touched and where its sign is drawn: on the flat map, at its place;
     on the tilted map, on a post that stands at its place. */
  function spot(m) {
    var p = View.toScreen(m.x, m.y);
    if (!P.on) return { x: p[0], y: p[1], bx: p[0], by: p[1], k: 1, s: 1 };
    var k = U.clamp(p[2], 0.62, 1.2);
    return { x: p[0], y: p[1] - (m.type === 'portal' ? 15 : 36) * k, bx: p[0], by: p[1], k: k, s: p[2] };
  }

  /* One marker: a lamp where the word waits, the gate of a road, or the city seen from the land. */
  function marker(G, m, now, names, taken) {
    var q = spot(m), x = q.x, y = q.y, k = q.k;
    if (x < -70 || y < -70 || x > vw + 70 || q.by > vh + 90) return;
    if (P.on && q.s < S_FAR + 0.02) return;
    var pulse = 0.5 + 0.5 * Math.sin(now / 520), vision = G.view.vision, zoom = View.cam.zoom;
    var hot = View.hover === m || G.goalOf() === m;
    var showNames = G.view.map === 'city' ? zoom >= 0.36 : zoom >= 2.0;
    function name(text, rank, opt, r) {
      names.push({ text: text, x: x, y: P.on ? y - r - 11 : y + r + 12, rank: rank, opt: opt || {} });
    }
    /* the post on which the sign stands, and its shade on the ground */
    function post(r) {
      if (!P.on) return;
      ctx.fillStyle = 'rgba(40,28,16,0.22)';
      ctx.beginPath(); ctx.ellipse(q.bx + 2 * k, q.by, r * 0.7, r * 0.7 * P.c, 0, 0, TAU); ctx.fill();
      ctx.strokeStyle = '#3a2a1c'; ctx.lineWidth = 2.2 * k; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(q.bx, q.by); ctx.lineTo(x, y + r * 0.6); ctx.stroke();
    }

    if (m.type === 'exit') {
      var er = Math.round((hot ? 13 : 11) * k * 2) / 2;
      ctx.globalAlpha = vision ? 0.3 : 1;
      post(er);
      putSign(sign('exit|' + er, er, function (c, cx, cy) {
        c.fillStyle = '#f1e4c4'; c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.4;
        c.beginPath(); c.arc(cx, cy, er, 0, TAU); c.fill(); c.stroke();
        ICONS.draw(c, 'road', cx, cy, er * 1.55, '#3a2a1c');
      }), x, y);
      ctx.globalAlpha = 1;
      taken.push([x - er, y - er, x + er, y + er]);
      if (!vision) name(Lang.name(m.label), hot ? 100 : 40, { italic: true, px: 13 }, er - 1);
      return;
    }
    if (m.type === 'portal') {
      if (P.on) {
        /* the city herself, standing on the land */
        var size = (hot ? 1.12 : 1) * U.clamp(0.55 + zoom * 0.07, 0.7, 1.15) * (vision ? 0.8 : 1) * k;
        ctx.globalAlpha = vision ? 0.7 : 1;
        Scenery.put(ctx, dpr, 'jerusalem', q.bx, q.by + 2, size, 0);
        ctx.globalAlpha = 1;
        taken.push([q.bx - 30 * size, q.by - 30 * size, q.bx + 30 * size, q.by]);
        if (!vision) names.push({ text: Lang.name('JERUSALEM'), x: q.bx, y: q.by - 38 * size, rank: hot ? 100 : 70, opt: { px: 13 } });
        return;
      }
      var pr = Math.round((hot ? 18 : 16) * (vision ? 0.6 : U.clamp(0.5 + zoom * 0.42, 0.7, 1)) * 2) / 2;
      ctx.globalAlpha = vision ? 0.5 : 1;
      putSign(sign('portal|' + pr, pr, function (c, cx, cy) {
        c.fillStyle = '#f6ecd0'; c.strokeStyle = '#3a2a1c'; c.lineWidth = 1.8;
        c.beginPath(); c.arc(cx, cy, pr, 0, TAU); c.fill(); c.stroke();
        ICONS.draw(c, 'city', cx, cy, pr * 1.5, '#3a2a1c', 'rgba(201,168,104,0.5)');
      }), x, y);
      ctx.globalAlpha = 1;
      taken.push([x - pr, y - pr, x + pr, y + pr]);
      if (!vision) name(Lang.name('JERUSALEM'), hot ? 100 : 70, { px: 13 }, pr);
      return;
    }

    var n = m.node, written = G.isWritten(n.id), calling = G.calling() === n;
    var wrongMode = (n.mode === 'vision') !== vision;
    var alpha = wrongMode ? (n.mode === 'vision' ? 0.62 : 0.34) : 1;
    var shrink = G.view.map === 'world' ? U.clamp(0.5 + zoom * 0.42, 0.62, 1) : 1;
    var R = Math.round(((written ? 13 : 15) + (hot ? 2 : 0)) * shrink * k * 2) / 2;
    var gold = n.mode === 'vision', dashed = gold && !vision;
    ctx.globalAlpha = alpha;
    post(R);

    if (!written) {
      shine(x, y, R * (2.3 + pulse * 0.6), 0.6 + 0.25 * pulse);
      if (P.on) {
        /* the lamp lights the ground under it */
        ctx.fillStyle = 'rgba(255,214,120,' + (0.16 + 0.1 * pulse) + ')';
        ctx.beginPath(); ctx.ellipse(q.bx, q.by, R * 2.2, R * 2.2 * P.c, 0, 0, TAU); ctx.fill();
      }
    }
    if (calling && !wrongMode) {
      ctx.strokeStyle = 'rgba(176,138,46,' + (0.9 - pulse * 0.5) + ')'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x, y, R + 5 + pulse * 6, 0, TAU); ctx.stroke();
    }
    putSign(sign(n.icon + '|' + R + (written ? 'w' : '') + (gold ? 'g' : '') + (dashed ? 'd' : '') + (vision ? 'v' : ''), R + 2, function (c, cx, cy) {
      c.fillStyle = written ? '#e7d9b4' : (gold && vision ? '#fff4cf' : '#f8efd6');
      c.strokeStyle = written ? '#8c2f25' : (gold ? '#9a7421' : '#3a2a1c');
      c.lineWidth = written ? 2 : 1.7;
      if (dashed) c.setLineDash([3, 3]);
      c.beginPath(); c.arc(cx, cy, R, 0, TAU); c.fill(); c.stroke();
      c.setLineDash([]);
      ICONS.draw(c, n.icon, cx, cy, R * 1.45, written ? 'rgba(58,42,28,0.72)' : '#3a2a1c', written ? 'rgba(0,0,0,0)' : 'rgba(201,168,104,0.35)');
      if (written) {
        var tx = cx + R * 0.78, ty = cy + R * 0.78;
        c.fillStyle = '#8c2f25'; c.beginPath(); c.arc(tx, ty, 4.2, 0, TAU); c.fill();
        c.strokeStyle = '#f6ecd0'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(tx - 2, ty); c.lineTo(tx - 0.4, ty + 1.7); c.lineTo(tx + 2.2, ty - 1.8); c.stroke();
      }
    }), x, y);
    var eye = gold && !vision;
    if (eye) putSign(sign('eye', 9, function (c, cx, cy) { ICONS.draw(c, 'eye', cx, cy, 13, '#9a7421', 'rgba(255,244,207,0.9)'); }), x, y - R - 9);
    ctx.globalAlpha = 1;
    taken.push([x - R, y - R - (eye ? 16 : 0), x + R, y + R]);
    if ((showNames && !wrongMode) || hot || (calling && !wrongMode)) {
      name(n.place, hot ? 100 : calling ? 90 : written ? 10 : 50, vision ? { color: '#fbeec4', halo: 'rgba(12,18,46,0.85)' } : {}, R + (eye && P.on ? 14 : 0));
    }
  }

  /* Which way a traveller is seen, from where he is bound. */
  function look(who) {
    if (who.moving) {
      var a = View.toScreen(who.x, who.y), b = View.toScreen(who.tx, who.ty);
      var dx = b[0] - a[0], dy = b[1] - a[1];
      if (Math.abs(dx) + Math.abs(dy) > 3) {
        who.dir = Figure.dirOf(dx, dy);
        if (who.dir === 'side') who.face = dx < 0 ? -1 : 1;
      }
    }
    return who.dir || 'front';
  }

  /* The traveller, and in vision his sight going abroad: each with the place on the map by
     which it is set among the things that stand, and the means to draw it. */
  function travellers(G, now, taken) {
    var out = [], b = G.body, vision = G.view.vision, zoom = View.cam.zoom;
    var tall = P.on ? U.clamp(vh * 0.088, 52, 86) : U.clamp(34 + zoom * (G.view.map === 'city' ? 6 : 0.6), 34, 48);
    var squash = P.on ? P.c : 0.26;
    if (G.view.map === G.where) {
      out.push({ y: b.y, draw: function () {
        var p = View.toScreen(b.x, b.y), k = P.on ? U.clamp(p[2], 0.45, 1.5) : 1;
        if (!vision && b.moving && !b.goal) {
          /* a cross where he is bound */
          var t = View.toScreen(b.tx, b.ty), r = 5 * (P.on ? U.clamp(t[2], 0.5, 1.4) : 1), ry = r * (P.on ? P.c * 1.3 : 1);
          ctx.strokeStyle = 'rgba(110,40,30,0.75)'; ctx.lineWidth = 1.6;
          ctx.beginPath(); ctx.moveTo(t[0] - r, t[1] - ry); ctx.lineTo(t[0] + r, t[1] + ry); ctx.moveTo(t[0] + r, t[1] - ry); ctx.lineTo(t[0] - r, t[1] + ry); ctx.stroke();
        }
        ctx.globalAlpha = vision ? 0.55 : 1;
        Figure.draw(ctx, p[0], p[1], tall * k, { dir: look(b), face: b.face, phase: b.phase, moving: b.moving && !vision, style: vision ? 'still' : 'walk', squash: squash });
        ctx.globalAlpha = 1;
        /* no name of a town is written across him */
        if (taken && !vision) taken.push([p[0] - tall * k * 0.26, p[1] - tall * k * 0.98, p[0] + tall * k * 0.3, p[1]]);
      } });
    } else if (vision) {
      /* the body waits in the city while the eyes go abroad */
      var j = MAPS.world.jerusalem;
      out.push({ y: j[1] + 0.5, draw: function () {
        var p = View.toScreen(j[0], j[1]), k = P.on ? U.clamp(p[2], 0.45, 1.5) : 1;
        ctx.globalAlpha = 0.55;
        Figure.draw(ctx, p[0] + (P.on ? 34 * k : 20), p[1] + 6, (P.on ? tall * 0.62 : 26) * k, { dir: 'front', style: 'still', squash: squash });
        ctx.globalAlpha = 1;
      } });
    }
    if (vision) {
      var s = G.spirit;
      out.push({ y: s.y + 1, draw: function () {
        var q = View.toScreen(s.x, s.y), k = P.on ? U.clamp(q[2], 0.5, 1.5) : 1, beat = 0.5 + 0.5 * Math.sin(now / 420);
        var size = (P.on ? tall * 0.95 : 36) * k, lift = P.on ? (10 + 3 * Math.sin(now / 600)) * k : 0;
        if (P.on) {
          ctx.fillStyle = 'rgba(255,226,150,' + (0.16 + 0.06 * beat) + ')';
          ctx.beginPath(); ctx.ellipse(q[0], q[1], size * 0.55, size * 0.55 * P.c, 0, 0, TAU); ctx.fill();
        }
        shine(q[0], q[1] - lift - size * 0.45, size * (1.45 + beat * 0.2), 0.55);
        Figure.draw(ctx, q[0], q[1] - lift, size, { dir: look(s), face: s.face, phase: s.phase, moving: s.moving, style: 'spirit', squash: squash });
      } });
    }
    return out;
  }

  /* ============================================================== THE TILTED MAP */

  /* the stretch of ground, in the units of the map, that a layer must cover */
  function need(kind) {
    var c = View.cam, z = c.zoom;
    var sA = kind === 'near' ? S_SEAM : S_FAR * 0.94, sB = kind === 'near' ? P.bottom + 0.06 : S_SEAM * 1.14;
    var yA = (sA - 1) * P.hf / (P.c * sA), yB = (sB - 1) * P.hf / (P.c * sB);
    var half = (Math.max(P.fx, vw - P.fx) + 30) / sA;
    return { x0: c.x - half / z, x1: c.x + half / z, y0: c.y + yA / z, y1: c.y + yB / z };
  }

  function within(a, b) { return { x0: Math.max(a.x0, b.x0), y0: Math.max(a.y0, b.y0), x1: Math.min(a.x1, b.x1), y1: Math.min(a.y1, b.y1) }; }

  /* Draw a layer of the ground again if the eye has left it behind, or drawn much nearer or farther. */
  function refresh(l, kind, G, now, key) {
    var cam = View.cam, map = MAPS[G.view.map];
    var zl = kind === 'near' ? cam.zoom : cam.zoom / COARSE;
    /* nothing is drawn beyond the sheet but a strip of bare paper: past that the table shows, which is paper too */
    var strip = 50 / zl, sheet = { x0: -strip, y0: -strip, x1: map.width + strip, y1: map.height + strip };
    var n = within(need(kind), sheet);
    if (n.x1 - n.x0 < 1 / zl || n.y1 - n.y0 < 1 / zl) return false;
    var fresh = l.key === key && l.rect && l.epoch === Ground.epoch;
    var hair = 2 / zl;        /* a picture is made of whole dots, so its edge may fall a hair short of what was asked */
    var covered = fresh && n.x0 >= l.rect.x0 - hair && n.x1 <= l.rect.x1 + hair && n.y0 >= l.rect.y0 - hair && n.y1 <= l.rect.y1 + hair;
    var ratio = l.zoom ? zl / l.zoom : 0, same = Math.abs(ratio - 1) < 1e-6;
    var patience = kind === 'near' ? 110 : 320;
    var redraw = !fresh || !covered || (!same && (now - l.at > patience || ratio > 1.6 || ratio < 0.62));
    if (!redraw && !same && G.settled && now - G.settled > 60) redraw = true;
    if (!redraw) return false;

    /* a border beyond what is needed, wider on the side towards which the eye is travelling */
    var mx = (n.x1 - n.x0) * (kind === 'near' ? 0.1 : 0.13), my = (n.y1 - n.y0) * (kind === 'near' ? 0.13 : 0.15);
    var bx = U.clamp(drift.x * cam.zoom / 50, -0.8, 0.8), by = U.clamp(drift.y * cam.zoom / 50, -0.8, 0.8);
    var r = within({ x0: n.x0 - mx * (1 - bx), x1: n.x1 + mx * (1 + bx), y0: n.y0 - my * (1 - by), y1: n.y1 + my * (1 + by) }, sheet);
    var fine = kind === 'near' ? dpr : Math.min(dpr, 1.5), room = kind === 'near' ? 4.6e6 : 2.2e6;
    /* a sheet small enough to be drawn whole is drawn whole, and then need never be drawn again as the eye moves */
    var sw = (sheet.x1 - sheet.x0) * zl, sh = (sheet.y1 - sheet.y0) * zl;
    if (Math.min(Math.sqrt(room * 1.25 / (sw * sh)), Ground.maxSize / sw, Ground.maxSize / sh) >= fine * 0.8) r = sheet;
    var wCss = (r.x1 - r.x0) * zl, hCss = (r.y1 - r.y0) * zl;
    var res = Math.min(fine, Math.sqrt(room * (r === sheet ? 1.25 : 1) / (wCss * hCss)), Ground.maxSize / wCss, Ground.maxSize / hCss);
    var W = Math.max(8, Math.round(wCss * res)), H = Math.max(8, Math.round(hCss * res));
    if (l.canvas.width !== W || l.canvas.height !== H) { l.canvas.width = W; l.canvas.height = H; }
    var c = l.ctx || (l.ctx = l.canvas.getContext('2d'));
    var cx = (r.x0 + r.x1) / 2, cy = (r.y0 + r.y1) / 2, cw = W / res, ch = H / res;
    c.setTransform(res, 0, 0, res, 0, 0);
    map.draw(c, { x: cx, y: cy, zoom: zl }, cw, ch, { ruined: G.act.ruined, hide: G.hiddenTowns, tilt: true, lod: cam.zoom });
    MAPS.paper(c, cw, ch);
    l.rect = { x0: cx - cw / 2 / zl, x1: cx + cw / 2 / zl, y0: cy - ch / 2 / zl, y1: cy + ch / 2 / zl };
    l.zoom = zl; l.key = key; l.at = now;
    Ground.upload(l);
    return true;
  }

  /* A name, drawn once into a little picture, so that it can be laid on the ground at any slant. */
  function lettersOf(text, o, px) {
    var size = px <= 32 ? 32 : (px <= 64 ? 64 : 128);
    var key = size + '|' + (o.italic ? 'i' : 'r') + (o.align || '') + '|' + (o.sp || 0) + '|' + (o.color || '') + '|' + (o.halo || '') + '|' + (o.arrow || '') + '|' + text;
    var got = letters.get(key);
    if (got) return got;
    if (letters.size > 220) letters.clear();
    var cv = document.createElement('canvas'), c = cv.getContext('2d');
    var style = { sp: o.sp, italic: o.italic, color: o.color, halo: o.halo, align: o.align };
    var w = MAPS.measure(c, text, size, style), padX = size * (o.arrow === 'left' ? 2.6 : 0.5), padY = size * (o.arrow === 'down' ? 2.3 : 0.5);
    cv.width = Math.ceil(w + padX * 2); cv.height = Math.ceil(size + padY * 2);
    var ax = o.align === 'left' ? padX : cv.width / 2, ay = cv.height / 2;
    MAPS.spaced(c, text, ax, ay, size, style);
    if (o.arrow) MAPS.arrow(c, ax, ay, size, text.length, o.arrow, Math.max(1.5, size / 14));
    got = { canvas: cv, ax: ax, ay: ay, size: size };
    letters.set(key, got);
    return got;
  }

  /* The names of lands and waters, lying on the ground; and the names of single places
     (a town, a gate, a pool), which are kept to be set upright beside them. */
  function lettering(G) {
    var cam = View.cam, z = cam.zoom, map = MAPS[G.view.map], vision = G.view.vision;
    points.length = 0;
    map.letters(z, { hide: G.hiddenTowns }, function (text, x, y, size, o) {
      var p = View.toScreen(x, y), s = p[2];
      if (s < S_FAR + 0.04 || p[1] > vh + 120 || p[0] < -360 || p[0] > vw + 360) return;
      var px = size * z;                              /* how tall the letters stand on the flat map */
      if (o.town || o.point) {
        if (s < 0.42 || p[0] < 0 || p[0] > vw || p[1] < P.horizon) return;
        var up = o.town ? (o.town.k === 2 ? 34 : o.town.k === 1 ? 24 : 17) * U.clamp(Math.pow(z, 0.3) * 0.62, 0.6, 1.25) * Math.pow(U.clamp(s, 0.4, 1.6), 0.8) : 9 * s;
        points.push({ text: text, x: o.town ? View.toScreen(o.town.x, o.town.y)[0] : p[0], y: p[1] - up - 7, rank: o.town ? 3 + o.town.k : 4,
                      opt: vision ? { italic: true, px: 11.5, color: '#e9dcb4', halo: 'rgba(12,18,46,0.8)' }
                                  : { italic: true, px: Math.round(U.clamp(px * s, 11, 14)), color: o.town ? '#3a2a1c' : (o.color || '#3a2a1c'), halo: 'rgba(240,228,196,0.88)' } });
        return;
      }
      var pic = lettersOf(text, o, px * s * dpr);
      var k = px / pic.size * dpr;
      var X = (x - cam.x) * z, a = s, b = X * P.k * s * s, d = P.c * s * s;   /* how the ground lies there */
      var ang = (o.angle || 0) * Math.PI / 180, cos = Math.cos(ang), sin = Math.sin(ang);
      ctx.globalAlpha = U.clamp((s - S_FAR - 0.04) / 0.1, 0, 1) * 0.92;
      ctx.setTransform((a * cos + b * sin) * k, d * sin * k, (b * cos - a * sin) * k, d * cos * k, p[0] * dpr, p[1] * dpr);
      ctx.drawImage(pic.canvas, -pic.ax, -pic.ay);
    });
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  /* The sky over the land; by night, in vision, the stars.  It changes slowly (the clouds go
     over, the stars tremble), so it is painted afresh only a few times a second, and kept. */
  function sky(G, now) {
    var h = P.horizon;
    if (h <= 0) return;
    var key = (G.view.vision ? 'night' : 'day') + vw + 'x' + vh;
    if (!heaven.canvas) heaven.canvas = document.createElement('canvas');
    var cv = heaven.canvas, W = Math.round(vw * dpr), H = Math.ceil((h + 3) * dpr);
    if (heaven.key !== key || now - heaven.at > 140) {
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      var c = cv.getContext('2d');
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      paintSky(c, G, now, h);
      heaven.key = key; heaven.at = now;
    }
    ctx.drawImage(cv, 0, 0, vw, H / dpr);
  }

  function paintSky(c, G, now, h) {
    var vision = G.view.vision, i;
    var g = c.createLinearGradient(0, 0, 0, h);
    if (vision) { g.addColorStop(0, '#070b24'); g.addColorStop(1, '#1b2350'); }
    else { g.addColorStop(0, '#a7b8ae'); g.addColorStop(0.65, '#d9d5b9'); g.addColorStop(1, '#efe3c2'); }
    c.fillStyle = g; c.fillRect(0, 0, vw, h + 3);
    if (vision) starlight(c, now, vw, h);
    else {
      /* the sun, and a few clouds going over */
      var sx = vw * 0.78, sy = h * 0.46, sr = Math.max(9, h * 0.11);
      c.strokeStyle = 'rgba(120,90,50,0.32)'; c.lineWidth = 1; c.fillStyle = 'rgba(255,247,222,0.85)';
      c.beginPath(); c.arc(sx, sy, sr, 0, TAU); c.fill(); c.stroke();
      c.beginPath();
      for (i = 0; i < 16; i++) {
        var a = i * TAU / 16 + now / 60000, r0 = sr * 1.3, r1 = sr * (i % 2 ? 1.7 : 2.1);
        c.moveTo(sx + Math.cos(a) * r0, sy + Math.sin(a) * r0); c.lineTo(sx + Math.cos(a) * r1, sy + Math.sin(a) * r1);
      }
      c.stroke();
      var slide = View.cam.x * View.cam.zoom * 0.03;
      [[0.12, 0.3, 1.0, 9], [0.5, 0.62, 0.7, 14], [0.86, 0.24, 0.85, 6]].forEach(function (cl) {
        var span = vw + 240, x = (((cl[0] * span + now / 1000 * cl[3] - slide) % span) + span) % span - 120, y = h * cl[1], w = Math.min(64, vw * 0.14) * cl[2];
        c.fillStyle = 'rgba(255,250,236,0.6)'; c.strokeStyle = 'rgba(120,90,50,0.34)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(x - w, y);
        c.quadraticCurveTo(x - w * 1.05, y - w * 0.3, x - w * 0.6, y - w * 0.3);
        c.quadraticCurveTo(x - w * 0.45, y - w * 0.62, x - w * 0.05, y - w * 0.46);
        c.quadraticCurveTo(x + w * 0.25, y - w * 0.72, x + w * 0.55, y - w * 0.36);
        c.quadraticCurveTo(x + w * 1.05, y - w * 0.36, x + w, y);
        c.closePath(); c.fill(); c.stroke();
      });
    }
    /* far hills, standing along the edge of the world */
    var drag = View.cam.x * View.cam.zoom * 0.02;
    [[vh * 0.034, 0.0105, 0.6, '#d3c9aa', '#10163a'], [vh * 0.02, 0.0188, 2.1, '#e2d6b3', '#161d46']].forEach(function (r, n) {
      c.beginPath(); c.moveTo(0, h + 3);
      for (var x = 0; x <= vw + 6; x += 6) {
        var t = x + drag * (n + 1);
        c.lineTo(x, h - 2 - (Math.sin(t * r[1] + r[2]) * 0.5 + 0.5) * r[0] * 0.62 - (Math.sin(t * r[1] * 2.7 + n * 1.9) * 0.5 + 0.5) * r[0] * 0.38);
      }
      c.lineTo(vw, h + 3); c.closePath();
      c.fillStyle = vision ? r[4] : r[3]; c.fill();
      c.strokeStyle = vision ? 'rgba(246,230,176,0.1)' : 'rgba(109,83,56,0.2)'; c.lineWidth = 1; c.stroke();
    });
  }

  function hazeColour(G, alpha) { return 'rgba(' + (G.view.vision ? '27,35,80' : '239,227,194') + ',' + alpha + ')'; }

  /* what lies ready to hand for whoever sets things upon the ground */
  function query() {
    var cam = View.cam, z = cam.zoom;
    function yOf(s) { return cam.y + (s - 1) * P.hf / (P.c * s) / z; }
    return {
      zoom: z, width: vw, height: vh,
      band: [yOf(0.4), yOf(P.bottom + 0.25)],
      far: [yOf(S_FAR), yOf(P.bottom + 0.45)],
      row: function (y) {
        var w = 1 - P.k * (y - cam.y) * z;
        if (w < 0.1) return null;
        var half = (vw / 2 + 50) * w / z;
        return [cam.x - half, cam.x + half];
      },
      project: View.toScreen,
      fade: function (s) { return U.clamp((s - 0.4) / 0.14, 0, 1); },
      fadeFar: function (s) { return U.clamp((s - S_FAR) / 0.1, 0, 1); }
    };
  }

  var corner = [[0, 0, 1], [0, 0, 1], [0, 0, 1], [0, 0, 1]];
  var shown = 1;            // how clearly the canvas is now set to draw (its globalAlpha)
  function clear(a) { if (a !== shown) { ctx.globalAlpha = a; shown = a; } }

  /* one thing that stands: a little picture, a block, or a length of wall */
  function stand(it, now, thin) {
    var cam = View.cam, i, p;
    if (it.sprite) {
      var k = it.size * (it.far ? Math.pow(U.clamp(it.s, 0.4, 1.6), 0.8) : U.clamp(it.s, 0.3, 1.45));
      clear(it.alpha * (thin || 1));
      Scenery.put(ctx, dpr, it.sprite, it.sx, it.sy, k, it.sway ? Math.sin(now / 760 + it.seed * 40) * 0.06 * it.sway : 0);
      return;
    }
    var lift = it.h * cam.zoom * P.u;
    if (it.box) {
      var off = true, sMin = 9;
      for (i = 0; i < 4; i++) {
        p = View.toScreen(it.box[i][0], it.box[i][1]);
        corner[i][0] = p[0]; corner[i][1] = p[1]; corner[i][2] = p[2];
        if (p[0] > -30 && p[0] < vw + 30 && p[1] > -10 && p[1] - lift * p[2] < vh + 10) off = false;
        if (p[2] < sMin) sMin = p[2];
      }
      if (off || sMin < S_FAR + 0.01) return;
      clear(U.clamp((sMin - S_FAR) / 0.1, 0, 1));
      Scenery.block(ctx, corner, lift, it.look, sMin > 0.5);
    } else if (it.wall) {
      var a = View.toScreen(it.wall[0], it.wall[1]), b = View.toScreen(it.wall[2], it.wall[3]);
      if ((a[0] < -30 && b[0] < -30) || (a[0] > vw + 30 && b[0] > vw + 30) || Math.min(a[1], b[1]) > vh + lift * 2 || Math.min(a[2], b[2]) < S_FAR + 0.01) return;
      clear(U.clamp((Math.min(a[2], b[2]) - S_FAR) / 0.1, 0, 1));
      Scenery.wall(ctx, a, b, lift, it.ruined, Math.min(a[2], b[2]) > 0.5);
    }
  }

  function tilted(G, now) {
    var cam = View.cam, vision = G.view.vision, mapId = G.view.map;
    var key = mapId + '|' + G.act.id + '|' + (G.fonts ? 1 : 0) + '|' + Lang.code() + '|' + vw + 'x' + vh;

    /* the way the eye is going, so that the ground ahead is made ready first */
    if (drift.lx === drift.lx) { drift.x = U.lerp(drift.x, cam.x - drift.lx, 0.2); drift.y = U.lerp(drift.y, cam.y - drift.ly, 0.2); }
    drift.lx = cam.x; drift.ly = cam.y;

    if (table.key !== mapId) {
      /* the table under the sheet: the sheet's own bare paper, as it looks with the grain of the paper on it */
      var tc = document.createElement('canvas'); tc.width = tc.height = 48;
      var tx = tc.getContext('2d', { willReadFrequently: true });
      tx.fillStyle = MAPS[mapId].table; tx.fillRect(0, 0, 48, 48); MAPS.paper(tx, 48, 48);
      var px = tx.getImageData(0, 0, 48, 48).data, sum = [0, 0, 0];
      for (var q = 0; q < px.length; q += 4) { sum[0] += px[q]; sum[1] += px[q + 1]; sum[2] += px[q + 2]; }
      Ground.table(sum[0] / 2304 / 255, sum[1] / 2304 / 255, sum[2] / 2304 / 255);
      table.key = mapId;
    }

    /* the ground: never more than one layer made anew in a single frame */
    clock = performance.now();
    if (!refresh(layers.near, 'near', G, now, key)) refresh(layers.far, 'far', G, now, key);
    lap('layers');
    Ground.draw([layers.far, layers.near], cam, P, vw, vh);
    lap('ground');

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; shown = 1;
    ctx.clearRect(0, 0, vw, vh);
    sky(G, now);
    var top = Math.max(0, P.horizon), yFull = P.horizon + P.hf * S_FAR, yClear = P.horizon + P.hf * S_HAZE;
    ctx.fillStyle = hazeColour(G, 1); ctx.fillRect(0, top, vw, yFull - top + 1);
    lap('sky');

    lettering(G);
    if (!vision) trails(G);
    lap('letters');

    /* what stands on the ground, the farthest first */
    var view = query(), b = G.body, feet = null;
    items.length = 0; waiting.length = 0;
    function push(it) { items.push(it); }
    if (mapId === 'world') Scenery.lands(view, G.hiddenTowns, push); else Scenery.town(view, G.act.ruined, push);
    lap('gather');
    Scenery.plants(mapId, view, push);
    lap('plants');
    items.sort(function (a, c) { return a.y - c.y; });
    lap('sort');
    if (!vision && mapId === G.where) feet = View.toScreen(b.x, b.y);
    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      /* what stands just before the traveller is kept back, to be drawn over his feet */
      if (feet && it.y > b.y) {
        var sx = it.sprite ? it.sx : View.toScreen(it.box ? it.box[2][0] : it.wall[0], it.y)[0];
        if (Math.abs(sx - feet[0]) < 60 && (it.y - b.y) * cam.zoom < 70) { waiting.push(it); continue; }
      }
      stand(it, now);
    }
    clear(1);
    lap('standing');

    /* the haze of distance; by night, the dark over the land */
    var g = ctx.createLinearGradient(0, yFull, 0, yClear);
    g.addColorStop(0, hazeColour(G, 1)); g.addColorStop(1, hazeColour(G, 0));
    ctx.fillStyle = g; ctx.fillRect(0, yFull, vw, yClear - yFull);
    if (vision) {
      ctx.fillStyle = 'rgba(12,18,46,0.6)'; ctx.fillRect(0, top, vw, vh);
      trails(G);
    }

    /* the lamps and the traveller, the farthest first */
    var names = [], taken = [];
    actors.length = 0;
    G.markers().forEach(function (m) { actors.push({ y: m.y, draw: function () { marker(G, m, now, names, taken); } }); });
    /* the traveller counts as standing a little nearer than he does, so that the lamp he has come to does not hide him */
    travellers(G, now, taken).forEach(function (a) { a.y += 26 / cam.zoom; actors.push(a); });
    actors.sort(function (a, c) { return a.y - c.y; });
    actors.forEach(function (a) { a.draw(); });
    /* what was kept back stands before him; anything tall among it is thinned, so that he is never hidden */
    shown = ctx.globalAlpha;
    for (var w = 0; w < waiting.length; w++) {
      var tall = waiting[w].far || /^(palm|olive|cedar)$/.test(waiting[w].sprite || '');
      stand(waiting[w], now, tall ? 0.3 : 1);
    }
    clear(1);
    for (var n = 0; n < points.length; n++) names.push(points[n]);
    lap('actors');
    plates(names, taken);
    vignette(G);
    lap('plates');
    if (View.timing) View.timing.frames = (View.timing.frames || 0) + 1;
  }

  window.View = View;
})();
