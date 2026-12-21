# Cazarratas

Juego incremental: una megaciudad gótica de 9.999 Agujas y 8.400 billones de ratas. Empiezas a clics en las chabolas de extramuros y acabas gaseando plazas enteras. Te pagan por rata muerta.

![Horda](juego/img/horda.png)

## Jugar

Abre `juego/index.html` con doble clic, o `npm install` y `npm run dev` y entra en http://localhost:8123 (se recarga solo al guardar cambios).

- **Clic** para golpear. Con «Mano incansable» basta con mantener pulsado.
- **1 a 5**: mazo, veneno, lanzallamas, campana y silbato. **A** árbol, **M** mapa, **B** plagas.
- **Rueda** acerca la vista, **botón derecho** la arrastra (en móvil, dos dedos).
- Cada Aguja alterna plazas con cinco escenarios propios: taberna, alcantarillas, nave de la catedral, cubierta de una aeronave y el salón de banquetes del Rey. Las ratas se suben a las mesas y nadan por los canales.
- Las ratas salen de madrigueras: cada sector tiene más y la plaza es mayor. Un gato pegado a una la tapona; con el silbato (o clic derecho en ella) eliges cuál. Al irse, lo acumulado sale en avalancha.
- La partida se guarda sola en el navegador y las máquinas ganan algo mientras no juegas.

## Cómo está hecho

3D con Three.js, pero las criaturas son recortes planos en 2D que miran a la cámara. Todo se dibuja a baja resolución y se amplía.

- `src/juego/logica.js`: sectores, ratas, árbol, economía. `plano.js`: tamaño, madrigueras y mobiliario de cada plaza. `campo.js`: simulación. Ninguno depende del dibujo.
- `src/juego/sprites.js` y `raster.js`: sprites, iconos y partículas. `ciudad.js` y `cosas.js`: plazas, mobiliario y mapa. `escenas.js`: los escenarios que no son plaza. `main.js`: bucle e interfaz. `arbol.js`, `sonido.js`.
- `src/motor/`: acabado pixel art, materiales y modelo de rata.
- `pruebas/`: `npm test` (reglas), `node pruebas/bot.mjs` (equilibrado), `node pruebas/juego.mjs [carpeta]` (partida real en Chrome, con capturas).
- `concept/`: bocetos anteriores.

Antes de subir cambios: `npm run build`.
