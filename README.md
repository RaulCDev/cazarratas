# Cazarratas

**[▶ Jugar ahora: cazarratas.pages.dev](https://cazarratas.pages.dev)** (PC y móvil, sin instalar nada)

Juego incremental: una megaciudad gótica de 9.999 Agujas y 8.400 billones de ratas. Empiezas a clics en las chabolas de extramuros y acabas gaseando plazas enteras. Te pagan por rata muerta.

![La Aguja, terraza a terraza](juego/img/aguja.png)

| | |
|---|---|
| ![Salón de banquetes](juego/img/horda.png) | ![Taberna La Rata Coja](juego/img/taberna.png) |
| ![Cubierta de La Polizona](juego/img/barco.png) | ![Archivo de los Escribas](juego/img/archivo.png) |
| ![La Gran Fundición](juego/img/fundicion.png) | ![Jardines Altos](juego/img/jardines.png) |

## Jugar

La versión en línea se actualiza con `npm run publica`. En local:

Abre `juego/index.html` con doble clic, o `npm install` y `npm run dev` y entra en http://localhost:8123 (se recarga solo al guardar cambios).

- **Clic** para golpear. Con «Mano incansable» basta con mantener pulsado.
- **1 a 5**: mazo, veneno, lanzallamas, campana y silbato. **A** árbol, **M** mapa, **B** plagas.
- **Rueda** acerca la vista, **botón derecho** la arrastra (en móvil, dos dedos).
- Cada Aguja recorre nueve escenarios: extramuros, taberna, fundición, cisternas, archivo, catedral, cubierta de una aeronave, jardines y el salón de banquetes del Rey. Las ratas se suben a las mesas y nadan por los canales.
- Las ratas salen de detrás de las cosas: de debajo de las mesas y los bancos, por los cristales rotos, bajando por las jarcias, de los hornos, las estanterías o los retratos. A la que aún viene trepando o cayendo se la puede cazar al vuelo y paga doble. Cada sector tiene más salidas y la plaza es mayor. Un gato pegado a una la tapona; con el silbato (o clic derecho en ella) eliges cuál. Al irse, lo acumulado sale en avalancha.
- Cada arma mata a su manera: aplastada, despedida, derretida, carbonizada, cortada, reventada por la campana…
- En **Ajustes** se quitan la sangre, las sacudidas y el sonido.
- La partida se guarda sola en el navegador y las máquinas ganan algo mientras no juegas.

## Cómo está hecho

3D con Three.js, pero las criaturas son recortes planos en 2D que miran a la cámara. Todo se dibuja a baja resolución y se amplía.

- `src/juego/logica.js`: sectores, ratas, árbol, economía. `plano.js`: tamaño, salidas y mobiliario de cada plaza. `salidas.js`: de dónde sale cada rata y por dónde baja. `campo.js`: simulación. Ninguno depende del dibujo.
- `src/juego/sprites.js` y `raster.js`: sprites, iconos y partículas. `ciudad.js` y `cosas.js`: plazas, mobiliario y ciudad de fondo. `mapa.js`: la Aguja. `ruina.js`: cristales rotos, escombros y cadáveres de cada escenario. `muertes.js` y `restos.js`: animaciones de muerte y sangre. `escenas.js` (interiores) y `exteriores.js`: los escenarios. `bocas.js`: tipos de madriguera. `main.js`: bucle e interfaz. `arbol.js`, `sonido.js`.
- `src/motor/`: acabado pixel art, materiales y modelo de rata.
- `pruebas/`: `npm test` (reglas), `node pruebas/bot.mjs` (ritmo de la partida), `node pruebas/armas.mjs` (qué aporta cada arma en cada sector), `node pruebas/juego.mjs [carpeta]` (partida real en Chrome, con capturas), `node pruebas/ver.mjs <carpeta> 0 1 2` (una captura por sector).
- `concept/`: bocetos anteriores.

Antes de subir cambios: `npm run build`.
