// Capturas del juego: node pruebas/ver.mjs <carpeta> [sectores...]
import { chromium } from 'playwright-core'; import { pathToFileURL } from 'url';
const [, , dir = '.', ...secs] = process.argv;
const b = await chromium.launch({ channel: 'chrome', args: ['--use-angle=d3d11', '--enable-gpu', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1600, height: 900 } });
p.on('pageerror', (x) => console.log('ERROR', x.message)); p.on('console', (m) => ['error', 'warning'].includes(m.type()) && console.log(m.type(), m.text().slice(0, 600)));
await p.goto(pathToFileURL('juego/index.html').href); await p.waitForTimeout(1500);
for (const s of secs.length ? secs : ['0']) {
  const ms = await p.evaluate((i) => { const { e, campo, monta, siguiente } = cazarratas; e.sector = i; campo.refresca(); campo.empieza(); e.quedan = campo.D.total; const t = performance.now(); monta(); return Math.round(performance.now() - t); }, +s);
  await p.mouse.move(800, 600); await p.waitForTimeout(900); await p.screenshot({ path: `${dir}/s${s}.png` }); console.log('sector', s, 'montaje', ms, 'ms');
}
await p.evaluate(() => { const c = document.createElement('canvas'), a = cazarratas.atlas.lienzo; c.width = 48 * 8 * 4; c.height = a.height * 4; c.style.cssText = 'position:fixed;left:0;top:0;z-index:99;background:#6a6258'; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.drawImage(a, 0, 0, c.width, c.height); document.body.append(c); });
await p.setViewportSize({ width: 1536, height: 1792 }); await p.screenshot({ path: `${dir}/atlas.png` });
await b.close();
