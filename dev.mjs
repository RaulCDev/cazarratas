// Servidor local de desarrollo: recompila al guardar y recarga el navegador.
import esbuild from 'esbuild';

const ctx = await esbuild.context({
  entryPoints: { bundle: 'concept/3d/src/main.js', mapa: 'concept/3d/src/mapa/main.js' }, bundle: true, format: 'iife', sourcemap: 'inline',
  outdir: 'concept/3d', write: false,
  banner: { js: "new EventSource('/esbuild').addEventListener('change', () => location.reload());" },
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: 'concept/3d', host: '127.0.0.1', port: 8123 });
console.log(`Cazarratas en http://localhost:${port}`);
