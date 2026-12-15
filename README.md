# DinoChron – Portal Interactivo de Paleontología

Portal educativo interactivo de paleontología con visualización 3D (**Three.js r128** + `OrbitControls`), cronología y gráficas (**Chart.js 4.4.1**), y mapamundi de yacimientos y paleogeografía (**Leaflet 1.9.4** + capas vectoriales continentales).

- **Sitio en vivo (GitHub Pages):** https://amurlaniakea.github.io/dinochron/
- **Repositorio:** https://github.com/amurlaniakea/dinochron

## Vista previa en GitHub Pages

![Captura de DinoChron en GitHub Pages](docs/dinochron-pages.png)

## Módulos y características

- **Laboratorio 3D (8 especímenes):** *Tyrannosaurus rex* (`trex`), *Triceratops horridus* (`triceratops`), *Spinosaurus aegyptiacus* (`spinosaurus`), *Stegosaurus stenops* (`stegosaurus`), *Velociraptor mongoliensis* (`velociraptor`), *Patagotitan mayorum* (`patagotitan`), *Allosaurus fragilis* (`allosaurus`) y *Brachiosaurus altithorax* (`brachiosaurus`), con auto-rotación, rayos X y rejilla métrica.
- **Mapamundi de Excavación (`#leafletMap`):** instancia `window.dinochronMap`, capas `vectorContinentsLayer`, `driftLayerGroup` y `markersLayer`, respaldo vectorial GeoJSON, recálculo con `invalidateSize()` en `mod3`, y 14 yacimientos (incluidos Las Hoyas, Lo Hueco, Lourinhã, Tendaguru y Plaza Huincul) con ficha trilingüe y cita bibliográfica.
- **Mapa base propio:** tierra, lagos y fronteras de Natural Earth (dominio público) dibujados como capas vectoriales; sin claves de API ni servidores de teselas (CARTO exige clave desde septiembre de 2026).
- **Paleogeografía (220, 150 y 70 Ma):** costas actuales reconstruidas con el modelo de placas de EarthByte (Müller et al., 2019; datos CC BY, véase [data/README.md](data/README.md)); en una época pasada se oculta la geografía actual. No incluye mares interiores ni cambios del nivel del mar.
- **Interfaz y referencias:** soporte de tema claro/oscuro y acordeón `<details class="refs-accordion">` plegado por defecto.

## Instalación

Clona el repositorio y arranca un servidor HTTP local:

```bash
git clone https://github.com/amurlaniakea/dinochron.git
cd dinochron
python3 -m http.server 8000
```


### Si faltan dependencias

- **Node.js, Git o Python 3 (Ubuntu/WSL2):** `sudo apt update && sudo apt install -y nodejs git python3`
- **Capturas con Playwright y Chromium:** `npx --yes playwright install --with-deps chromium` (o instala librerías como `libnss3`, `libgbm1` y `libasound2t64` vía `apt` si el entorno lo requiere).

## Modo de uso

1. Abre `http://localhost:8000` o visita la versión en vivo en [GitHub Pages](https://amurlaniakea.github.io/dinochron/).
2. Explora los 8 especímenes en el **Laboratorio 3D** con los controles de auto-rotación, rayos X y rejilla métrica.
3. Cambia a la pestaña del **Mapamundi de Excavación** (`#leafletMap`) para filtrar yacimientos globales e ibéricos e inspeccionar capas y referencias.

## Pruebas y CI/CD

```bash
node --test            # tests estáticos y de comportamiento
node tools/check-sri.mjs   # comprueba los hashes SRI contra el CDN (necesita red)
```

El CI (`.github/workflows/validate.yml`) ejecuta ambos en Node 20 y 22.

## Cómo citar

```bibtex
@software{sordo_dinochron_2026,
  author = {Sordo Martínez, Pedro},
  title  = {DinoChron – Portal Interactivo de Paleontología},
  year   = {2026},
  url    = {https://github.com/amurlaniakea/dinochron},
  license = {AGPL-3.0-or-later}
}
```

GitHub también muestra el botón «Cite this repository» a partir de [CITATION.cff](CITATION.cff).

## Licencia

Este proyecto se distribuye bajo la licencia oficial **GNU Affero General Public License v3.0 o posterior (`AGPL-3.0-or-later`)**. Consulta el texto completo en [LICENSE](LICENSE).

## Contacto

- **Autor:** Pedro Sordo Martínez (`MagoPredator`)
- **GitHub:** https://github.com/amurlaniakea
- **Correo electrónico:** amurlaniakea@gmail.com

---

© 2026 Pedro Sordo Martínez · [MagoPredator](https://dev.to/magopredator) SPAIN

*Tecnósfera al servicio de la Biósfera. — La Paz Es El Camino.*
