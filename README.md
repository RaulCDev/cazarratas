# Cazarratas

**[▶ Play now: cazarratas.pages.dev](https://cazarratas.pages.dev)** (desktop and mobile, nothing to install)

An incremental game: a gothic megacity of 9,999 Spires and 8,400 trillion rats. You start by clicking in the slums outside the walls and end up gassing entire squares. You get paid per dead rat.

![The Spire, terrace by terrace](juego/img/aguja.png)

| | |
|---|---|
| ![The King's Banquet Hall](juego/img/horda.png) | ![The Lame Rat Tavern](juego/img/taberna.png) |
| ![Deck of The Stowaway](juego/img/barco.png) | ![Archive of the Scribes](juego/img/archivo.png) |
| ![The Great Foundry](juego/img/fundicion.png) | ![High Gardens](juego/img/jardines.png) |

## Playing

Play [online](https://cazarratas.pages.dev), or locally: double-click `juego/index.html`, or run `npm install` and `npm run dev` and open http://localhost:8123 (it reloads when you save changes).

- **Click** to strike. With "Tireless Hand" you can just hold the button.
- **1 to 5**: mallet, poison, flamethrower, bell and whistle. **A** skill tree, **M** map, **B** vermin.
- **Wheel** zooms, **right button** drags the view (two fingers on mobile).
- Each Spire has nine scenes: outer slums, tavern, foundry, cisterns, archive, cathedral, airship deck, gardens and the King's banquet hall. Rats climb onto tables and swim in the channels.
- Rats come out from behind things: from under tables and pews, through broken windows, down the rigging, out of furnaces, bookcases and portraits. Any rat still climbing or falling can be hunted in mid-air for double pay. Each sector has more exits and a bigger arena. A cat next to a burrow plugs it; with the whistle (or a right-click on the burrow) you choose which one. When the cat leaves, everything that piled up rushes out in a stampede.
- Each weapon kills in its own way: crushed, thrown, melted, charred, sliced, burst by the bell…
- **Settings** lets you switch between English and Spanish, and turn off blood, screen shake and sound.
- The game saves itself in the browser, and your machines keep earning a little while you are away.

## How it is made

3D with Three.js, but the creatures are flat 2D cut-outs that face the camera. Everything is drawn at low resolution and scaled up. File and variable names are in Spanish; comments are in English.

- `src/juego/logica.js`: sectors, rats, skill tree, economy. `plano.js`: size, exits and furniture of each arena. `salidas.js`: where each rat comes from and how it gets down. `campo.js`: simulation. None of them depend on drawing.
- `src/juego/idioma.js`: language. English texts live in the code; `es.js` and the second argument of `T(en, es)` hold the Spanish ones.
- `src/juego/sprites.js` and `raster.js`: sprites, icons and particles. `ciudad.js` and `cosas.js`: arenas, furniture and background city. `mapa.js`: the Spire. `escenas.js` (interiors) and `exteriores.js`: the scenes. `ruina.js`: broken windows, rubble and corpses in each scene. `muertes.js` and `restos.js`: death animations and blood. `bocas.js`: burrow types. `main.js`: loop and interface. `arbol.js`, `sonido.js`.
- `src/motor/`: pixel art finish, materials and rat model.
- `pruebas/`: `npm test` (rules), `node pruebas/bot.mjs` (pacing), `node pruebas/armas.mjs` (what each weapon contributes in each sector), `node pruebas/juego.mjs [folder]` (a real game in Chrome, with screenshots), `node pruebas/ver.mjs <folder> 0 1 2` (one screenshot per sector).
- `concept/`: earlier sketches.

Before pushing changes: `npm run build`. To update the online version: `npm run publica`.
