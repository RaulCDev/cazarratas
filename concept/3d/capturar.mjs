// Genera las imágenes de concept/3d/img con Chrome sin ventana.
import { chromium } from 'playwright-core';
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const nav = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pag = await nav.newPage({ viewport: { width: 1440, height: 900 } });
pag.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 600)));
pag.on('pageerror', (e) => console.log('ERROR', e.message));
await pag.goto(pathToFileURL(path.join(dir, 'index.html')).href);
await pag.waitForFunction(() => window.demo, null, { timeout: 60000 });

const FOTOS = [
  ['1-isometrica-noche', { camara: 'iso', ambiente: 'noche', px: 3 }],
  ['2-isometrica-dia', { camara: 'iso', ambiente: 'dia', px: 3 }],
  ['3-calle-atardecer', { camara: 'calle', ambiente: 'atardecer', px: 3 }],
  ['4-calle-lluvia', { camara: 'calle', ambiente: 'lluvia', px: 3 }],
  ['5-frontal-dia', { camara: 'frontal', ambiente: 'dia', px: 3 }],
  ['6-ras-de-suelo-noche', { camara: 'ras', ambiente: 'noche', px: 3 }],
  ['7a-pixel-fino', { camara: 'iso', ambiente: 'atardecer', px: 2 }],
  ['7b-pixel-grueso', { camara: 'iso', ambiente: 'atardecer', px: 5 }],
];
const ampliar = (url, k) => pag.evaluate(async ([u, k]) => {
  const i = new Image(); i.src = u; await i.decode();
  const c = document.createElement('canvas'); c.width = i.width * k; c.height = i.height * k;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(i, 0, 0, c.width, c.height); return c.toDataURL();
}, [url, k]);
const guardar = async (n, url, k) => { writeFileSync(path.join(dir, 'img', n + '.png'), Buffer.from((await ampliar(url, k)).split(',')[1], 'base64')); console.log(n); };

for (const [n, o] of FOTOS) await guardar(n, await pag.evaluate((o) => demo.foto(o), o), o.px);
const RETRATOS = [
  ['8-rata-comun', ['comun'], { w: 480, h: 270, alto: 0.95 }],
  ['9-tipos-de-rata', ['cloaca', 'peste', 'albina'], { w: 640, h: 240, alto: 1.75 }],
  ['10-rey-rata', ['rey'], { w: 480, h: 270, alto: 1.75, ambiente: 'noche' }],
];
for (const [n, t, o] of RETRATOS) await guardar(n, await pag.evaluate(([t, o]) => demo.retrato(t, o), [t, o]), 3);
await nav.close();
