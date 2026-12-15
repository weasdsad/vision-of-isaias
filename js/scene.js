/* A place: the page that opens when the traveller arrives, on which the word is written. */
(function () {
  'use strict';

  var U = window.U, TXT = window.TXT, ICONS = window.ICONS, STORY = window.STORY, Lang = window.Lang;
  var el = U.el, T = Lang.t;
  var open = null;

  /* Turn the steps of a place into single moves: a line of narration, one verse, a choice. */
  function unfold(node, revisit) {
    var moves = [];
    node.steps.forEach(function (st) {
      if (st[0] === 'say') moves.push({ kind: 'say', text: st[1] });
      else if (st[0] === 'write') {
        var verses = TXT.range(TXT.ISA, st[1], st[2]);
        verses.forEach(function (v, i) { moves.push({ kind: 'verse', v: v, first: i === 0, span: U.span(st[1], st[2]), left: verses.length - i }); });
      } else if (st[0] === 'ask' && !revisit) moves.push({ kind: 'ask', ask: st[1] });
    });
    moves.push({ kind: 'end' });
    return moves;
  }

  function verseEl(v, animate, lag) {
    lag = lag || 0;
    var p = el('p.verse' + (animate ? '.inking' : ''));
    p.appendChild(el('span.vn', { text: v.c + ':' + v.label }));
    if (!animate) {
      p.appendChild(el('span.vt', { html: TXT.gild(TXT.esc(v.text)) }));
      return p;
    }
    var holder = el('span.vt');
    /* wrap each word (in Chinese, each phrase) so that the ink can run along the line */
    var index = 0, beat = TXT.lang === 'zh' ? 120 : 26;
    TXT.goldParts(v.text).forEach(function (part) {
      if (part[1]) {
        var g = el('span.w', null, [el('span.gold', { text: part[0] })]);
        if (TXT.lang !== 'zh') g.appendChild(document.createTextNode(' '));
        g.style.animationDelay = (lag + index * beat) + 'ms'; index += TXT.lang === 'zh' ? 1 : 4; holder.appendChild(g);
      } else {
        TXT.pieces(part[0]).forEach(function (word) {
          var w = el('span.w', { text: word }); w.style.animationDelay = (lag + index * beat) + 'ms'; index++; holder.appendChild(w);
        });
      }
    });
    p.appendChild(holder);
    return p;
  }

  var Scene = {
    isOpen: function () { return !!open; },

    /* G is the game; done() is called when the page is closed. */
    open: function (G, node, done) {
      if (open) return;
      var revisit = G.isWritten(node.id);
      var moves = unfold(node, revisit), at = 0, busy = false, ended = false;
      var thread = STORY.threads[node.thread];

      var medal = el('div.medal'); medal.appendChild(ICONS.canvas(node.icon, 74, '#3a2a1c', 'rgba(201,168,104,0.4)'));
      var body = el('div.scene-body');
      var action = el('button.primary', { type: 'button' });
      var whole = el('button.quiet', { type: 'button', text: T('scene.whole') });
      var foot = el('div.scene-foot', null, [whole, action]);
      var badge = el('span.mode.' + node.mode, { text: T(node.mode === 'vision' ? 'scene.vision' : 'scene.body') });
      var page = el('div.page.scene', null, [
        el('header.scene-head', null, [
          medal,
          el('div.heading', null, [
            el('div.kicker', null, [el('span', { text: node.when || '' }), badge]),
            el('h2', { text: node.place }),
            node.alt ? el('div.alt', { text: node.alt }) : null
          ]),
          el('button.close', { type: 'button', title: T('scene.leave'), 'aria-label': T('scene.leave'), text: '×', onclick: function () { close(); } })
        ]),
        body,
        foot
      ]);
      var veil = el('div.veil', null, [page]);
      document.getElementById('overlay').appendChild(veil);
      requestAnimationFrame(function () { veil.classList.add('shown'); });
      open = { veil: veil };

      /* bring what is new into view, but never push its beginning off the top */
      function reveal(first) {
        var last = body.lastElementChild;
        if (!first || !last) return;
        var want = Math.min(first.offsetTop - body.offsetTop - 8, last.offsetTop - body.offsetTop + last.offsetHeight - body.clientHeight + 14);
        if (want > body.scrollTop) body.scrollTo({ top: want, behavior: 'smooth' });
      }
      function scrollDown() { body.scrollTo({ top: body.scrollHeight, behavior: 'smooth' }); }

      function label() {
        var m = moves[at];
        if (ended) return;
        whole.style.display = 'none';
        action.style.display = '';
        if (busy) { action.style.display = 'none'; return; }
        if (!m) { action.textContent = T('walk.on'); return; }
        if (m.kind === 'verse') {
          action.textContent = T(revisit ? 'scene.read.on' : 'scene.write');
          if (m.left > 2 && !revisit) { whole.style.display = ''; whole.textContent = T('scene.whole.n', { n: m.left }); }
        } else if (m.kind === 'say') action.textContent = T('go.on');
        else if (m.kind === 'ask') action.style.display = 'none';
        else if (m.kind === 'end') action.textContent = T(revisit ? 'go.on' : 'scene.seal');
      }

      function show(m, quick) {
        if (m.kind === 'say') {
          body.appendChild(el('p.say', { html: TXT.render(m.text) }));
        } else if (m.kind === 'verse') {
          if (m.first) body.appendChild(el('div.ref', { text: T('scene.ref', { span: m.span }) }));
          body.appendChild(verseEl(m.v, !quick && !revisit));
        } else if (m.kind === 'ask') {
          ask(m.ask);
        } else if (m.kind === 'end') {
          finish();
        }
      }

      /* reveal the next move; narration that follows a verse comes with the next press */
      function advance() {
        if (busy) return;
        var m = moves[at];
        if (!m) { close(); return; }
        var mark = body.lastElementChild;
        at++;
        show(m);
        /* a choice follows its narration at once */
        if (moves[at] && moves[at].kind === 'ask' && m.kind !== 'ask') { show(moves[at]); at++; }
        label();
        reveal(mark ? mark.nextElementSibling : body.firstElementChild);
      }

      function writeAll() {
        if (busy) return;
        var n = 0, mark = body.lastElementChild;
        while (moves[at] && moves[at].kind === 'verse' && !(n > 0 && moves[at].first)) {
          if (moves[at].first) body.appendChild(el('div.ref', { text: T('scene.ref', { span: moves[at].span }) }));
          body.appendChild(verseEl(moves[at].v, true, n * 260));
          at++; n++;
        }
        label(); reveal(mark ? mark.nextElementSibling : body.firstElementChild);
      }

      function ask(a) {
        busy = true;
        var box = el('div.ask');
        box.appendChild(el('p.say.prompt', { html: TXT.render(a.prompt) }));
        var note = el('p.say.note');
        var order = U.shuffle(a.options.map(function (o, i) { return i; }));
        order.forEach(function (i) {
          var q = TXT.quote(a.options[i][0] + '|' + a.options[i][1]);
          var b = el('button.option', { type: 'button' }, [
            el('span.scr', { html: '“' + TXT.gild(TXT.esc(q.text)) + '”' })
          ]);
          b.addEventListener('click', function () {
            if (b.disabled) return;
            if (i === a.right) {
              box.classList.add('answered');
              b.classList.add('right');
              b.appendChild(el('span.cite', { text: q.cite }));
              Array.prototype.forEach.call(box.querySelectorAll('button.option'), function (x) { x.disabled = true; });
              note.textContent = '';
              busy = false;
              setTimeout(function () { advance(); }, 520);
            } else {
              b.classList.add('wrong'); b.disabled = true;
              b.appendChild(el('span.cite', { text: q.cite }));
              note.innerHTML = TXT.render(a.wrong);
              scrollDown();
            }
          });
          box.appendChild(b);
        });
        box.appendChild(note);
        body.appendChild(box);
      }

      function finish() {
        var fresh = !revisit;
        if (fresh) G.complete(node);
        var title = TXT.quote(node.title[0] + '|' + node.title[1]);
        var count = 0;
        node.unlock.forEach(function (r) { TXT.range(TXT.ISA, r[0], r[1]).forEach(function (x) { count += x.n; }); });
        var spans = node.unlock.map(function (r) { return U.span(r[0], r[1]); }).join('; ');
        var seal = el('div.seal' + (fresh ? '.fresh' : ''));
        seal.appendChild(el('div.rule'));
        seal.appendChild(el('p.motto', null, [
          el('span.scr', { html: '“' + TXT.gild(TXT.esc(title.text)) + '”' }), el('span.cite', { text: title.cite })
        ]));
        seal.appendChild(el('p.written', null, [
          el('strong', { text: T(fresh ? 'scene.written' : 'scene.in.scroll') }),
          T('scene.count', { spans: spans, n: count })
        ]));
        var chips = el('p.chips');
        var chip = el('span.chip', null, [el('i'), T('scene.thread', { name: thread.name })]);
        chip.querySelector('i').style.background = thread.color;
        chips.appendChild(chip);
        var gold = G.goldIn(node);
        if (gold) chips.appendChild(el('span.chip.goldchip', { html: T('scene.gold', { n: G.goldCount(), total: G.goldTotal }) }));
        seal.appendChild(chips);
        if (node.why) seal.appendChild(el('p.gloss', { html: '<b>' + TXT.esc(T('scene.place')) + '</b> ' + TXT.render(node.why) }));
        if (node.echo) seal.appendChild(el('p.gloss', { html: '<b>' + TXT.esc(T('scene.echo')) + '</b> ' + TXT.render(node.echo) }));
        var tracks = [].concat(node.music || []);
        if (tracks.length && window.MUSIC.tracks[tracks[0]]) {
          var t = window.MUSIC.tracks[tracks[0]];
          seal.appendChild(el('p.gloss.music', { html: '<b>♪ ' + TXT.esc(t.name) + '.</b> ' + TXT.esc(t.what) + '. <i>' + TXT.esc(t.latin) + '</i>' }));
        }
        body.appendChild(seal);
        ended = true;
        action.style.display = '';
        whole.style.display = '';
        whole.textContent = T('scene.read.whole');
        whole.onclick = function () {
          var c = TXT.parseRef(node.unlock[0][0]).c;
          close(function () { window.Scroll.open(G, { chapter: c }); });
        };
        action.textContent = T('walk.on');
        action.onclick = function () { close(); };
        at = moves.length;
        setTimeout(function () { reveal(seal); }, 60);
      }

      function close(after) {
        if (!open) return;
        document.removeEventListener('keydown', onKey, true);
        veil.classList.remove('shown');
        var v = veil;
        open = null;
        setTimeout(function () { v.remove(); }, 260);
        if (after) after(); else if (done) done();
      }

      function onKey(e) {
        if (window.Scroll.isOpen()) return;
        if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); close(); }
        else if (e.key === ' ' || e.key === 'Enter') {
          if (document.activeElement && document.activeElement.classList.contains('option')) return;
          e.preventDefault(); e.stopPropagation();
          if (action.style.display !== 'none') action.click();
        }
      }
      document.addEventListener('keydown', onKey, true);

      action.onclick = advance;
      whole.onclick = writeAll;

      if (node.music) window.Aud.cue(node.music);

      if (revisit) {
        while (moves[at] && moves[at].kind !== 'end') { show(moves[at], true); at++; }
        show(moves[at]);
      } else {
        advance();
      }
    }
  };

  window.Scene = Scene;
})();
