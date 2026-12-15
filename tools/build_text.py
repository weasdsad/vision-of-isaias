"""Build the scripture data files from the Project Gutenberg Douay-Rheims text.

Usage:  python -I tools/build_text.py <pg8300.txt> <pg8327.txt> <out_dir>

  pg8300.txt  The Bible, Douay-Rheims, Complete (Challoner revision), eBook #8300
  pg8327.txt  The Bible, Douay-Rheims, Book 27: Isaias, eBook #8327 (cross-check)

Writes  <out_dir>/isaias.js  (all 66 chapters, verse text only)
        <out_dir>/extra.js   (the handful of chapters from other books that
                              the narration quotes)

Only the verse text is kept.  Challoner's chapter summaries and footnotes are
recognised and dropped, so that the game shows the biblical text alone.
"""
import json
import re
import sys
from pathlib import Path

HEADING = re.compile(r"^(.+?) Chapter (\d+)$")
VERSE = re.compile(r"^(\d+):(\d+)\.\s+(.*)$", re.S)

# Chapters of other books that the game quotes from.
EXTRA = {
    "4 Kings": [15, 16, 17, 18, 19, 20, 24, 25],
    "2 Paralipomenon": [26, 28, 32, 36],
    "1 Esdras": [1, 3, 6],
    "Psalms": [136],
    "Ecclesiasticus": [48],
    "Aggeus": [1, 2],
    "Luke": [4],
    "Acts": [8],
    "Matthew": [3],
    "Apocalypse": [4],
}


# Slips of transcription in the Gutenberg text of Isaias.
#
# The Gutenberg text was typed by hand; a second electronic text of the same Bible
# (the 1899 Baltimore edition, as served by drbo.org and bible-api.com, which was
# made by optical recognition and has faults of its own) was compared with it verse
# by verse, and the Latin Vulgate was consulted where the two differ.
#
# ERRATA are the plain slips of the typist, and only these are set right: a word
# misspelt or cut short, a stray letter or comma, a word so mistyped that the
# sentence cannot be read as it stands.  Nothing is added to the text.
# (reference, words as typed, words as printed)
ERRATA = [
    ("1:1", "the Son of Amos", "the son of Amos"),
    ("5:25", "the mountains were troubles,", "the mountains were troubled,"),
    ("8:3", "Make hast to take", "Make haste to take"),
    ("11:8", "play on other hole", "play on the hole"),
    ("12:3", "Thou shall draw", "You shall draw"),                                     # haurietis
    ("25:1", "I will exalt O thee", "I will exalt thee"),
    ("29:4", "thou shall speak", "thou shalt speak"),
    ("32:16", "An judgment", "And judgment"),
    ("37:4", "lift up by prayer", "lift up thy prayer"),
    ("38:1", "the prophet cane unto him", "the prophet came unto him"),
    ("40:30", "You shall faint", "Youths shall faint"),                                # deficient pueri
    ("43:13", "out of my hind", "out of my hand"),
    ("47:10", "Thy wisdom, and, thy knowledge", "Thy wisdom, and thy knowledge"),
    ("53:1", "Who a hath believed", "Who hath believed"),
    ("57:10", "thou has found life", "thou hast found life"),
    ("61:5", "your husbandman,", "your husbandmen,"),                                  # agricolae
]

# LEFT_AS_TYPED are the other places where the Gutenberg text differs from the
# printed edition: a small word wanting, or one word standing for another, where
# the sentence can still be read.  To judge between the two is to edit the text,
# so here the Gutenberg text is kept exactly as it stands.  The list is recorded
# so that the difference is known; moving a line up into ERRATA applies it.
# (reference, words as typed, words as printed)
LEFT_AS_TYPED = [
    ("3:1", "the sovereign Lord of hosts", "the sovereign the Lord of hosts"),        # Dominator Dominus exercituum
    ("5:11", "to drink in the evening", "to drink till the evening"),                  # usque ad vesperam
    ("5:25", "For after this his anger", "For all this his anger"),                    # in his omnibus
    ("7:25", "And as for the hills", "And as for all the hills"),                      # et omnes montes
    ("11:4", "reprove with equity the meek", "reprove with equity for the meek"),      # pro mansuetis
    ("11:14", "Edom, till Moab", "Edom, and Moab"),                                    # Idumaea et Moab
    ("13:16", "Their inhabitants shall be dashed", "Their infants shall be dashed"),   # infantes eorum
    ("23:16", "the city, harlot that", "the city, thou harlot that"),
    ("24:7", "all the merry have sighed", "all the merryhearted have sighed"),         # qui laetabantur corde
    ("26:14", "therefore hast visited", "therefore hast thou visited"),
    ("28:1", "the glory his joy", "the glory of his joy"),
    ("28:4", "the fading tower", "the fading flower"),                                 # flos decidens
    ("28:4", "as soon he taketh", "as soon as he taketh"),
    ("28:10", "expect, expect again; a little there", "expect, expect again; expect, expect again: a little there"),
    ("28:13", "expect, expect again; a little there", "expect, expect again; expect, expect again: a little there"),
    ("29:4", "and out of the earth thy speech shall mutter", "and out of the ground thy speech shall mutter"),  # de humo
    ("30:9", "and lying children that will", "and lying children, children that will"),  # filii mendaces, filii nolentes
    ("30:17", "the mast of ship", "the mast of a ship"),
    ("30:29", "as where one goeth", "as when one goeth"),
    ("33:18", "he that pondered the words", "he that pondereth the words"),            # ponderans
    ("37:16", "Lord of hosts, God of Israel who sitteth", "O Lord of hosts, God of Israel who sittest"),
    ("38:19", "shall make the truth known", "shall make thy truth known"),             # veritatem tuam
    ("44:24", "that established the earth", "that establish the earth"),               # stabiliens terram
    ("51:12", "I myself will comfort you", "I, I myself will comfort you"),            # ego, ego ipse
    ("51:20", "all the ways, and the wild ox", "all the ways, as the wild ox"),        # sicut oryx
    ("58:12", "raise up the foundation of generation", "raise up the foundations of generation"),  # fundamenta
    ("59:12", "are with us, and have known", "are with us, and we have known"),        # cognovimus
    ("66:17", "were sanctified, thought themselves", "were sanctified, and thought themselves"),  # et mundos se putabant
]


def correct(isa):
    problems = []
    for ref, old, new in ERRATA:
        c, v = (int(x) for x in ref.split(":"))
        text = isa[c][v]
        if text.count(old) != 1:
            problems.append(f"erratum {ref}: {old!r} found {text.count(old)} times")
            continue
        isa[c][v] = text.replace(old, new)
    for ref, old, new in LEFT_AS_TYPED:          # recorded only: check that the record is true
        c, v = (int(x) for x in ref.split(":"))
        if isa[c][v].count(old) != 1:
            problems.append(f"left as typed {ref}: {old!r} found {isa[c][v].count(old)} times")
    return problems


def body(text):
    start = text.index("*** START OF")
    start = text.index("\n", start) + 1
    end = text.index("*** END OF")
    return text[start:end]


def paragraphs(text):
    text = text.replace("\r\n", "\n")
    for block in re.split(r"\n\s*\n", text):
        block = block.strip("\n")
        if block.strip():
            yield " ".join(line.strip() for line in block.split("\n")).strip()


def parse(path):
    """Return {book: {chapter: {verse: text}}} and a list of dropped notes."""
    books, notes = {}, []
    book = chapter = None
    last = None
    for para in paragraphs(body(Path(path).read_text(encoding="utf-8-sig"))):
        m = HEADING.match(para)
        if m and len(para) < 60:
            book, chapter = m.group(1), int(m.group(2))
            books.setdefault(book, {})[chapter] = {}
            last = None
            continue
        if book is None:
            continue
        m = VERSE.match(para)
        if m and int(m.group(1)) == chapter:
            verse = int(m.group(2))
            books[book][chapter][verse] = re.sub(r"\s+", " ", m.group(3)).strip()
            last = verse
        else:
            notes.append((book, chapter, last, para))
    return books, notes


def check(book):
    problems = []
    for ch in sorted(book):
        nums = sorted(book[ch])
        if nums != list(range(1, len(nums) + 1)):
            problems.append(f"chapter {ch}: verse numbers not 1..n -> {nums[:5]}...{nums[-3:]}")
    if sorted(book) != list(range(1, len(book) + 1)):
        problems.append("chapter numbers not 1..n")
    return problems


def as_arrays(book):
    """chapters[c][v] with index 0 unused, so that references read naturally."""
    out = [None]
    for ch in range(1, len(book) + 1):
        out.append([None] + [book[ch][v] for v in range(1, len(book[ch]) + 1)])
    return out


def main():
    complete, single, out_dir = sys.argv[1], sys.argv[2], Path(sys.argv[3])
    books, notes = parse(complete)
    isa = books["Isaias"]

    problems = check(isa)
    single_books, _ = parse(single)
    isa2 = single_books["Isaias"]
    diffs = [(c, v) for c in isa for v in isa[c] if isa2.get(c, {}).get(v) != isa[c][v]]
    if len(isa2) != len(isa):
        problems.append("the two Gutenberg files disagree on the number of chapters")
    if diffs:
        problems.append(f"the two Gutenberg files differ in {len(diffs)} verses, e.g. {diffs[:5]}")

    diffs = [d for d in diffs if d != (29, 1)]      # a missing colon in the single-book file; known
    if diffs:
        problems = [p for p in problems if "differ in" not in p]
        problems.append(f"the two Gutenberg files differ in {len(diffs)} verses, e.g. {diffs[:5]}")
    else:
        problems = [p for p in problems if "differ in" not in p]
    problems += correct(isa)

    counts = [len(isa[c]) for c in sorted(isa)]
    print("chapters:", len(isa), " verses:", sum(counts))
    print("verses per chapter:", counts)
    isa_notes = [n for n in notes if n[0] == "Isaias"]
    print("non-verse paragraphs dropped in Isaias (summaries and notes):", len(isa_notes))
    if "--notes" in sys.argv:
        for _, ch, last, para in isa_notes:
            print(f"   [{ch}:{last}] {para[:88]}")
    print("slips of transcription corrected:", len(ERRATA))
    print("differences from the printed edition left as typed:", len(LEFT_AS_TYPED))
    print("PROBLEMS:", problems or "none")

    out_dir.mkdir(parents=True, exist_ok=True)
    payload = {
        "title": "The Prophecy of Isaias",
        "version": "Douay-Rheims Bible, Challoner revision (1749-1752)",
        "source": "Project Gutenberg eBook #8300",
        "corrections": [{"ref": r, "typed": o, "printed": n} for r, o, n in ERRATA],
        "left": [{"ref": r, "typed": o, "printed": n} for r, o, n in LEFT_AS_TYPED],
        "chapters": as_arrays(isa),
    }
    (out_dir / "isaias.js").write_text(
        "/* Generated by tools/build_text.py from Project Gutenberg eBook #8300. Do not edit. */\n"
        "window.DR = window.DR || {};\nwindow.DR.isaias = "
        + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )

    extra = {}
    for name, chapters in EXTRA.items():
        if name not in books:
            print("MISSING BOOK:", name, "- have e.g.", [b for b in books if name.split()[-1][:4] in b])
            continue
        extra[name] = {}
        for ch in chapters:
            if ch not in books[name]:
                print("MISSING CHAPTER:", name, ch)
                continue
            extra[name][str(ch)] = [None] + [books[name][ch][v] for v in sorted(books[name][ch])]
    (out_dir / "extra.js").write_text(
        "/* Generated by tools/build_text.py from Project Gutenberg eBook #8300. Do not edit. */\n"
        "window.DR = window.DR || {};\nwindow.DR.extra = "
        + json.dumps(extra, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print("books in the complete file:", len(books))
    print("wrote", out_dir / "isaias.js", (out_dir / "isaias.js").stat().st_size, "bytes")
    print("wrote", out_dir / "extra.js", (out_dir / "extra.js").stat().st_size, "bytes")


if __name__ == "__main__":
    main()
