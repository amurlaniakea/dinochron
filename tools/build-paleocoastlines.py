# SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
# SPDX-License-Identifier: AGPL-3.0-or-later
"""Genera data/paleocoastlines-<edad>Ma.geojson a partir del modelo de placas de EarthByte.

Requisitos: pip install pygplates shapely
Entradas (descomprimidas de https://www.earthbyte.org/webdav/ftp/plate-model-repo/muller2019/):
  un fichero .rot y un *Coastlines*.gpmlz en cualquier subcarpeta de <entrada>
Uso: python3 tools/build-paleocoastlines.py <carpeta-de-entrada> [carpeta-de-salida]
"""
import glob
import json
import os
import sys

import pygplates
from shapely.geometry import MultiPolygon, Polygon
from shapely.ops import unary_union
from shapely.validation import make_valid

AGES = (70, 150, 220)
GAP_BUFFER = 0.05      # grados: cierra rendijas entre placas rígidas reconstruidas
SIMPLIFY = 0.35        # grados: tolerancia Douglas-Peucker
MIN_AREA = 0.5         # grados²: descarta islotes
MIN_HOLE_AREA = 1.0    # grados²: descarta lagos/huecos diminutos


def reconstruct(coast, rotations, age):
    out = []
    pygplates.reconstruct(coast, rotations, out, float(age), anchor_plate_id=0)
    wrapper = pygplates.DateLineWrapper()
    polygons = []
    for rfg in out:
        for wrapped in wrapper.wrap(rfg.get_reconstructed_geometry()):
            pts = [(p.get_longitude(), p.get_latitude()) for p in wrapped.get_exterior_points()]
            if len(pts) >= 4:
                polygons.append(pts)
    return polygons


def to_feature_collection(polygons):
    geoms = []
    for pts in polygons:
        poly = Polygon(pts)
        if not poly.is_valid:
            poly = make_valid(poly)
        geoms.append(poly.buffer(GAP_BUFFER))
    merged = unary_union(geoms).buffer(-GAP_BUFFER).simplify(SIMPLIFY, preserve_topology=True)
    parts = list(merged.geoms) if isinstance(merged, MultiPolygon) else [merged]
    features = []
    for g in parts:
        if g.area < MIN_AREA:
            continue
        rings = [g.exterior] + [r for r in g.interiors if Polygon(r).area >= MIN_HOLE_AREA]
        coords = [[[round(x, 2), round(y, 2)] for x, y in r.coords] for r in rings]
        features.append({"type": "Feature", "properties": {}, "geometry": {"type": "Polygon", "coordinates": coords}})
    return {"type": "FeatureCollection", "features": features}


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = sys.argv[1]
    dst = sys.argv[2] if len(sys.argv) > 2 else "data"
    os.makedirs(dst, exist_ok=True)
    rotations = pygplates.RotationModel(glob.glob(os.path.join(src, "**", "*.rot"), recursive=True)[0])
    coast = pygplates.FeatureCollection(glob.glob(os.path.join(src, "**", "*Coastlines*.gpmlz"), recursive=True)[0])
    for age in AGES:
        fc = to_feature_collection(reconstruct(coast, rotations, age))
        path = os.path.join(dst, f"paleocoastlines-{age}Ma.geojson")
        with open(path, "w", encoding="utf-8") as fh:
            json.dump(fc, fh, separators=(",", ":"))
        print(f"{age} Ma: {len(fc['features'])} polígonos, {os.path.getsize(path) // 1024} KB -> {path}")


if __name__ == "__main__":
    main()
