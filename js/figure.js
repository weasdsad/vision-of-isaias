/* The traveller: a prophet in a long robe and a mantle, with a staff.
   He is drawn standing upright on the map, seen from the side, from before or from behind
   according to the way he walks, with light on one side and shade on the other, so that he
   has some body to him.  Feet at (x, y); `size` is his height in pixels. */
(function () {
  'use strict';

  var TAU = Math.PI * 2;

  var SKIN = '#d8b48a', BEARD = '#ece5d6', SANDAL = '#3e2c1e', STAFF = '#5b4026';
  var STYLES = {
    walk:   { ink: '#2e2016', robe: '#7d4c2d', robeShade: '#5e3620', cloak: '#cba869', cloakShade: '#a8853f', shadow: 0.3 },
    still:  { ink: '#3a2c20', robe: '#8a6f55', robeShade: '#6f5843', cloak: '#c2ad84', cloakShade: '#a18f6a', shadow: 0.22 },
    spirit: { ink: '#fbe8a8', robe: 'rgba(251,232,168,0.20)', robeShade: 'rgba(251,232,168,0.10)', cloak: 'rgba(251,232,168,0.30)', cloakShade: 'rgba(251,232,168,0.16)', shadow: 0 }
  };

  function poly(c, pts, fill, stroke) {
    c.beginPath();
    c.moveTo(pts[0], pts[1]);
    for (var i = 2; i < pts.length; i += 2) c.lineTo(pts[i], pts[i + 1]);
    c.closePath();
    if (fill) { c.fillStyle = fill; c.fill(); }
    if (stroke) c.stroke();
  }

  function foot(c, x, y, rx, lift, ghost) {
    c.fillStyle = ghost ? 'rgba(251,232,168,0.45)' : SANDAL;
    c.beginPath(); c.ellipse(x, y - lift, rx, 0.03, 0, 0, TAU); c.fill();
  }

  function staff(c, x0, x1, ghost) {
    c.save();
    c.strokeStyle = ghost ? '#fbe8a8' : STAFF; c.lineWidth = 0.04; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x0, 0); c.lineTo(x1, -1.07); c.stroke();
    if (!ghost) { c.strokeStyle = 'rgba(255,236,200,0.35)'; c.lineWidth = 0.012; c.beginPath(); c.moveTo(x0 - 0.008, -0.05); c.lineTo(x1 - 0.008, -1.04); c.stroke(); }
    c.restore();
  }

  /* ---- seen from the side, walking to the right */
  function side(c, S, step, sway, ghost) {
    var hem = step * 0.55;
    foot(c, -0.03 - step, 0, 0.075, Math.max(0, -sway) * 0.03, ghost);
    foot(c, 0.04 + step, 0, 0.075, Math.max(0, sway) * 0.03, ghost);
    staff(c, 0.29 + step * 0.55, 0.26 + step * 0.15, ghost);

    /* robe */
    c.beginPath();
    c.moveTo(-0.115, -0.71);
    c.quadraticCurveTo(-0.17, -0.42, -0.18 - hem, -0.05);
    c.quadraticCurveTo(0, -0.015, 0.18 + hem, -0.05);
    c.quadraticCurveTo(0.14, -0.42, 0.105, -0.71);
    c.closePath();
    c.fillStyle = S.robe; c.fill(); c.stroke();
    /* the side away from the light */
    c.beginPath();
    c.moveTo(-0.115, -0.71);
    c.quadraticCurveTo(-0.17, -0.42, -0.18 - hem, -0.05);
    c.quadraticCurveTo(-0.1, -0.03, -0.045 - hem * 0.4, -0.035);
    c.quadraticCurveTo(-0.06, -0.4, -0.04, -0.71);
    c.closePath();
    c.fillStyle = S.robeShade; c.fill();
    /* folds */
    c.save(); c.lineWidth = 0.018; c.globalAlpha *= 0.6;
    c.beginPath(); c.moveTo(0.035, -0.44); c.quadraticCurveTo(0.06, -0.24, 0.075 + hem * 0.5, -0.06);
    c.moveTo(-0.02, -0.4); c.quadraticCurveTo(-0.03, -0.22, -0.02, -0.06); c.stroke();
    c.restore();

    /* mantle, thrown over the shoulder and hanging down the back */
    c.beginPath();
    c.moveTo(-0.13, -0.735);
    c.quadraticCurveTo(-0.27 - sway * 0.04, -0.5, -0.215 - sway * 0.05, -0.24);
    c.lineTo(-0.07 - sway * 0.02, -0.3);
    c.quadraticCurveTo(0.03, -0.5, 0.075, -0.73);
    c.closePath();
    c.fillStyle = S.cloak; c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(-0.13, -0.735);
    c.quadraticCurveTo(-0.27 - sway * 0.04, -0.5, -0.215 - sway * 0.05, -0.24);
    c.lineTo(-0.15 - sway * 0.03, -0.27);
    c.quadraticCurveTo(-0.17, -0.5, -0.07, -0.735);
    c.closePath();
    c.fillStyle = S.cloakShade; c.fill();

    /* girdle */
    c.beginPath(); c.moveTo(-0.06, -0.455); c.lineTo(0.125, -0.455); c.stroke();
    /* the arm that holds the staff */
    poly(c, [0.03, -0.66, 0.24 + step * 0.3, -0.555, 0.265 + step * 0.3, -0.5, 0.06, -0.56], S.robe, true);
    c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : SKIN;
    c.beginPath(); c.arc(0.27 + step * 0.3, -0.52, 0.032, 0, TAU); c.fill(); c.stroke();

    /* head, beard, head-cloth */
    c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : SKIN;
    c.beginPath(); c.arc(0.02, -0.835, 0.1, 0, TAU); c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(-0.02, -0.775); c.quadraticCurveTo(0.09, -0.79, 0.118, -0.83);
    c.quadraticCurveTo(0.15, -0.7, 0.075, -0.62); c.quadraticCurveTo(0.03, -0.7, -0.02, -0.775);
    c.closePath();
    c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : BEARD; c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(0.1, -0.905);
    c.quadraticCurveTo(0.02, -0.975, -0.075, -0.91);
    c.quadraticCurveTo(-0.14, -0.83, -0.135, -0.71);
    c.lineTo(-0.06, -0.745);
    c.quadraticCurveTo(-0.03, -0.86, 0.1, -0.905);
    c.closePath();
    c.fillStyle = S.cloak; c.fill(); c.stroke();
    if (!ghost) { c.fillStyle = S.ink; c.beginPath(); c.arc(0.078, -0.85, 0.011, 0, TAU); c.fill(); }
  }

  /* ---- seen from before (back = false) or from behind (back = true) */
  function facing(c, S, step, sway, ghost, back) {
    var sx = back ? 1 : -1;          /* the staff is in his right hand */
    foot(c, -0.075, 0, 0.06, Math.max(0, sway) * 0.035, ghost);
    foot(c, 0.075, 0, 0.06, Math.max(0, -sway) * 0.035, ghost);
    staff(c, sx * 0.3, sx * 0.275, ghost);

    /* robe */
    c.beginPath();
    c.moveTo(-0.15, -0.71);
    c.quadraticCurveTo(-0.2, -0.4, -0.21, -0.05 - sway * 0.012);
    c.quadraticCurveTo(0, -0.01, 0.21, -0.05 + sway * 0.012);
    c.quadraticCurveTo(0.2, -0.4, 0.15, -0.71);
    c.closePath();
    c.fillStyle = S.robe; c.fill(); c.stroke();
    c.beginPath();
    c.moveTo(0.04, -0.71);
    c.quadraticCurveTo(0.07, -0.4, 0.06, -0.035);
    c.quadraticCurveTo(0.15, -0.035, 0.21, -0.05 + sway * 0.012);
    c.quadraticCurveTo(0.2, -0.4, 0.15, -0.71);
    c.closePath();
    c.fillStyle = S.robeShade; c.fill();

    if (back) {
      /* the mantle covers his back */
      c.beginPath();
      c.moveTo(-0.17, -0.735);
      c.quadraticCurveTo(-0.26, -0.5, -0.225 + sway * 0.02, -0.23);
      c.quadraticCurveTo(0, -0.19, 0.225 + sway * 0.02, -0.23);
      c.quadraticCurveTo(0.26, -0.5, 0.17, -0.735);
      c.closePath();
      c.fillStyle = S.cloak; c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(0.05, -0.735); c.quadraticCurveTo(0.09, -0.5, 0.07, -0.21);
      c.quadraticCurveTo(0.16, -0.21, 0.225 + sway * 0.02, -0.23);
      c.quadraticCurveTo(0.26, -0.5, 0.17, -0.735);
      c.closePath();
      c.fillStyle = S.cloakShade; c.fill();
      c.save(); c.lineWidth = 0.018; c.globalAlpha *= 0.55;
      c.beginPath(); c.moveTo(-0.06, -0.66); c.quadraticCurveTo(-0.08, -0.45, -0.07, -0.23);
      c.moveTo(0.02, -0.66); c.quadraticCurveTo(0.03, -0.45, 0.02, -0.215); c.stroke();
      c.restore();
    } else {
      /* fold and girdle */
      c.save(); c.lineWidth = 0.018; c.globalAlpha *= 0.6;
      c.beginPath(); c.moveTo(0, -0.44); c.lineTo(0.005, -0.05); c.stroke();
      c.restore();
      c.beginPath(); c.moveTo(-0.165, -0.455); c.lineTo(0.165, -0.455); c.stroke();
      /* the mantle hangs from both shoulders */
      c.beginPath();
      c.moveTo(-0.165, -0.735); c.quadraticCurveTo(-0.27, -0.5, -0.235 + sway * 0.02, -0.26);
      c.lineTo(-0.12, -0.3); c.quadraticCurveTo(-0.12, -0.55, -0.045, -0.72);
      c.closePath();
      c.fillStyle = S.cloak; c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(0.165, -0.735); c.quadraticCurveTo(0.27, -0.5, 0.235 + sway * 0.02, -0.26);
      c.lineTo(0.12, -0.3); c.quadraticCurveTo(0.12, -0.55, 0.045, -0.72);
      c.closePath();
      c.fillStyle = S.cloakShade; c.fill(); c.stroke();
    }

    /* the hand upon the staff */
    poly(c, [sx * 0.13, -0.66, sx * 0.27, -0.56, sx * 0.285, -0.5, sx * 0.15, -0.56], back ? S.cloak : S.robe, true);
    c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : SKIN;
    c.beginPath(); c.arc(sx * 0.285, -0.525, 0.032, 0, TAU); c.fill(); c.stroke();

    /* head */
    if (back) {
      c.beginPath();
      c.moveTo(-0.115, -0.84); c.quadraticCurveTo(-0.11, -0.965, 0, -0.965); c.quadraticCurveTo(0.11, -0.965, 0.115, -0.84);
      c.quadraticCurveTo(0.14, -0.76, 0.17, -0.715); c.lineTo(-0.17, -0.715); c.quadraticCurveTo(-0.14, -0.76, -0.115, -0.84);
      c.closePath();
      c.fillStyle = S.cloak; c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(0.03, -0.96); c.quadraticCurveTo(0.11, -0.96, 0.115, -0.84); c.quadraticCurveTo(0.14, -0.76, 0.17, -0.715); c.lineTo(0.05, -0.715);
      c.quadraticCurveTo(0.07, -0.85, 0.03, -0.96);
      c.closePath();
      c.fillStyle = S.cloakShade; c.fill();
    } else {
      c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : SKIN;
      c.beginPath(); c.arc(0, -0.835, 0.1, 0, TAU); c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(-0.085, -0.8); c.quadraticCurveTo(0, -0.76, 0.085, -0.8);
      c.quadraticCurveTo(0.07, -0.66, 0, -0.6); c.quadraticCurveTo(-0.07, -0.66, -0.085, -0.8);
      c.closePath();
      c.fillStyle = ghost ? 'rgba(251,232,168,0.5)' : BEARD; c.fill(); c.stroke();
      c.beginPath();
      c.moveTo(-0.105, -0.8); c.quadraticCurveTo(-0.13, -0.97, 0, -0.97); c.quadraticCurveTo(0.13, -0.97, 0.105, -0.8);
      c.quadraticCurveTo(0.085, -0.9, 0, -0.905); c.quadraticCurveTo(-0.085, -0.9, -0.105, -0.8);
      c.closePath();
      c.fillStyle = S.cloak; c.fill(); c.stroke();
      if (!ghost) {
        c.fillStyle = S.ink;
        c.beginPath(); c.arc(-0.036, -0.845, 0.011, 0, TAU); c.arc(0.036, -0.845, 0.011, 0, TAU); c.fill();
      }
    }
  }

  /* A stride is cut into twelve attitudes.  Each attitude, at each size and in each of his
     looks, is drawn once and kept as a little picture; to show him is then to copy a picture. */
  var STRIDE = 12, kept = new Map();

  var Figure = {
    /* opt: { dir: 'side' | 'front' | 'back', face: 1 | -1, phase, moving, style: 'walk' | 'still' | 'spirit',
              squash: how flat his shadow lies (1 = seen from straight above) } */
    draw: function (ctx, x, y, size, opt) {
      opt = opt || {};
      var px = Math.max(8, Math.round(size)), moving = !!opt.moving;
      var frame = moving ? Math.floor((((opt.phase || 0) / TAU) % 1 + 1) % 1 * STRIDE) : -1;
      var face = opt.dir === 'side' || !opt.dir ? (opt.face < 0 ? -1 : 1) : 1;
      var key = (opt.style || 'walk') + '|' + (opt.dir || 'side') + face + '|' + px + '|' + frame + '|' + Math.round((opt.squash || 0.28) * 20);
      var got = kept.get(key);
      if (!got) {
        if (kept.size > 150) kept.clear();
        var res = Math.min(window.devicePixelRatio || 1, 2), pad = opt.style === 'spirit' ? 22 : 3;
        var w = Math.ceil(px * 0.96) + pad * 2, h = Math.ceil(px * 1.32) + pad * 2;
        var cv = document.createElement('canvas');
        cv.width = Math.ceil(w * res); cv.height = Math.ceil(h * res);
        var c = cv.getContext('2d');
        c.scale(res, res);
        got = { canvas: cv, w: w, h: h, ax: w / 2, ay: pad + px * 1.15 };
        Figure.paint(c, got.ax, got.ay, px, { dir: opt.dir, face: face, moving: moving, phase: (frame + 0.5) / STRIDE * TAU, style: opt.style, squash: opt.squash });
        kept.set(key, got);
      }
      ctx.drawImage(got.canvas, x - got.ax, y - got.ay, got.w, got.h);
    },

    /* the drawing itself */
    paint: function (ctx, x, y, size, opt) {
      opt = opt || {};
      var S = STYLES[opt.style] || STYLES.walk, ghost = opt.style === 'spirit';
      var moving = !!opt.moving, phase = opt.phase || 0;
      var step = moving ? Math.sin(phase) * 0.1 : 0, sway = moving ? Math.cos(phase) : 0;
      var bob = moving ? Math.abs(Math.sin(phase)) * 0.03 : 0;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(size, size);
      if (S.shadow) {
        var g = ctx.createRadialGradient(0.04, 0, 0.02, 0.04, 0, 0.36);
        g.addColorStop(0, 'rgba(40,28,16,' + S.shadow + ')'); g.addColorStop(1, 'rgba(40,28,16,0)');
        ctx.save(); ctx.scale(1, opt.squash || 0.28); ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(0.04, 0, 0.36, 0, TAU); ctx.fill(); ctx.restore();
      }
      ctx.translate(0, -bob);
      ctx.lineWidth = 0.032; ctx.lineJoin = 'round'; ctx.lineCap = 'round'; ctx.strokeStyle = S.ink;
      if (ghost) { ctx.shadowColor = 'rgba(255,220,130,0.95)'; ctx.shadowBlur = 16; }
      if (opt.dir === 'front') facing(ctx, S, step, sway, ghost, false);
      else if (opt.dir === 'back') facing(ctx, S, step, sway, ghost, true);
      else {
        if (opt.face < 0) ctx.scale(-1, 1);
        side(ctx, S, step, sway, ghost);
      }
      ctx.restore();
    },

    /* Which way he is seen, from the way he goes across the screen. */
    dirOf: function (dx, dy) {
      if (Math.abs(dx) >= Math.abs(dy) * 0.85) return 'side';
      return dy < 0 ? 'back' : 'front';
    }
  };

  window.Figure = Figure;
})();
