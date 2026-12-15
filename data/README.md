# Datos paleogeográficos

`paleocoastlines-70Ma.geojson`, `paleocoastlines-150Ma.geojson` y `paleocoastlines-220Ma.geojson`
contienen las **costas actuales reconstruidas** a 70, 150 y 220 millones de años (EarthByte).

- **Modelo de placas y datos de origen:** EarthByte Group, modelo de Müller et al. (2019),
  *A global plate model including lithospheric deformation along major rifts and orogens since the Triassic*,
  Tectonics, 38, DOI 10.1029/2018TC005462. Ficheros usados: `Coastlines` y `Rotations`
  (`Muller2019-Young2019-Cao2020.rot`) de <https://www.earthbyte.org/webdav/ftp/plate-model-repo/muller2019/>.
- **Licencia de los datos de origen:** EarthByte declara sus conjuntos de datos de GPlates bajo
  Creative Commons Attribution 3.0 (CC BY 3.0). Estos GeoJSON son obras derivadas: se redistribuyen con la
  misma atribución y sin garantía de exactitud.
- **Proceso** (reproducible con `tools/build-paleocoastlines.py`, necesita `pygplates` y `shapely`):
  reconstrucción con pyGPlates (placa ancla 0), división en la línea de fecha, fusión de polígonos solapados
  (con un cierre de rendijas de 0,05°), simplificación Douglas-Peucker de 0,35° y eliminación de islotes
  menores de 0,5 grados².
- **Limitaciones:** es la costa *actual* movida con las placas. No incluye mares epicontinentales
  (por ejemplo el Mar Interior Occidental), cambios del nivel del mar ni la deformación continental
  no modelada. Con una tolerancia de 0,35° el trazado es adecuado para una visión global, no para análisis.

Para regenerar los datos:

```bash
unzip Coastlines.zip -d entrada && unzip Rotations.zip -d entrada
pip install pygplates shapely
python3 tools/build-paleocoastlines.py entrada data
```

## Contorno de respaldo de la geografía actual

`ne-land-110m.geojson` es la capa *Land* 1:110m de [Natural Earth](https://www.naturalearthdata.com/)
(dominio público), con coordenadas redondeadas a 2 decimales. Solo se dibuja si el mapa base
(CARTO/OpenStreetMap) no carga. Se descargó de
<https://github.com/nvkelso/natural-earth-vector/blob/master/geojson/ne_110m_land.geojson>.
