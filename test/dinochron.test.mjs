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
