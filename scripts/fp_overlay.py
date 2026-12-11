"""Overlay a site's wall-dropped satellite footprints (red), record footprints (yellow) and OSM buildings (cyan)
on Esri World Imagery. usage: overlay.py <key> <zoom> <tiles_dir> <out_png>"""
import sys, json, math, os, urllib.request
sys.path.insert(0, "/Users/afthab/claude/chennai-live/scripts")
import numpy as np, shapely, duckdb
from PIL import Image, ImageDraw
from common import unproject
key, Z, TD, OUT = sys.argv[1], int(sys.argv[2]), sys.argv[3], sys.argv[4]
base = "/Users/afthab/claude/chennai-live/public/data/"
idx = {l["key"]: l for l in json.load(open(base + "index.json"))["landmarks"]}
l = idx[key]; d = json.load(open(base + "lm/" + key + ".json"))
soft = ("park","religious","area","construction","port","enclosure","wood","pool","track","pitch")
site = shapely.Polygon(np.asarray(l["ring"]).reshape(-1, 2)).buffer(0)
F = d["features"]
R = lambda f: shapely.Polygon(np.asarray(f["r"]).reshape(-1, 2)).buffer(0)
U1 = shapely.union_all([R(f) for f in F if f.get("r") and f["k"] not in soft])
U2 = shapely.union_all([R(f) for f in F if f.get("r") and f["k"] not in soft and f["k"] not in ("wall", "fence")])
x0, z0, x1, z1 = site.bounds
con = duckdb.connect()
rows = con.execute(f"SELECT id, h, x, z, g FROM read_parquet('/Users/afthab/claude/chennai-live/raw/prep/buildings.parquet') WHERE fs<>0 AND x BETWEEN {x0} AND {x1} AND z BETWEEN {z0} AND {z1}").fetchall()
gain = []
for oid, h, x, z, g in rows:
    if not site.contains(shapely.Point(x, z)): continue
    fg = shapely.from_wkb(bytes.fromhex(g))
    if fg.geom_type == "MultiPolygon": fg = max(fg.geoms, key=lambda q: q.area)
    if fg.intersection(U1).area > 0.5 * fg.area and not fg.intersection(U2).area > 0.5 * fg.area:
        gain.append((oid, h, fg))
print(key, "gain", len(gain))
json.dump([(o, round(h, 1), [round(v, 1) for v in np.asarray(g.exterior.coords)[:-1].ravel()]) for o, h, g in gain], open(OUT.replace(".png", ".json"), "w"))
def ll(x, z):
    lon, lat = unproject(np.array([x]), np.array([z])); return float(lon[0]), float(lat[0])
def merc(lon, lat):
    n = 2 ** Z; s = math.sin(math.radians(lat))
    return (lon + 180) / 360 * n * 256, (0.5 - math.log((1 + s) / (1 - s)) / (4 * math.pi)) * n * 256
geoms = [g for _, _, g in gain] or [site]
bx0, bz0, bx1, bz1 = shapely.union_all(geoms).bounds
pad = 40
(lo0, la0), (lo1, la1) = ll(bx0 - pad, bz1 + pad), ll(bx1 + pad, bz0 - pad)
px0, py0 = merc(lo0, la1); px1, py1 = merc(lo1, la0)
tx0, ty0, tx1, ty1 = int(px0 // 256), int(py0 // 256), int(px1 // 256), int(py1 // 256)
img = Image.new("RGB", ((tx1 - tx0 + 1) * 256, (ty1 - ty0 + 1) * 256))
for tx in range(tx0, tx1 + 1):
    for ty in range(ty0, ty1 + 1):
        fp = os.path.join(TD, f"{Z}_{tx}_{ty}.jpg")
        if not os.path.exists(fp):
            req = urllib.request.Request(f"https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{Z}/{ty}/{tx}", headers={"User-Agent": "chennai-live-review/1.0"})
            open(fp, "wb").write(urllib.request.urlopen(req, timeout=30).read())
        img.paste(Image.open(fp).convert("RGB"), ((tx - tx0) * 256, (ty - ty0) * 256))
dr = ImageDraw.Draw(img)
def poly(g, col, w):
    pts = []
    for x, z in np.asarray(g.exterior.coords):
        px, py = merc(*ll(x, z)); pts.append((px - tx0 * 256, py - ty0 * 256))
    dr.line(pts, fill=col, width=w)
for f in F:
    if f.get("r") and f["k"] in ("building",): poly(R(f), (0, 230, 255), 1)
    if f.get("r") and f["k"] == "footprint": poly(R(f), (255, 220, 0), 1)
for _, _, g in gain: poly(g, (255, 30, 30), 2)
poly(site, (255, 255, 255), 1)
cx0, cy0 = merc(lo0, la1); cx1, cy1 = merc(lo1, la0)
img = img.crop((int(cx0 - tx0 * 256), int(cy0 - ty0 * 256), int(cx1 - tx0 * 256), int(cy1 - ty0 * 256)))
img.save(OUT); print(OUT, img.size)
