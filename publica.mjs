// Publica el juego en Cloudflare Pages: npm run publica (antes, una vez: npx wrangler@4 login)
import { cpSync, mkdirSync, rmSync } from 'node:fs'; import { execSync } from 'node:child_process';
rmSync('publico', { recursive: true, force: true }); mkdirSync('publico/img', { recursive: true });
for (const f of ['index.html', 'juego.css', 'juego.js', 'img/aguja.png']) cpSync(`juego/${f}`, `publico/${f}`); // solo lo que se juega
if (!process.argv.includes('--solo-carpeta')) execSync('npx --yes wrangler@4 pages deploy publico --project-name=cazarratas --branch=main --commit-dirty=true', { stdio: 'inherit' });
