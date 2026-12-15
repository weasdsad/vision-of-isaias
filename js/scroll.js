/* The scroll: everything written so far, chapter by chapter, and where the word still waits. */
(function () {
  'use strict';

  var U = window.U, TXT = window.TXT, ICONS = window.ICONS, STORY = window.STORY, Lang = window.Lang;
  var el = U.el, T = Lang.t;
  var open = null;

  function bookName(act) { return T('book', { n: act.numeral }); }

  function chapterFill(G, c) {
    var n = TXT.verseCount(TXT.ISA, c), w = 0;
    for (var v = 1; v <= n; v++) if (G.verseWritten(c, v)) w++;
    return { written: w, total: n };
  }

  var Scroll = {
    isOpen: function () { return !!open; },

    open: function (G, opt) {
      if (open) return;
      opt = opt || {};
      var chapter = opt.chapter || G.lastChapter || G.act.chapters[0];
      var tab = opt.tab || 'book';

      var tally = el('div.tally');
      var tabs = el('div.tabs');
      var main = el('div.scroll-main');
      var page = el('div.page.scrollpage', null, [
        el('header.scroll-head', null, [
          el('div', null, [el('h2', { text: T('scroll.title') }), tally]),
          tabs,
          el('button.close', { type: 'button', title: T('scroll.close'), 'aria-label': T('scroll.close'), text: '×', onclick: close })
        ]),
        main
      ]);
      var veil = el('div.veil', null, [page]);
      document.getElementById('overlay').appendChild(veil);
      requestAnimationFrame(function () { veil.classList.add('shown'); });
      open = { veil: veil };

      function close() {
        if (!open) return;
        document.removeEventListener('keydown', onKey, true);
        veil.classList.remove('shown');
        var v = veil; open = null;
        setTimeout(function () { v.remove(); }, 260);
        if (opt.done) opt.done();
      }
      function onKey(e) {
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (tab === 'book' && e.key === 'ArrowRight') { go(chapter + 1); }
        else if (tab === 'book' && e.key === 'ArrowLeft') { go(chapter - 1); }
      }
      document.addEventListener('keydown', onKey, true);

      function head() {
        var s = G.stats();
        tally.innerHTML = '';
        tally.appendChild(el('span', { text: T('scroll.tally', { verses: s.verses, total: s.total }) }));
        tally.appendChild(el('span.goldline', { html: T('scroll.gold', { n: s.gold, total: s.goldTotal }) }));
        tabs.innerHTML = '';
        ['book', 'waits', 'threads'].forEach(function (t) {
          tabs.appendChild(el('button.tab' + (tab === t ? '.on' : ''), { type: 'button', text: T('tab.' + t), onclick: function () { tab = t; draw(); } }));
        });
      }

      function go(c) {
        if (c < 1 || c > 66) return;
        chapter = c; G.lastChapter = c;
        draw();
      }

      function book() {
        var nav = el('nav.chapters');
        STORY.acts.forEach(function (act) {
          var group = el('div.group');
          group.appendChild(el('div.group-name', null, [el('b', { text: bookName(act) }), ' ' + act.who]));
          var grid = el('div.grid');
          for (var c = act.chapters[0]; c <= act.chapters[1]; c++) {
            (function (c) {
              var f = chapterFill(G, c);
              var b = el('button.ch' + (c === chapter ? '.on' : '') + (f.written === f.total ? '.full' : ''), { type: 'button', text: String(c), title: T('scroll.chapter.title', { c: c, w: f.written, t: f.total }), onclick: function () { go(c); } });
              b.style.setProperty('--fill', Math.round(f.written / f.total * 100) + '%');
              grid.appendChild(b);
            })(c);
          }
          group.appendChild(grid);
          nav.appendChild(group);
        });

        var reader = el('article.reader');
        var f = chapterFill(G, chapter);
        reader.appendChild(el('div.reader-head', null, [
          el('button.quiet', { type: 'button', text: chapter === 1 ? '' : '‹ ' + (chapter - 1), 'aria-label': T('scroll.before'), onclick: function () { go(chapter - 1); }, disabled: chapter === 1 ? '' : null }),
          el('h3', null, [T('scroll.book.name'), el('span', { text: T('scroll.chapter', { c: chapter }) })]),
          el('button.quiet', { type: 'button', text: chapter === 66 ? '' : (chapter + 1) + ' ›', 'aria-label': T('scroll.after'), onclick: function () { go(chapter + 1); }, disabled: chapter === 66 ? '' : null })
        ]));
        var n = TXT.verseCount(TXT.ISA, chapter), v = 1;
        while (v <= n) {
          var owner = G.owner[chapter + ':' + v], written = G.verseWritten(chapter, v), start = v;
          while (v <= n && G.owner[chapter + ':' + v] === owner && G.verseWritten(chapter, v) === written) v++;
          if (written) {
            for (var i = start; i < v; i++) {
              /* two verses printed together stand once, under both their numbers */
              var u = TXT.unit(TXT.ISA, chapter, i);
              if (!u || u.v !== i) continue;
              var p = el('p.verse');
              p.appendChild(el('span.vn', { text: TXT.label(u) }));
              p.appendChild(el('span.vt', { html: TXT.gild(TXT.esc(u.text)) }));
              reader.appendChild(p);
            }
          } else {
            var here = owner.act === G.act.id && G.available(owner);
            var blank = el('div.blank', null, [
              el('span.range', { text: T('scroll.blank', { a: start, b: v - 1 }) }),
              el('span.hint', { text: here ? T('scroll.hint.here', { place: owner.place }) : (owner.act === G.act.id ? T('scroll.hint.later') : T('scroll.hint.other', { book: bookName(STORY.acts[owner.act - 1]) })) })
            ]);
            if (here) {
              (function (node) {
                blank.appendChild(el('button.quiet', { type: 'button', text: T('scroll.go'), onclick: function () { close(); G.travelTo(node); } }));
              })(owner);
            }
            reader.appendChild(blank);
          }
        }
        if (f.written === 0) reader.classList.add('empty');
        main.appendChild(nav); main.appendChild(reader);
      }

      function waits() {
        var box = el('div.waits');
        var mine = G.nodes.filter(function (n) { return G.available(n) && !G.isWritten(n.id); });
        var calling = G.calling();
        mine.sort(function (a, b) { return (b === calling) - (a === calling) || (b.spine ? 1 : 0) - (a.spine ? 1 : 0); });
        box.appendChild(el('p.say', { text: mine.length
          ? T('waits.some', { book: bookName(G.act), n: mine.length })
          : T('waits.none', { book: bookName(G.act) }) }));
        mine.forEach(function (n) {
          var medal = el('div.medal.small'); medal.appendChild(ICONS.canvas(n.icon, 40, '#3a2a1c', 'rgba(201,168,104,0.4)'));
          var where = T(n.mode === 'vision' ? 'waits.vision' : (n.map === 'city' ? 'waits.city' : 'waits.road'));
          box.appendChild(el('div.wait' + (n === calling ? '.calling' : ''), null, [
            medal,
            el('div.wait-text', null, [
              el('b', { text: n.place }),
              el('span', { text: T('waits.ref', { spans: n.unlock.map(function (r) { return U.span(r[0], r[1]); }).join('; '), where: where }) })
            ]),
            el('button.primary.small', { type: 'button', text: T(n.mode === 'vision' ? 'look' : 'go'), onclick: function () { close(); G.travelTo(n); } })
          ]));
        });
        var shut = G.nodes.filter(function (n) { return !G.available(n); }).length;
        if (shut) box.appendChild(el('p.say.note', { text: T('waits.shut', { n: shut }) }));
        main.appendChild(box);
      }

      function threads() {
        var box = el('div.threads');
        box.appendChild(el('p.say', { text: T('threads.intro') }));
        Object.keys(STORY.threads).forEach(function (key) {
          var th = STORY.threads[key], q = TXT.quote(th.motto + '|' + th.frag);
          var per = STORY.acts.map(function (act) {
            var all = STORY.nodes.filter(function (n) { return n.act === act.id && n.thread === key; });
            var got = all.filter(function (n) { return G.isWritten(n.id); }).length;
            return el('span.per', { text: act.numeral + ' ' + got + '/' + all.length, title: bookName(act) });
          });
          var dot = el('i'); dot.style.background = th.color;
          box.appendChild(el('div.thread', null, [
            dot,
            el('div', null, [
              el('b', { text: th.name }),
              el('span.scr', { html: '“' + TXT.esc(q.text) + '”' }), el('span.cite', { text: q.cite })
            ]),
            el('div.pers', null, per)
          ]));
        });
        var s = G.stats();
        box.appendChild(el('p.say.goldnote', { html: T('threads.gold', { total: s.goldTotal, n: s.gold }) }));
        main.appendChild(box);
      }

      function draw() {
        head();
        main.innerHTML = '';
        main.className = 'scroll-main ' + tab;
        if (tab === 'book') book(); else if (tab === 'waits') waits(); else threads();
        var on = main.querySelector('.ch.on');
        if (on && on.scrollIntoView) on.scrollIntoView({ block: 'nearest' });
        var reader = main.querySelector('.reader');
        if (reader) reader.scrollTop = 0;
      }

      draw();
    }
  };

  window.Scroll = Scroll;
})();
