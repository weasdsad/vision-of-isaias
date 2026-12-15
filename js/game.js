/* The game itself: where the prophet is, what has been written, how he walks and how he sees. */
(function () {
  'use strict';

  var U = window.U, Store = window.Store, MAPS = window.MAPS, View = window.View, STORY = window.STORY,
      TXT = window.TXT, Scene = window.Scene, UI = window.UI, Aud = window.Aud, Lang = window.Lang;
  var T = Lang.t;

  var PACE = 82;              // walking speed, in pixels of the screen each second
  var SIGHT = 2.7;            // how much faster a vision travels than feet
  var REACH = 19;             // how near, in pixels, counts as having arrived

  var G = {
    state: null, act: null, nodes: [],
    where: 'city',                              // the map the body is on
    view: { map: 'city', vision: false },       // what the window shows
    body: { x: 0, y: 0, tx: 0, ty: 0, moving: false, face: 1, phase: 0, goal: null, plan: [] },
    spirit: { x: 0, y: 0, tx: 0, ty: 0, moving: false, face: 1, phase: 0, goal: null },
    trail: { city: [], world: [] }, sight: [],
    follow: true, zoomTo: null, zoomBack: null, settled: 0,
    fonts: false, hiddenTowns: {}, owner: {}, goldTotal: 0, lastChapter: 0,
    playing: false, touched: 0,
    keys: {}
  };

  var marks = null, call;     // cached markers and the present calling

  /* ------------------------------------------------------------ what is written */

  G.isWritten = function (id) { return !!G.state.written[id]; };
  G.available = function (n) { return (n.req || []).every(G.isWritten); };
  G.verseWritten = function (c, v) { var o = G.owner[c + ':' + v]; return !!(o && G.state.written[o.id]); };
  G.goldIn = function (node) { return node.gold; };
  G.goldCount = function () {
    return STORY.nodes.reduce(function (n, x) { return n + (G.state.written[x.id] ? x.gold : 0); }, 0);
  };
  G.stats = function () {
    var verses = 0, places = 0;
    STORY.nodes.forEach(function (n) { if (G.state.written[n.id]) { verses += n.count; places++; } });
    return { verses: verses, total: G.totalVerses, places: places, placesTotal: STORY.nodes.length, gold: G.goldCount(), goldTotal: G.goldTotal };
  };

  /* The place the word now calls to: the next on the main road of the book, or any that is open. */
  G.calling = function () {
    if (call !== undefined) return call;
    var open = G.nodes.filter(function (n) { return G.available(n) && !G.isWritten(n.id); });
    call = open.filter(function (n) { return n.spine; })[0] || open[0] || null;
    return call;
  };

  G.markers = function () {
    if (marks) return marks;
    marks = [];
    G.nodes.forEach(function (n) {
      if (n.map === G.view.map && G.available(n)) marks.push({ type: 'node', node: n, x: n.x, y: n.y });
    });
    if (G.view.map === 'world') {
      marks.push({ type: 'portal', x: MAPS.world.jerusalem[0], y: MAPS.world.jerusalem[1] });
    } else {
      MAPS.city.exits.forEach(function (e) { marks.push({ type: 'exit', exit: e, x: e.post[0], y: e.post[1], label: e.n }); });
    }
    return marks;
  };
  function markerOf(node) { return G.markers().filter(function (m) { return m.node === node; })[0]; }
  G.goalOf = function () { return G.view.vision ? G.spirit.goal : G.body.goal; };
  function stale() { marks = null; call = undefined; }

  G.complete = function (node) {
    G.state.written[node.id] = true;
    G.lastChapter = TXT.parseRef(node.unlock[0][0]).c;
    Store.save();
    stale();
    UI.refresh();
  };

  /* --------------------------------------------------------------- the camera */

  function homeZoom(map) {
    if (map === 'city') return U.clamp(View.width / 1250, Math.max(View.minZoom('city'), 0.56), 1.15);
    return G.act.id === 2 ? U.clamp(View.width / 190, 4, 7.5) : U.clamp(View.width / 115, 5.5, 12);
  }
  function visionZoom() { return U.clamp(View.width / 900, Math.max(View.minZoom('world'), 0.5), 2.6); }

  function snapCamera(x, y, zoom) {
    View.cam.x = x; View.cam.y = y; View.cam.zoom = zoom;
    View.clamp(G.view.map);
    G.zoomTo = null; G.zoomBack = null; G.follow = true;
  }

  function zoomAt(sx, sy, zoom) {
    var before = View.toMap(sx, sy);
    View.cam.zoom = U.clamp(zoom, View.minZoom(G.view.map), MAPS[G.view.map].maxZoom);
    var after = View.toMap(sx, sy);
    View.cam.x += before[0] - after[0]; View.cam.y += before[1] - after[1];
    View.clamp(G.view.map);
    G.zoomTo = null; G.zoomBack = null;
    G.settled = performance.now();
  }

  /* Bring the window back to the traveller, at the usual nearness: for one who has wandered off across the map. */
  G.findProphet = function () {
    if (UI.busy() || !G.playing) return;
    G.follow = true; G.zoomBack = null;
    G.zoomTo = G.view.vision ? visionZoom() : homeZoom(G.view.map);
  };

  /* Lay the map back, with a horizon and things standing on it, or lay it flat again. */
  G.setTilt = function (on) {
    View.setTilt(on);
    View.clamp(G.view.map);
    G.touched = performance.now();
  };

  /* On a long road, draw back so that both ends can be seen; draw near again on arriving. */
  function widen(fromX, fromY, toX, toY) {
    var d = U.dist(fromX, fromY, toX, toY), span = Math.min(View.width, View.height) * 0.8;
    if (d * View.cam.zoom > span) {
      if (G.zoomBack === null) G.zoomBack = View.cam.zoom;
      G.zoomTo = Math.max(View.minZoom(G.view.map), span / d);
    }
  }

  /* ------------------------------------------------------------------ walking */

  function walkTo(x, y, goal) {
    var b = G.body;
    b.tx = x; b.ty = y; b.goal = goal || null; b.moving = true;
    G.follow = true;
    widen(b.x, b.y, x, y);
  }

  function sightTo(x, y, goal) {
    var s = G.spirit, w = MAPS.world;
    s.tx = U.clamp(x, 6, w.width - 6); s.ty = U.clamp(y, 6, w.height - 6); s.goal = goal || null; s.moving = true;
    G.follow = true;
    widen(s.x, s.y, s.tx, s.ty);
  }

  function arrived(kind) {
    var who = kind === 'spirit' ? G.spirit : G.body, goal = who.goal;
    who.moving = false; who.goal = null;
    if (G.zoomBack !== null) { G.zoomTo = G.zoomBack; G.zoomBack = null; }
    if (!goal) { savePlace(); return; }
    if (goal.type === 'node') openPlace(goal.node);
    else if (goal.type === 'exit') leaveCity(goal.exit.side);
    else if (goal.type === 'portal') enterCity();
  }

  function step(dt) {
    var b = G.body, map = MAPS[G.where], z = View.cam.zoom;
    /* keys walk the body a little way at a time */
    var kx = (G.keys.right ? 1 : 0) - (G.keys.left ? 1 : 0), ky = (G.keys.down ? 1 : 0) - (G.keys.up ? 1 : 0);
    if ((kx || ky) && !G.view.vision) {
      var far = 60 / z;
      b.tx = b.x + kx * far; b.ty = b.y + ky * far; b.goal = null; b.plan = []; b.moving = true; G.follow = true;
    }
    if (b.moving && !G.view.vision) {
      var zs = G.where === 'city' ? U.clamp(z, 0.7, 2.2) : U.clamp(z, 2.6, 14);
      var pace = PACE / zs, dx = b.tx - b.x, dy = b.ty - b.y, d = Math.sqrt(dx * dx + dy * dy);
      var reach = b.goal ? REACH / z : 1.5 / z;
      if (d <= reach) arrived('body');
      else {
        /* straight on if the way is open; if not, bear a little to one side and go round */
        var move = Math.min(pace * dt, d - reach * 0.9), heading = Math.atan2(dy, dx), nx = b.x, ny = b.y, ok = false;
        var turns = [0, 0.45, -0.45, 0.9, -0.9, 1.35, -1.35];
        for (var ti = 0; ti < turns.length && !ok; ti++) {
          var a = heading + turns[ti] * (b.veer || 1);
          nx = b.x + Math.cos(a) * move; ny = b.y + Math.sin(a) * move;
          ok = map.canWalk(nx, ny, G.act.id);
          if (ok && turns[ti] !== 0) b.veer = turns[ti] * (b.veer || 1) > 0 ? 1 : -1;
        }
        if (!ok) {
          var hadGoal = !!b.goal || b.plan.length > 0;
          b.moving = false; b.goal = null; b.plan = [];
          if (G.zoomBack !== null) { G.zoomTo = G.zoomBack; G.zoomBack = null; }
          if (hadGoal) UI.toast(T('toast.blocked'), 3600);
        }
        else {
          if (Math.abs(nx - b.x) > 1e-4) b.face = nx < b.x ? -1 : 1;
          b.x = nx; b.y = ny; b.phase += dt * 9;
          var tr = G.trail[G.where], last = tr[tr.length - 1];
          if (!last || U.dist(last[0], last[1], nx, ny) > 9 / zs) { tr.push([nx, ny]); if (tr.length > 700) tr.shift(); }
        }
      }
    }
    var s = G.spirit;
    if (G.view.vision && s.moving) {
      var zv = U.clamp(z, 1.1, 9), speed = PACE * SIGHT / zv, ex = s.tx - s.x, ey = s.ty - s.y, e = Math.sqrt(ex * ex + ey * ey);
      var near = s.goal ? REACH / z : 1.5 / z;
      if (e <= near) arrived('spirit');
      else {
        var go = Math.min(speed * dt, e - near * 0.9);
        if (Math.abs(ex) > 1e-4) s.face = ex < 0 ? -1 : 1;
        s.x += ex / e * go; s.y += ey / e * go; s.phase += dt * 6;
        var lastS = G.sight[G.sight.length - 1];
        if (!lastS || U.dist(lastS[0], lastS[1], s.x, s.y) > 10 / zv) { G.sight.push([s.x, s.y]); if (G.sight.length > 500) G.sight.shift(); }
      }
    }
  }

  function camera(dt, now) {
    var cam = View.cam, z0 = cam.zoom;
    if (G.zoomTo !== null) {
      var k = 1 - Math.exp(-dt * 3.2);
      cam.zoom = Math.exp(U.lerp(Math.log(cam.zoom), Math.log(G.zoomTo), k));
      if (Math.abs(cam.zoom - G.zoomTo) / G.zoomTo < 0.004) { cam.zoom = G.zoomTo; G.zoomTo = null; }
    }
    if (G.follow) {
      var t = G.view.vision ? G.spirit : (G.view.map === G.where ? G.body : null);
      if (t) {
        var f = 1 - Math.exp(-dt * 4.5);
        cam.x = U.lerp(cam.x, t.x, f); cam.y = U.lerp(cam.y, t.y, f);
      }
    }
    View.clamp(G.view.map);
    if (cam.zoom !== z0) G.settled = now;
  }

  /* ---------------------------------------------------- city, land, and vision */

  function savePlace() {
    var p = G.state.pos[G.act.id] || (G.state.pos[G.act.id] = {});
    p.map = G.where; p[G.where] = [G.body.x, G.body.y];
    Store.save();
  }

  function setBody(map, x, y) {
    G.where = map;
    var b = G.body;
    b.x = b.tx = x; b.y = b.ty = y; b.moving = false; b.goal = null;
  }

  function showMap(map) {
    G.view.map = map; G.view.vision = false;
    stale();
    snapCamera(G.body.x, G.body.y, homeZoom(map));
    Aud.setPool(G.act.music);
    UI.refresh();
  }

  function leaveCity(side) {
    var j = MAPS.world.jerusalem, off = { n: [0, -4.4], s: [0, 4.4], e: [4.4, 0], w: [-4.4, 0] }[side] || [0, 4.4];
    setBody('world', j[0] + off[0], j[1] + off[1]);
    G.trail.world = [];
    showMap('world');
    savePlace();
    if (!runPlan()) UI.toast(T(G.act.id === 2 ? 'toast.out' : 'toast.juda'), 5200);
  }

  function enterCity() {
    if (G.act.id === 2 && !G.isWritten('feet') && !G.state.settings.openAll) {
      UI.toast(T('toast.far'), 5200);
      G.body.plan = [];
      return;
    }
    var j = MAPS.world.jerusalem, dx = G.body.x - j[0], dy = G.body.y - j[1];
    var side = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
    var exit = MAPS.city.exits.filter(function (e) { return e.side === side; })[0] || MAPS.city.exits[0];
    setBody('city', exit.post[0], exit.post[1]);
    G.trail.city = [];
    showMap('city');
    savePlace();
    if (!runPlan()) UI.toast(T(G.act.ruined ? 'toast.ruined' : 'toast.city'), 5200);
  }

  /* A journey of more than one stage: out by a gate, across the land, in at a door. */
  function runPlan() {
    var next = G.body.plan.shift();
    if (!next) return false;
    if (next.kind === 'exit') {
      var ex = G.markers().filter(function (m) { return m.type === 'exit' && m.exit.side === next.side; })[0];
      if (ex) walkTo(ex.x, ex.y, ex);
    } else if (next.kind === 'portal') {
      var po = G.markers().filter(function (m) { return m.type === 'portal'; })[0];
      if (po) walkTo(po.x, po.y, po);
    } else if (next.kind === 'node') {
      var m = markerOf(next.node);
      if (m) walkTo(m.x, m.y, m);
    }
    return true;
  }

  G.beginVision = function (marker, point) {
    var first = !G.state.seen.vision;
    var from = G.where === 'world' ? [G.body.x, G.body.y] : MAPS.world.jerusalem.slice();
    G.body.moving = false; G.body.goal = null; G.body.plan = [];
    G.view.map = 'world'; G.view.vision = true;
    stale();
    G.spirit.x = G.spirit.tx = from[0]; G.spirit.y = G.spirit.ty = from[1]; G.spirit.moving = false; G.spirit.goal = null;
    G.sight = [from.slice()];
    snapCamera(from[0], from[1], visionZoom());
    Aud.setPool(G.act.visionMusic.concat(G.act.music));
    if (marker) { var m = markerOf(marker.node || marker); if (m) sightTo(m.x, m.y, m); }
    else if (point) sightTo(point[0], point[1], null);
    UI.refresh();
    if (first) {
      G.state.seen.vision = true; Store.save();
      UI.toast(T('toast.vision'), 9000);
    }
  };

  G.endVision = function () {
    if (!G.view.vision) return;
    G.spirit.moving = false; G.spirit.goal = null;
    showMap(G.where);
  };

  G.toggleVision = function () {
    if (UI.busy()) return;
    if (G.view.vision) G.endVision(); else G.beginVision(null, null);
  };

  /* Go to a place, by whatever road leads there. */
  G.travelTo = function (node) {
    if (!G.available(node)) return;
    if (node.mode === 'vision') {
      if (!G.view.vision) G.beginVision(node);
      else { var vm = markerOf(node); if (vm) sightTo(vm.x, vm.y, vm); }
      return;
    }
    if (G.view.vision) G.endVision();
    var b = G.body;
    b.plan = [];
    if (node.map === G.where) { var m = markerOf(node); if (m) walkTo(m.x, m.y, m); return; }
    if (node.map === 'world') {
      var j = MAPS.world.jerusalem, dx = node.x - j[0], dy = node.y - j[1];
      var side = Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'e' : 'w') : (dy > 0 ? 's' : 'n');
      b.plan = [{ kind: 'exit', side: side }, { kind: 'node', node: node }];
    } else {
      b.plan = [{ kind: 'portal' }, { kind: 'node', node: node }];
    }
    runPlan();
  };

  /* ------------------------------------------------------------------- places */

  function openPlace(node) {
    var fresh = !G.isWritten(node.id);
    Scene.open(G, node, function () {
      savePlace();
      UI.refresh();
      if (!fresh || !G.isWritten(node.id)) return;
      if (node.id === G.act.last) { finishAct(); return; }
      if (node.after) UI.toast(node.after, 7000);
      else if (G.view.vision) UI.toast(T('toast.vision.next'), 5600);
      if (node.mode === 'vision') Aud.setPool(G.act.visionMusic.concat(G.act.music));
    });
  }

  function finishAct() {
    var act = G.act;
    G.state.done[act.id] = true;
    Store.save();
    UI.cards(act.outro, function () {
      if (act.id < STORY.acts.length) G.setAct(act.id + 1);
      else {
        Aud.cue(['sanctus_byrd', 'pater_noster']);
        UI.cards(STORY.epilogue, function () {
          G.state.epilogue = true; Store.save();
          var s = G.stats();
          UI.cards([{ kicker: T('end.kicker'), title: T('end.title'), body: [
            T('end.verse'),
            s.verses === s.total ? T('end.all', { total: s.total }) : T('end.some', { verses: s.verses, total: s.total })
          ] }], function () { UI.refresh(); }, T('close'));
        }, T('go.on'));
      }
    });
  }

  /* -------------------------------------------------------------- the books */

  G.setAct = function (id) {
    var act = STORY.acts[id - 1];
    G.act = act; G.state.act = id;
    G.nodes = STORY.nodes.filter(function (n) { return n.act === id; });
    G.hiddenTowns = {};
    MAPS.world.towns.forEach(function (t) {
      if (G.nodes.some(function (n) { return n.map === 'world' && U.dist(n.x, n.y, t.x, t.y) < 9; })) G.hiddenTowns[t.n] = true;
    });
    var saved = G.state.pos[id], at;
    G.body.plan = [];
    if (saved && saved.map && saved[saved.map]) setBody(saved.map, saved[saved.map][0], saved[saved.map][1]);
    else {
      at = act.start.map === 'world' ? MAPS.world.proj(act.start.at) : act.start.at;
      setBody(act.start.map, at[0], at[1]);
    }
    G.trail = { city: [], world: [] }; G.sight = [];
    View.invalidate();
    showMap(G.where);
    Store.save();
    if (!G.playing) return;
    if (!G.state.seen['intro' + id]) {
      UI.cards(act.intro, function () {
        G.state.seen['intro' + id] = true; Store.save();
        var first = G.nodes.filter(function (n) { return n.id === act.first; })[0];
        if (first && !G.isWritten(first.id)) UI.toast(T('toast.lamp'), 7000);
      }, T('set.out'));
    }
  };

  /* From the title page. */
  G.begin = function () {
    G.playing = true;
    UI.showHud(true);
    var go = function () { G.state.started = true; Store.save(); G.setAct(G.state.act || 1); };
    if (!G.state.seen.preface) UI.cards(STORY.preface, function () { G.state.seen.preface = true; go(); }, T('begin'));
    else go();
  };

  /* ---------------------------------------------------------- touch and keys */

  function tap(sx, sy) {
    if (UI.busy() || !G.playing) return;
    var m = View.pick(G, sx, sy), p = View.toMap(sx, sy);
    G.body.plan = [];
    if (G.view.vision) {
      if (m && m.type === 'node') {
        if (m.node.mode === 'vision') sightTo(m.x, m.y, m);
        else UI.toast(T('toast.onfoot'), 4600);
      } else if (m && m.type === 'portal') G.endVision();
      else sightTo(p[0], p[1], null);
      return;
    }
    if (m) {
      if (m.type === 'node' && m.node.mode === 'vision') G.beginVision(m);
      else walkTo(m.x, m.y, m);
      return;
    }
    var map = MAPS[G.where];
    if (G.where === 'world' && !map.canWalk(p[0], p[1], G.act.id)) {
      if (p[0] > 0 && p[1] > 0 && p[0] < map.width && p[1] < map.height) G.beginVision(null, p);
      return;
    }
    walkTo(p[0], p[1], null);
  }

  function bind(canvas) {
    var ptrs = {}, count = 0, drag = null, pinch = null;

    canvas.addEventListener('pointerdown', function (e) {
      if (UI.busy()) return;
      G.touched = performance.now();
      /* a first finger: anything left over from an earlier touch is stale */
      if (e.isPrimary) { ptrs = {}; count = 0; pinch = null; drag = null; }
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* not every pointer can be held */ }
      if (ptrs[e.pointerId]) return;
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY }; count++;
      if (count === 1) drag = { sx: e.clientX, sy: e.clientY, grab: View.toMap(e.clientX, e.clientY), moved: false };
      else if (count === 2) {
        var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]];
        pinch = { d: U.dist(a.x, a.y, b.x, b.y), zoom: View.cam.zoom }; drag = null;
      }
    });
    canvas.addEventListener('pointermove', function (e) {
      if (ptrs[e.pointerId]) { ptrs[e.pointerId].x = e.clientX; ptrs[e.pointerId].y = e.clientY; G.touched = performance.now(); }
      if (pinch && count >= 2) {
        var ids = Object.keys(ptrs), a = ptrs[ids[0]], b = ptrs[ids[1]];
        zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, pinch.zoom * U.dist(a.x, a.y, b.x, b.y) / pinch.d);
      } else if (drag && count === 1) {
        var dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
        if (!drag.moved && Math.abs(dx) + Math.abs(dy) > 7) { drag.moved = true; G.follow = false; canvas.classList.add('dragging'); }
        if (drag.moved) {
          /* the ground that was taken hold of stays under the finger */
          var under = View.toMap(e.clientX, e.clientY);
          View.cam.x += drag.grab[0] - under[0]; View.cam.y += drag.grab[1] - under[1];
          View.clamp(G.view.map);
        }
      } else if (count === 0 && e.pointerType === 'mouse' && G.playing && !UI.busy()) {
        var m = View.pick(G, e.clientX, e.clientY);
        View.hover = m; canvas.style.cursor = m ? 'pointer' : '';
      }
    });
    function up(e) {
      if (!ptrs[e.pointerId]) return;
      delete ptrs[e.pointerId]; count--;
      if (count < 2) pinch = null;
      if (drag && count === 0) {
        canvas.classList.remove('dragging');
        if (!drag.moved && e.type === 'pointerup') tap(e.clientX, e.clientY);
        drag = null;
      }
    }
    canvas.addEventListener('pointerup', up);
    canvas.addEventListener('pointercancel', up);
    canvas.addEventListener('wheel', function (e) {
      if (UI.busy() || !G.playing) return;
      e.preventDefault();
      zoomAt(e.clientX, e.clientY, View.cam.zoom * Math.exp(-e.deltaY * 0.0016));
    }, { passive: false });

    var keyOf = { ArrowLeft: 'left', a: 'left', A: 'left', ArrowRight: 'right', d: 'right', D: 'right', ArrowUp: 'up', w: 'up', W: 'up', ArrowDown: 'down' };
    document.addEventListener('keydown', function (e) {
      if (!G.playing) return;
      if (UI.busy()) { G.keys = {}; return; }
      if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
      if (keyOf[e.key]) { G.keys[keyOf[e.key]] = true; e.preventDefault(); return; }
      if (e.key === 's' || e.key === 'S') { window.Scroll.open(G); }
      else if (e.key === 'v' || e.key === 'V') G.toggleVision();
      else if (e.key === 'm' || e.key === 'M') UI.music();
      else if (e.key === '+' || e.key === '=') zoomAt(View.width / 2, View.height / 2, View.cam.zoom * 1.3);
      else if (e.key === '-' || e.key === '_') zoomAt(View.width / 2, View.height / 2, View.cam.zoom / 1.3);
      else if (e.key === 'c' || e.key === 'C' || e.key === 'Home') G.findProphet();
      else if (e.key === 'Escape') { if (G.view.vision) G.endVision(); else UI.menu(); }
    });
    document.addEventListener('keyup', function (e) { if (keyOf[e.key]) G.keys[keyOf[e.key]] = false; });
    window.addEventListener('blur', function () { G.keys = {}; ptrs = {}; count = 0; pinch = null; drag = null; canvas.classList.remove('dragging'); });
    function fit() { View.resize(); View.clamp(G.view.map); }
    window.addEventListener('resize', fit);
    window.addEventListener('orientationchange', function () { setTimeout(fit, 250); });
    /* a phone may throw the page away at any moment once it is hidden: keep the place */
    document.addEventListener('visibilitychange', function () { if (document.hidden && G.playing && !G.view.vision) savePlace(); });
    window.addEventListener('pagehide', function () { if (G.playing && !G.view.vision) savePlace(); });
  }

  /* ------------------------------------------------------------------- start */

  /* Which place writes each verse, and how much each place writes.  The two Bibles do not
     number every verse alike, so this is reckoned again whenever the language is changed. */
  function reckon() {
    G.owner = {};
    G.totalVerses = TXT.totalVerses(1, 66);
    STORY.nodes.forEach(function (n) {
      n.count = 0; n.gold = 0;
      n.unlock.forEach(function (r) {
        TXT.range(TXT.ISA, r[0], r[1]).forEach(function (v) {
          for (var i = v.v; i <= v.last; i++) G.owner[v.c + ':' + i] = n;
          n.count += v.n;
          n.gold += TXT.goldIn(v.text);
        });
      });
    });
    G.goldTotal = STORY.nodes.reduce(function (s, n) { return s + n.gold; }, 0);
  }

  function prepare() {
    var seen = {};
    STORY.nodes.forEach(function (n) {
      var at = n.map === 'world' ? MAPS.world.proj(n.at) : n.at;
      n.x = at[0]; n.y = at[1];
      seen[n.id] = true;
    });
    reckon();
    /* forget anything saved under a name that no longer exists */
    Object.keys(G.state.written).forEach(function (id) { if (!seen[id]) delete G.state.written[id]; });
  }

  function start() {
    G.state = Store.load();
    prepare();
    var canvas = document.getElementById('map');
    View.init(canvas);
    View.setTilt(!G.state.settings.flat);
    UI.init(G);
    UI.applySettings();
    Aud.setVolume(G.state.settings.volume);
    Aud.setEnabled(G.state.settings.music);
    /* a piece chosen from the list on an earlier visit is taken up again */
    if (G.state.settings.piece) Aud.choose(G.state.settings.piece);
    bind(canvas);
    /* another language: other words, another Bible, and other names on the map */
    Lang.on(function () {
      reckon(); stale();
      View.invalidate();
      UI.refresh();
      G.touched = performance.now();
    });

    /* behind the title: the present book's map, standing still */
    G.setAct(U.clamp(G.state.act || 1, 1, STORY.acts.length));
    Aud.cue(['rorate_caeli']);
    /* Sound may begin only from within a touch, a click or a key; which of these a browser counts differs. */
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(function (type) {
      document.addEventListener(type, function () { Aud.unlock(); }, true);
    });
    if (!G.state.started) {
      G.view.map = 'world'; stale();
      var j = MAPS.world.jerusalem;
      View.cam.x = j[0] + 240; View.cam.y = j[1] - 60; View.cam.zoom = Math.max(View.minZoom('world'), 1.15); View.clamp('world');
      G.follow = false;
    }
    UI.title();

    if (document.fonts && document.fonts.load) {
      var wanted = ['16px ' + MAPS.FONT.sc, 'italic 16px ' + MAPS.FONT.rm, '16px ' + MAPS.FONT.rm];
      Promise.all(wanted.map(function (f) { return document.fonts.load(f); }))
        .then(function () { G.fonts = true; }, function () { G.fonts = true; });
      /* letters that arrive late are drawn into the map as they come */
      if (document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { View.invalidate(); });
    } else G.fonts = true;

    var boot = document.getElementById('boot');
    if (boot) boot.remove();

    var last = performance.now(), drawn = -1e9, seen = { x: NaN, y: NaN, zoom: NaN };
    function frame(now) {
      var dt = Math.min(0.3, (now - last) / 1000); last = now;
      /* on a slow machine, take several short steps rather than one long one */
      for (var left = dt; left > 1e-4; left -= 0.04) {
        if (G.playing && !UI.busy()) step(Math.min(0.04, left));
      }
      camera(Math.min(dt, 0.1), now);
      /* To spare the battery of a phone: draw every frame only while something moves,
         half as often while the map lies still, and seldom while a page covers it. */
      var cam = View.cam;
      var moving = G.body.moving || G.spirit.moving || G.zoomTo !== null || now - G.touched < 700 ||
        cam.x !== seen.x || cam.y !== seen.y || cam.zoom !== seen.zoom;
      var pause = UI.busy() ? 240 : (moving ? 0 : (View.tilted() ? 60 : 30));
      if (now - drawn >= pause) {
        View.render(G, now);
        drawn = now; seen.x = cam.x; seen.y = cam.y; seen.zoom = cam.zoom;
      }
      requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
  }

  window.G = G;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
