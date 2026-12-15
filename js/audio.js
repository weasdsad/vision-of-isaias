/* The music.  Two players, so that one piece can fade into the next.
   A place may call for its own piece (a "cue"); otherwise the book's own round of pieces plays.
   The listener may also choose a piece from the list: then the list plays on from there in its
   own order, and places and books no longer change the music, until the choice is given back.

   Phones are strict about sound, and this file keeps their rules:
   - nothing may sound until the visitor has touched the page, and each player must first be
     started from within a touch;
   - on iPhone and iPad a page cannot set the loudness of a player, so there one player is used
     and pieces follow one another without a fade;
   - when the page is put away the music stops, and takes up again when the page comes back. */
(function () {
  'use strict';

  var MUSIC = window.MUSIC;
  var players = [new Audio(), new Audio()];
  var live = 0;                 // index of the player now sounding
  var pool = [], bag = [], queue = [];
  var current = null;           // id of the piece now sounding
  var volume = 0.7, enabled = true, unlocked = false, failures = 0;
  var listeners = [], gapTimer = null;
  var wanting = false;          // a piece ought to be sounding, but the browser would not start it
  var asleep = null;            // while the page is hidden: what was going on when it was put away
  var dead = false;             // the recordings cannot be reached
  var absent = !!(window.BUILD && window.BUILD.music === false);   // a copy of the game made without its music
  var shown = null;             // the piece last announced to the page
  var manual = false;           // the listener has chosen: the list plays on in its own order
  var last = null;              // the piece most lately begun

  /* every piece, in the order of the list */
  function order() {
    var out = [];
    (MUSIC.groups || []).forEach(function (g) { g.ids.forEach(function (id) { if (MUSIC.tracks[id] && out.indexOf(id) < 0) out.push(id); }); });
    Object.keys(MUSIC.tracks).forEach(function (id) { if (out.indexOf(id) < 0) out.push(id); });
    return out;
  }
  function following(id) {
    var o = order(), i = o.indexOf(id);
    return o[(i + 1) % o.length];
  }

  var fixedVolume = (function () {
    try { var t = new Audio(); t.volume = 0.5; return t.volume !== 0.5; } catch (e) { return true; }
  })();

  players.forEach(function (p, i) {
    p.preload = 'none';
    p.addEventListener('ended', function () { if (i === live) rest(); });
    p.addEventListener('error', function () {
      if (i !== live || !current) return;
      failures++;
      current = null; wanting = false;
      cancelAnimationFrame(p._ramp); hush(p);
      if (failures >= 3) { dead = true; clearTimeout(gapTimer); tell(); return; }
      tell();
      rest(900);
    });
    p.addEventListener('playing', function () {
      p._proven = true;
      if (i !== live) return;
      failures = 0; wanting = false;
      /* the name of a piece is given out when it is heard, not when it is sent for */
      if (shown !== current) { shown = current; tell(); }
    });
    /* stopped from outside: a telephone call, the buttons of a headset, the lock screen */
    p.addEventListener('pause', function () {
      if (p._mine) { p._mine = false; return; }
      if (p.ended || asleep) return;
      if (i === live && current) wanting = true;
    });
  });

  function tell() {
    if (!current) shown = null;
    listeners.forEach(function (f) { f(current && shown === current ? Aud.now() : null); });
  }

  function hush(p) { if (!p.paused) { p._mine = true; p.pause(); } }

  function play(el) {
    var started;
    try { started = el.play(); } catch (e) { if (el === players[live]) wanting = true; return; }
    if (started && started.then) {
      started.then(function () { el._proven = true; }, function (err) {
        /* refused until the visitor touches the page; the next touch tries again */
        if (err && err.name === 'NotAllowedError' && el === players[live] && current) wanting = true;
      });
    }
  }

  /* a breath of silence between pieces, then the next one */
  function rest(ms) {
    clearTimeout(gapTimer);
    if (asleep) { asleep.resting = true; return; }
    gapTimer = setTimeout(next, ms === undefined ? 2600 : ms);
  }

  function next() {
    if (!enabled || !unlocked || dead || absent) return;
    var id = queue.shift();
    if (!id && manual) id = following(current || last);
    if (!id) {
      if (!pool.length) { current = null; tell(); return; }
      if (!bag.length) {
        bag = window.U.shuffle(pool);
        if (bag.length > 1 && bag[0] === current) bag.push(bag.shift());
      }
      id = bag.shift();
    }
    start(id);
  }

  function ramp(el, to, ms, then) {
    var from = el.volume, t0 = performance.now();
    function step() {
      var t = Math.min(1, (performance.now() - t0) / ms);
      el.volume = Math.max(0, Math.min(1, from + (to - from) * t));
      if (t < 1) el._ramp = requestAnimationFrame(step); else if (then) then();
    }
    cancelAnimationFrame(el._ramp);
    step();
  }

  function announce(track) {
    try {
      if ('mediaSession' in navigator && window.MediaMetadata) {
        navigator.mediaSession.metadata = new window.MediaMetadata({ title: track.name, artist: track.by, album: window.Lang ? window.Lang.t('album') : 'The Vision of Isaias' });
      }
    } catch (e) { /* a nicety only */ }
  }

  function start(id) {
    var track = MUSIC.tracks[id];
    if (!track) { rest(200); return; }
    clearTimeout(gapTimer);
    current = id; last = id; wanting = false;
    if (asleep) { asleep.pending = true; return; }
    var old = players[live], el;
    if (fixedVolume) {
      /* one voice at a time, and always the same player, which the first touch has made free */
      el = old;
      hush(el);
      el.src = track.file;
      play(el);
    } else {
      live = 1 - live;
      el = players[live];
      cancelAnimationFrame(el._ramp);
      el.src = track.file;
      el.volume = 0;
      play(el);
      ramp(el, volume, 2400);
      if (!old.paused) ramp(old, 0, 2000, function () { hush(old); });
    }
    announce(track);
  }

  function sleep() {
    if (asleep) return;
    var el = players[live];
    asleep = { playing: !!current && !el.paused, resting: false, pending: false };
    clearTimeout(gapTimer);
    players.forEach(function (p) { cancelAnimationFrame(p._ramp); hush(p); });
  }

  function wake() {
    if (!asleep) return;
    var was = asleep;
    asleep = null;
    if (!enabled || !unlocked || dead) return;
    var el = players[live];
    if (was.pending && current) { var id = current; current = null; start(id); }
    else if (was.resting || !current) rest(1200);
    else if (was.playing || wanting) { if (!fixedVolume) el.volume = volume; play(el); }
  }

  document.addEventListener('visibilitychange', function () { if (document.hidden) sleep(); else wake(); });
  try {
    if ('mediaSession' in navigator && navigator.mediaSession.setActionHandler) {
      navigator.mediaSession.setActionHandler('nexttrack', function () { Aud.skip(); });
    }
  } catch (e) { /* a nicety only */ }
  window.addEventListener('pagehide', sleep);
  window.addEventListener('pageshow', function () { if (!document.hidden) wake(); });

  var Aud = {
    /* Call this from within a touch, a click or a key: browsers allow sound only then.
       It is safe, and cheap, to call it at every touch. */
    unlock: function () {
      /* a player that has never sounded is made free by being loaded within a touch */
      players.forEach(function (p, i) {
        if (fixedVolume && i !== live) return;       /* where one player does all the work, the other is never called on */
        if (!p._proven && p.paused && !(current && i === live)) { try { p.load(); } catch (e) { /* no matter */ } }
      });
      if (absent) return;
      if (!unlocked) {
        unlocked = true;
        if (enabled && !current && !dead) next();
        return;
      }
      if (wanting && enabled && current && !asleep) {
        var el = players[live];
        wanting = false;
        if (!fixedVolume) el.volume = volume;
        play(el);
      }
    },

    /* The round of pieces for the present book, or for a vision. */
    setPool: function (ids) {
      var same = ids.length === pool.length && ids.every(function (id, i) { return id === pool[i]; });
      if (same) return;
      pool = ids.slice(); bag = [];
      if (!current && enabled && unlocked && !dead) next();
    },

    /* Play these now, in order; the round resumes after them. */
    cue: function (ids) {
      ids = [].concat(ids || []).filter(function (id) { return MUSIC.tracks[id]; });
      if (!ids.length || !enabled || dead || absent || manual) return;
      if (ids[0] === current) { queue = ids.slice(1); return; }
      queue = ids.slice(1);
      if (unlocked) start(ids[0]); else queue.unshift(ids[0]);
    },

    skip: function () { if (unlocked && enabled && !dead) next(); },

    /* The listener takes a piece from the list.  It sounds now, and the list goes on after it. */
    choose: function (id) {
      if (!MUSIC.tracks[id] || absent) return;
      manual = true; queue = [];
      if (enabled && unlocked && !dead) start(id); else queue = [id];
    },

    /* The choice is given back: places and books choose the music again. */
    journey: function () {
      if (!manual) return;
      manual = false; queue = []; bag = [];
      if (enabled && unlocked && !dead) next();
    },

    manual: function () { return manual; },
    order: order,

    setVolume: function (v) {
      volume = Math.max(0, Math.min(1, v));
      if (current && !fixedVolume) { cancelAnimationFrame(players[live]._ramp); players[live].volume = volume; }
    },

    setEnabled: function (on) {
      enabled = on;
      if (!on) {
        clearTimeout(gapTimer);
        players.forEach(function (p) { cancelAnimationFrame(p._ramp); hush(p); });
        current = null; queue = []; wanting = false; tell();
      } else {
        /* turning the music on again is also a fresh attempt to reach it */
        dead = false; failures = 0;
        if (unlocked) next();
      }
    },

    isEnabled: function () { return enabled; },

    /* true where the page cannot set the loudness (iPhone, iPad): the device's own buttons do it */
    fixedVolume: fixedVolume,

    /* true when the recordings could not be reached */
    silent: function () { return dead; },

    /* true in a copy of the game that was made without its music */
    absent: absent,

    now: function () {
      var t = current && MUSIC.tracks[current];
      return t ? Object.assign({ id: current }, t) : null;
    },

    onChange: function (f) { listeners.push(f); },

    /* for looking in from outside, when testing on a new kind of device */
    state: function () {
      return {
        current: current, live: live, unlocked: unlocked, wanting: wanting, asleep: !!asleep, silent: dead, fixedVolume: fixedVolume, manual: manual,
        players: players.map(function (p) {
          return { file: (p.currentSrc || p.src || '').split('/').pop(), paused: p.paused, at: Math.round(p.currentTime * 10) / 10, volume: Math.round(p.volume * 100) / 100, proven: !!p._proven };
        })
      };
    }
  };

  window.Aud = Aud;
})();
