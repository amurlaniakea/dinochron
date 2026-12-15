import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';

test('index.html has core markup and no unresolved placeholders', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.toLowerCase().includes('<!doctype html>'));
  assert.ok(html.includes('DinoChron'));
  for (const bad of ['FIXME', 'lorem ipsum']) {
    assert.ok(!html.toLowerCase().includes(bad.toLowerCase()), `Found ${bad}`);
  }
});
test('inline scripts and extra scripts compile without syntax errors', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  let count = 0;
  for (const m of html.matchAll(/<script(?![^>]*\bsrc=)[^>]*>([\s\S]*?)<\/script>/gi)) {
    if (m[1].trim()) new vm.Script(m[1], { filename: `inline-${++count}.js` });
  }
  assert.ok(count > 0);
  for (const f of fs.readdirSync('scripts').filter(n => n.endsWith('.js'))) {
    new vm.Script(fs.readFileSync(`scripts/${f}`, 'utf8'), { filename: f });
  }
});
test('extra scripts exist and are linked in index.html', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const files = fs.readdirSync('scripts').filter((f) => f.endsWith('.js'));
  assert.ok(files.length > 0);
  for (const f of files) {
    assert.ok(fs.existsSync(`scripts/${f}`), `Missing scripts/${f}`);
    assert.ok(html.includes(`scripts/${f}`), `Not linked in index.html: ${f}`);
  }
});
test('extra excavation sites have valid coords and references', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync('scripts/dinochron-sites-extra.js', 'utf8'), ctx, { filename: 'dinochron-sites-extra.js' });
  const sites = ctx.window.DINOCHRON_EXTRA_SITES;
  assert.ok(Array.isArray(sites) && sites.length > 0);
  for (const s of sites) {
    assert.ok(Array.isArray(s.coords) && s.coords.length === 2);
    assert.equal(typeof s.coords[0], 'number');
    assert.equal(typeof s.coords[1], 'number');
    assert.ok(typeof s.reference === 'string' && s.reference.length > 0);
  }
});
test('extra excavation sites include Spain and Portugal sites', () => {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync('scripts/dinochron-sites-extra.js', 'utf8'), ctx, { filename: 'dinochron-sites-extra.js' });
  const text = JSON.stringify(ctx.window.DINOCHRON_EXTRA_SITES).toLowerCase();
  assert.ok(text.includes('cuenca'), 'Missing Spain (Cuenca) site');
  assert.ok(text.includes('lourinha') || text.includes('portugal'), 'Missing Portugal site');
});
test('3D lab exposes all 8 specimen buttons', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  for (const id of ['trex','triceratops','spinosaurus','stegosaurus','velociraptor','patagotitan','allosaurus','brachiosaurus']) {
    assert.ok(html.includes(`data-specimen="${id}"`), `Missing button for ${id}`);
  }
});
test('connect-sites-extra renders and filters site list in mock DOM', () => {
  const items = [];
  const host = { set innerHTML(v) { items.length = 0; items.push(v); } };
  const input = { value: 'cuenca', listeners: {}, addEventListener(ev, fn) { this.listeners[ev] = fn; } };
  const ctx = {
    window: { DINOCHRON_EXTRA_SITES: [{ name: 'Las Hoyas (Cuenca)', period: 'Cretacico', reference: 'Ortega 2010' }, { name: 'Tendaguru', period: 'Jurasico', reference: 'Janensch 1914' }] },
    document: { querySelector: (sel) => sel.includes('list') || sel.includes('site]') && !sel.includes('input') ? host : input }
  };
  vm.runInNewContext(fs.readFileSync('scripts/connect-sites-extra.js', 'utf8'), ctx, { filename: 'connect-sites-extra.js' });
  assert.ok(items.join('').includes('Las Hoyas'));
});
test('index.html exposes window.dinochronMap and hooks mod3 tab', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('window.dinochronMap = leafletMap'), 'Missing window.dinochronMap exposure');
  assert.ok(html.includes('data-tab="mod3"') && html.includes('invalidateSize()'), 'Missing mod3 invalidateSize hook');
});
test('index.html exposes window.dinochronMap and hooks mod3 tab', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(html.includes('window.dinochronMap = leafletMap'), 'Missing window.dinochronMap exposure');
  assert.ok(html.includes('data-tab="mod3"') && html.includes('invalidateSize()'), 'Missing mod3 invalidateSize hook');
});
test('bibliography references are wrapped in a closed details accordion', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  const m = html.match(/<details\b[^>]*class="[^"]*refs-accordion[^"]*"[^>]*>/);
  assert.ok(m, 'Missing refs-accordion details element');
  assert.ok(!/\bopen\b/i.test(m[0]), 'refs-accordion details should start collapsed');
});

test('README.md includes Installation, Usage, and Contact sections', () => {
  const readme = fs.readFileSync('README.md', 'utf8');
  assert.ok(readme.includes('## Instalación'), 'Missing Instalación section');
  assert.ok(readme.includes('## Modo de uso'), 'Missing Modo de uso section');
  assert.ok(readme.includes('## Contacto'), 'Missing Contacto section');
});

test('Lo Hueco reference points to Cretaceous Research 68:49-60, not PLoS ONE', () => {
  const html = fs.readFileSync('index.html', 'utf8');
  assert.ok(!html.includes('0160908'), 'Stale PLoS ONE DOI for Lo Hueco');
  assert.equal(html.split('10.1016/j.cretres.2016.08.001').length - 1, 2, 'Expected bibliography + site citation');
});
