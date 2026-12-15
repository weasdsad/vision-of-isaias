/* Verifies the authored story against the text of the Bible, in each language of the game:
   in English against the Douay-Rheims, in Chinese against the Union Version (和合本).

   Usage:  node tools/check_story.js [en|zh] [--ranges] [--quotes] [--only=<file>]

   Checks that
     - every quotation, title and choice stands word for word in the verse it cites;
     - every range of verses exists;
     - the 1292 verses of Isaias are each written at exactly one place;
     - what a place shows is part of what it writes into the scroll;
     - places, requirements, threads and music refer to things that exist;
     - the Chinese has, for every place, the same steps as the English.
   --ranges prints the opening and closing words of every passage, to check its bounds.
   --quotes prints every whole-verse quotation.
   --only=nodes2 checks the Chinese of one file's places and passes over places that
     are not yet translated (for use while the translation is being written). */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.join(__dirname, '..');
const ctx = { window: {}, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
const load = (f) => vm.runInContext(fs.readFileSync(path.join(rootDir, f), 'utf8'), ctx, { filename: f });
const exists = (f) => fs.existsSync(path.join(rootDir, f));

['data/isaias.js', 'data/extra.js', 'data/zh/bible.js', 'data/city.js', 'data/music.js', 'data/strings.js',
 'data/story.js', 'data/nodes1.js', 'data/nodes2.js', 'data/nodes3.js']
  .forEach((f) => { if (exists(f)) load(f); });
const zhDir = path.join(rootDir, 'data', 'zh');
const zhFiles = fs.existsSync(zhDir) ? fs.readdirSync(zhDir).filter((f) => f.endsWith('.js') && f !== 'bible.js').sort() : [];
/* which Chinese file each place comes from, for --only */
const fromFile = {};
zhFiles.forEach((f) => {
  const before = new Set(Object.keys((ctx.window.ZH && ctx.window.ZH.nodes) || {}));
  load('data/zh/' + f);
  Object.keys((ctx.window.ZH && ctx.window.ZH.nodes) || {}).forEach((id) => { if (!before.has(id)) fromFile[id] = f.replace(/\.js$/, ''); });
});
vm.runInContext('var DR = window.DR, CU = window.CU;', ctx);
['js/text.js', 'js/lang.js'].forEach((f) => {
  vm.runInContext(fs.readFileSync(path.join(rootDir, f), 'utf8').replace("typeof window !== 'undefined' ? window : this", 'window'), ctx, { filename: f });
});

const W = ctx.window;
const { TXT, STORY, Lang } = W;
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith('--')));
const only = (args.find((a) => a.startsWith('--only=')) || '').slice(7) || null;
const langs = args.filter((a) => !a.startsWith('--'));
const todo = langs.length ? langs : ['en'].concat(Lang.available('zh') ? ['zh'] : []);
const NAMES = { en: 'the Douay-Rheims text', zh: 'the Chinese Union Version (和合本)' };

function check(lang) {
  const errors = [];
  const warn = [];
  const err = (where, msg) => errors.push(where + ': ' + msg);
  if (!Lang.set(lang, true)) { console.log('\n[' + lang + '] this language is not present'); return 1; }
  const zh = lang === 'zh';
  const ZH = W.ZH || {};
  /* with --only, places of other files that have no Chinese yet are passed over */
  const skip = (n) => zh && only && fromFile[n.id] !== only;
  const partial = zh && !!only;

  function checkString(where, str) {
    if (typeof str !== 'string') return;
    for (const tok of TXT.tokens(str)) {
      const q = TXT.quote(tok);
      if (!q.ok) err(where, q.why);
      else if (q.whole && flags.has('--quotes')) console.log('  [' + where + '] ' + q.cite + '  ' + q.text);
    }
    if (/\{\{|\}\}/.test(str.replace(/\{\{[^}]+\}\}/g, ''))) err(where, 'unbalanced {{ }}');
    /* a line left in English by mistake: many Latin letters and no Chinese outside its quotations */
    const own = str.replace(/\{\{[^}]+\}\}/g, '');
    if (zh && !/[一-鿿]/.test(own) && (own.match(/[A-Za-z]/g) || []).length > 12) err(where, 'no Chinese in: ' + str.slice(0, 60));
  }

  function checkFrag(where, ref, frag) {
    if (typeof frag !== 'string' || !frag) return err(where, 'no words given for ' + ref);
    const q = TXT.quote(ref + '|' + frag);
    if (!q.ok) err(where, q.why);
  }

  function checkRange(where, book, from, to) {
    const a = TXT.parseRef(from), b = TXT.parseRef(to);
    if (!a || !b) return err(where, 'bad range ' + from + '-' + to), [];
    if (!TXT.verse(book, a.c, a.v)) err(where, 'no such verse ' + book + ' ' + from);
    if (!TXT.verse(book, b.c, b.v)) err(where, 'no such verse ' + book + ' ' + to);
    if (a.c > b.c || (a.c === b.c && a.v > b.v)) err(where, 'range runs backwards ' + from + '-' + to);
    return TXT.range(book, from, to);
  }

  const words = (s, n, fromEnd) => {
    if (zh) return fromEnd ? s.slice(-n * 2) : s.slice(0, n * 2);
    const w = s.split(' '); return (fromEnd ? w.slice(-n) : w.slice(0, n)).join(' ');
  };

  /* ---- frame ---- */
  if (!partial) {
    for (const [key, th] of Object.entries(STORY.threads)) checkFrag('thread ' + key, th.motto, th.frag);
    STORY.preface.forEach((card, i) => card.body.forEach((p) => checkString('preface ' + i, p)));
    STORY.acts.forEach((act) => {
      act.intro.concat(act.outro).forEach((card) => card.body.forEach((p) => checkString('act ' + act.id + ' card "' + card.title + '"', p)));
    });
    STORY.epilogue.forEach((card) => card.steps.forEach((st) => {
      if (st[0] === 'say') checkString('epilogue', st[1]);
      if (st[0] === 'read') {
        const vs = checkRange('epilogue "' + card.title + '"', st[1], st[2], st[3]);
        if (flags.has('--quotes')) vs.forEach((v) => console.log('  [epilogue] ' + v.book + ' ' + v.c + ':' + v.label + '  ' + v.text));
      }
    }));
    /* the words of the game's own furniture that quote Scripture */
    const S = (W.STRINGS && W.STRINGS[lang]) || {};
    Object.keys(S).forEach((k) => { if (typeof S[k] === 'string' && S[k].indexOf('{{') >= 0) checkString('string ' + k, S[k]); });
  }

  /* ---- the Chinese beside the English ---- */
  if (zh) {
    const known = new Set(STORY.nodes.map((n) => n.id));
    Object.keys(ZH.nodes || {}).forEach((id) => { if (!known.has(id)) err('zh place ' + id, 'there is no such place in the English'); });
    for (const n of STORY.nodes) {
      const z = (ZH.nodes || {})[n.id], where = 'zh place ' + n.id;
      if (!z) { if (!skip(n)) err(where, 'not translated'); continue; }
      if (skip(n)) continue;
      const en = n.steps;   /* already Chinese here; count against the kinds, which are the same */
      const says = en.filter((s) => s[0] === 'say').length, asks = en.filter((s) => s[0] === 'ask').length, writes = en.filter((s) => s[0] === 'write').length;
      if ((z.say || []).length !== says) err(where, 'the English has ' + says + ' pieces of narration in its steps, the Chinese ' + (z.say || []).length);
      if ((z.ask || []).length !== asks) err(where, 'the English has ' + asks + ' choices, the Chinese ' + (z.ask || []).length);
      if (z.write && z.write.length !== writes) err(where, '`write` must have one entry for each of the ' + writes + ' passages');
      ['place', 'when', 'title', 'why'].forEach((f) => { if (!z[f]) err(where, 'lacks `' + f + '`'); });
      Object.keys(z).forEach((f) => { if (!['place', 'alt', 'when', 'title', 'say', 'ask', 'write', 'why', 'echo', 'after'].includes(f)) err(where, 'unknown field `' + f + '`'); });
    }
    if (!partial) {
      if (!ZH.story) err('zh', 'data/zh/story.js is missing');
      if (!ZH.names) warn.push('zh: no names for the maps');
      const T = ZH.tracks || {};
      Object.keys((W.MUSIC || { tracks: {} }).tracks).forEach((id) => { if (!T[id]) warn.push('zh: the piece of music ' + id + ' is not described in Chinese'); });
    }
  }

  /* ---- places ---- */
  const ids = new Set();
  const cover = new Map();           // "c:v" -> place id
  const key = (c, v) => c + ':' + v;
  const music = W.MUSIC ? new Set(Object.keys(W.MUSIC.tracks)) : null;
  const city = W.CITY;

  for (const n of STORY.nodes) {
    const where = 'place ' + n.id;
    if (ids.has(n.id)) err(where, 'duplicate id');
    ids.add(n.id);
    const act = STORY.acts.find((a) => a.id === n.act);
    if (!act) { err(where, 'unknown act'); continue; }
    if (!STORY.threads[n.thread]) err(where, 'unknown thread ' + n.thread);
    if (!['city', 'world'].includes(n.map)) err(where, 'unknown map');
    if (!['body', 'vision'].includes(n.mode)) err(where, 'unknown mode');
    if (n.map === 'city' && n.mode === 'vision') err(where, 'a vision cannot be on the city map');
    if (n.map === 'world' && !(n.at[0] > 25 && n.at[0] < 54.5 && n.at[1] > 21.5 && n.at[1] < 40)) err(where, 'outside the world map');
    if (n.map === 'city' && city && !(n.at[0] > 0 && n.at[0] < city.width && n.at[1] > 0 && n.at[1] < city.height)) err(where, 'outside the city map');
    if (music) [].concat(n.music || []).forEach((m) => { if (!music.has(m)) err(where, 'unknown music ' + m); });

    /* what the place writes, counted verse number by verse number */
    const own = new Set();
    for (const [from, to] of n.unlock) {
      for (const v of checkRange(where + ' unlock', TXT.ISA, from, to)) {
        for (let i = v.v; i <= v.last; i++) {
          const k = key(v.c, i);
          if (cover.has(k)) err(where, k + ' is already written at ' + cover.get(k));
          cover.set(k, n.id);
          own.add(k);
        }
      }
    }
    if (skip(n) || (zh && !(ZH.nodes || {})[n.id])) continue;

    checkFrag(where + ' title', n.title[0], n.title[1]);
    ['why', 'echo', 'after', 'when', 'place', 'alt'].forEach((f) => checkString(where + ' ' + f, n[f]));
    const t = TXT.parseRef(n.title[0]);
    if (t && !own.has(key(t.c, t.v))) err(where, 'the title verse ' + n.title[0] + ' is not written here');

    let shown = 0;
    for (const st of n.steps) {
      if (st[0] === 'say') { if (!st[1]) err(where, 'an empty piece of narration'); checkString(where + ' say', st[1]); }
      else if (st[0] === 'write') {
        const vs = checkRange(where + ' write', TXT.ISA, st[1], st[2]);
        vs.forEach((v) => { shown += v.n; });
        vs.forEach((v) => { if (!own.has(key(v.c, v.v))) err(where, 'shows ' + key(v.c, v.v) + ' but does not write it'); });
        if (flags.has('--ranges') && vs.length) {
          console.log(('  ' + n.id).padEnd(12) + (st[1] + '-' + st[2]).padEnd(14) + words(vs[0].text, 9) + '  ...  ' + words(vs[vs.length - 1].text, 7, true));
        }
      } else if (st[0] === 'ask') {
        const a = st[1];
        if (!a.prompt || !a.wrong) err(where, 'a choice lacks its question or its answer to a wrong choice');
        checkString(where + ' ask', a.prompt); checkString(where + ' ask', a.wrong);
        if (!a.options.length) err(where, 'a choice without options');
        a.options.forEach((o) => checkFrag(where + ' ask option', o[0], o[1]));
        if (!(a.right >= 0 && a.right < a.options.length)) err(where, 'ask: bad answer index');
      } else err(where, 'unknown step ' + st[0]);
    }
    if (shown > 24) warn.push(where + ' shows ' + shown + ' verses (long)');
    if (shown === 0) err(where, 'shows no Scripture');
  }

  for (const n of STORY.nodes) (n.req || []).forEach((r) => {
    if (!ids.has(r)) err('place ' + n.id, 'requires unknown place ' + r);
    else if (STORY.nodes.find((x) => x.id === r).act !== n.act) err('place ' + n.id, 'requires a place in another book: ' + r);
  });
  STORY.acts.forEach((a) => { ['first', 'last'].forEach((f) => { if (!ids.has(a[f])) err('act ' + a.id, f + ' place missing: ' + a[f]); }); });

  /* every place must be reachable through its requirements */
  for (const act of STORY.acts) {
    const mine = STORY.nodes.filter((n) => n.act === act.id);
    const done = new Set();
    let grew = true;
    while (grew) {
      grew = false;
      for (const n of mine) if (!done.has(n.id) && (n.req || []).every((r) => done.has(r))) { done.add(n.id); grew = true; }
    }
    mine.filter((n) => !done.has(n.id)).forEach((n) => err('place ' + n.id, 'can never be reached'));
    const free = mine.filter((n) => !(n.req || []).length);
    if (free.length !== 1 || free[0].id !== act.first) err('act ' + act.id, 'exactly the first place must be free of requirements; free: ' + free.map((n) => n.id));
    /* each book keeps to its own chapters */
    mine.forEach((n) => n.unlock.forEach(([from, to]) => {
      const a = TXT.parseRef(from), b = TXT.parseRef(to);
      if (a && b && (a.c < act.chapters[0] || b.c > act.chapters[1])) err('place ' + n.id, from + '-' + to + ' lies outside book ' + act.numeral);
    }));
  }

  /* ---- coverage of the whole book ---- */
  let total = 0;
  const gaps = [];
  const ch = TXT.bible().isaias.chapters;
  for (let c = 1; c < ch.length; c++) for (let v = 1; v < ch[c].length; v++) { total++; if (!cover.has(key(c, v))) gaps.push(key(c, v)); }
  if (gaps.length) err('coverage', gaps.length + ' verses are written nowhere: ' + gaps.slice(0, 30).join(' '));

  /* ---- minimum spacing of places on the city map ---- */
  if (!zh) for (const act of STORY.acts) {
    const cityNodes = STORY.nodes.filter((n) => n.act === act.id && n.map === 'city');
    for (let i = 0; i < cityNodes.length; i++) for (let j = i + 1; j < cityNodes.length; j++) {
      const d = Math.hypot(cityNodes[i].at[0] - cityNodes[j].at[0], cityNodes[i].at[1] - cityNodes[j].at[1]);
      if (d < 70) warn.push('city places close together (' + Math.round(d) + '): ' + cityNodes[i].id + ' / ' + cityNodes[j].id);
    }
  }

  const perAct = STORY.acts.map((a) => a.numeral + ': ' + STORY.nodes.filter((n) => n.act === a.id).length + ' places');
  console.log('\n[' + lang + '] places: ' + STORY.nodes.length + '  (' + perAct.join(', ') + ')');
  if (zh) console.log('[zh] places in Chinese: ' + STORY.nodes.filter((n) => (ZH.nodes || {})[n.id]).length + (only ? '  (checking only ' + only + ')' : ''));
  console.log('[' + lang + '] verses of Isaias: ' + total + ', written: ' + cover.size);
  warn.forEach((w) => console.log('warning: ' + w));
  if (errors.length) { console.log('\n' + errors.length + ' ERRORS'); errors.forEach((e) => console.log('  ' + e)); return errors.length; }
  console.log(partial
    ? '[zh] The places of ' + only + ' agree with ' + NAMES[lang] + '.'
    : '[' + lang + '] All quotations and ranges agree with ' + NAMES[lang] + '.');
  return 0;
}

let failed = 0;
todo.forEach((lang) => { failed += check(lang); });
process.exit(failed ? 1 : 0);
