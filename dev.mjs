// Servidor local de desarrollo: recompila al guardar y recarga el navegador.
import esbuild from 'esbuild';

const ctx = await esbuild.context({
  entryPoints: { juego: 'src/juego/main.js' }, bundle: true, format: 'iife', sourcemap: 'inline', loader: { '.woff2': 'dataurl' },
  outdir: 'juego', write: false,
  banner: { js: "new EventSource('/esbuild').addEventListener('change', () => location.reload());" },
});
await ctx.watch();
const { port } = await ctx.serve({ servedir: 'juego', host: '127.0.0.1', port: 8123 });
console.log(`Cazarratas en http://localhost:${port}`);
