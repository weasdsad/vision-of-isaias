# The Vision of Isaias

A walking game through the Book of Isaias, for Catholic players.
You walk as each of the three prophets whom scholars hear in the book, and write it into a scroll as you go.
The game is in two languages: English, with Scripture in the Douay-Rheims version, and Chinese (简体中文), with Scripture in the Union Version (和合本).
The music is chant and Mass settings.

## Playing

Play it at <https://weasdsad.github.io/vision-of-isaias/>, on a phone or a computer.

Or keep a copy of this folder and double-click `index.html`: it opens in any modern browser and needs no installation and no network.
Progress is kept in the browser, separately for each of the two.

- Tap or click the map to walk there. Drag to look about; pinch with two fingers, or scroll, to zoom. Arrow keys or W A D also walk.
- A lamp marks a place where the word waits. Go to it and write the passage.
- The book button opens the scroll: everything written so far, and a list of where the word still waits.
- The eye button lifts your sight to the nations (key `V`). `S` opens the scroll, `Esc` the menu.
- The plate at the top left brings the map back to the prophet (key `C`).
- The note button opens the list of the music (key `M`): the journey may choose the pieces, or you may take one yourself.
- The language is changed on the title page or in the menu, at any time; what has been written is kept.
  At a first visit the game begins in the language of the browser.

### The tilted map

The map is shown laid back, like a sheet on a table, running off to a horizon under a sky: the prophet, the lamps, hills, trees and the great buildings stand up on it, and the names of the lands lie on the ground.
*The view* in the menu lays it flat again, as an old map seen from straight above; the game is the same either way.
The tilted view needs WebGL, which nearly every phone and computer has; where it is missing the flat map is used.

### On a phone

The game is laid out for a phone held either way, and is played by touch alone.

- Sound begins at the first touch, as phones require. When the page is put away the music stops, and it resumes when the page comes back.
- On iPhone and iPad a web page cannot set the loudness, so the menu shows no slider there and pieces follow one another without a fade. Use the buttons of the device.
- Music is fetched piece by piece as it plays (about 1 MB a minute); the note button turns it off.
- From the browser's menu, *Add to Home Screen* gives the game its own icon and the whole screen.
- Progress is saved on that phone only. Clearing the browser's data for the site erases it.

## Putting it on the web

The folder is a complete static site: upload it as it is to any static host. There is nothing to build.
Leave out `dist/`, and `tools/` if you wish; everything else is needed.

**GitHub Pages.** Push the folder to a repository, then in *Settings → Pages* choose *Deploy from a branch*, branch `main`, folder `/ (root)`.
The site appears at `https://<user>.github.io/<repository>/`. The file `.nojekyll` tells GitHub to serve the files untouched.

**A page on claude.ai.** `node tools/build_artifact.js` writes `dist/claude/`, a copy for publishing as a Claude artifact.
That copy takes its letters from Google Fonts (for Chinese too) and is without the music, because the recordings and font files are not carried there.

## What is in it

| Book | Chapters | Who | Where |
|---|---|---|---|
| I | 1–39 | Isaias the son of Amos, about 740–700 B.C. | Jerusalem and Juda on foot; the nations in vision |
| II | 40–55 | an unnamed prophet of the captivity | from Babylon, by the desert road, to ruined Jerusalem |
| III | 56–66 | an unnamed prophet of the return | Jerusalem while it is being rebuilt |

There are 65 places. Between them they write all 1292 verses of the book, each verse at exactly one place.
An afterword follows the scroll to Nazareth (Luke 4), the Gaza road (Acts 8) and the Sanctus of the Mass.

## The rules the content keeps

1. **Every word of Scripture is the text of the Bible**, shown by chapter and verse: in English the Douay-Rheims as Project Gutenberg gives it, in Chinese the Union Version as eBible.org gives it (the few places touched are listed under *Sources and licences*).
   Narration quotes Scripture only through `{{reference|words}}` tokens, and `tools/check_story.js` fails, in either language, if the words are not in that verse.
2. **Narration is kept apart from Scripture** by its type (slanting, sepia) and is limited to setting: where, when, and what the Books of Kings, Paralipomenon and Esdras record. It gives the prophets no words or deeds that Scripture does not give them.
3. **Vision walking.** Scripture places Isaias only in Jerusalem and Juda, and says that he *saw* the burdens of the nations (13:1). So inside Juda the prophet walks; beyond it the player's sight travels and the body stays behind.
4. **Each place says why it is there.** Where the text names a place, that place is used. Where it does not, the note says so.
5. The second and third prophets have no name and no biography in Scripture, and the game says so.
6. **The Chinese is the same game, not another.** Every place has the same passages and the same steps in both languages. The Chinese narration is written for the Chinese text: where the Union Version, which follows the Hebrew, does not have a phrase of the Douay-Rheims, which follows the Latin, the narration says what the Chinese text says, and a note points out the difference where a Latin chant is concerned.
   Names of persons and places, and the names of God, follow the Union Version; the names of feasts and of the parts of the Mass follow Catholic usage. The game says so in its Chinese preface.

## Files

```
index.html            the page
manifest.webmanifest  name and icons for a phone's home screen
css/style.css         the look
css/fonts.css         the letters carried with the game
js/                   the game (plain scripts, no build step)
  text.js             Scripture lookup and quotation, in whichever Bible is in use; all Scripture passes through here
  lang.js             the two languages: puts the words of the chosen one in place
  maps.js  view.js    the two maps and the window on them, flat or tilted
  ground.js           the tilted ground, laid in perspective by WebGL
  scenery.js figure.js  what stands on the tilted ground: plants, hills, buildings; the prophet
  scene.js scroll.js  the page for a place; the scroll
  game.js  ui.js      walking, vision, progress; title, cards, menu, music, credits
  audio.js icons.js   music; the line emblems
data/
  isaias.js extra.js  GENERATED: the Douay-Rheims text
  geo.js              GENERATED: coasts, rivers, lakes
  places.js city.js   towns, ranges, names; the plan of Jerusalem
  story.js nodes*.js  the three books: cards, places, passages, notes
  strings.js          the words of buttons, labels and credits, in both languages
  music.js            the recordings, their licences, and the order of the list
  zh/bible.js         GENERATED: the Chinese Union Version (Isaiah, and the chapters quoted from other books)
  zh/story.js zh/nodes*.js  the same cards and places in Chinese, place for place
  zh/names.js         the names on the maps, and the notes on the music, in Chinese
assets/audio  assets/fonts  assets/icons
tools/                build and checking scripts
dist/                 GENERATED: the copy for claude.ai (not part of the site)
```

## Checking and rebuilding

```
node tools/check_story.js            # every quotation, range and requirement, in both languages; run after any change to data/
node tools/check_story.js zh         # one language only
node tools/check_story.js --ranges   # also print the first and last words of each passage
node tools/show_verses.js zh 7:1-9 "列王纪下 16:7"   # print verses, to quote from when writing narration
```

The generated files are rebuilt from public sources:

```
python -I tools/build_text.py pg8300.txt pg8327.txt data
python -I -X utf8 tools/build_text_zh.py <folder of USFM files> cmn-cu89s_vpl.txt data
python -I tools/build_geo.py  <folder of Natural Earth geojson> data
```

- `pg8300.txt`, `pg8327.txt`: Project Gutenberg eBooks 8300 (the whole Douay-Rheims Bible) and 8327 (Isaias alone, used as a cross-check).
- The Chinese text: `cmn-cu89s_usfm.zip` (unpacked) and `cmn-cu89s_vpl.txt` from `cmn-cu89s_vpl.zip`, both from `ebible.org/Scriptures/`. The second is the same text flattened by eBible.org, used to cross-check the reading of the first.
- Natural Earth 1:10m `land`, `minor_islands`, `lakes`, `rivers_lake_centerlines` in GeoJSON, from `github.com/nvkelso/natural-earth-vector`.

## Sources and licences

**Scripture.** Douay-Rheims Bible, Challoner revision (1749–1752), public domain.
The Gutenberg text was typed by hand, and was compared verse by verse with the 1899 edition and the Vulgate.
Only plain slips of the typist are corrected: 16 places in Isaias, such as `cane` for `came` (38:1) or a stray letter (53:1).
In 28 other places the typed text differs from the printed one by a small word, or by one word standing for another (for example `tower` for `flower` in 28:4).
These are left exactly as Gutenberg has them, because choosing between the two is editing the text.
Both lists are in `tools/build_text.py` (`ERRATA` and `LEFT_AS_TYPED`) and are shown in the game under *Sources and credits*; moving a line from the second list to the first applies it.
Challoner's chapter headings and footnotes are not shown.
Isaias chapter 46 has 12 verses in this version (1292 in all); other Bibles count 13.

**Scripture in Chinese.** The Chinese Union Version (和合本, 1919), in the edition with new punctuation, simplified characters, and 神 for God, as eBible.org gives it (`cmn-cu89s`, marked there as public domain).
Only the words of the text are kept: section headings, cross-references and the translators' footnotes (83 in Isaiah) are left out, the lines of the poetry are closed up into verses, and the underlines that the printed book puts under names and under words supplied by the translators are not shown.
One slip of the electronic text is set right, in two places: the rare character 𣎴 (U+233B4, the stump of a tree) in Isaiah 6:13 and 44:19, where the file has U+2D8D, a letter of another script. It is listed in `tools/build_text_zh.py` (`ERRATA`).
The Union Version numbers Isaiah as the Douay-Rheims does except in chapters 45 and 46 (Douay 45:23–24 is one verse there; Douay 46:11 is two), and prints 4:3–4 and 65:6–7 as joined verses; `js/text.js` turns the one numbering into the other, so that a place writes the same words in either language.
It has no Book of Ecclesiasticus (Sirach), so the Chinese afterword ends without the two verses that the English one quotes from it.
A reader who wants the Catholic Chinese Bible (思高本) should know that it is under copyright, and may not be put on a web site without the leave of the Studium Biblicum; that is why it is not used here.

**Music.** Nineteen recordings from Wikimedia Commons, each under the licence its maker gave it: public domain, CC0, CC BY 3.0, or CC BY-SA 3.0/4.0.
Titles, performers, licences and source pages are in `data/music.js` and are shown in the game under *Sources and credits*.
The CC BY and CC BY-SA licences require that credit to be kept. The files are unaltered apart from Commons' own conversion to MP3.

To add a recording, put the file in `assets/audio` and add an entry to `data/music.js`; then name it in a book's `music` list or a place's `music` field.

**Maps.** Natural Earth, public domain. The coastline is the modern one. Lesser rivers, hill ranges and names are added by hand. The plan of Jerusalem is a sketch, partly conjecture.

**Fonts.** IM Fell types (Igino Marini) and Libre Caslon Text, SIL Open Font License; the licence texts are in `assets/fonts`.
Chinese is shown in the letters of the reader's own device (a Song face for Scripture and a Kai face for narration where the device has them); no Chinese font is carried with the game.

**The tilted view.** The grass, reeds, trees and standing hills, and the hills and country beyond the edge of the plan of Jerusalem, are ornament: they are set down by rule (`js/scenery.js`) and not from any survey.

## Things a reader should know

- The three-prophet division is the common scholarly view, not a teaching of the Church. The game states this in its preface.
- The placing of oracles on the map, the narration and the notes are the makers' own work and have no ecclesiastical approval.
- The notes on where passages are read at Mass follow the present Roman lectionary and the Roman Gradual.
- The music was chosen by its description and licence. Listen through it before a public showing.
- Phone behaviour was tested in a desktop Chrome that imitates a phone (screen sizes, touch, a strict rule on sound, a processor slowed fourfold). It has not been tried on an actual iPhone or Android phone by the makers.
- The Chinese narration was written for this game and checked by program for its quotations only; it has not been read by a second pair of eyes for style or for Catholic usage.
