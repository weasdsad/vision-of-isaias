/* Make the copy of the game that is published as a page on claude.ai.

   Usage:  node tools/build_artifact.js            (writes dist/claude/)

   That copy differs from the game itself in three things, all in index.html:
   - the letters come from Google Fonts, which that host allows, instead of from assets/fonts
     (and for Chinese a Song face is fetched from there too, where the game itself uses the
     letters of the reader's own device);
   - it is without the music: the recordings in assets/audio are not carried there;
   - it has the short description that the host asks of every page.
   Everything else (css/style.css, js/, data/) is copied as it stands. */
'use strict';
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const out = path.join(root, 'dist', 'claude');

const SEARCH = 'The Vision of Isaias (以赛亚的异象) is a walking game through the biblical Book of Isaias (Isaiah), in English with the Douay-Rheims Bible or in Chinese with the Union Version (和合本). ' +
  'The player walks an old map of Jerusalem and the lands of the Bible as three prophets, goes from place to place, and writes the book verse by verse into a scroll. ' +
  'It looks like a parchment map laid back under a sky, with a robed figure, hills and trees standing on it; it is played by touch on a phone or with a mouse. ' +
  'A narrative walking game, in the manner of Where the Water Tastes Like Wine.';

const FONTS = '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IM+Fell+English:ital@0;1&family=IM+Fell+English+SC&family=IM+Fell+French+Canon+SC&family=Libre+Caslon+Text:ital,wght@0,400;0,700;1,400&family=Noto+Serif+SC:wght@400;600&display=swap">';

function once(text, what, find, put) {
  const n = text.split(find).length - 1;
  if (n !== 1) throw new Error(what + ': expected once in index.html, found ' + n);
  return text.replace(find, () => put);
}

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8').replace(/\r\n/g, '\n');
if (SEARCH.length >= 600) throw new Error('the description is too long: ' + SEARCH.length);

const a = html.indexOf('<!-- standalone'), b = html.indexOf('<!-- /standalone -->');
if (a < 0 || b < a) throw new Error('the standalone block was not found in index.html');
html = html.slice(0, a) + FONTS + html.slice(b + '<!-- /standalone -->'.length);

/* this copy is without the music, so its description must not promise any */
const MUSIC_WORDS = '; music of the Mass.';
if (html.split(MUSIC_WORDS).length !== 3) throw new Error('the two descriptions in index.html were not found');
html = html.split(MUSIC_WORDS).join('.');

html = once(html, 'title', '</title>\n', '</title>\n<meta name="claude:search" content="' + SEARCH.replace(/"/g, '&quot;') + '">\n');
html = once(html, 'first script of data', '<script src="data/isaias.js"></script>',
  '<script>window.BUILD = { music: false, host: \'claude\' };</script>\n<script src="data/isaias.js"></script>');

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), html);

const copied = ['index.html'];
function copy(rel) {
  const to = path.join(out, rel);
  fs.mkdirSync(path.dirname(to), { recursive: true });
  fs.copyFileSync(path.join(root, rel), to);
  copied.push(rel);
}
copy('css/style.css');
for (const dir of ['js', 'data', 'data/zh']) {
  for (const name of fs.readdirSync(path.join(root, dir)).sort()) if (name.endsWith('.js')) copy(dir + '/' + name);
}

/* every file the page asks for must be in the copy, and nothing must point at what was left behind */
const wanted = [...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1]).filter((u) => !/^https?:/.test(u));
const missing = wanted.filter((u) => !copied.includes(u));
if (missing.length) throw new Error('index.html asks for files that are not in the copy: ' + missing.join(', '));
const css = fs.readFileSync(path.join(out, 'css/style.css'), 'utf8');
if (/url\(/.test(css)) throw new Error('css/style.css points at a file; the copy carries none');

let bytes = 0;
copied.forEach((rel) => { bytes += fs.statSync(path.join(out, rel)).size; });
console.log('dist/claude: ' + copied.length + ' files, ' + Math.round(bytes / 1024) + ' KB; description ' + SEARCH.length + ' characters');
