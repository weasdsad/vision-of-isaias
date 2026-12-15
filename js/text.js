/* Scripture lookup and quotation.  Used by the game and by tools/check_story.js.
   All Scripture shown anywhere in the game passes through this file, so that it is
   always the text of the Bible and never a paraphrase.

   Two Bibles are carried: the Douay-Rheims in English, and the Chinese Union Version
   (和合本).  TXT.use() chooses which one the game reads from; every reference is then
   in that Bible's own numbering. */
(function (root) {
  'use strict';

  var BIBLES = {
    en: { id: 'en', data: root.DR, isa: 'Isaias', gold: /Holy One of Israel/g },
    zh: { id: 'zh', data: root.CU, isa: '以赛亚书', gold: /以色列的?圣者/g }
  };
  var B = BIBLES.en;

  function parseRef(ref) {
    var m = /^(?:(.+?)\s+)?(\d+):(\d+)$/.exec(String(ref).trim());
    if (!m) return null;
    return { book: m[1] || B.isa, c: +m[2], v: +m[3] };
  }

  function bookOf(book) {
    if (book === B.isa) return B.data.isaias;
    return B.data.extra[book] || null;
  }

  function chapter(book, c) {
    var b = bookOf(book);
    if (!b) return null;
    return (book === B.isa ? b.chapters[c] : b[String(c)]) || null;
  }

  /* Some verses of the Union Version are printed two together ("3-4"); the words then
     stand under the first number, and the second is an empty place.
     -> { c, v, last, text } for the verse or pair that holds verse v, or null. */
  function unit(book, c, v) {
    var ch = chapter(book, c);
    if (!ch || v < 1 || v >= ch.length) return null;
    var joined = (bookOf(book) || {}).joined || {};
    if (ch[v]) return { c: c, v: v, last: joined[c + ':' + v] || v, text: ch[v] };
    for (var h = v - 1; h >= 1; h--) {
      if (ch[h]) return joined[c + ':' + h] >= v ? { c: c, v: h, last: joined[c + ':' + h], text: ch[h] } : null;
    }
    return null;
  }

  function verse(book, c, v) {
    var u = unit(book, c, v);
    return u ? u.text : null;
  }

  function verseCount(book, c) {
    var ch = chapter(book, c);
    return ch ? ch.length - 1 : 0;
  }

  /* "3" for a single verse, "3-4" for two printed together. */
  function label(u) { return u.last > u.v ? u.v + '-' + u.last : String(u.v); }

  /* All verses from `from` to `to` (both "c:v"), inclusive, in one book.  Each has
     n = how many verse numbers it covers (2 for a pair printed together). */
  function range(book, from, to) {
    var a = parseRef(from), b = parseRef(to), out = [], seen = {};
    if (!a || !b) return out;
    for (var c = a.c; c <= b.c; c++) {
      var first = c === a.c ? a.v : 1;
      var last = c === b.c ? b.v : verseCount(book, c);
      for (var v = first; v <= last; v++) {
        var u = unit(book, c, v);
        if (!u || seen[u.c + ':' + u.v]) continue;
        seen[u.c + ':' + u.v] = true;
        out.push({ book: book, c: u.c, v: u.v, last: u.last, n: u.last - u.v + 1, label: label(u), text: u.text });
      }
    }
    return out;
  }

  function squash(s) { return s.replace(/\s+/g, ' ').trim(); }

  /* Find `frag` inside `text`.  Returns the words exactly as the Bible prints them, or
     null if they are not there.  In English, case and spacing are not weighed.  In
     Chinese every character and every stop must agree; only the wide space that the
     Union Version sets before 神 may be left out of `frag`. */
  function find(text, frag) {
    if (B.id === 'zh') {
      var at = [], hay = '', i;
      for (i = 0; i < text.length; i++) if (!/\s/.test(text[i])) { hay += text[i]; at.push(i); }
      var needle = frag.replace(/\s+/g, '');
      if (!needle) return null;
      var k = hay.indexOf(needle);
      if (k < 0) return null;
      return text.slice(at[k], at[k + needle.length - 1] + 1);
    }
    var h = squash(text), n = squash(frag);
    var j = h.toLowerCase().indexOf(n.toLowerCase());
    return j < 0 ? null : h.substr(j, n.length);
  }

  function cite(ref) {
    var r = parseRef(ref);
    if (!r) return ref;
    var u = unit(r.book, r.c, r.v);
    return (r.book === B.isa ? '' : r.book + ' ') + r.c + ':' + (u ? label(u) : r.v);
  }

  /* Resolve one {{ref|fragment}} token.  Returns { ok, text, cite }. */
  function quote(token) {
    var bar = token.indexOf('|');
    var ref = (bar < 0 ? token : token.slice(0, bar)).trim();
    var frag = bar < 0 ? null : token.slice(bar + 1).trim();
    var r = parseRef(ref);
    if (!r) return { ok: false, why: 'bad reference "' + ref + '"' };
    var full = verse(r.book, r.c, r.v);
    if (!full) return { ok: false, why: 'no such verse: ' + ref };
    if (frag === null) return { ok: true, text: full.replace(/^\s+/, ''), cite: cite(ref), whole: true };
    var found = find(full, frag);
    if (!found) return { ok: false, why: 'words not found in ' + ref + ': "' + frag + '"  <<' + full + '>>' };
    return { ok: true, text: found, cite: cite(ref), whole: false };
  }

  var TOKEN = /\{\{([^}]+)\}\}/g;

  /* Every {{...}} token in a string. */
  function tokens(str) {
    var out = [], m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(str))) out.push(m[1]);
    return out;
  }

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  /* Mark the golden thread, "the Holy One of Israel", wherever it stands. */
  function gild(html) {
    B.gold.lastIndex = 0;
    return html.replace(B.gold, function (m) { return '<span class="gold">' + m + '</span>'; });
  }

  /* A piece of Scripture cut where the golden name stands: [[words, isTheName], ...]. */
  function goldParts(text) {
    var out = [], lastAt = 0, m;
    B.gold.lastIndex = 0;
    while ((m = B.gold.exec(text))) {
      if (m.index > lastAt) out.push([text.slice(lastAt, m.index), false]);
      out.push([m[0], true]);
      lastAt = m.index + m[0].length;
    }
    if (lastAt < text.length) out.push([text.slice(lastAt), false]);
    return out;
  }

  /* How often the golden name stands in a piece of Scripture. */
  function goldIn(text) {
    B.gold.lastIndex = 0;
    var m = text.match(B.gold);
    return m ? m.length : 0;
  }

  /* Narration with its quotations set off as Scripture. */
  function render(str) {
    var out = '', last = 0, m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(str))) {
      out += esc(str.slice(last, m.index));
      var q = quote(m[1]);
      if (q.ok) {
        out += '<q class="scr">' + gild(esc(q.text)) + '</q><span class="cite">' + esc(q.cite) + '</span>';
      } else {
        out += '<span class="bad">[' + esc(m[1]) + ']</span>';
      }
      last = m.index + m[0].length;
    }
    return out + esc(str.slice(last));
  }

  /* Count of verses in the whole book, and in a span of chapters. */
  function totalVerses(fromCh, toCh) {
    var n = 0;
    for (var c = fromCh || 1; c <= (toCh || 66); c++) n += verseCount(B.isa, c);
    return n;
  }

  /* A span of Isaias given in the numbering of the Douay-Rheims, in the numbering of
     the Bible now in use.  The two differ only in chapters 45 and 46. */
  function local(from, to) {
    var map = B.data.isaias.fromDouay;
    if (!map) return [from, to];
    return [map[from] ? map[from][0] : from, map[to] ? map[to][1] : to];
  }

  /* A verse cut into the pieces in which the ink runs: words in English, and in
     Chinese the phrases between one stop and the next. */
  function pieces(text) {
    if (B.id === 'zh') return text.match(/[^，。；：！？、]+[，。；：！？、」』）]*|[，。；：！？、」』）]+/g) || [text];
    return text.split(' ').filter(function (w) { return w; }).map(function (w) { return w + ' '; });
  }

  var TXT = {
    ISA: B.isa, lang: B.id,
    /* choose the Bible: 'en' or 'zh'.  Returns false if that Bible is not loaded. */
    use: function (id) {
      if (!BIBLES[id] || !BIBLES[id].data) return false;
      B = BIBLES[id]; TXT.ISA = B.isa; TXT.lang = B.id;
      return true;
    },
    has: function (id) { return !!(BIBLES[id] && BIBLES[id].data); },
    bible: function () { return B.data; },
    parseRef: parseRef, verse: verse, unit: unit, verseCount: verseCount, range: range, find: find, label: label,
    cite: cite, quote: quote, tokens: tokens, render: render, esc: esc, gild: gild, goldIn: goldIn, goldParts: goldParts,
    totalVerses: totalVerses, local: local, pieces: pieces
  };
  root.TXT = TXT;
})(typeof window !== 'undefined' ? window : this);
