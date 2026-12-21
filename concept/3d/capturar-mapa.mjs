// Imágenes del mapa en concept/3d/img (Chrome sin ventana).
import { chromium } from 'playwright-core';
import { fileURLToPath, pathToFileURL } from 'node:url';
import path from 'node:path';

const dir = path.dirname(fileURLToPath(import.meta.url));
const nav = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] });
const pag = await nav.newPage({ viewport: { width: 1760, height: 900 } });
pag.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 500)));
pag.on('pageerror', (e) => console.log('ERROR', e.message));
const t0 = Date.now();
await pag.goto(pathToFileURL(path.join(dir, 'mapa.html')).href);
await pag.waitForFunction(() => window.mapa, null, { timeout: 60000 });
console.log('carga ms', Date.now() - t0, 'casas', await pag.evaluate(() => mapa.infoD.map((d) => d.zonas.map((z) => z.length).join('+')).join(' | ')));
const foto = async (n, f) => { await pag.evaluate(f); await pag.evaluate(() => mapa.salta()); await pag.waitForTimeout(700); await pag.screenshot({ path: path.join(dir, 'img', n + '.png') }); };
await foto('mapa-1-infestada', () => {});
await foto('mapa-2-aldea', () => mapa.vuela(0));
await foto('mapa-3-a-medias', () => { mapa.avanza(Math.round(mapa.total * 0.5)); Object.assign(mapa.meta, mapa.TODO); });
await foto('mapa-4-castillo', () => mapa.vuela(8));
await foto('mapa-5-noche', () => { mapa.ponLuz('noche'); Object.assign(mapa.meta, mapa.TODO); });
await nav.close();
