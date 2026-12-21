# Cazarratas

Juego incremental / clicker: limpiar de ratas una ciudad medieval.
Al principio se clica cada rata a mano; después llegan mejoras, ayudantes y automatización.

## Estado

Fase de concepto. Dirección visual actual: **3D con acabado pixel art realista**.

- `concept/3d/index.html`: escena 3D interactiva. Cambia cámara, ambiente y tamaño de píxel, y caza ratas con clic.
- `concept/3d/img/`: imágenes de la escena para comparar estilos.
- `concept/3d/src/`: código (`mundo.js` ciudad, `rata.js` ratas, `post.js` acabado pixel art, `main.js` cámaras, luces y juego).
- `concept/3d/mapa.html`: mapa de la campaña (aldea y ciudad por distritos, zonas y casas). Código en `concept/3d/src/mapa/`; los distritos se editan en `datos.js`.
- `concept/index.html` y `concept/ui.html`: primera versión en 2D y bocetos de interfaz.

## Cómo verlo

Abre `concept/3d/index.html` con doble clic. No necesita servidor.

Para desarrollar: `npm install` y `npm run dev`; abre http://localhost:8123 (se recarga solo al guardar).
Antes de subir cambios: `npm run build`. `npm run capturas` regenera las imágenes (usa Chrome).
