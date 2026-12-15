// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

const html = fs.readFileSync('index.html', 'utf8');

function loadDigSites() {
  const start = html.indexOf('const DIG_SITES = [');
  const end = html.indexOf('\n      ];', start);
  assert.ok(start > 0 && end > start, 'DIG_SITES block not found');
  const code = html.slice(start, end + '\n      ];'.length) + '\nDIG_SITES;';
  return vm.runInNewContext(code, {}, { filename: 'dig-sites.js' });
}

test('index.html has core markup and no unresolved placeholders', () => {
  assert.ok(html.toLowerCase().includes('<!doctype html>'));
  assert.ok(html.includes('DinoChron'));
  for (const bad of ['FIXME', 'lorem ipsum']) {
    assert.ok(!html.toLowerCase().includes(bad.toLowerCase()), `Found ${bad}`);
  }
});

test('inline scripts compile without syntax errors', () => {
  let count = 0;
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (m[1].trim()) new vm.Script(m[1], { filename: `inline-${++count}.js` });
  }
  assert.ok(count > 0);
});

test('no references to removed scripts/ files remain', () => {
  assert.ok(!html.includes('./scripts/'), 'index.html still links to scripts/');
  assert.ok(!html.includes('DINOCHRON_EXTRA'), 'Leftover DINOCHRON_EXTRA_* globals');
});

test('DIG_SITES: unique ids, valid periods/coordinates, complete trilingual fields', () => {
  const sites = loadDigSites();
  assert.ok(sites.length >= 14, `Expected >= 14 sites, got ${sites.length}`);
  const ids = new Set();
  for (const s of sites) {
    assert.ok(!ids.has(s.id), `Duplicate site id: ${s.id}`);
    ids.add(s.id);
    assert.ok(['triassic', 'jurassic', 'cretaceous'].includes(s.period), `${s.id}: bad period`);
    assert.ok(s.lat >= -90 && s.lat <= 90 && s.lon >= -180 && s.lon <= 180, `${s.id}: bad coordinates`);
    for (const f of ['country', 'lithology', 'notes']) {
      for (const l of ['es', 'en', 'fr']) {
        assert.ok(typeof s[f]?.[l] === 'string' && s[f][l].length > 0, `${s.id}: missing ${f}.${l}`);
      }
    }
    for (const f of ['name', 'formation', 'taxa', 'discoverers', 'museum', 'citation']) {
      assert.ok(typeof s[f] === 'string' && s[f].length > 0, `${s.id}: missing ${f}`);
    }
  }
});

test('DIG_SITES includes Spain, Portugal, Tanzania and Neuquén sites', () => {
  const ids = loadDigSites().map((s) => s.id);
  for (const id of ['lashoyas', 'lohueco', 'lourinha', 'tendaguru', 'plazahuincul']) {
    assert.ok(ids.includes(id), `Missing site ${id}`);
  }
});

test('3D lab exposes all 8 specimen buttons', () => {
  for (const id of ['trex', 'triceratops', 'spinosaurus', 'stegosaurus', 'velociraptor', 'patagotitan', 'allosaurus', 'brachiosaurus']) {
    assert.ok(html.includes(`data-specimen="${id}"`), `Missing button for ${id}`);
  }
});

test('index.html exposes window.dinochronMap and hooks mod3 tab', () => {
  assert.ok(html.includes('window.dinochronMap = leafletMap'), 'Missing window.dinochronMap exposure');
  assert.ok(html.includes('data-tab="mod3"') && html.includes('invalidateSize()'), 'Missing mod3 invalidateSize hook');
});

test('bibliography references are wrapped in a closed details accordion', () => {
  const m = html.match(/<details\b[^>]*class="[^"]*refs-accordion[^"]*"[^>]*>/);
  assert.ok(m, 'Missing refs-accordion details element');
  assert.ok(!/\bopen\b/i.test(m[0]), 'refs-accordion details should start collapsed');
});

test('Lo Hueco reference points to Cretaceous Research 68:49-60, not PLoS ONE', () => {
  assert.ok(!html.includes('0160908'), 'Stale PLoS ONE DOI for Lo Hueco');
  assert.equal(html.split('10.1016/j.cretres.2016.08.001').length - 1, 2, 'Expected bibliography + site citation');
});

test('README.md includes Installation, Usage, and Contact sections', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.ok(readme.includes('## Instalación'), 'Missing Instalación section');
  assert.ok(readme.includes('## Modo de uso'), 'Missing Modo de uso section');
  assert.ok(readme.includes('## Contacto'), 'Missing Contacto section');
});

test('3D lab: WebGL failure is handled, geometries are disposed and modules start isolated', () => {
  assert.ok(/try\s*\{\s*renderer = new THREE\.WebGLRenderer/.test(html), 'WebGLRenderer must be created inside try/catch');
  assert.ok(html.includes('geometry.dispose()'), 'Geometries must be disposed when rebuilding a specimen');
  assert.ok(html.includes('safeInit("laboratorio 3D", initThreeLab)'), 'initThreeLab must start through safeInit');
  for (const lang of ['es', 'en', 'fr']) {
    const block = html.slice(html.indexOf(`${lang}: {`, html.indexOf('const I18N')));
    assert.ok(block.includes('webglError:'), `Missing webglError for ${lang}`);
  }
  assert.equal(html.split('webglError:').length - 1, 3, 'webglError must exist exactly once per language');
});

test('quiz options are shuffled with a valid permutation and answers keep the original index', () => {
  const m = html.match(/function shuffledOrder\([\s\S]*?\n      \}\n/);
  assert.ok(m, 'shuffledOrder() not found');
  const shuffledOrder = vm.runInNewContext(`(${m[0]})`, {});
  for (const rng of [() => 0, () => 0.999999, (() => { let s = 7; return () => (s = (s * 16807) % 2147483647) / 2147483647; })()]) {
    for (let n = 1; n <= 6; n++) {
      const order = shuffledOrder(n, rng);
      assert.deepEqual([...order].sort((a, b) => a - b), Array.from({ length: n }, (_, i) => i));
    }
  }
  const moved = Array.from({ length: 200 }, () => shuffledOrder(3)[0] !== 0).filter(Boolean).length;
  assert.ok(moved > 60, 'Option 0 should not always stay first');
  assert.ok(html.includes('const oIdx = Number(btn.dataset.o);'), 'evaluateQuiz must read the original index from data-o');
});

test('accessibility: tabs wired to panels, keyboard support, focus-visible and reduced motion', () => {
  for (const id of ['mod1', 'mod2', 'mod3']) {
    assert.ok(html.includes(`id="tab-${id}"`) && html.includes(`aria-controls="${id}"`), `Tab for ${id} not linked to its panel`);
    assert.ok(html.includes(`id="${id}" class="module-section`) && html.includes(`aria-labelledby="tab-${id}"`), `Panel ${id} missing tabpanel wiring`);
  }
  assert.ok(html.includes('"ArrowRight"') && html.includes('"Home"') && html.includes('"End"'), 'Missing keyboard navigation for tabs');
  assert.ok(html.includes(':focus-visible'), 'Missing :focus-visible styles');
  assert.ok(html.includes('prefers-reduced-motion: reduce'), 'Missing reduced-motion handling');
  assert.ok(html.includes('aria-live="polite"'), 'Quiz feedback should be announced');
});

test('external assets: single pinned CDN host with SRI and crossorigin=anonymous', () => {
  const tags = [...html.matchAll(/<(?:script|link)\b[^>]*>/gi)].map((m) => m[0]);
  const external = tags.filter((tag) => /\b(?:src|href)="https?:\/\//i.test(tag));
  assert.ok(external.length >= 5, 'Expected the 5 library assets');
  for (const tag of external) {
    const url = tag.match(/\b(?:src|href)="(https?:\/\/[^"]+)"/i)[1];
    assert.ok(url.startsWith('https://cdn.jsdelivr.net/npm/'), `Unexpected host: ${url}`);
    assert.ok(/@\d+\.\d+\.\d+\//.test(url), `Version not pinned: ${url}`);
    assert.ok(/\bintegrity="sha384-[A-Za-z0-9+/]+=*"/.test(tag), `Missing SRI: ${url}`);
    assert.ok(/\bcrossorigin="anonymous"/.test(tag), `Missing crossorigin=anonymous: ${url}`);
  }
});

test('repo standard: SPDX headers, citation metadata, dev.to signature and slogan', () => {
  assert.ok(html.includes('SPDX-License-Identifier: AGPL-3.0-or-later'), 'index.html needs SPDX header');
  for (const f of ['test/dinochron.test.mjs', 'tools/check-sri.mjs']) {
    assert.ok(fs.readFileSync(f, 'utf8').includes('SPDX-License-Identifier: AGPL-3.0-or-later'), `${f} needs SPDX header`);
  }
  const cff = fs.readFileSync('CITATION.cff', 'utf8');
  assert.ok(cff.includes('family-names: "Sordo Martínez"') && cff.includes('license: AGPL-3.0-or-later'));
  assert.ok(fs.existsSync('.nojekyll') && fs.existsSync('.gitignore'));
  assert.ok(/<a href="https:\/\/dev\.to\/magopredator" target="_blank" rel="noopener me"/.test(html), 'Signature must link to dev.to in a new tab');
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.ok(readme.includes('## Cómo citar') && readme.includes('https://dev.to/magopredator') && readme.includes('© 2026 Pedro Sordo Martínez'));
  assert.ok(!readme.includes('[https://'), 'Broken markdown-in-URL links in README');
  const ci = fs.readFileSync('.github/workflows/validate.yml', 'utf8');
  assert.ok(ci.includes("'20'") && ci.includes("'22'") && ci.includes('tools/check-sri.mjs'));
});

test('paleogeography: reconstructed coastlines are valid GeoJSON and wired to the map', () => {
  for (const age of [70, 150, 220]) {
    const file = `data/paleocoastlines-${age}Ma.geojson`;
    assert.ok(fs.statSync(file).size < 200 * 1024, `${file} is too large`);
    const fc = JSON.parse(fs.readFileSync(file, 'utf8'));
    assert.equal(fc.type, 'FeatureCollection');
    assert.ok(fc.features.length >= 50, `${file}: too few polygons`);
    let maxLat = -90;
    for (const f of fc.features) {
      assert.equal(f.geometry.type, 'Polygon');
      for (const ring of f.geometry.coordinates) {
        assert.ok(ring.length >= 4, `${file}: degenerate ring`);
        assert.deepEqual(ring[0], ring[ring.length - 1], `${file}: ring not closed`);
        for (const [lon, lat] of ring) {
          assert.ok(lon >= -180 && lon <= 180 && lat >= -90 && lat <= 90, `${file}: bad coordinate`);
          maxLat = Math.max(maxLat, lat);
        }
      }
    }
    assert.ok(maxLat > 60, `${file}: no northern landmasses`);
  }
  assert.ok(html.includes('data/paleocoastlines-${age}Ma.geojson'), 'Map must load the reconstructed coastlines');
  assert.ok(html.includes('if (state.driftOverlay !== "none") return;'), 'Modern basemap must be hidden in past eras');
  assert.ok(!html.includes('Mar Interior Occidental (70 Ma)'), 'Hand-drawn polygons should be gone');
  assert.ok(html.includes('10.1029/2018TC005462'), 'Missing plate-model reference');
  assert.ok(fs.readFileSync('data/README.md', 'utf8').includes('CC BY 3.0'), 'data/README.md must state the data license');
  for (const lang of ['es', 'en', 'fr']) {
    const block = html.slice(html.indexOf(`${lang}: {`, html.indexOf('const I18N')));
    assert.ok(block.includes('paleoNote:') && block.includes('paleoNoteError:'), `Missing paleo notes for ${lang}`);
  }
});

test('basemap: self-drawn Natural Earth vector map, no tile servers or API keys', () => {
  assert.ok(!html.includes('MODERN_CONTINENTS_GEOJSON'), 'Hand-drawn continents mask should be gone');
  assert.ok(!/cartocdn|L\.tileLayer|openstreetmap\.org\/\{z\}/.test(html), 'No tile servers allowed (CARTO needs an API key)');
  assert.ok(html.includes('data/basemap.json'), 'Basemap data must be loaded');
  assert.ok(!fs.existsSync('data/ne-land-110m.geojson'), 'Superseded fallback file should be removed');
  const size = fs.statSync('data/basemap.json').size;
  assert.ok(size > 100 * 1024 && size < 700 * 1024, `basemap.json size out of range: ${size}`);
  const map = JSON.parse(fs.readFileSync('data/basemap.json', 'utf8'));
  assert.ok(map.land.features.length >= 500, 'Too few land polygons');
  assert.ok(map.lakes.features.length >= 10, 'Too few lakes');
  assert.ok(map.borders.features.length >= 200, 'Too few border lines');
  for (const f of [...map.land.features, ...map.lakes.features]) {
    const ring = f.geometry.coordinates[0];
    assert.ok(ring.length >= 4, 'Degenerate polygon');
    assert.deepEqual(ring[0], ring[ring.length - 1], 'Ring not closed');
  }
  for (const f of map.borders.features) assert.ok(f.geometry.coordinates.length >= 2, 'Degenerate border line');
  assert.ok(html.includes('Natural Earth'), 'Attribution to Natural Earth missing');
  assert.ok(fs.readFileSync('data/README.md', 'utf8').includes('Natural Earth'), 'data/README.md must credit Natural Earth');
});
