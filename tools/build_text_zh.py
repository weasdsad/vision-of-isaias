"""Build the Chinese scripture data from the Chinese Union Version (和合本).

Usage:  python -I -X utf8 tools/build_text_zh.py <usfm_dir> <vpl.txt> <data_dir> [--dump <dir>]

  usfm_dir   the unpacked cmn-cu89s_usfm.zip from eBible.org
             (新标点和合本, simplified script, "神" edition; marked Public Domain)
  vpl.txt    cmn-cu89s_vpl.txt from cmn-cu89s_vpl.zip: the same text flattened by
             eBible.org itself, used here as a cross-check of this reader
  data_dir   the game's data folder; data/isaias.js is read to compare the
             numbering of verses, and data/zh/bible.js is written

Writes  <data_dir>/zh/bible.js   (Isaiah whole, and the chapters of other books
                                  that the narration quotes)

Only the words of the text are kept.  Section headings, cross-references and the
translators' footnotes are dropped.  Words that the translators supplied (printed
with a dotted underline) and proper names (printed with an underline) are kept as
plain words.  The line breaks of the poetry are closed up; nothing else is changed.

--dump writes plain "book c:v text" listings there, for whoever writes the narration.
"""
import json
import os
import re
import sys

ISAIAH = "以赛亚书"

# USFM file code -> (Chinese name, chapters wanted; None = the whole book)
BOOKS = [
    ("ISA", ISAIAH, None),
    ("2KI", "列王纪下", [15, 16, 17, 18, 19, 20, 24, 25]),
    ("2CH", "历代志下", [26, 28, 32, 36]),
    ("EZR", "以斯拉记", [1, 3, 6]),
    ("PSA", "诗篇", [137]),
    ("HAG", "哈该书", [1, 2]),
    ("MAT", "马太福音", [3]),
    ("LUK", "路加福音", [4]),
    ("ACT", "使徒行传", [8]),
    ("REV", "启示录", [4]),
]

# Where the numbering of the Union Version differs from the Douay-Rheims Isaias.
# Douay verse -> (first, last) verse of the Union Version that holds the same words.
# Everywhere else the two are numbered alike.
FROM_DOUAY = {
    "45:24": ("45:23", "45:23"),   # the Vulgate makes two verses of 45:23
    "45:25": ("45:24", "45:24"),
    "45:26": ("45:25", "45:25"),
    "46:11": ("46:11", "46:12"),   # and one verse of 46:11-12
    "46:12": ("46:13", "46:13"),
}
# Chapters whose length differs for that reason: (chapter, Douay verses, Union verses).
EXPECT_LENGTHS = {45: (26, 25), 46: (12, 13)}

# A slip of the electronic text.  The Union Version prints the rare character U+233B4
# (wood beside "not": the stump of a tree) in Isaiah 6:13 and 44:19; in the eBible.org
# files another character, U+2D8D, an Ethiopic letter, stands in its place.  It is set
# right, and listed in the game's credits.  (reference, as in the file, as printed)
ERRATA = [
    ("6:13", "\u6811\u2d8d\u5b50", "\u6811\U000233b4\u5b50"),
    ("44:19", "\u6728\u2d8d\u5b50", "\u6728\U000233b4\u5b50"),
]

LINE_SKIP = re.compile(r"^\\(id|h|toc\d|mt\d?|ms\d?|s\d?|r|d|rem|cl|ide)\b")
NOTE = re.compile(r"\\f\s.*?\\f\*", re.S)
XREF = re.compile(r"\\x\s.*?\\x\*", re.S)
# an opening marker is followed by one plain space, which belongs to the markup; a closing
# marker is followed by text, and the wide space that may stand there (before 神) is text
CHAR_OPEN = re.compile(r"\\\+?(pn|add|qs|nd|wj|bk|k|w|sc|em|it|bd) ?(?![a-z0-9*])")
CHAR_CLOSE = re.compile(r"\\\+?(pn|add|qs|nd|wj|bk|k|w|sc|em|it|bd)\*")
PARA_MARK = re.compile(r"\\(q\d?|p|m|b|pi\d?|li\d?|nb|mi|pc|qc|qr|qm\d?)(?![a-z0-9*]) ?")


def find_usfm(usfm_dir, code):
    for name in sorted(os.listdir(usfm_dir)):
        if name.endswith(".usfm") and name[3:6] == code:
            return os.path.join(usfm_dir, name)
    raise SystemExit("no USFM file for " + code)


def clean(piece, notes, where):
    """Strip the markup from a piece of verse text."""
    for m in NOTE.finditer(piece):
        body = re.sub(r"\\f[a-z]*\*?", " ", m.group(0))
        body = re.sub(r"\\\+?[a-z]+\*?", " ", body)
        notes.append((where, re.sub(r"\s+", " ", body).strip(" -+")))
    piece = NOTE.sub("", piece)
    piece = XREF.sub("", piece)
    piece = CHAR_CLOSE.sub("", piece)
    piece = CHAR_OPEN.sub("", piece)
    piece = PARA_MARK.sub("", piece)
    if "\\" in piece:
        raise SystemExit("unhandled marker at %s: %r" % (where, piece))
    # the text has no spaces of its own except the wide one that this edition sets before 神
    return piece.replace(" ", "").replace("\t", "").replace("\r", "")


def read_book(path, name):
    """-> {chapter: {verse: text}}, joined {"c:v": last verse}, notes"""
    text = open(path, encoding="utf-8-sig").read()
    chapters, joined, notes = {}, {}, []
    c = None
    cur = None            # (chapter, first verse) now being gathered
    buf = []

    def flush():
        nonlocal cur, buf
        if cur is not None:
            raw = "".join(buf)
            chapters[cur[0]][cur[1]] = clean(raw, notes, "%s %d:%d" % (name, cur[0], cur[1]))
        cur, buf = None, []

    for line in text.split("\n"):
        line = line.rstrip("\r")
        m = re.match(r"\\c\s+(\d+)", line)
        if m:
            flush()
            c = int(m.group(1))
            chapters[c] = {}
            continue
        if c is None or LINE_SKIP.match(line):
            continue
        m = re.match(r"\\v\s+(\d+)(?:-(\d+))?\s?(.*)$", line)
        if m:
            flush()
            v = int(m.group(1))
            if m.group(2):
                last = int(m.group(2))
                joined["%d:%d" % (c, v)] = last
                for extra in range(v + 1, last + 1):
                    chapters[c][extra] = ""          # its words stand in the verse before
            cur = (c, v)
            buf = [m.group(3)]
        elif cur is not None:
            buf.append(line)
    flush()
    return chapters, joined, notes


def as_lists(chapters, wanted, name, absent):
    """Verses as lists.  A number that this edition does not print (Acts 8:37, which it
    gives only in a footnote) is kept as an empty place, and reported."""
    out = {}
    for c in sorted(chapters):
        if wanted is not None and c not in wanted:
            continue
        verses = chapters[c]
        n = max(verses)
        for v in range(1, n + 1):
            if v not in verses:
                absent.append("%s %d:%d" % (name, c, v))
        out[c] = [None] + [verses.get(v, "") for v in range(1, n + 1)]
    return out


def read_vpl(path):
    out = {}
    for line in open(path, encoding="utf-8-sig"):
        m = re.match(r"([0-9A-Z]{3}) (\d+):(\d+) (.*)$", line.rstrip("\r\n"))
        if m:
            out[(m.group(1), int(m.group(2)), int(m.group(3)))] = m.group(4)
    return out


def flat(s):
    return re.sub(r"[ \[\]]", "", s)


def main():
    args = sys.argv[1:]
    dump = None
    if "--dump" in args:
        i = args.index("--dump")
        dump = args[i + 1]
        del args[i:i + 2]
    usfm_dir, vpl_path, data_dir = args
    vpl = read_vpl(vpl_path)
    problems = []

    books = {}
    all_notes = []
    absent = []
    for code, name, wanted in BOOKS:
        chapters, joined, notes = read_book(find_usfm(usfm_dir, code), name)
        lists = as_lists(chapters, wanted, name, absent)
        # cross-check every verse kept against eBible's own flattening of the text
        for c, verses in lists.items():
            for v in range(1, len(verses)):
                mine = verses[v]
                theirs = vpl.get((code, c, v))
                if mine == "":
                    if theirs is not None:
                        problems.append("%s %d:%d is joined to the verse before here, but stands alone in the VPL" % (name, c, v))
                    continue
                if theirs is None:
                    problems.append("%s %d:%d is not in the VPL" % (name, c, v))
                elif flat(theirs) != mine and flat(theirs) != mine.lstrip("\u3000"):
                    problems.append("%s %d:%d differs from the VPL:\n      usfm %s\n      vpl  %s" % (name, c, v, mine, flat(theirs)))
                if re.search(r"[A-Za-z0-9\\]", mine):
                    problems.append("%s %d:%d holds Latin letters or figures: %s" % (name, c, v, mine))
        books[name] = {
            "chapters": lists,
            "joined": {k: v for k, v in joined.items() if int(k.split(":")[0]) in lists},
            "notes": [n for n in notes if int(n[0].split(" ")[-1].split(":")[0]) in lists],
        }
        all_notes += books[name]["notes"]

    # ---- Isaiah against the Douay-Rheims numbering
    isa = books[ISAIAH]
    corrections = []
    for ref, typed, printed in ERRATA:
        cc, vv = map(int, ref.split(":"))
        text = isa["chapters"][cc][vv]
        if text.count(typed) != 1:
            problems.append("erratum %s: the words as they stand in the file were found %d times" % (ref, text.count(typed)))
            continue
        isa["chapters"][cc][vv] = text.replace(typed, printed)
        corrections.append({"ref": ref, "typed": typed, "printed": printed})
    for c, verses in isa["chapters"].items():
        for v in range(1, len(verses)):
            if "\u2d8d" in verses[v]:
                problems.append("Isaiah %d:%d still holds the mistaken character" % (c, v))
    src = open(os.path.join(data_dir, "isaias.js"), encoding="utf-8").read()
    dr = json.loads(src[src.index("{", src.index("window.DR.isaias")):src.rindex("}") + 1])["chapters"]
    if len(isa["chapters"]) != 66:
        problems.append("Isaiah has %d chapters" % len(isa["chapters"]))
    total = 0
    for c in range(1, 67):
        a, b = len(dr[c]) - 1, len(isa["chapters"][c]) - 1
        total += b
        want = EXPECT_LENGTHS.get(c, (a, a))
        if (a, b) != want:
            problems.append("Isaiah %d: Douay has %d verses and the Union Version %d; the table of differences does not account for it" % (c, a, b))
    for ref, (first, last) in FROM_DOUAY.items():
        for r in (first, last):
            cc, vv = map(int, r.split(":"))
            if not isa["chapters"][cc][vv]:
                problems.append("the table of differences points at a verse that is not there: " + r)
    gold = sum(len(re.findall("以色列的?圣者", t)) for c in isa["chapters"].values() for t in c[1:] if t)

    chapters_out = [None] + [isa["chapters"][c] for c in range(1, 67)]
    payload = {
        "isaias": {
            "title": ISAIAH,
            "version": "新标点和合本（简体，“神”版）",
            "source": "eBible.org, cmn-cu89s (Public Domain)",
            "chapters": chapters_out,
            "joined": isa["joined"],
            "fromDouay": {k: list(v) for k, v in FROM_DOUAY.items()},
            "corrections": corrections,
            "notesLeftOut": len(isa["notes"]),
        },
        "extra": {},
    }
    for code, name, wanted in BOOKS:
        if name == ISAIAH:
            continue
        b = books[name]
        payload["extra"][name] = {str(c): v for c, v in b["chapters"].items()}
        if b["joined"]:
            payload["extra"][name]["joined"] = b["joined"]

    out_dir = os.path.join(data_dir, "zh")
    os.makedirs(out_dir, exist_ok=True)
    body = json.dumps(payload, ensure_ascii=False, separators=(",", ":"))
    with open(os.path.join(out_dir, "bible.js"), "w", encoding="utf-8", newline="\n") as f:
        f.write("/* Generated by tools/build_text_zh.py from the Chinese Union Version (新标点和合本, eBible.org cmn-cu89s, Public Domain). Do not edit. */\n")
        f.write("window.CU = " + body + ";\n")

    if dump:
        os.makedirs(dump, exist_ok=True)
        with open(os.path.join(dump, "isaiah_cuv.txt"), "w", encoding="utf-8", newline="\n") as f:
            for c in range(1, 67):
                verses = isa["chapters"][c]
                for v in range(1, len(verses)):
                    if verses[v] == "":
                        continue
                    last = isa["joined"].get("%d:%d" % (c, v))
                    f.write("%d:%d%s\t%s\n" % (c, v, "-%d" % last if last else "", verses[v]))
        with open(os.path.join(dump, "extra_cuv.txt"), "w", encoding="utf-8", newline="\n") as f:
            for code, name, wanted in BOOKS:
                if name == ISAIAH:
                    continue
                for c, verses in books[name]["chapters"].items():
                    for v in range(1, len(verses)):
                        if verses[v]:
                            f.write("%s %d:%d\t%s\n" % (name, c, v, verses[v]))
        with open(os.path.join(dump, "notes_cuv.txt"), "w", encoding="utf-8", newline="\n") as f:
            for where, note in all_notes:
                f.write("%s\t%s\n" % (where, note))

    print("Isaiah: 66 chapters, %d verses by number (%d joined pairs)" % (total, len(isa["joined"])))
    print("joined verses:", ", ".join("%s-%d" % (k, v) for k, v in isa["joined"].items()))
    print("the name 以色列(的)圣者 stands %d times" % gold)
    print("slips of the electronic text set right: %d" % len(corrections))
    print("footnotes of the translators left out: %d in Isaiah, %d in all" % (len(isa["notes"]), len(all_notes)))
    for code, name, wanted in BOOKS:
        if name != ISAIAH:
            print("  %s: chapters %s" % (name, ", ".join(str(c) for c in books[name]["chapters"])))
    print("verse numbers that this edition does not print:", ", ".join(absent) or "none")
    if any(a.startswith(ISAIAH) for a in absent):
        problems.append("Isaiah has a verse number without words")
    print("bible.js: %d bytes" % (len(body.encode("utf-8"))))
    if problems:
        print("\nPROBLEMS: %d" % len(problems))
        for p in problems[:60]:
            print("  " + p)
        sys.exit(1)
    print("PROBLEMS: none")


if __name__ == "__main__":
    main()
