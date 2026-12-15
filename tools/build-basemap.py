# SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Genera data/basemap.json (tierra, lagos y fronteras) a partir de Natural Earth 1:50m.

Requisitos: pip install shapely
Entradas (dominio público, https://github.com/nvkelso/natural-earth-vector/tree/master/geojson):
  ne_50m_land.geojson, ne_50m_admin_0_boundary_lines_land.geojson, ne_50m_lakes.geojson
Uso: python3 tools/build-basemap.py <carpeta-con-los-geojson> [salida=data/basemap.json]
"""
import json
import os
import sys

from shapely.geometry import MultiLineString, MultiPolygon, Polygon, shape

TOLERANCE = 0.03       # grados (~3 km): simplificación Douglas-Peucker
MIN_LAND_AREA = 0.02   # grados²: descarta islotes minúsculos
MIN_LAKE_AREA = 0.8    # grados²: solo los grandes lagos
MIN_LINE_LENGTH = 0.2  # grados


def pt(c):
    return [round(c[0], 2), round(c[1], 2)]


def polygons(path, min_area):
    features = []
    for f in json.load(open(path, encoding="utf-8"))["features"]:
        geom = shape(f["geometry"])
        for part in (geom.geoms if isinstance(geom, MultiPolygon) else [geom]):
            part = part.simplify(TOLERANCE, preserve_topology=True)
            if part.is_empty or part.area < min_area:
                continue
            for sub in (part.geoms if isinstance(part, MultiPolygon) else [part]):
                rings = [sub.exterior] + [r for r in sub.interiors if Polygon(r).area >= min_area]
                features.append({"type": "Feature", "properties": {},
                                 "geometry": {"type": "Polygon", "coordinates": [[pt(c) for c in r.coords] for r in rings]}})
    return {"type": "FeatureCollection", "features": features}


def lines(path):
    features = []
    for f in json.load(open(path, encoding="utf-8"))["features"]:
        geom = shape(f["geometry"]).simplify(TOLERANCE, preserve_topology=True)
        for part in (geom.geoms if isinstance(geom, MultiLineString) else [geom]):
            if part.is_empty or part.length < MIN_LINE_LENGTH:
                continue
            features.append({"type": "Feature", "properties": {},
                             "geometry": {"type": "LineString", "coordinates": [pt(c) for c in part.coords]}})
    return {"type": "FeatureCollection", "features": features}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else "data/basemap.json"
    out = {
        "land": polygons(os.path.join(src, "ne_50m_land.geojson"), MIN_LAND_AREA),
        "borders": lines(os.path.join(src, "ne_50m_admin_0_boundary_lines_land.geojson")),
        "lakes": polygons(os.path.join(src, "ne_50m_lakes.geojson"), MIN_LAKE_AREA),
    }
    os.makedirs(os.path.dirname(dst) or ".", exist_ok=True)
    with open(dst, "w", encoding="utf-8") as fh:
        json.dump(out, fh, separators=(",", ":"))
    print(f"{dst}: {os.path.getsize(dst) // 1024} KB — "
          f"{len(out['land']['features'])} polígonos de tierra, {len(out['borders']['features'])} fronteras, "
          f"{len(out['lakes']['features'])} lagos")


if __name__ == "__main__":
    main()
