"""Build the map geometry from Natural Earth (public domain) 1:10m vectors.

Usage:  python -I tools/build_geo.py <natural_earth_dir> <out_dir>

<natural_earth_dir> must hold these GeoJSON files from
https://github.com/nvkelso/natural-earth-vector/tree/master/geojson
    ne_10m_land.geojson
    ne_10m_minor_islands.geojson
    ne_10m_lakes.geojson
    ne_10m_rivers_lake_centerlines.geojson

Writes <out_dir>/geo.js.  Coordinates are stored as integers, thousandths of a
degree, in flat [lon, lat, lon, lat, ...] arrays.

The map shows the ancient Near East, so modern reservoirs and canals are left
out.  The coastline is the modern one.
"""
import json
import sys
from pathlib import Path

sys.stdout.reconfigure(encoding="utf-8")

# The framed map, and a wider box to clip to so that cut edges fall outside it.
FRAME = (25.0, 21.5, 54.5, 40.0)            # west, south, east, north
CLIP = (FRAME[0] - 1.5, FRAME[1] - 1.5, FRAME[2] + 1.5, FRAME[3] + 1.5)

KEEP_LAKES = {"Sea of Galilee", "Dead Sea", "Lake Urmia", "Lake Van", "Lake Tuz",
              "Eğirdir", "Beyşehir", "Great Bitter Lake", "Lake Hammar"}
DROP_RIVERS = {"Suez Canal", "Ismailiya Canal", "Gharraf Canal"}
RIVER_NAMES = {  # Natural Earth name -> the name used on the map
    "Nile": "Nile", "Damietta Branch": "Nile", "Rosetta Branch": "Nile",
    "Euphrates": "Euphrates", "Al Furat": "Euphrates", "Firat": "Euphrates", "Murat": "Euphrates",
    "Shatt al Hillah": "Euphrates", "Hindiyah Channel": "Euphrates", "Atshan": "Euphrates",
    "Shatt al Arab": "Tigris", "Tigris": "Tigris", "Dicle": "Tigris", "Jordan": "Jordan",
}


def clip_ring(ring, box):
    """Sutherland-Hodgman clip of a closed ring against an axis-aligned box."""
    w, s, e, n = box
    edges = (
        (lambda p: p[0] >= w, lambda a, b: (w, a[1] + (b[1] - a[1]) * (w - a[0]) / (b[0] - a[0]))),
        (lambda p: p[0] <= e, lambda a, b: (e, a[1] + (b[1] - a[1]) * (e - a[0]) / (b[0] - a[0]))),
        (lambda p: p[1] >= s, lambda a, b: (a[0] + (b[0] - a[0]) * (s - a[1]) / (b[1] - a[1]), s)),
        (lambda p: p[1] <= n, lambda a, b: (a[0] + (b[0] - a[0]) * (n - a[1]) / (b[1] - a[1]), n)),
    )
    pts = [tuple(p[:2]) for p in ring]
    if pts and pts[0] == pts[-1]:
        pts = pts[:-1]
    for inside, cut in edges:
        if not pts:
            break
        out = []
        prev = pts[-1]
        for cur in pts:
            if inside(cur):
                if not inside(prev):
                    out.append(cut(prev, cur))
                out.append(cur)
            elif inside(prev):
                out.append(cut(prev, cur))
            prev = cur
        pts = out
    return pts


def clip_line(line, box):
    """Split a polyline into the runs that lie inside the box."""
    w, s, e, n = box
    runs, run = [], []
    for p in line:
        if w <= p[0] <= e and s <= p[1] <= n:
            run.append((p[0], p[1]))
        elif run:
            runs.append(run)
            run = []
    if run:
        runs.append(run)
    return [r for r in runs if len(r) > 1]


def simplify(pts, tol):
    """Douglas-Peucker, iterative."""
    if len(pts) < 3:
        return list(pts)
    keep = [False] * len(pts)
    keep[0] = keep[-1] = True
    stack = [(0, len(pts) - 1)]
    while stack:
        a, b = stack.pop()
        ax, ay = pts[a]
        bx, by = pts[b]
        dx, dy = bx - ax, by - ay
        norm = dx * dx + dy * dy
        worst, index = 0.0, -1
        for i in range(a + 1, b):
            px, py = pts[i]
            if norm == 0:
                d = (px - ax) ** 2 + (py - ay) ** 2
            else:
                t = max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / norm))
                d = (px - ax - t * dx) ** 2 + (py - ay - t * dy) ** 2
            if d > worst:
                worst, index = d, i
        if index >= 0 and worst > tol * tol:
            keep[index] = True
            stack.append((a, index))
            stack.append((index, b))
    return [p for p, k in zip(pts, keep) if k]


def simplify_ring(pts, tol):
    if len(pts) < 8:
        return pts
    half = len(pts) // 2
    first = simplify(pts[: half + 1], tol)
    second = simplify(pts[half:] + [pts[0]], tol)
    return first[:-1] + second[:-1]


def flat(pts):
    out = []
    for x, y in pts:
        out.append(round(x * 1000))
        out.append(round(y * 1000))
    return out


def polygons(geometry):
    if geometry["type"] == "Polygon":
        yield geometry["coordinates"]
    elif geometry["type"] == "MultiPolygon":
        yield from geometry["coordinates"]


def lines(geometry):
    if geometry["type"] == "LineString":
        yield geometry["coordinates"]
    elif geometry["type"] == "MultiLineString":
        yield from geometry["coordinates"]


def load(path):
    return json.loads(Path(path).read_text(encoding="utf-8"))["features"]


def main():
    src, out_dir = Path(sys.argv[1]), Path(sys.argv[2])
    points = 0

    land = []
    for name, tol, least in (("ne_10m_land", 0.0015, 4), ("ne_10m_minor_islands", 0.001, 6)):
        for feature in load(src / f"{name}.geojson"):
            for poly in polygons(feature["geometry"]):
                rings = []
                for ring in poly:
                    clipped = clip_ring(ring, CLIP)
                    if len(clipped) < least:
                        continue
                    rings.append(flat(simplify_ring(clipped, tol)))
                if rings:
                    land.append(rings)
                    points += sum(len(r) // 2 for r in rings)
    print("land polygons:", len(land), "points:", points)

    lakes = []
    for feature in load(src / "ne_10m_lakes.geojson"):
        props = feature["properties"]
        if props.get("name") not in KEEP_LAKES:
            continue
        for poly in polygons(feature["geometry"]):
            ring = clip_ring(poly[0], CLIP)
            if len(ring) >= 4:
                lakes.append({"n": props["name"], "p": flat(simplify_ring(ring, 0.001))})
    print("lakes:", [(l["n"], len(l["p"]) // 2) for l in lakes])

    rivers = []
    for feature in load(src / "ne_10m_rivers_lake_centerlines.geojson"):
        props = feature["properties"]
        name = props.get("name") or ""
        if not feature["geometry"] or name in DROP_RIVERS:
            continue
        if name == "Jordan" and props.get("featurecla") == "Lake Centerline":
            continue                      # the stretch that crosses the Sea of Galilee
        for line in lines(feature["geometry"]):
            for run in clip_line(line, CLIP):
                pts = simplify(run, 0.002)
                rivers.append({"n": RIVER_NAMES.get(name, name), "r": int(props.get("scalerank") or 9), "p": flat(pts)})
                points += len(pts)
    print("river runs:", len(rivers), sorted({(r["n"], r["r"]) for r in rivers}, key=lambda t: t[1]))

    payload = {"frame": FRAME, "clip": CLIP, "land": land, "lakes": lakes, "rivers": rivers,
               "source": "Natural Earth 1:10m (public domain), naturalearthdata.com"}
    out_dir.mkdir(parents=True, exist_ok=True)
    target = out_dir / "geo.js"
    target.write_text(
        "/* Generated by tools/build_geo.py from Natural Earth 1:10m data (public domain). Do not edit. */\n"
        "window.GEO = " + json.dumps(payload, ensure_ascii=False, separators=(",", ":")) + ";\n",
        encoding="utf-8",
    )
    print("total points:", points, " wrote", target, target.stat().st_size, "bytes")


if __name__ == "__main__":
    main()
