/* The pages around the map: title, the cards between the books, the bar at the top,
   the menu, the music, and the credits. */
(function () {
  'use strict';

  var U = window.U, TXT = window.TXT, ICONS = window.ICONS, STORY = window.STORY, MUSIC = window.MUSIC, Lang = window.Lang;
  var el = U.el, T = Lang.t;
  var G = null, hud = {}, toastTimer = null, modal = 0;
  var musicPage = null;         // while the page of the music is open: how to bring it up to date

  function overlay() { return document.getElementById('overlay'); }

  function veil(page, cls) {
    var v = el('div.veil' + (cls ? '.' + cls : ''), null, [page]);
    overlay().appendChild(v);
    modal++;
    requestAnimationFrame(function () { v.classList.add('shown'); });
    return {
      el: v,
      close: function (then) {
        v.classList.remove('shown');
        modal--;
        setTimeout(function () { v.remove(); if (then) then(); }, 280);
      }
    };
  }

  /* A paragraph of a card.  A paragraph that is nothing but one quotation is set as Scripture. */
  function para(text) {
    var lone = /^\s*\{\{[^}]+\}\}\s*$/.test(text);
    return el(lone ? 'p.say.lone' : 'p.say', { html: TXT.render(text) });
  }

  function button(label, onclick, cls) {
    return el('button.' + (cls || 'primary'), { type: 'button', text: label, onclick: onclick });
  }

  function bookName(act) { return T('book', { n: act.numeral }); }

  function clock(seconds) {
    var m = Math.floor(seconds / 60), s = Math.round(seconds % 60);
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  /* The two languages, as a pair of buttons. */
  function languages(after) {
    var box = el('span.langs');
    Lang.list.forEach(function (l) {
      if (!Lang.available(l[0])) return;
      box.appendChild(el('button.quiet.small' + (Lang.code() === l[0] ? '.on' : ''), {
        type: 'button', text: l[1], lang: l[0] === 'zh' ? 'zh-Hans' : 'en',
        onclick: function () { if (Lang.code() !== l[0]) { Lang.set(l[0]); if (after) after(); } }
      }));
    });
    return box;
  }

  var UI = {
    init: function (game) {
      G = game;
      hud.root = document.getElementById('hud');
      hud.book = document.getElementById('hud-book');
      hud.name = document.getElementById('hud-name');
      hud.where = document.getElementById('hud-where');
      hud.call = document.getElementById('hud-call');
      hud.playing = document.getElementById('hud-playing');
      hud.toast = document.getElementById('toast');
      hud.plate = document.querySelector('.hud-left');
      hud.plate.addEventListener('click', function () { G.findProphet(); });

      var bar = document.getElementById('hud-buttons');
      function tool(id, icon, onclick) {
        var b = el('button.tool', { type: 'button', id: id, onclick: onclick });
        b.appendChild(ICONS.canvas(icon, 26, '#f3e6c4'));
        b.appendChild(el('span.tool-label', { text: '' }));
        bar.appendChild(b);
        return b;
      }
      hud.scroll = tool('tool-scroll', 'book', function () { window.Scroll.open(G); });
      hud.eye = tool('tool-eye', 'eye', function () { G.toggleVision(); });
      hud.music = tool('tool-music', 'note', function () { UI.music(); });
      if (window.Aud.absent) hud.music.style.display = 'none';
      hud.menu = tool('tool-menu', 'menu', function () { UI.menu(); });

      window.Aud.onChange(function (t) {
        hud.music.classList.toggle('off', !G.state.settings.music || window.Aud.silent());
        if (musicPage) musicPage.mark();
        if (!t) { hud.playing.classList.remove('shown'); return; }
        hud.playing.innerHTML = '<b>♪ ' + TXT.esc(t.name) + '</b> ' + TXT.esc(t.what);
        hud.playing.classList.add('shown');
        clearTimeout(hud.playingTimer);
        hud.playingTimer = setTimeout(function () { hud.playing.classList.remove('shown'); }, 9000);
      });
    },

    busy: function () { return modal > 0 || window.Scene.isOpen() || window.Scroll.isOpen(); },

    setMusic: function (on) {
      G.state.settings.music = !!on;
      window.Aud.setEnabled(G.state.settings.music);
      if (G.state.settings.music) window.Aud.unlock();
      window.Store.save(); UI.refresh();
    },

    showHud: function (on) { hud.root.classList.toggle('shown', !!on); },

    /* Write again everything that stands in the bar: after a place is written, a book is
       changed, or the language is changed. */
    refresh: function () {
      if (!G || !G.act) return;
      var s = G.stats();
      function name(b, key) { b.title = T(key); b.setAttribute('aria-label', T(key)); }
      hud.plate.title = T('hud.find');
      name(hud.scroll, 'tool.scroll'); name(hud.music, 'tool.music'); name(hud.menu, 'tool.menu');
      name(hud.eye, G.view.vision ? 'tool.eye.back' : 'tool.eye');
      document.getElementById('map').setAttribute('aria-label', T('map.label'));

      hud.book.textContent = bookName(G.act);
      hud.name.textContent = G.act.name;
      var place = G.view.vision ? T('where.vision') : (G.where === 'city' ? T('where.city') : (G.act.id === 2 ? T('where.road') : T('where.juda')));
      /* on a narrow screen the count is given shortly */
      hud.where.innerHTML = TXT.esc(place) + ' · ' + s.verses + '<span class="long">' + TXT.esc(T('count.long', { total: s.total })) + '</span><span class="short">' + TXT.esc(T('count.short', { total: s.total })) + '</span>';
      hud.scroll.querySelector('.tool-label').textContent = Math.floor(s.verses / s.total * 100) + '%';
      hud.eye.classList.toggle('on', G.view.vision);
      hud.eye.querySelector('.tool-label').textContent = G.view.vision ? T('tool.eye.label') : '';
      hud.music.classList.toggle('off', !G.state.settings.music || window.Aud.silent());
      document.body.classList.toggle('vision', G.view.vision);
      var sounding = window.Aud.now();
      if (sounding && hud.playing.classList.contains('shown')) hud.playing.innerHTML = '<b>♪ ' + TXT.esc(sounding.name) + '</b> ' + TXT.esc(sounding.what);

      var n = G.calling();
      hud.call.innerHTML = '';
      if (n) {
        hud.call.appendChild(el('span', { html: T(n.mode === 'vision' ? 'call.vision' : 'call.body', { place: '<b>' + TXT.esc(n.place) + '</b>' }) }));
        hud.call.appendChild(button(T(n.mode === 'vision' ? 'look' : 'go'), function () { G.travelTo(n); }, 'primary.small'));
        var more = G.nodes.filter(function (x) { return G.available(x) && !G.isWritten(x.id); }).length - 1;
        if (more > 0) hud.call.appendChild(el('button.quiet.small', { type: 'button', text: T('more', { n: more }), onclick: function () { window.Scroll.open(G, { tab: 'waits' }); } }));
      } else {
        hud.call.appendChild(el('span', { text: G.state.done[G.act.id] ? T('call.done') : T('call.walk') }));
        if (G.state.done[G.act.id] && G.act.id < 3) hud.call.appendChild(button(bookName(STORY.acts[G.act.id]), function () { G.setAct(G.act.id + 1); }, 'primary.small'));
      }
    },

    toast: function (text, ms) {
      hud.toast.innerHTML = TXT.render(text);
      /* just under the plate at the top, however tall that stands on this screen */
      var plate = hud.plate.getBoundingClientRect();
      if (plate.height) hud.toast.style.top = Math.round(plate.bottom + 10) + 'px';
      hud.toast.classList.add('shown');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { hud.toast.classList.remove('shown'); }, ms || 4200);
    },

    /* ------------------------------------------------------------------ title */
    title: function () {
      var started = G.state.started;
      var s = G.stats();
      var emblem = el('div.emblem'); emblem.appendChild(ICONS.canvas('seraph', 132, '#e9cf8a', 'rgba(233,207,138,0.18)'));
      var buttons = el('div.title-buttons');
      var v;
      var page = el('div.title-page', null, [
        el('div.title-langs', null, [languages(function () { v.close(function () { UI.title(); }); })]),
        emblem,
        el('div.kicker', { text: T('title.kicker') }),
        el('h1', { text: STORY.title }),
        el('div.sub', { html: T('title.sub') }),
        buttons,
        el('p.fine', { text: T(window.Aud.absent ? 'title.fine.silent' : 'title.fine') })
      ]);
      v = veil(page, 'title');
      function begin() {
        window.Aud.unlock();
        v.close(function () { G.begin(); });
      }
      buttons.appendChild(button(T(started ? 'resume' : 'begin'), begin));
      if (started) buttons.appendChild(el('p.fine', { text: T('title.progress', { book: bookName(G.act), verses: s.verses, total: s.total }) }));
      buttons.appendChild(button(T('about'), function () { UI.cards(STORY.preface, null, T('close')); }, 'quiet'));
      buttons.appendChild(button(T('credits'), function () { UI.credits(); }, 'quiet'));
    },

    /* --------------------------------------------- a run of cards, one at a time */
    cards: function (cards, done, lastLabel) {
      var i = 0;
      if (!cards || !cards.length) { if (done) done(); return; }
      function show() {
        var card = cards[i];
        var body = el('div.card-body');
        (card.body || []).forEach(function (t) { body.appendChild(para(t)); });
        (card.steps || []).forEach(function (st) {
          if (st[0] === 'say') body.appendChild(para(st[1]));
          else if (st[0] === 'read') {
            var vs = TXT.range(st[1], st[2], st[3]);
            body.appendChild(el('div.ref', { text: st[1] + ' ' + U.span(st[2], st[3]) }));
            vs.forEach(function (x) {
              var p = el('p.verse');
              p.appendChild(el('span.vn', { text: x.c + ':' + x.label }));
              p.appendChild(el('span.vt', { html: TXT.gild(TXT.esc(x.text)) }));
              body.appendChild(p);
            });
          }
        });
        var last = i === cards.length - 1;
        var page = el('div.page.card', null, [
          el('div.kicker', { text: card.kicker || '' }),
          el('h2', { text: card.title }),
          body,
          el('div.card-foot', null, [
            cards.length > 1 ? el('span.pips', { text: (i + 1) + ' / ' + cards.length }) : null,
            button(last ? (lastLabel || T('go.on')) : T('go.on'), function () {
              v.close(function () { i++; if (i < cards.length) show(); else if (done) done(); });
            })
          ])
        ]);
        var v = veil(page);
      }
      show();
    },

    /* ------------------------------------------------------------------- menu */
    menu: function () {
      if (modal > 0) return;
      var st = G.state.settings;
      var page = el('div.menu-body');      /* the part that scrolls; the heading and the way out stay in sight */
      var v;
      function again() { v.close(function () { UI.menu(); }); }

      var lang = el('div.row');
      lang.appendChild(el('label', { text: T('menu.language') }));
      lang.appendChild(languages(again));
      page.appendChild(lang);

      var music = el('div.row'), A = window.Aud;
      music.appendChild(el('label', { text: T('menu.music') }));
      if (A.absent) {
        page.appendChild(music);
        page.appendChild(el('p.fine', { text: T('music.absent') }));
      } else {
        [['on', true], ['off', false]].forEach(function (o) {
          music.appendChild(button(T(o[0]), function () { UI.setMusic(o[1]); again(); }, 'quiet.small' + (st.music === o[1] ? '.on' : '')));
        });
        if (st.music) music.appendChild(button(T('next.piece'), function () { A.unlock(); A.skip(); }, 'quiet.small'));
        music.appendChild(button(T('choose.music'), function () { v.close(function () { UI.music(); }); }, 'quiet.small'));
        page.appendChild(music);
        var now = A.now();
        if (A.silent()) page.appendChild(el('p.fine', { text: T('music.silent') }));
        else if (now) page.appendChild(el('p.fine', { html: T('music.now', { name: TXT.esc(now.name), what: TXT.esc(now.what), by: TXT.esc(now.by) }) }));
      }

      var view = el('div.row');
      view.appendChild(el('label', { text: T('menu.view') }));
      var can = window.View.canTilt();
      [['view.tilt', false], ['view.flat', true]].forEach(function (o) {
        var b = button(T(o[0]), function () { st.flat = o[1]; window.Store.save(); G.setTilt(!o[1]); again(); }, 'quiet.small' + ((!!st.flat || !can) === o[1] ? '.on' : ''));
        if (!can && !o[1]) b.disabled = true;
        view.appendChild(b);
      });
      page.appendChild(view);
      if (!can) page.appendChild(el('p.fine', { text: T('view.none') }));

      var size = el('div.row');
      size.appendChild(el('label', { text: T('menu.size') }));
      [0.9, 1, 1.15, 1.3].forEach(function (k, i) {
        size.appendChild(button(T('size.' + i), function () { st.textSize = k; UI.applySettings(); window.Store.save(); again(); }, 'quiet.small' + (Math.abs(st.textSize - k) < 0.01 ? '.on' : '')));
      });
      page.appendChild(size);

      var books = el('div.row');
      books.appendChild(el('label', { text: T('menu.books') }));
      STORY.acts.forEach(function (act) {
        var openable = act.id === 1 || G.state.done[act.id - 1] || st.openAll;
        var b = button(bookName(act), function () { v.close(function () { G.setAct(act.id); }); }, 'quiet.small' + (G.act.id === act.id ? '.on' : ''));
        if (!openable) b.disabled = true;
        b.title = act.name;
        books.appendChild(b);
      });
      page.appendChild(books);
      var all = el('label.check');
      var box = el('input', { type: 'checkbox' }); box.checked = !!st.openAll;
      box.addEventListener('change', function () { st.openAll = box.checked; window.Store.save(); again(); });
      all.appendChild(box); all.appendChild(document.createTextNode(T('menu.all')));
      page.appendChild(all);

      var links = el('div.row.links');
      links.appendChild(button(T('about'), function () { v.close(function () { UI.cards(STORY.preface, null, T('close')); }); }, 'quiet'));
      links.appendChild(button(T('credits'), function () { v.close(function () { UI.credits(); }); }, 'quiet'));
      if (G.state.epilogue) links.appendChild(button(T('afterword'), function () { v.close(function () { UI.cards(STORY.epilogue, null, T('close')); }); }, 'quiet'));
      /* where the browser allows it (not on iPhone), the game may take the whole screen */
      var root = document.documentElement;
      if (root.requestFullscreen && document.fullscreenEnabled) {
        links.appendChild(button(T(document.fullscreenElement ? 'fullscreen.leave' : 'fullscreen'), function () {
          try {
            var asked = document.fullscreenElement ? document.exitFullscreen() : root.requestFullscreen({ navigationUI: 'hide' });
            if (asked && asked.catch) asked.catch(function () { /* refused: no matter */ });
          } catch (e) { /* refused: no matter */ }
          v.close();
        }, 'quiet'));
      }
      page.appendChild(links);

      var erase = el('div.row.links');
      var ask = button(T('erase'), function () {
        erase.innerHTML = '';
        erase.appendChild(el('span.fine', { text: T('erase.ask') }));
        erase.appendChild(button(T('erase.yes'), function () { window.Store.reset(); window.location.reload(); }, 'quiet.small.danger'));
        erase.appendChild(button(T('no'), again, 'quiet.small'));
      }, 'quiet.danger');
      erase.appendChild(ask);
      page.appendChild(erase);

      v = veil(el('div.page.menu', null, [
        el('h2', { text: STORY.title }),
        page,
        el('div.card-foot', null, [button(T('walk.on'), function () { v.close(); })])
      ]));
    },

    applySettings: function () {
      document.documentElement.style.setProperty('--text', String(G.state.settings.textSize || 1));
    },

    /* ---------------------------------------------------------------- the music */
    /* The list of what is sung.  One may leave the choice to the journey, or take a piece. */
    music: function () {
      if (modal > 0 || window.Aud.absent) return;
      var A = window.Aud, st = G.state.settings;
      var body = el('div.card-body.playlist');
      var rows = {};                     // id of a piece, or 'journey' -> its button
      var v, note = el('p.fine');

      var head = el('div.row');
      head.appendChild(el('label', { text: T('menu.music') }));
      var onOff = {};
      [['on', true], ['off', false]].forEach(function (o) {
        onOff[o[0]] = button(T(o[0]), function () { UI.setMusic(o[1]); mark(); }, 'quiet.small');
        head.appendChild(onOff[o[0]]);
      });
      if (!A.fixedVolume) {
        var vol = el('input', { type: 'range', min: '0', max: '100', value: String(Math.round(st.volume * 100)), 'aria-label': T('volume') });
        vol.addEventListener('input', function () { st.volume = vol.value / 100; A.setVolume(st.volume); window.Store.save(); });
        head.appendChild(vol);
      }
      var skip = button(T('next.piece'), function () { A.unlock(); A.skip(); }, 'quiet.small');
      head.appendChild(skip);
      /* the switch and the loudness stay in sight above the list, which scrolls under them */
      var top = el('div.playlist-head', null, [head, note]);

      function row(key, name, what, time, onclick) {
        var b = el('button.piece', { type: 'button', onclick: onclick }, [
          el('span.piece-mark', { text: '♪' }),
          el('span.piece-text', null, [el('b', { text: name }), el('span', { text: what })]),
          el('span.piece-time', { text: time })
        ]);
        rows[key] = b;
        return b;
      }

      body.appendChild(row('journey', T('music.journey'), T('music.journey.what'), '', function () {
        if (!st.music) UI.setMusic(true);
        st.piece = null; window.Store.save();
        A.unlock(); A.journey();
        mark();
      }));
      body.appendChild(el('p.fine.pick', { text: T('music.pick') }));

      (MUSIC.groups || [{ key: null, ids: Object.keys(MUSIC.tracks) }]).forEach(function (g) {
        if (g.key) body.appendChild(el('h3', { text: T('music.group.' + g.key) }));
        g.ids.forEach(function (id) {
          var t = MUSIC.tracks[id];
          if (!t) return;
          body.appendChild(row(id, t.name, t.what, t.seconds ? clock(t.seconds) : '', function () {
            if (!st.music) UI.setMusic(true);
            st.piece = id; window.Store.save();
            A.unlock(); A.choose(id);
            mark();
          }));
        });
      });

      /* show which is chosen, and which is sounding */
      function mark() {
        var now = A.now(), manual = A.manual();
        Object.keys(rows).forEach(function (key) {
          var b = rows[key];
          var chosen = key === 'journey' ? !manual : (manual && st.piece === key);
          var sounding = st.music && now && now.id === key;
          b.classList.toggle('on', !!chosen);
          b.classList.toggle('sounding', !!sounding);
          b.setAttribute('aria-pressed', chosen ? 'true' : 'false');
        });
        onOff.on.classList.toggle('on', !!st.music);
        onOff.off.classList.toggle('on', !st.music);
        skip.style.display = st.music ? '' : 'none';
        if (A.silent()) note.textContent = T('music.silent');
        else if (st.music && now) note.innerHTML = T('music.now', { name: TXT.esc(now.name), what: TXT.esc(now.what), by: TXT.esc(now.by) });
        else if (A.fixedVolume && st.music) note.textContent = T('music.fixed');
        else note.textContent = '';
        note.style.display = note.textContent ? '' : 'none';
      }

      var page = el('div.page.card.music', null, [
        el('div.kicker', { text: T('music.kicker') }),
        el('h2', { text: T('music.title') }),
        top,
        body,
        el('div.card-foot', null, [button(T('close'), function () { musicPage = null; v.close(); })])
      ]);
      v = veil(page);
      musicPage = { mark: mark };
      mark();
    },

    /* ---------------------------------------------------------------- credits */
    credits: function () {
      var body = el('div.card-body.credits');
      var DR = window.DR.isaias, CU = (window.CU || {}).isaias || {};
      var blocks = T('credits.blocks', {
        fixes: DR.corrections || [], left: DR.left || [], zhNotes: CU.notesLeftOut || 0, absent: window.Aud.absent
      });
      blocks.forEach(function (b) {
        if (!b) return;
        if (b[0] === 'h') body.appendChild(el('h3', { text: b[1] }));
        else if (b[0] === 'p') body.appendChild(el('p', { html: b[1] }));
        else if (b[0] === 'fold') {
          var d = el('details'), list = el('ul.tracks');
          d.appendChild(el('summary', { text: b[1] }));
          b[2].forEach(function (t) { list.appendChild(el('li', { text: t })); });
          d.appendChild(list);
          body.appendChild(d);
        } else if (b[0] === 'tracks') {
          var tracks = el('ul.tracks');
          Object.keys(MUSIC.tracks).forEach(function (id) {
            var t = MUSIC.tracks[id];
            tracks.appendChild(el('li', { html: '<b>' + TXT.esc(t.name) + '</b>. ' + TXT.esc(t.what) + '. ' + TXT.esc(t.by) + '. ' +
              (t.licenseUrl ? '<a href="' + TXT.esc(t.licenseUrl) + '" target="_blank" rel="noopener">' + TXT.esc(t.license) + '</a>' : TXT.esc(t.license)) +
              ' · <a href="' + TXT.esc(t.source) + '" target="_blank" rel="noopener">' + TXT.esc(T('credits.track.source')) + '</a>' }));
          });
          body.appendChild(tracks);
        }
      });

      var page = el('div.page.card.wide', null, [
        el('div.kicker', { text: T('credits.kicker') }),
        el('h2', { text: T('credits.title') }),
        body,
        el('div.card-foot', null, [button(T('close'), function () { v.close(); })])
      ]);
      var v = veil(page);
    }
  };

  window.UI = UI;
})();
