/* Prints verses from the game's Scripture data, for whoever writes the narration.

   Usage:  node tools/show_verses.js <en|zh> <ref> [<ref> ...]
           node tools/show_verses.js zh --find <words>      (every verse of Isaias holding the words)

   A ref is  6:3  or  6:1-8  or  40:1-41:4  for Isaias, and with a book's name before it
   for another book:  "4 Kings 16:7"   "列王纪下 16:7-9"   (quote it, because of the space).
   In Chinese the numbering is that of the Union Version; --douay turns a reference given
   in the Douay numbering into it first. */
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const rootDir = path.join(__dirname, '..');
const ctx = { window: {}, console };
ctx.window.window = ctx.window;
vm.createContext(ctx);
['data/isaias.js', 'data/extra.js', 'data/zh/bible.js'].forEach((f) => {
  if (fs.existsSync(path.join(rootDir, f))) vm.runInContext(fs.readFileSync(path.join(rootDir, f), 'utf8'), ctx, { filename: f });
});
vm.runInContext('var DR = window.DR, CU = window.CU;', ctx);
vm.runInContext(fs.readFileSync(path.join(rootDir, 'js/text.js'), 'utf8'), ctx, { filename: 'js/text.js' });
const TXT = ctx.window.TXT;

const args = process.argv.slice(2);
const lang = args.shift();
if (!TXT.use(lang)) { console.error('usage: node tools/show_verses.js <en|zh> <ref> ...'); process.exit(2); }
const douay = args.includes('--douay');

if (args[0] === '--find') {
  const needle = args.slice(1).filter((a) => a !== '--douay').join(' ');
  const ch = TXT.bible().isaias.chapters;
  let n = 0;
  for (let c = 1; c < ch.length; c++) for (let v = 1; v < ch[c].length; v++) {
    if (ch[c][v] && TXT.find(ch[c][v], needle)) { console.log(c + ':' + v + '\t' + ch[c][v]); n++; }
  }
  console.log(n + ' verses');
  process.exit(0);
}

for (const arg of args.filter((a) => a !== '--douay')) {
  const m = /^(?:(.+?)\s+)?(\d+):(\d+)(?:\s*[-–]\s*(?:(\d+):)?(\d+))?$/.exec(arg.trim());
  if (!m) { console.log('?? ' + arg); continue; }
  const book = m[1] || TXT.ISA;
  let from = m[2] + ':' + m[3], to = (m[4] || m[2]) + ':' + (m[5] || m[3]);
  if (douay && book === TXT.ISA) { const l = TXT.local(from, to); from = l[0]; to = l[1]; }
  const vs = TXT.range(book, from, to);
  if (!vs.length) console.log('?? no such verses: ' + arg);
  vs.forEach((v) => console.log((book === TXT.ISA ? '' : book + ' ') + v.c + ':' + v.label + '\t' + v.text));
}
