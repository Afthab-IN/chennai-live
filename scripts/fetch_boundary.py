"""The Chennai Metropolitan Area outline (OSM relation 15027366) as GeoJSON.

    .venv/bin/python scripts/fetch_boundary.py

Writes raw/boundary.geojson (lon/lat) and reports its area. Everything else is clipped to it.
"""
from __future__ import annotations

import json

import shapely
from shapely.geometry import LineString, mapping
from shapely.ops import polygonize, unary_union

from common import CMA_RELATION, RAW, log, overpass, project


def main():
    data = overpass(f"[out:json][timeout:180];\nrelation({CMA_RELATION});\nout geom;\n", "cma-boundary", max_age_days=365)
    rel = data["elements"][0]
    outer = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]]) for m in rel["members"]
             if m["type"] == "way" and m.get("role", "outer") != "inner" and m.get("geometry")]
    inner = [LineString([(p["lon"], p["lat"]) for p in m["geometry"]]) for m in rel["members"]
             if m["type"] == "way" and m.get("role") == "inner" and m.get("geometry")]
    poly = unary_union(list(polygonize(unary_union(outer))))
    if inner:
        poly = poly.difference(unary_union(list(polygonize(unary_union(inner)))))
    local = shapely.transform(poly, lambda a: __import__("numpy").column_stack(project(a[:, 0], a[:, 1])))
    out = RAW / "boundary.geojson"
    out.write_text(json.dumps({"type": "Feature", "properties": {"name": rel["tags"].get("name"), "osm": f"relation/{CMA_RELATION}"},
                               "geometry": mapping(poly)}))
    log(f"boundary: {poly.geom_type}, {local.area / 1e6:,.0f} km2, bounds {[round(v, 3) for v in poly.bounds]} -> {out}")


if __name__ == "__main__":
    main()
