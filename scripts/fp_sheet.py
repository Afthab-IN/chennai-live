"""Contact sheet: each listed footprint of a record on Esri imagery. usage: sheet.py <key> <zoom> <tiles_dir> <out> id1 id2 ..."""
import sys, json, math, os, urllib.request
sys.path.insert(0, "/Users/afthab/claude/chennai-live/scripts")
import numpy as np
from PIL import Image, ImageDraw
from common import unproject
key, Z, TD, OUT, ids = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4], sys.argv[5:]
d = json.load(open(f"/Users/afthab/claude/chennai-live/public/data/lm/{key}.json"))
F = {f["id"]: f for f in d["features"]}
def ll(x, z):
    lon, lat = unproject(np.array([x]), np.array([z])); return float(lon[0]), float(lat[0])
def merc(lon, lat):
    n = 2 ** Z; s = math.sin(math.radians(lat))
    return (lon + 180) / 360 * n * 256, (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n * 256
def tile(tx, ty):
    fp = os.path.join(TD, f"{Z}_{tx}_{ty}.jpg")
    if not os.path.exists(fp):
        req = urllib.request.Request(f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{Z}/{ty}/{tx}", headers={"User-Agent": "chennai-live-review/1.0"})
        open(fp, "wb").write(urllib.request.urlopen(req, timeout=30).read())
    return Image.open(fp).convert("RGB")
cells = []
for i, fid in enumerate(ids):
    f = F.get(fid)
    if f is None:
        import duckdb, shapely
        row = duckdb.connect().execute(f"SELECT h, g FROM read_parquet('/Users/afthab/claude/chennai-live/raw/prep/buildings.parquet') WHERE id LIKE '{fid}%' LIMIT 1").fetchone()
        gg = shapely.from_wkb(bytes.fromhex(row[1])); gg = max(gg.geoms, key=lambda q: q.area) if gg.geom_type == "MultiPolygon" else gg
        f = {"bh": round(row[0], 1), "r": list(np.asarray(gg.exterior.coords)[:-1].ravel())}
    r = np.asarray(f["r"]).reshape(-1, 2)
    cx, cz = r.mean(0); half = max(35, (r.max(0) - r.min(0)).max() / 2 + 20)
    (lo0, la0), (lo1, la1) = ll(cx - half, cz + half), ll(cx + half, cz - half)
    px0, py0 = merc(lo0, la1); px1, py1 = merc(lo1, la0)
    tx0, ty0, tx1, ty1 = int(px0 // 256), int(py0 // 256), int(px1 // 256), int(py1 // 256)
    im = Image.new("RGB", ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
    for tx in range(tx0, tx1 + 1):
        for ty in range(ty0, ty1 + 1):
            im.paste(tile(tx, ty), ((tx - tx0) * 256, (ty - ty0) * 256))
    dr = ImageDraw.Draw(im)
    pts = [(merc(*ll(x, z))[0] - tx0 * 256, merc(*ll(x, z))[1] - ty0 * 256) for x, z in list(r) + [r[0]]]
    dr.line(pts, fill=(255, 40, 40), width=2)
    im = im.crop((int(px0 - tx0 * 256), int(py0 - ty0 * 256), int(px1 - tx0 * 256), int(py1 - ty0 * 256))).resize((300, 300))
    ImageDraw.Draw(im).text((6, 6), f"{i+1} {fid[:9]} h{f.get('bh')}", fill=(255, 255, 0))
    cells.append(im)
cols = 3; rows = math.ceil(len(cells) / cols)
sheet = Image.new("RGB", (cols * 300, rows * 300), (0, 0, 0))
for i, c in enumerate(cells): sheet.paste(c, ((i % cols) * 300, (i // cols) * 300))
sheet.save(OUT); print(OUT, sheet.size)
