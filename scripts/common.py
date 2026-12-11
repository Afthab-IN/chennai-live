"""Shared settings and helpers for the Chennai, Live data pipeline.

All processing is offline. The site only reads what these scripts write to public/data.
"""
from __future__ import annotations

import gzip
import hashlib
import json
import math
import shutil
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent
RAW = ROOT / "raw"
REPORTS = ROOT / "reports"
OUT = ROOT / "public" / "data"

USER_AGENT = "chennai-live-data-scripts/0.1 (offline preprocessing for a static 3D map)"
OVERPASS_ENDPOINTS = ["https://overpass-api.de/api/interpreter", "https://lz4.overpass-api.de/api/interpreter",
                      "https://z.overpass-api.de/api/interpreter"]

# The model covers OSM's Chennai Metropolitan Area boundary (relation 15027366, about 6,078 km2).
CMA_RELATION = 15027366
CMA_BBOX = dict(south=12.467, west=79.469, north=13.564, east=80.359)
MARGIN_DEG = 0.02  # extra ring read around the boundary so edge features come in whole

# ---------------------------------------------------------------- projection (UTM zone 44N)
# Exact enough (millimetres) for 1 degree either side of the central meridian 81 E.
_A = 6378137.0
_F = 1 / 298.257223563
_E2 = _F * (2 - _F)
_EP2 = _E2 / (1 - _E2)
_K0 = 0.9996
_LON0 = math.radians(81.0)
_E1 = (1 - math.sqrt(1 - _E2)) / (1 + math.sqrt(1 - _E2))


def _meridian_arc(phi):
    e2, e4, e6 = _E2, _E2 ** 2, _E2 ** 3
    return _A * ((1 - e2 / 4 - 3 * e4 / 64 - 5 * e6 / 256) * phi
                 - (3 * e2 / 8 + 3 * e4 / 32 + 45 * e6 / 1024) * np.sin(2 * phi)
                 + (15 * e4 / 256 + 45 * e6 / 1024) * np.sin(4 * phi)
                 - (35 * e6 / 3072) * np.sin(6 * phi))


def utm(lon, lat):
    """lon/lat degrees -> UTM 44N easting, northing (metres). Accepts scalars or arrays."""
    lon = np.asarray(lon, float)
    lat = np.asarray(lat, float)
    phi, lam = np.radians(lat), np.radians(lon)
    s, c = np.sin(phi), np.cos(phi)
    n = _A / np.sqrt(1 - _E2 * s * s)
    t = np.tan(phi) ** 2
    cc = _EP2 * c * c
    a = c * (lam - _LON0)
    m = _meridian_arc(phi)
    x = _K0 * n * (a + (1 - t + cc) * a ** 3 / 6 + (5 - 18 * t + t * t + 72 * cc - 58 * _EP2) * a ** 5 / 120) + 500000.0
    y = _K0 * (m + n * np.tan(phi) * (a * a / 2 + (5 - t + 9 * cc + 4 * cc * cc) * a ** 4 / 24
                                      + (61 - 58 * t + t * t + 600 * cc - 330 * _EP2) * a ** 6 / 720))
    return x, y


def utm_inverse(x, y):
    """UTM 44N easting, northing -> lon/lat degrees."""
    x = np.asarray(x, float) - 500000.0
    y = np.asarray(y, float)
    m = y / _K0
    mu = m / (_A * (1 - _E2 / 4 - 3 * _E2 ** 2 / 64 - 5 * _E2 ** 3 / 256))
    e1 = _E1
    phi1 = (mu + (3 * e1 / 2 - 27 * e1 ** 3 / 32) * np.sin(2 * mu) + (21 * e1 ** 2 / 16 - 55 * e1 ** 4 / 32) * np.sin(4 * mu)
            + (151 * e1 ** 3 / 96) * np.sin(6 * mu) + (1097 * e1 ** 4 / 512) * np.sin(8 * mu))
    s1, c1 = np.sin(phi1), np.cos(phi1)
    n1 = _A / np.sqrt(1 - _E2 * s1 * s1)
    t1 = np.tan(phi1) ** 2
    c1e = _EP2 * c1 * c1
    r1 = _A * (1 - _E2) / (1 - _E2 * s1 * s1) ** 1.5
    d = x / (n1 * _K0)
    lat = phi1 - (n1 * np.tan(phi1) / r1) * (d * d / 2 - (5 + 3 * t1 + 10 * c1e - 4 * c1e * c1e - 9 * _EP2) * d ** 4 / 24
                                              + (61 + 90 * t1 + 298 * c1e + 45 * t1 * t1 - 252 * _EP2 - 3 * c1e * c1e) * d ** 6 / 720)
    lon = _LON0 + (d - (1 + 2 * t1 + c1e) * d ** 3 / 6 + (5 - 2 * c1e + 28 * t1 - 3 * c1e * c1e + 8 * _EP2 + 24 * t1 * t1) * d ** 5 / 120) / c1
    return np.degrees(lon), np.degrees(lat)


# Local model frame: metres from an origin at Chennai Central, x east, z south (three.js), y up.
ORIGIN_LON, ORIGIN_LAT = 80.2757, 13.0827
_E0, _N0 = (float(v) for v in utm(ORIGIN_LON, ORIGIN_LAT))
E0, N0 = round(_E0 / 1000) * 1000, round(_N0 / 1000) * 1000  # snapped so tiles align with whole kilometres


def project(lon, lat):
    """lon/lat -> local (x, z) metres."""
    e, n = utm(lon, lat)
    return e - E0, -(n - N0)


def unproject(x, z):
    e = np.asarray(x, float) + E0
    n = N0 - np.asarray(z, float)
    return utm_inverse(e, n)


# ---------------------------------------------------------------- tiles
TILE = 1000.0  # metres, leaf tile edge


def tile_of(x, z):
    return int(math.floor(x / TILE)), int(math.floor(z / TILE))


def tile_bounds(tx, tz, size=TILE):
    return tx * size, tz * size, (tx + 1) * size, (tz + 1) * size


# ---------------------------------------------------------------- logging + IO
def log(*parts):
    print(time.strftime("%H:%M:%S"), *parts, file=sys.stderr, flush=True)


def write_json(path: Path, obj, compact: bool = False):
    path.parent.mkdir(parents=True, exist_ok=True)
    txt = json.dumps(obj, separators=(",", ":"), ensure_ascii=False) if compact else json.dumps(obj, indent=2, ensure_ascii=False)
    # write then rename, so a page reading the file mid-write never sees half of it
    tmp = path.with_name(path.name + ".tmp")
    tmp.write_text(txt)
    tmp.replace(path)


def _sha(text: str) -> str:
    return hashlib.sha1(text.encode()).hexdigest()[:10]


def overpass(query: str, name: str, max_age_days: float = 30, timeout: int = 400) -> dict:
    """Run an Overpass query with a User-Agent, retries and a cache in raw/overpass/."""
    cache_dir = RAW / "overpass"
    cache_dir.mkdir(parents=True, exist_ok=True)
    key = f"{name}-{_sha(query)}"
    cache = cache_dir / f"{key}.json"
    (cache_dir / f"{key}.overpassql").write_text(query)
    if cache.exists() and (time.time() - cache.stat().st_mtime) < max_age_days * 86400:
        return json.loads(cache.read_text())
    body = urllib.parse.urlencode({"data": query}).encode()
    last = ""
    for attempt in range(7):
        url = OVERPASS_ENDPOINTS[attempt % len(OVERPASS_ENDPOINTS)]
        try:
            req = urllib.request.Request(url, data=body, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=timeout) as r, open(cache.with_suffix(".part"), "wb") as fh:
                shutil.copyfileobj(r, fh, 1 << 20)
            data = json.loads(cache.with_suffix(".part").read_text())
            if "runtime error" in data.get("remark", ""):
                raise RuntimeError(data["remark"])
            cache.with_suffix(".part").replace(cache)
            log(f"overpass {name}: {cache.stat().st_size / 1e6:.1f} MB from {url}")
            return data
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code} from {url}"
            if e.code not in (429, 502, 503, 504):
                break
        except (urllib.error.URLError, TimeoutError, RuntimeError, json.JSONDecodeError, OSError) as e:
            last = f"{type(e).__name__}: {e} from {url}"
        wait = min(240, 20 * 2 ** attempt)
        log(f"overpass {name}: attempt {attempt + 1} failed ({last}); retry in {wait}s")
        time.sleep(wait)
    raise SystemExit(f"Overpass failed for {name}: {last}\nManual fallback: run the query in {cache_dir / (key + '.overpassql')} "
                     f"on overpass-turbo.eu, export raw JSON, save it as {cache}")


def download(url: str, dest: Path, max_bytes: int | None = None, retries: int = 4) -> Path:
    if dest.exists() and dest.stat().st_size > 0:
        return dest
    dest.parent.mkdir(parents=True, exist_ok=True)
    tmp = dest.with_suffix(dest.suffix + ".part")
    last = ""
    for attempt in range(retries):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
            with urllib.request.urlopen(req, timeout=120) as r, open(tmp, "wb") as fh:
                total = 0
                while True:
                    chunk = r.read(1 << 20)
                    if not chunk:
                        break
                    total += len(chunk)
                    if max_bytes and total > max_bytes:
                        raise SystemExit(f"{url} is larger than {max_bytes / 1e6:.0f} MB; stopped")
                    fh.write(chunk)
            tmp.replace(dest)
            return dest
        except urllib.error.HTTPError as e:
            last = f"HTTP {e.code}"
            if e.code in (403, 404):
                break
        except (urllib.error.URLError, TimeoutError, OSError) as e:
            last = f"{type(e).__name__}: {e}"
        time.sleep(5 * (attempt + 1))
    raise SystemExit(f"Download failed: {url} ({last}). Manual fallback: save that URL as {dest}")


def ndjson_writer(path: Path):
    path.parent.mkdir(parents=True, exist_ok=True)
    return gzip.open(path, "wt", encoding="utf-8", compresslevel=3)
