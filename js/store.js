/* The player's progress, kept in the browser's local storage. */
(function () {
  'use strict';

  var KEY = 'vision-of-isaias.save.v1';

  function fresh() {
    return {
      v: 1,
      act: 1,
      started: false,
      written: {},            // place id -> true
      done: {},               // act id -> true
      seen: {},               // 'preface', 'intro1', ... -> true
      pos: {},                // act id -> { map, city: [x, y], world: [x, y] }
      epilogue: false,
      /* flat: the map seen from straight above instead of tilted; piece: a piece of music chosen from the list */
      settings: { volume: 0.7, music: true, textSize: 1, openAll: false, flat: false, piece: null }
    };
  }

  var Store = {
    data: fresh(),

    load: function () {
      try {
        var raw = window.localStorage.getItem(KEY);
        if (raw) {
          var saved = JSON.parse(raw);
          if (saved && saved.v === 1) {
            var base = fresh();
            for (var k in saved) base[k] = saved[k];
            base.settings = Object.assign(fresh().settings, saved.settings || {});
            Store.data = base;
          }
        }
      } catch (e) { /* private mode, or storage disabled: play without saving */ }
      return Store.data;
    },

    save: function () {
      try { window.localStorage.setItem(KEY, JSON.stringify(Store.data)); } catch (e) { /* ignore */ }
    },

    reset: function () {
      var settings = Store.data.settings;
      Store.data = fresh();
      Store.data.settings = settings;
      Store.save();
    }
  };

  window.Store = Store;
})();
