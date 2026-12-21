# Cazarratas

Juego incremental / clicker: limpiar de ratas una ciudad medieval.
Al principio se clica cada rata a mano; después llegan mejoras, ayudantes y automatización.

## Estado

Fase de concepto. Dirección visual actual: **3D con acabado pixel art realista**.

- `concept/3d/index.html`: escena 3D interactiva. Cambia cámara, ambiente y tamaño de píxel, y caza ratas con clic.
- `concept/3d/img/`: imágenes de la escena para comparar estilos.
- `concept/3d/src/`: código (`mundo.js` ciudad, `rata.js` ratas, `post.js` acabado pixel art, `main.js` cámaras, luces y juego).
- `concept/index.html` y `concept/ui.html`: primera versión en 2D y bocetos de interfaz.

## Cómo verlo

Abre `concept/3d/index.html` con doble clic. No necesita servidor.

Para cambiar el código: `npm install`, `npm run build`, y `npm run capturas` para regenerar las imágenes (usa Chrome).
