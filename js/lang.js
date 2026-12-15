/* The two languages of the game: English, with the Douay-Rheims Bible, and Chinese,
   with the Union Version (和合本).

   The story is written in English in data/story.js and data/nodes*.js.  The Chinese
   lies beside it in data/zh/: for every place the same steps in the same order, with
   its own narration and its own quotations from the Chinese Bible.  Lang.set() puts
   the words of the chosen language into STORY and MUSIC, so that the rest of the game
   reads them from there and need not know which language is in use.

   Lang.t(key, values) gives the words of the game's own furniture (buttons, labels);
   Lang.name(text) gives a name on the map. */
(function (root) {
  'use strict';

  var KEY = 'vision-of-isaias.lang';
  var STORY = root.STORY, MUSIC = root.MUSIC, TXT = root.TXT;
  var STR = root.STRINGS || { en: {} };
  var ZH = root.ZH || null;
  var code = 'en', listeners = [], EN = null;

  var LIST = [['en', 'English'], ['zh', '中文']];

  function available(c) { return c === 'en' || (c === 'zh' && !!ZH && TXT.has('zh')); }

  /* The language to begin in: the one chosen before; failing that, the visitor's own. */
  function first() {
    var saved = null;
    try { saved = root.localStorage.getItem(KEY); } catch (e) { /* no storage: no matter */ }
    if (saved && available(saved)) return saved;
    var nav = (root.navigator && (root.navigator.language || '')) || '';
    return /^zh\b/i.test(nav) && available('zh') ? 'zh' : 'en';
  }

  function fill(s, vars) {
    if (typeof s === 'function') return s(vars || {});
    if (!vars) return s;
    return s.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] !== undefined ? vars[k] : m; });
  }

  function t(key, vars) {
    var table = STR[code] || STR.en, s = table[key];
    if (s === undefined) s = STR.en[key];
    if (s === undefined) return key;
    return fill(s, vars);
  }

  /* A name written on the map.  The maps are drawn from English data; in Chinese each
     name is looked up, and one that has no Chinese form is left as it is. */
  function name(text) {
    if (code !== 'zh' || !ZH || !ZH.names) return text;
    return ZH.names[text] || text;
  }

  /* ---- the English, remembered once, so that it can be put back */
  function remember() {
    EN = { title: STORY.title, subtitle: STORY.subtitle, golden: STORY.golden, preface: STORY.preface, epilogue: STORY.epilogue,
           threads: {}, acts: [], nodes: {}, tracks: {} };
    Object.keys(STORY.threads).forEach(function (k) {
      var th = STORY.threads[k];
      EN.threads[k] = { name: th.name, motto: th.motto, frag: th.frag };
    });
    STORY.acts.forEach(function (a) { EN.acts.push({ name: a.name, who: a.who, span: a.span, intro: a.intro, outro: a.outro }); });
    STORY.nodes.forEach(function (n) {
      EN.nodes[n.id] = { place: n.place, alt: n.alt, when: n.when, title: n.title, steps: n.steps, why: n.why, echo: n.echo, after: n.after, unlock: n.unlock };
    });
    if (MUSIC) Object.keys(MUSIC.tracks).forEach(function (id) {
      var tr = MUSIC.tracks[id];
      EN.tracks[id] = { what: tr.what, by: tr.by };
    });
  }

  /* The steps of a place in Chinese: the same steps as the English, in the same order,
     with the Chinese narration and choices put in their places. */
  function steps(en, z) {
    var si = 0, ai = 0, wi = 0;
    return en.map(function (st) {
      if (st[0] === 'say') return ['say', (z.say || [])[si++] || ''];
      if (st[0] === 'ask') {
        var a = (z.ask || [])[ai++] || {};
        return ['ask', { prompt: a.prompt || '', options: a.options || [], right: st[1].right, wrong: a.wrong || '' }];
      }
      if (st[0] === 'write') {
        var w = (z.write && z.write[wi]) || TXT.local(st[1], st[2]);
        wi++;
        return ['write', w[0], w[1]];
      }
      return st;
    });
  }

  function put() {
    var zh = code === 'zh', Z = zh ? ZH : null, S = Z && Z.story;
    TXT.use(code);

    STORY.title = S ? S.title : EN.title;
    STORY.subtitle = S ? S.subtitle : EN.subtitle;
    STORY.golden = S ? S.golden : EN.golden;
    STORY.preface = S ? S.preface : EN.preface;
    STORY.epilogue = S ? S.epilogue : EN.epilogue;
    Object.keys(EN.threads).forEach(function (k) {
      var src = (S && S.threads[k]) || EN.threads[k], th = STORY.threads[k];
      th.name = src.name; th.motto = src.motto; th.frag = src.frag;
    });
    STORY.acts.forEach(function (a, i) {
      var src = (S && S.acts[i]) || EN.acts[i];
      a.name = src.name; a.who = src.who; a.span = src.span; a.intro = src.intro; a.outro = src.outro;
    });
    STORY.nodes.forEach(function (n) {
      var e = EN.nodes[n.id], z = Z && Z.nodes[n.id];
      n.unlock = e.unlock.map(function (r) { return TXT.local(r[0], r[1]); });
      if (z) {
        n.place = z.place; n.alt = z.alt; n.when = z.when; n.title = z.title;
        n.steps = steps(e.steps, z); n.why = z.why; n.echo = z.echo; n.after = z.after;
      } else {
        n.place = e.place; n.alt = e.alt; n.when = e.when; n.title = e.title;
        n.steps = zh ? steps(e.steps, {}) : e.steps; n.why = e.why; n.echo = e.echo; n.after = e.after;
      }
    });
    if (MUSIC) Object.keys(EN.tracks).forEach(function (id) {
      var src = (Z && Z.tracks && Z.tracks[id]) || EN.tracks[id], tr = MUSIC.tracks[id];
      tr.what = src.what; tr.by = src.by;
    });

    if (root.document) {
      root.document.documentElement.lang = zh ? 'zh-Hans' : 'en';
      root.document.title = STORY.title;
    }
  }

  var Lang = {
    list: LIST,
    code: function () { return code; },
    zh: function () { return code === 'zh'; },
    available: available,
    t: t,
    name: name,
    fill: fill,

    /* Change the language.  Those who asked to be told are told, so that what is on
       the screen can be written again. */
    set: function (c, quiet) {
      if (!available(c)) return false;
      code = c;
      try { root.localStorage.setItem(KEY, c); } catch (e) { /* no storage: no matter */ }
      put();
      if (!quiet) listeners.forEach(function (f) { f(code); });
      return true;
    },
    on: function (f) { listeners.push(f); }
  };

  remember();
  code = first();
  put();

  root.Lang = Lang;
})(typeof window !== 'undefined' ? window : this);
