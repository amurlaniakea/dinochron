// SPDX-FileCopyrightText: 2026 Pedro Sordo Martínez <amurlaniakea@gmail.com>
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Descarga cada recurso externo de index.html y comprueba que su hash coincide
// con el atributo integrity. Uso: node tools/check-sri.mjs [archivo.html]
import fs from 'node:fs';
import crypto from 'node:crypto';

const file = process.argv[2] || 'index.html';
const html = fs.readFileSync(file, 'utf8');
let checked = 0;
let failed = 0;

for (const [tag] of html.matchAll(/<(?:script|link)\b[^>]*>/gi)) {
  const url = (tag.match(/\b(?:src|href)="(https?:\/\/[^"]+)"/i) || [])[1];
  if (!url) continue;
  const integrity = (tag.match(/\bintegrity="(sha(?:256|384|512)-[^"]+)"/i) || [])[1];
  checked++;
  if (!integrity) {
    console.error(`FALTA integrity: ${url}`);
    failed++;
    continue;
  }
  const [algo, expected] = integrity.split('-');
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(30000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const got = crypto.createHash(algo).update(Buffer.from(await res.arrayBuffer())).digest('base64');
    if (got !== expected) {
      console.error(`HASH DISTINTO: ${url}\n  esperado ${integrity}\n  obtenido ${algo}-${got}`);
      failed++;
    } else {
      console.log(`OK ${url}`);
    }
  } catch (err) {
    console.error(`ERROR ${url}: ${err.message}`);
    failed++;
  }
}

console.log(`Recursos comprobados: ${checked}, fallos: ${failed}`);
process.exit(failed ? 1 : 0);
