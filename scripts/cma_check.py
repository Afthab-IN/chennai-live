"""Validation report for Chennai, Live: what the CMA data contains and where every landmark is.

    .venv/bin/python scripts/cma_check.py

Reads the OSM parquet files from osm_extract.py (and buildings/heights when present) and writes
reports/check.json and reports/check.md. Each landmark is found by a name pattern near its known
position, so that, for example, the Mamallapuram and Pulicat lighthouses are not taken for the
Marina one. Exit code 1 if a landmark is missing.
"""
from __future__ import annotations

import json
import math
import re
import sys

import duckdb
import numpy as np
import shapely

from common import RAW, REPORTS, log, project, write_json

# key, title, name pattern, approx lon, lat, search radius (m), reused from Marina, Live
LANDMARKS = [
    ("chepauk_stadium", "MA Chidambaram Stadium", r"chidambaram", 80.2792, 13.0628, 400, True),
    ("lighthouse", "Chennai Lighthouse (Marina)", r"lighthouse|light house|கலங்கரை", 80.2795, 13.0397, 300, True),
    ("lic_building", "LIC Building", r"life insurance|^lic$", 80.2661, 13.0642, 300, True),
    ("chennai_central", "Chennai Central", r"central|சென்ட்ரல்", 80.2757, 13.0827, 400, True),
    ("nehru_stadium", "Jawaharlal Nehru Stadium", r"jawaharlal nehru stadium", 80.2717, 13.0855, 400, True),
    ("marina_beach", "Marina Beach", r"marina", 80.2848, 13.0526, 1500, True),
    ("fort_st_george", "Fort St George", r"fort st\.? ?george|fort saint george", 80.2849, 13.0797, 600, True),
    ("napier_bridge", "Napier Bridge", r"napier", 80.2840, 13.0715, 400, True),
    ("high_court", "Madras High Court", r"high court|block-a main", 80.2880, 13.0870, 500, True),
    ("ripon_building", "Ripon Building", r"ripon", 80.2731, 13.0816, 300, True),
    ("chepauk_palace", "Chepauk Palace", r"chepauk palace", 80.2810, 13.0615, 300, True),
    ("presidency_college", "Presidency College", r"presidency college", 80.2830, 13.0665, 400, True),
    ("senate_house", "Senate House", r"senate house", 80.2836, 13.0670, 300, True),
    ("pwd_building", "PWD building", r"public works department|\bpwd\b", 80.2821, 13.0618, 300, True),
    ("st_marys_church", "St Mary's Church (Fort)", r"st\.? ?mary", 80.2867, 13.0788, 300, True),
    ("kapaleeshwarar_temple", "Kapaleeshwarar Temple", r"kapal", 80.2697, 13.0339, 500, False),
    ("parthasarathy_temple", "Parthasarathy Temple", r"parthasarathy|பார்த்தசாரதி", 80.2765, 13.0537, 500, False),
    ("vadapalani_murugan", "Vadapalani Murugan Temple", r"vadapalani.*(murugan|andavar|temple)|வடபழனி", 80.2121, 13.0520, 700, False),
    ("ashtalakshmi_temple", "Ashtalakshmi Temple", r"ashta ?lakshmi|அஷ்டலட்சுமி", 80.2725, 12.9985, 600, False),
    ("santhome_basilica", "San Thome Basilica", r"san ?thome|santhome|st\.? thomas cathedral", 80.2778, 13.0336, 400, False),
    ("valluvar_kottam", "Valluvar Kottam", r"valluvar kottam|வள்ளுவர் கோட்டம்", 80.2410, 13.0500, 600, False),
    ("egmore_station", "Chennai Egmore station", r"egmore|எழும்பூர்", 80.2612, 13.0780, 500, False),
    ("government_museum", "Government Museum, Egmore", r"government museum|egmore museum|அரசு அருங்காட்சியகம்", 80.2549, 13.0695, 600, False),
    ("anna_centenary_library", "Anna Centenary Library", r"anna centenary library|அண்ணா நூற்றாண்டு", 80.2400, 13.0167, 700, False),
    ("gandhi_mandapam", "Gandhi Mandapam", r"gandhi mandapam|காந்தி மண்டபம்", 80.2380, 13.0090, 800, False),
    ("marina_memorials", "Marina memorials (Anna, MGR, Kalaignar)", r"memorial|samadhi|நினைவிடம்", 80.2846, 13.0636, 600, False),
    ("vivekanandar_illam", "Vivekanandar Illam", r"vivekanand|ice house", 80.2816, 13.0496, 500, False),
    ("karl_schmidt_memorial", "Karl Schmidt Memorial, Elliot's Beach", r"karl schmidt|schmidt memorial", 80.2735, 13.0000, 800, False),
    ("chennai_airport", "Chennai International Airport", r"chennai international airport|chennai airport|meenambakkam", 80.1709, 12.9941, 3000, False),
    ("cmbt", "CMBT Koyambedu", r"cmbt|mofussil|bus terminus|koyambedu", 80.2058, 13.0694, 900, False),
    ("kilambakkam_terminus", "Kilambakkam bus terminus", r"kilambakkam|kalaignar centenary bus|கிளாம்பாக்கம்", 80.0755, 12.8743, 1500, False),
    ("tidel_park", "Tidel Park", r"tidel", 80.2486, 12.9894, 800, False),
    ("phoenix_marketcity", "Phoenix Marketcity", r"phoenix", 80.2167, 12.9916, 900, False),
    ("chennai_port", "Chennai Port", r"chennai port|madras port|port trust", 80.2950, 13.0950, 3000, False),
    ("kamarajar_port", "Kamarajar Port, Ennore", r"kamarajar port|ennore port", 80.3300, 13.2600, 4000, False),
    ("shore_temple", "Shore Temple, Mamallapuram", r"shore temple|கடற்கரைக் கோயில்", 80.1992, 12.6165, 800, False),
    ("pancha_rathas", "Pancha Rathas, Mamallapuram", r"ratha|pancha|five rathas", 80.1897, 12.6081, 800, False),
    ("arjunas_penance", "Arjuna's Penance, Mamallapuram", r"arjuna|descent of the ganges|penance", 80.1925, 12.6174, 800, False),
    ("ekambareswarar_temple", "Ekambareswarar Temple, Kancheepuram", r"ekambar", 79.6995, 12.8476, 1200, False),
    ("kailasanathar_temple", "Kailasanathar Temple, Kancheepuram", r"kailasa", 79.6918, 12.8427, 1500, False),
    ("varadharaja_perumal", "Varadharaja Perumal Temple, Kancheepuram", r"varad", 79.7240, 12.8191, 1500, False),
    ("vedagiriswarar_temple", "Vedagiriswarar Temple, Thirukazhukundram", r"vedagiri|thirukazhukundram|திருக்கழுக்குன்றம்", 80.0601, 12.6106, 1500, False),
]

# Elements checked by hand on 11 Nov 2026 where the name search alone picks the wrong feature
# (a temple pond, a flyover, a school, a water plant). "building" is the block a model replaces
# when the pinned element is a whole campus; "extra" lists further parts of one landmark.
PIN = {
    "lighthouse": dict(osm="w211436935"),
    "chennai_central": dict(osm="w217845073", building="w214739119"),
    "marina_beach": dict(osm="w22902280"),
    "napier_bridge": dict(osm="w28295242", building="w1080629434"),
    "high_court": dict(osm="w34326333", building="w369960494"),
    "presidency_college": dict(osm="r14377740", building="w31900265"),
    "kapaleeshwarar_temple": dict(osm="r21203725"),
    "parthasarathy_temple": dict(osm="r5492630"),
    "vadapalani_murugan": dict(osm="r21203750"),
    "ashtalakshmi_temple": dict(osm="w29047216"),
    "santhome_basilica": dict(osm="w1115403900"),
    "valluvar_kottam": dict(osm="w209535268"),
    "egmore_station": dict(osm="w209558571"),
    "government_museum": dict(osm="w1510447381"),
    "gandhi_mandapam": dict(osm="n312011819"),
    "marina_memorials": dict(osm="w31726931", extra=["w31726933", "w1080616303", "n9904715181"]),
    "cmbt": dict(osm="w31956728"),
    "chennai_port": dict(osm="r2882852"),
    "kamarajar_port": dict(osm="n1184272571"),
    "ekambareswarar_temple": dict(osm="r5476742"),
}

NAME_SQL = "lower(coalesce(json_extract_string(t,'$.name'),'') || ' | ' || coalesce(json_extract_string(t,'$.\"name:en\"'),'') || ' | ' || coalesce(json_extract_string(t,'$.\"name:ta\"'),'') || ' | ' || coalesce(json_extract_string(t,'$.alt_name'),''))"


def main():
    con = duckdb.connect()
    con.execute("SET memory_limit='1000MB'; SET threads=4; INSTALL spatial; LOAD spatial; SET geometry_always_xy = true;")
    # the model's land (prep_land.py): the CMA boundary inland, the real coastline on the sea side
    b = json.loads((RAW / "prep" / "land.geojson").read_text())["geometry"]
    con.execute(f"CREATE TEMP TABLE bnd AS SELECT ST_GeomFromGeoJSON('{json.dumps(b)}') AS geom")
    A, L, P = (str(RAW / "osm" / f"{k}.parquet") for k in ("areas", "lines", "points"))
    q = lambda sql: con.execute(sql).fetchall()

    counts = {}
    # areas inside the boundary (by representative point) with their type
    con.execute(f"""CREATE TEMP TABLE ar AS SELECT id, t, ST_GeomFromHEXWKB(g) AS geom FROM read_parquet('{A}')""")
    con.execute("CREATE TEMP TABLE ari AS SELECT ar.* FROM ar, bnd WHERE ST_Intersects(ST_PointOnSurface(ar.geom), bnd.geom)")
    con.execute(f"""CREATE TEMP TABLE li AS SELECT l.id, l.t, ST_Intersection(ST_GeomFromHEXWKB(l.g), bnd.geom) AS geom
                    FROM read_parquet('{L}') l, bnd WHERE ST_Intersects(ST_GeomFromHEXWKB(l.g), bnd.geom)""")
    con.execute(f"""CREATE TEMP TABLE pt AS SELECT p.id, p.t, ST_Point(p.x, p.y) AS geom FROM read_parquet('{P}') p, bnd
                    WHERE ST_Intersects(ST_Point(p.x, p.y), bnd.geom)""")
    km = lambda where: q(f"SELECT coalesce(sum(ST_Length_Spheroid(geom)) / 1000, 0) FROM li WHERE {where}")[0][0]
    km2 = lambda where: q(f"SELECT coalesce(sum(ST_Area_Spheroid(geom)) / 1e6, 0) FROM ari WHERE {where}")[0][0]
    cnt_a = lambda where: q(f"SELECT count(*) FROM ari WHERE {where}")[0][0]
    cnt_p = lambda where: q(f"SELECT count(*) FROM pt WHERE {where}")[0][0]
    J = lambda k: f"json_extract_string(t,'$.\"{k}\"')"
    counts["OSM buildings"] = cnt_a(f"{J('building')} IS NOT NULL")
    counts["OSM buildings with levels"] = cnt_a(f"{J('building')} IS NOT NULL AND {J('building:levels')} IS NOT NULL")
    counts["OSM buildings with height"] = cnt_a(f"{J('building')} IS NOT NULL AND {J('height')} IS NOT NULL")
    for label, cls in (("motorways and trunks", "('motorway','trunk','motorway_link','trunk_link')"),
                       ("primary and secondary", "('primary','secondary','primary_link','secondary_link')"),
                       ("tertiary and residential", "('tertiary','tertiary_link','residential','unclassified','living_street')"),
                       ("service and tracks", "('service','track')"), ("paths and footways", "('footway','path','pedestrian','cycleway','steps')")):
        counts[f"roads km: {label}"] = round(km(f"{J('highway')} IN {cls}"), 0)
    counts["road km on bridges (flyovers)"] = round(km(f"{J('highway')} IS NOT NULL AND {J('bridge')} IS NOT NULL"), 1)
    counts["rail km (rail)"] = round(km(f"{J('railway')} = 'rail'"), 0)
    counts["rail km (metro, subway or light rail)"] = round(km(f"{J('railway')} IN ('subway','light_rail')"), 0)
    counts["rail km under construction"] = round(km(f"{J('railway')} = 'construction'"), 0)
    counts["railway stations"] = cnt_p(f"{J('railway')} = 'station'") + cnt_a(f"{J('railway')} = 'station'")
    counts["water area km2"] = round(km2(f"{J('natural')} = 'water' OR {J('water')} IS NOT NULL OR {J('waterway')} = 'riverbank'"), 1)
    counts["parks and gardens km2"] = round(km2(f"{J('leisure')} IN ('park','garden')"), 1)
    counts["forest and wood km2"] = round(km2(f"{J('landuse')} = 'forest' OR {J('natural')} = 'wood'"), 1)
    counts["farmland km2"] = round(km2(f"{J('landuse')} IN ('farmland','orchard','meadow')"), 1)
    counts["beach km2"] = round(km2(f"{J('natural')} = 'beach'"), 2)
    counts["temples, churches and mosques (mapped)"] = cnt_p(f"{J('amenity')} = 'place_of_worship'") + cnt_a(f"{J('amenity')} = 'place_of_worship'")
    counts["schools and colleges"] = cnt_p(f"{J('amenity')} IN ('school','college','university')") + cnt_a(f"{J('amenity')} IN ('school','college','university')")
    counts["hospitals and clinics"] = cnt_p(f"{J('amenity')} IN ('hospital','clinic')") + cnt_a(f"{J('amenity')} IN ('hospital','clinic')")
    counts["trees (mapped)"] = cnt_p(f"{J('natural')} = 'tree'")
    counts["street lamps (mapped)"] = cnt_p(f"{J('highway')} = 'street_lamp'")
    counts["traffic signals (mapped)"] = cnt_p(f"{J('highway')} = 'traffic_signals'")
    counts["bus stops (mapped)"] = cnt_p(f"{J('highway')} = 'bus_stop'")
    counts["named places (points and areas)"] = cnt_p(f"{J('name')} IS NOT NULL") + cnt_a(f"{J('name')} IS NOT NULL")
    for p in ("city", "town", "suburb", "neighbourhood", "village", "hamlet"):
        counts[f"place={p}"] = cnt_p(f"{J('place')} = '{p}'")
    bpq = RAW / "buildings.parquet"
    if bpq.exists():
        for src, n in q(f"SELECT src, count(*) FROM read_parquet('{bpq}') GROUP BY 1 ORDER BY 2 DESC"):
            counts[f"merged buildings: {src}"] = n
    hpq = RAW / "heights_2p5d.parquet"
    if hpq.exists():
        counts["buildings with a Google 2.5D height"] = q(f"SELECT count(*) FROM read_parquet('{hpq}') WHERE n >= 3")[0][0]

    # landmarks
    def describe(oid, t, wkt, table, x0, z0):
        g = shapely.from_wkt(wkt)
        c = g.representative_point() if g.geom_type in ("Polygon", "MultiPolygon") else g.interpolate(0.5, normalized=True) if "Line" in g.geom_type else g
        cx, cz = project(c.x, c.y)
        tags = json.loads(t)
        area = 0.0
        if g.geom_type in ("Polygon", "MultiPolygon"):
            area = shapely.transform(g, lambda a: np.column_stack(project(a[:, 0], a[:, 1]))).area
        return dict(id=oid, name=tags.get("name:en", tags.get("name", "")), name_ta=tags.get("name:ta", ""),
                    d=round(math.hypot(float(cx) - float(x0), float(cz) - float(z0))), area=round(area), kind=table,
                    lon=round(c.x, 6), lat=round(c.y, 6), tags={k: v for k, v in tags.items() if not k.startswith("name")},
                    names=" | ".join(v for k, v in tags.items() if k == "name" or k.startswith("name:") or k == "alt_name").lower())

    def by_id(oid, x0, z0):
        for table in ("ari", "pt", "li"):
            rows = q(f"SELECT id, t, ST_AsText(geom) FROM {table} WHERE id = '{oid}'")
            if rows:
                return describe(*rows[0], table, x0, z0)
        return None

    results, missing, warnings = [], [], []
    for key, title, pat, lon, lat, radius, reused in LANDMARKS:
        x0, z0 = project(lon, lat)
        deg = radius / 100000.0 + 0.005
        bbox = f"ST_XMin(geom) <= {lon + deg} AND ST_XMax(geom) >= {lon - deg} AND ST_YMin(geom) <= {lat + deg} AND ST_YMax(geom) >= {lat - deg}"
        cands = []
        for table in ("ari", "pt", "li"):
            for oid, t, wkt in q(f"SELECT id, t, ST_AsText(geom) FROM {table} WHERE {bbox} AND regexp_matches({NAME_SQL}, '{pat}')"):
                c = describe(oid, t, wkt, table, x0, z0)
                if c["d"] <= radius:
                    cands.append(c)
        cands.sort(key=lambda c: (c["kind"] != "ari", -min(c["area"], 2e6), c["d"]))
        pin = PIN.get(key)
        best = by_id(pin["osm"], x0, z0) if pin else (cands[0] if cands else None)
        row = dict(key=key, title=title, reused=reused, found=bool(best), candidates=len(cands), pinned=bool(pin))
        if best:
            row.update(osm=best["id"], name=best["name"], name_ta=best["name_ta"], distance_m=best["d"], area_m2=best["area"],
                       kind={"ari": "area", "pt": "point", "li": "line"}[best["kind"]], lon=best["lon"], lat=best["lat"], tags=best["tags"])
            if not re.search(pat, best["names"]):
                warnings.append(f"{key}: {best['id']} name '{best['name']}' does not match /{pat}/")
            if best["d"] > radius:
                warnings.append(f"{key}: {best['id']} is {best['d']} m from the expected spot (radius {radius} m)")
            for part in ("building",):
                if pin and pin.get(part):
                    b = by_id(pin[part], x0, z0)
                    row[part] = pin[part] if b else None
                    if not b:
                        warnings.append(f"{key}: {part} {pin[part]} not in the extract")
            if pin and pin.get("extra"):
                row["extra"] = []
                for e in pin["extra"]:
                    b = by_id(e, x0, z0)
                    if b:
                        row["extra"].append(dict(osm=e, name=b["name"], kind={"ari": "area", "pt": "point", "li": "line"}[b["kind"]], distance_m=b["d"]))
                    else:
                        warnings.append(f"{key}: extra {e} not in the extract")
        else:
            missing.append(title)
        row["alternatives"] = [dict(osm=c["id"], name=c["name"], d=c["d"]) for c in cands[:5] if not best or c["id"] != best["id"]]
        results.append(row)
    report = dict(counts=counts, landmarks=results, missing=missing, warnings=warnings)
    write_json(REPORTS / "check.json", report)
    md = ["# Chennai, Live: data check", "", "Inside the model's land: OSM's Chennai Metropolitan Area boundary (relation 15027366) inland, "
          "cut at OSM's coastline on the sea side (6,078 km2).", "",
          "## Counts", "", "| What | Count |", "|---|---:|"] + [f"| {k} | {v:,} |" for k, v in counts.items()]
    md += ["", "## Landmarks", "", "| Landmark | Found | OSM | Name in OSM | Kind | Distance (m) |", "|---|---|---|---|---|---:|"]
    for r in results:
        md.append(f"| {r['title']}{' (reused)' if r['reused'] else ''} | {'yes' if r['found'] else 'NO'} | {r.get('osm', '')} | "
                  f"{r.get('name', '')} | {r.get('kind', '')} | {r.get('distance_m', '')} |")
    md += ["", "Missing: " + (", ".join(missing) if missing else "none"), ""]
    if warnings:
        md += ["Warnings:", ""] + [f"- {w}" for w in warnings] + [""]
    (REPORTS / "check.md").write_text("\n".join(md))
    for r in results:
        log(f"{'ok ' if r['found'] else 'XX '}{r['key']:24s} {r.get('osm', '')} {r.get('name', '')[:40]} {r.get('distance_m', '')}m ({r['candidates']} candidates)")
    for w in warnings:
        log("WARNING " + w)
    log("counts: " + json.dumps(counts))
    return 1 if missing else 0


if __name__ == "__main__":
    sys.exit(main())
