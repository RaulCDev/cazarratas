/* Cazarratas — arte conceptual en pixel art.
 * Todo se dibuja a baja resolución en canvas y se escala con image-rendering: pixelated.
 * Los sprites son mapas de caracteres: cada letra es un color de su paleta, '.' es transparente.
 */
(function (global) {
  'use strict';

  // ---------- utilidades ----------
  function rng(seed) {
    let s = (seed >>> 0) || 1;
    return function () {
      s ^= s << 13; s >>>= 0;
      s ^= s >> 17;
      s ^= s << 5; s >>>= 0;
      return s / 4294967296;
    };
  }
  function rect(ctx, x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); }
  function px(ctx, x, y, c) { rect(ctx, x, y, 1, 1, c); }

  function drawSprite(ctx, sprite, x, y, opts) {
    opts = opts || {};
    const pal = Object.assign({}, sprite.pal, opts.pal || {});
    const s = opts.scale || 1;
    const rows = sprite.rows;
    const w = rows[0].length;
    for (let r = 0; r < rows.length; r++) {
      const row = rows[r];
      for (let c = 0; c < row.length; c++) {
        const ch = row[c];
        if (ch === '.' || !pal[ch]) continue;
        const cx = opts.flip ? (w - 1 - c) : c;
        ctx.fillStyle = pal[ch];
        ctx.fillRect(Math.round(x + cx * s), Math.round(y + r * s), s, s);
      }
    }
  }

  // ---------- paletas ----------
  const OUT = '#1a1220';

  // ---------- ratas ----------
  const RAT_TOP = [
    '................',
    '...........kk...',
    '..........kppk..',
    '.....kkkkkkgpk..',
    '....kgGGGGggggk.',
    '...kgGGggggggekk',
    '...kgggggggggggp',
  ];
  const RAT_A = RAT_TOP.concat([
    'p..kdggggggggkk.',
    '.p.kddddgggddk..',
    '..ppkkdkkkkdk...',
    '......kk..kk....',
  ]);
  const RAT_B = RAT_TOP.concat([
    '...kdggggggggkk.',
    'pp.kddddgggddk..',
    '..ppkkkdkkdkk...',
    '.....kk....kk...',
  ]);
  const RAT_PAL = { k: OUT, p: '#d98a98', e: '#0d0910', g: '#7d7685', G: '#a8a2b0', d: '#514a5a' };

  const RAT_TYPES = {
    comun:   { name: 'Rata común', pal: {}, hp: 1, reward: 1, desc: 'La de toda la vida. Un golpe y fuera.' },
    cloaca:  { name: 'Rata de cloaca', pal: { g: '#7a5a3e', G: '#a07a52', d: '#4f3826' }, hp: 2, reward: 3, desc: 'Sale por las alcantarillas. Más dura.' },
    peste:   { name: 'Rata de la peste', pal: { g: '#6f8a4e', G: '#94b06a', d: '#475e30', e: '#ffde3b' }, hp: 3, reward: 8, desc: 'Si escapa, contagia al barrio.' },
    albina:  { name: 'Rata albina', pal: { g: '#d8d4dc', G: '#f4f2f6', d: '#a9a3b0', e: '#e0323c' }, hp: 1, reward: 25, desc: 'Rara y muy rápida. Botín gordo.' },
    soldado: { name: 'Rata soldado', pal: {}, hp: 5, reward: 12, hat: 'helmet', desc: 'Lleva yelmo. Hace falta un buen mazo.' },
    ladrona: { name: 'Rata ladrona', pal: { g: '#4c4552', G: '#6c6475', d: '#332d38' }, hp: 2, reward: 15, hat: 'sack', desc: 'Te roba monedas si no la paras.' },
    rey:     { name: 'Rey Rata', pal: { g: '#5e4766', G: '#7f6589', d: '#3d2c44', e: '#e0323c' }, hp: 40, reward: 200, hat: 'crown', boss: true, desc: 'Jefe del distrito. Aparece cada cierto tiempo.' },
  };

  const HATS = {
    crown:  { x: 9, y: -2, rows: ['y.y.y', 'yrYry', 'yyyyy'], pal: { y: '#e8b923', Y: '#fff0a0', r: '#c8283a' } },
    helmet: { x: 8, y: 0, rows: ['.iiii.', 'iIIIIi', 'kkkkkk'], pal: { i: '#8d939c', I: '#c7cdd4', k: OUT } },
    sack:   { x: 5, y: 0, rows: ['..k..', '.kSk.', 'kSSSk', 'kS$Sk', 'kkkkk'], pal: { k: OUT, S: '#b08a52', $: '#f2c94c' } },
  };

  // Caja del sprite de rata: 16x14 (3 filas de margen superior para sombreros)
  const RAT_W = 16, RAT_H = 14, RAT_PAD = 3;
  function drawRat(ctx, type, x, y, opts) {
    opts = opts || {};
    const t = RAT_TYPES[type] || RAT_TYPES.comun;
    const s = (opts.scale || 1) * (t.boss && !opts.noBoss ? 2 : 1);
    const frame = opts.frame ? RAT_B : RAT_A;
    const pal = Object.assign({}, RAT_PAL, t.pal);
    if (opts.flash) { for (const k in pal) pal[k] = '#ffffff'; }
    drawSprite(ctx, { rows: frame, pal }, x, y + RAT_PAD * s, { scale: s, flip: opts.flip });
    if (t.hat) {
      const h = HATS[t.hat];
      const hw = h.rows[0].length;
      const hx = opts.flip ? (RAT_W - h.x - hw) : h.x;
      drawSprite(ctx, h, x + hx * s, y + (RAT_PAD + h.y) * s, { scale: s, flip: opts.flip });
    }
  }

  // ---------- objetos ----------
  const OBJ = {
    barril: { name: 'Barril', rows: [
      '..kkkkkk..', '.kbBBBBbk.', 'kbBBBBBBbk', 'kiiiiiiiik', 'kbBBBBBBbk', 'kbBbBBBBbk',
      'kbBBBBBBbk', 'kbBBBbBBbk', 'kiiiiiiiik', 'kbBBBBBBbk', '.kbBBBBbk.', '..kkkkkk..'],
      pal: { k: OUT, b: '#6b4423', B: '#9a6a3a', i: '#55585e' } },
    caja: { name: 'Caja', rows: [
      'kkkkkkkkkk', 'kBBBBBBBBk', 'kBkbbbbkBk', 'kBbkbbkbBk', 'kBbbkkbbBk',
      'kBbbkkbbBk', 'kBbkbbkbBk', 'kBkbbbbkBk', 'kBBBBBBBBk', 'kkkkkkkkkk'],
      pal: { k: OUT, b: '#8a5a30', B: '#b98a52' } },
    saco: { name: 'Saco de grano', rows: [
      '...k..k...', '....kk....', '...kssk...', '..kSSSSk..', '.kSSSSSSk.',
      'kSSSsSSSSk', 'kSSSSSSSsk', 'kSsSSSSSSk', 'kSSSSSSSSk', '.kkkkkkkk.'],
      pal: { k: OUT, S: '#c9a96e', s: '#9c7c4a' } },
    queso: { name: 'Queso (cebo)', rows: [
      '......kk.', '....kkyyk', '..kkyyyYk', 'kkyyoyyYk', 'kyyyyyyok', 'kyyoyyyYk', 'kkkkkkkkk'],
      pal: { k: OUT, y: '#f2c94c', Y: '#fff0a0', o: '#c98a1c' } },
    moneda: { name: 'Moneda', rows: [
      '.kkkkk.', 'kyYYYyk', 'kYyyyok', 'kYyYyok', 'kYyyyok', 'kyooook', '.kkkkk.'],
      pal: { k: OUT, y: '#e8b923', Y: '#fff0a0', o: '#b07d12' } },
    antorcha: { name: 'Antorcha', rows: [
      '..f..', '.fFf.', '.FwF.', '.fFf.', '..b..', '.kbk.', '.kbk.', 'iiiii', '.kbk.', '.kbk.', '..b..', '..b..'],
      pal: { k: OUT, f: '#ff8a2a', F: '#ffd65a', w: '#fff3c4', b: '#6b4423', i: '#55585e' } },
    trampa: { name: 'Ratonera', rows: [
      '..iiiiiii...', '..i.....i...', 'kkkkkkkkkkkk', 'kBBBBBBBByBk', 'kbbbbbbbbbbk', 'kkkkkkkkkkkk'],
      pal: { k: OUT, i: '#a7adb5', B: '#b98a52', b: '#8a5a30', y: '#f2c94c' } },
    veneno: { name: 'Veneno', rows: [
      '..kkk..', '..kck..', '..kgk..', '.kgggk.', 'kvvvvvk', 'kvVvvvk', 'kvvXvvk', 'kvvvvvk', 'kvvvvvk', '.kkkkk.'],
      pal: { k: OUT, c: '#8a5a30', g: '#b8d8e0', v: '#5fae3e', V: '#9be07a', X: '#f4efe6' } },
    mazo: { name: 'Mazo', rows: [
      '.kkkkkk.', 'kBBBBBBk', 'kBbbbbBk', 'kbbbbbbk', '.kkkkkk.', '...kbk..', '...kbk..',
      '...kbk..', '...kbk..', '...kbk..', '...kLk..', '...kLk..', '...kbk..', '...kk...'],
      pal: { k: OUT, B: '#9a9fa8', b: '#6b4423', L: '#c8283a' } },
    gato: { name: 'Gato cazador', rows: [
      '.k..k.......', 'kckkck......', 'kcccck......', 'kEccEk......', 'kcnnck....k.', '.kcck....kck',
      '.kcccck..kck', 'kcccccck.kk.', 'kccWWcccck..', 'kccWWccccck.', '.kkkkkkkkk..'],
      pal: { k: OUT, c: '#e0883a', E: '#3fbf5a', n: '#d98a98', W: '#f4efe6' } },
    cazador: { name: 'El cazarratas', rows: [
      '......kkkk......', '.....khhhhk.....', '....khhHhhhk....', '...khhhhhhhhk...', '..kkkkkkkkkkkk..',
      '.....kssssk.....', '.....kEssEk.....', '.....ksssnk.....', '.....kbbbbk.....', '....kttkkttk....',
      '...kttttttttk...', '..ksttttttttsk..', '..ktkttttttktk..', '..kskLLLLLLksk..', '...kttttTttk....',
      '...kttttttttk...', '...kttttttttk...', '....kppkkppk....', '...kppk..kppk...', '...kppk..kppk...',
      '...kBBk..kBBk...', '..kBBBk..kBBBk..', '..kkkkk..kkkkk..'],
      pal: { k: OUT, h: '#5b4636', H: '#7a604a', s: '#e8b48a', E: '#1a1220', n: '#c78e66', b: '#6b4a2e',
             t: '#3f6b47', T: '#2f5236', L: '#6b4423', p: '#4a4458', B: '#3a2a1e' } },
    alcantarilla: { name: 'Alcantarilla', rows: [
      'kkkkkkkkkkkkkkkk', 'kiKiKiKiKiKiKiKk', 'kiKiKiKiKiKiKiKk', 'kiKiKiKiKiKiKiKk', 'kiKiKiKiKiKiKiKk', 'kkkkkkkkkkkkkkkk'],
      pal: { k: OUT, i: '#5d5a5f', K: '#0b0809' } },
  };

  const SPLAT = { rows: ['..r...r...', '.rRr.rr.r.', 'rrRRrrRrr.', '.rrrrrrr..'], pal: { r: '#7a1d24', R: '#b0303a' } };
  const HIT = { rows: ['w...w', '.w.w.', '..W..', '.w.w.', 'w...w'], pal: { w: '#fff3c4', W: '#ffffff' } };

  // ---------- fuente de 3x5 para números flotantes ----------
  const DIGITS = {
    '0': ['111', '101', '101', '101', '111'], '1': ['010', '110', '010', '010', '111'],
    '2': ['111', '001', '111', '100', '111'], '3': ['111', '001', '111', '001', '111'],
    '4': ['101', '101', '111', '001', '001'], '5': ['111', '100', '111', '001', '111'],
    '6': ['111', '100', '111', '101', '111'], '7': ['111', '001', '010', '010', '010'],
    '8': ['111', '101', '111', '101', '111'], '9': ['111', '101', '111', '001', '111'],
    '+': ['000', '010', '111', '010', '000'],
  };
  function drawNumber(ctx, text, x, y, color) {
    let cx = x;
    for (const ch of String(text)) {
      const g = DIGITS[ch];
      if (g) {
        for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') { px(ctx, cx + c + 1, y + r + 1, OUT); }
        }
        for (let r = 0; r < 5; r++) for (let c = 0; c < 3; c++) {
          if (g[r][c] === '1') px(ctx, cx + c, y + r, color);
        }
      }
      cx += 4;
    }
  }

  // ---------- escena de la calle ----------
  const DAY = {
    sky: ['#6fa8dc', '#86b8e2', '#9ec8e8', '#b8d8ee', '#d4e6f0'],
    far: '#93aac0', far2: '#a9bccd',
  };
  const NIGHT = {
    sky: ['#0e1124', '#141a33', '#1b2242', '#232b52', '#2e3560'],
    far: '#1c2038', far2: '#252a48',
  };

  function drawSky(ctx, w, h, P, R, night) {
    const bands = P.sky.length;
    const bh = Math.ceil(h / bands);
    for (let y = 0; y < h; y++) {
      const b = Math.min(bands - 1, Math.floor(y / bh));
      rect(ctx, 0, y, w, 1, P.sky[b]);
      const inBand = y - b * bh;
      if (b > 0 && inBand < 3) { // dithering entre bandas
        ctx.fillStyle = P.sky[b - 1];
        const step = inBand === 0 ? 2 : (inBand === 1 ? 3 : 4);
        for (let x = (y % 2); x < w; x += step) ctx.fillRect(x, y, 1, 1);
      }
    }
    if (night) {
      for (let i = 0; i < 70; i++) {
        const x = Math.floor(R() * w), y = Math.floor(R() * h * 0.6);
        px(ctx, x, y, R() < 0.25 ? '#ffffff' : '#7d86b8');
      }
      // luna
      const mx = Math.floor(w * 0.82), my = 26, mr = 10;
      for (let y = -mr; y <= mr; y++) for (let x = -mr; x <= mr; x++) {
        const d = x * x + y * y;
        if (d <= mr * mr) px(ctx, mx + x, my + y, d > (mr - 1) * (mr - 1) ? '#c9c0a0' : '#f2e9c9');
      }
      px(ctx, mx - 3, my - 2, '#d8cfae'); px(ctx, mx - 2, my - 2, '#d8cfae'); px(ctx, mx + 3, my + 3, '#d8cfae');
      px(ctx, mx + 2, my + 4, '#d8cfae'); px(ctx, mx + 4, my - 4, '#d8cfae');
    } else {
      for (let i = 0; i < 4; i++) {
        const cx = Math.floor(R() * w), cy = 12 + Math.floor(R() * 40);
        for (let j = 0; j < 5; j++) {
          const ox = Math.floor((R() - 0.5) * 30), oy = Math.floor((R() - 0.5) * 6);
          rect(ctx, cx + ox, cy + oy, 14 + Math.floor(R() * 12), 5 + Math.floor(R() * 3), '#f4f8fb');
        }
        rect(ctx, cx - 18, cy + 5, 44, 2, '#dfe9f1');
      }
    }
  }

  function drawFarCity(ctx, w, gy, P, R) {
    // castillo y catedral al fondo
    const base = gy - 18;
    const castleX = Math.floor(w * 0.12);
    rect(ctx, castleX, base - 40, 60, 40, P.far);
    for (let i = 0; i < 60; i += 4) rect(ctx, castleX + i, base - 43, 2, 3, P.far);
    rect(ctx, castleX - 6, base - 62, 14, 62, P.far);
    rect(ctx, castleX + 50, base - 56, 14, 56, P.far);
    for (let i = 0; i < 14; i += 4) { rect(ctx, castleX - 6 + i, base - 65, 2, 3, P.far); rect(ctx, castleX + 50 + i, base - 59, 2, 3, P.far); }
    // bandera
    rect(ctx, castleX + 1, base - 74, 1, 9, P.far);
    rect(ctx, castleX + 2, base - 74, 6, 3, '#9e2a35');
    // catedral
    const cx = Math.floor(w * 0.62);
    rect(ctx, cx, base - 30, 40, 30, P.far2);
    for (let i = 0; i < 26; i++) rect(ctx, cx + 14 - Math.floor(i / 3), base - 30 - 26 + i, 12 + 2 * Math.floor(i / 3) - 12 + 2, 1, P.far2);
    rect(ctx, cx + 16, base - 70, 8, 40, P.far2);
    for (let i = 0; i < 18; i++) rect(ctx, cx + 20 - Math.floor(i / 4), base - 88 + i, 1 + 2 * Math.floor(i / 4), 1, P.far2);
    // tejados lejanos
    for (let x = 0; x < w; x += 14) {
      const hh = 6 + Math.floor(R() * 10);
      for (let i = 0; i < 7; i++) rect(ctx, x + i, base - hh - i, 14 - 2 * i, 1, P.far2);
      rect(ctx, x, base - hh, 14, hh + 18, P.far2);
    }
  }

  const PLASTER = ['#e6d6b0', '#d9c49a', '#d7d3c4', '#e2cfa8'];
  const ROOFS = [['#8a3a2c', '#6e2c22'], ['#6b4a3a', '#52372b'], ['#4d5566', '#3a4150'], ['#7a4b2a', '#5d381f']];
  const BEAM = '#4a2e1c';
  const SHUTTERS = ['#4f6b3a', '#7a3b2c', '#3d5a78'];

  function drawWindow(ctx, x, y, R, lights, shutter) {
    rect(ctx, x - 1, y - 1, 8, 9, BEAM);
    rect(ctx, x, y, 6, 7, '#2a3442');
    rect(ctx, x + 1, y + 1, 1, 2, '#5c7286');
    rect(ctx, x + 3, y, 1, 7, BEAM);
    rect(ctx, x, y + 3, 6, 1, BEAM);
    if (shutter) { rect(ctx, x - 4, y - 1, 3, 9, shutter); rect(ctx, x + 7, y - 1, 3, 9, shutter); }
    rect(ctx, x - 1, y + 8, 8, 1, '#8f8a80');
    if (R() < 0.6) lights.push({ kind: 'win', x, y });
  }

  function drawDoor(ctx, x, y) { // 9x14
    rect(ctx, x - 1, y - 1, 11, 15, BEAM);
    rect(ctx, x, y + 2, 9, 12, '#5a3822');
    rect(ctx, x + 2, y, 5, 2, '#5a3822'); rect(ctx, x + 1, y + 1, 7, 1, '#5a3822');
    for (let i = 2; i < 9; i += 3) rect(ctx, x + i, y + 2, 1, 12, '#432916');
    rect(ctx, x + 6, y + 8, 1, 1, '#e8b923');
    rect(ctx, x, y + 5, 9, 1, '#3a3a40'); rect(ctx, x, y + 10, 9, 1, '#3a3a40');
  }

  function drawHouse(ctx, x, w, h, gy, R, lights, props) {
    const floors = h > 84 ? 3 : 2;
    const fh = Math.floor((h - 4) / floors);
    const plaster = PLASTER[Math.floor(R() * PLASTER.length)];
    const roof = ROOFS[Math.floor(R() * ROOFS.length)];
    const shutter = R() < 0.6 ? SHUTTERS[Math.floor(R() * SHUTTERS.length)] : null;
    const topY = gy - floors * fh;
    // plantas (la baja más estrecha: voladizo medieval)
    for (let f = 0; f < floors; f++) {
      const fy = gy - (f + 1) * fh;
      const inset = f === 0 ? 3 : 0;
      const fx = x + inset, fw = w - 2 * inset;
      const base = f === 0 ? '#b8b0a0' : plaster;
      rect(ctx, fx, fy, fw, fh, base);
      if (f === 0) { // zócalo de piedra
        for (let yy = fy + 2; yy < fy + fh; yy += 4) for (let xx = fx + ((yy / 4) % 2 ? 0 : 3); xx < fx + fw; xx += 7) rect(ctx, xx, yy, 1, 4, '#8f877a');
        for (let yy = fy + 2; yy < fy + fh; yy += 4) rect(ctx, fx, yy, fw, 1, '#8f877a');
      }
      rect(ctx, fx, fy, fw, 2, BEAM);
      rect(ctx, fx, fy, 2, fh, BEAM); rect(ctx, fx + fw - 2, fy, 2, fh, BEAM);
      if (f > 0) {
        rect(ctx, fx - 1, fy + fh - 2, fw + 2, 2, BEAM); // viga del voladizo
        const panels = Math.max(2, Math.round(fw / 14));
        const pw = fw / panels;
        for (let p = 1; p < panels; p++) rect(ctx, fx + Math.round(p * pw) - 1, fy, 2, fh, BEAM);
        for (let p = 0; p < panels; p++) {
          const px0 = fx + Math.round(p * pw) + 1;
          if ((p + f) % 2 === 0 && R() < 0.8) {
            drawWindow(ctx, px0 + Math.round(pw / 2) - 4, fy + Math.round(fh / 2) - 4, R, lights, shutter);
          } else { // riostra diagonal
            const len = Math.min(Math.round(pw) - 3, fh - 3);
            for (let i = 0; i < len; i++) rect(ctx, px0 + i, fy + fh - 3 - i, 2, 1, BEAM);
          }
        }
      } else {
        drawDoor(ctx, fx + Math.floor(fw / 2) - 5, gy - 14);
        if (fw > 40) drawWindow(ctx, fx + 6, fy + 6, R, lights, null);
      }
    }
    // tejado
    const gable = R() < 0.55;
    const rh = gable ? Math.floor(w * 0.5) : 12;
    for (let i = 0; i < rh; i++) {
      let half;
      if (gable) half = Math.round(((i + 1) / rh) * (w / 2 + 3));
      else half = Math.round(w / 2 - 6 + (i / rh) * 9);
      const ry = topY - rh + i;
      const cx = x + w / 2;
      rect(ctx, cx - half, ry, half * 2, 1, i % 3 === 2 ? roof[1] : roof[0]);
      px(ctx, cx - half, ry, OUT); px(ctx, cx + half - 1, ry, OUT);
    }
    rect(ctx, x - 3, topY - 1, w + 6, 1, OUT);
    if (gable && R() < 0.7) drawWindow(ctx, x + Math.floor(w / 2) - 3, topY - Math.floor(rh / 2) - 1, R, lights, null);
    // chimenea
    if (R() < 0.6) {
      const chx = x + Math.floor(w * (gable ? 0.7 : 0.75));
      const chTop = topY - (gable ? Math.floor(rh * 0.55) : rh) - 8;
      rect(ctx, chx, chTop, 6, 12, '#7c6f66'); rect(ctx, chx - 1, chTop, 8, 2, '#5c524b');
    }
    // antorcha en la esquina
    if (R() < 0.5) props.push({ kind: 'antorcha', x: x + 1, y: gy - fh - 4 });
  }

  function drawStreetFloor(ctx, w, h, gy, R) {
    rect(ctx, 0, gy, w, h - gy, '#5a534b');
    rect(ctx, 0, gy, w, 3, '#6f675d');
    rect(ctx, 0, gy + 3, w, 1, '#3d3833');
    const shades = ['#8b8378', '#7a7268', '#958d80', '#857d72'];
    for (let y = gy + 5, row = 0; y < h; y += 5, row++) {
      let x = -(row % 2) * 4;
      while (x < w) {
        const sw = 5 + Math.floor(R() * 4);
        rect(ctx, x, y, sw - 1, 4, shades[Math.floor(R() * shades.length)]);
        px(ctx, x, y, '#a39a8c');
        x += sw;
      }
    }
    // charcos
    for (let i = 0; i < 2; i++) {
      const cx = Math.floor(R() * (w - 40)) + 20, cy = gy + 16 + Math.floor(R() * (h - gy - 26));
      rect(ctx, cx - 8, cy, 16, 2, '#4d5a6a'); rect(ctx, cx - 5, cy - 1, 10, 1, '#4d5a6a'); rect(ctx, cx - 4, cy, 3, 1, '#7d8ea0');
    }
  }

  function glow(ctx, cx, cy, r, color) {
    ctx.fillStyle = color;
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      const d = Math.sqrt(x * x + y * y) / r;
      if (d > 1) continue;
      // tres anillos con tramado, sin degradado suave
      const lvl = d < 0.4 ? 3 : d < 0.7 ? 2 : 1;
      const keep = lvl === 3 || (lvl === 2 && (x + y) % 2 === 0) || (lvl === 1 && x % 2 === 0 && y % 2 === 0);
      if (keep) ctx.fillRect(cx + x, cy + y, 1, 1);
    }
  }

  /** Dibuja la calle completa. Devuelve info útil (suelo, alcantarillas) para colocar ratas. */
  function renderStreet(ctx, opts) {
    const w = opts.w || 320, h = opts.h || 180;
    const night = opts.time === 'night';
    const P = night ? NIGHT : DAY;
    const R = rng(opts.seed || 7);
    const gy = opts.groundY || Math.round(h * 0.7);

    drawSky(ctx, w, h, P, R, night);
    drawFarCity(ctx, w, gy, P, R);

    // capa de primer plano en un canvas aparte para poder teñirla de noche
    const fg = document.createElement('canvas'); fg.width = w; fg.height = h;
    const f = fg.getContext('2d');
    const lights = [], props = [];
    let x = -6;
    while (x < w) {
      const hw = 44 + Math.floor(R() * 20);
      const hh = 72 + Math.floor(R() * 34);
      drawHouse(f, x, hw, Math.min(hh, gy - 8), gy, R, lights, props);
      x += hw + (R() < 0.3 ? 6 : 0);
    }
    // cartel de taberna
    const sx = Math.floor(w * 0.36);
    rect(f, sx, gy - 52, 12, 1, '#2a2a2e'); rect(f, sx + 2, gy - 51, 1, 3, '#2a2a2e'); rect(f, sx + 9, gy - 51, 1, 3, '#2a2a2e');
    rect(f, sx, gy - 48, 12, 9, BEAM); rect(f, sx + 1, gy - 47, 10, 7, '#b98a52');
    rect(f, sx + 4, gy - 46, 4, 5, '#e8b923'); rect(f, sx + 8, gy - 45, 1, 3, '#e8b923'); rect(f, sx + 4, gy - 46, 4, 1, '#fff3c4');

    drawStreetFloor(f, w, h, gy, R);

    const grates = (opts.grates || [0.62]).map(g => ({ x: Math.floor(w * g), y: gy + 12 }));
    grates.forEach(g => drawSprite(f, OBJ.alcantarilla, g.x, g.y));

    // objetos junto a las paredes
    const stuff = ['barril', 'caja', 'saco', 'barril', 'caja'];
    for (let i = 0; i < 5; i++) {
      const o = OBJ[stuff[i]];
      const ox = Math.floor(10 + R() * (w - 30));
      drawSprite(f, o, ox, gy - o.rows.length + 3);
      if (stuff[i] === 'caja' && R() < 0.6) drawSprite(f, OBJ.caja, ox + 2, gy - 2 * o.rows.length + 3);
    }

    if (night) {
      f.globalCompositeOperation = 'source-atop';
      f.fillStyle = 'rgba(16,18,58,0.55)';
      f.fillRect(0, 0, w, h);
      f.globalCompositeOperation = 'source-over';
      lights.forEach(l => {
        rect(f, l.x, l.y, 6, 7, '#ffcf5a');
        rect(f, l.x + 1, l.y + 1, 2, 2, '#fff0b0');
        rect(f, l.x + 3, l.y, 1, 7, '#5a3418'); rect(f, l.x, l.y + 3, 6, 1, '#5a3418');
      });
      props.forEach(p => glow(f, p.x + 2, p.y + 2, 18, 'rgba(255,170,70,0.16)'));
      grates.forEach(g => { px(f, g.x + 5, g.y + 3, '#ff3b3b'); px(f, g.x + 7, g.y + 3, '#ff3b3b'); });
    }
    props.forEach(p => drawSprite(f, OBJ.antorcha, p.x, p.y));

    ctx.drawImage(fg, 0, 0);
    return { w, h, groundY: gy, grates };
  }

  // ---------- campo de juego interactivo (boceto / spike) ----------
  class RatField {
    constructor(canvas, opts) {
      this.c = canvas; this.ctx = canvas.getContext('2d');
      this.o = Object.assign({ w: 320, h: 180, time: 'night', seed: 7, maxRats: 6, spawnMs: 900, types: { comun: 70, cloaca: 20, peste: 6, albina: 4 } }, opts || {});
      canvas.width = this.o.w; canvas.height = this.o.h;
      this.bg = document.createElement('canvas'); this.bg.width = this.o.w; this.bg.height = this.o.h;
      this.info = renderStreet(this.bg.getContext('2d'), this.o);
      this.rats = []; this.fx = []; this.spawnT = 0; this.last = 0;
      this.R = rng((this.o.seed || 7) * 31);
      canvas.addEventListener('pointerdown', e => this.click(e));
      canvas.style.cursor = cursorUrl();
      for (let i = 0; i < (this.o.initial ?? 3); i++) { this.spawn(); const r = this.rats[this.rats.length - 1]; r.x = 20 + this.R() * (this.o.w - 60); r.y = this.info.groundY + 2 + this.R() * (this.o.h - this.info.groundY - 16); }
      this.draw();
      requestAnimationFrame(t => this.loop(t));
    }
    pickType() {
      const entries = Object.entries(this.o.types);
      const total = entries.reduce((a, [, v]) => a + v, 0);
      let r = this.R() * total;
      for (const [k, v] of entries) { if ((r -= v) < 0) return k; }
      return 'comun';
    }
    spawn(type) {
      type = type || this.pickType();
      const t = RAT_TYPES[type];
      const { w, h, groundY, grates } = this.info;
      const fromGrate = this.R() < 0.5 && grates.length;
      const dir = this.R() < 0.5 ? 1 : -1;
      const sc = t.boss ? 2 : 1;
      let x, y;
      if (fromGrate) { const g = grates[Math.floor(this.R() * grates.length)]; x = g.x; y = g.y - 6; }
      else { x = dir > 0 ? -RAT_W * sc : w; y = groundY + 2 + this.R() * (h - groundY - 14 * sc - 2); }
      const speed = (type === 'albina' ? 60 : 22 + this.R() * 14) * (t.boss ? 0.5 : 1);
      this.rats.push({ type, x, y, dir, speed, hp: t.hp, maxHp: t.hp, t: 0, flash: 0, pause: 0, sc });
    }
    click(e) {
      const r = this.c.getBoundingClientRect();
      const mx = (e.clientX - r.left) * this.o.w / r.width;
      const my = (e.clientY - r.top) * this.o.h / r.height;
      for (let i = this.rats.length - 1; i >= 0; i--) {
        const rt = this.rats[i];
        const s = rt.sc;
        if (mx >= rt.x - 2 && mx <= rt.x + RAT_W * s + 2 && my >= rt.y + RAT_PAD * s - 2 && my <= rt.y + RAT_H * s + 2) {
          rt.hp -= (this.o.damage ? this.o.damage() : 1); rt.flash = 0.08;
          this.fx.push({ kind: 'hit', x: mx - 2, y: my - 2, t: 0, life: 0.15 });
          if (rt.hp <= 0) {
            this.rats.splice(i, 1);
            const rew = RAT_TYPES[rt.type].reward;
            this.fx.push({ kind: 'splat', x: rt.x + 3 * s, y: rt.y + 10 * s, t: 0, life: 2.5 });
            this.fx.push({ kind: 'num', x: rt.x + 4, y: rt.y, text: '+' + rew, t: 0, life: 0.9 });
            this.fx.push({ kind: 'coin', x: rt.x + 6, y: rt.y + 4, t: 0, life: 0.6 });
            this.o.onKill && this.o.onKill(rt.type, rew);
          }
          return;
        }
      }
      this.o.onMiss && this.o.onMiss();
    }
    loop(ts) {
      const dt = Math.min(0.05, (ts - (this.last || ts)) / 1000); this.last = ts;
      this.spawnT += dt * 1000;
      if (this.spawnT > this.o.spawnMs && this.rats.length < this.o.maxRats) { this.spawnT = 0; this.spawn(); }
      const { w, h, groundY } = this.info;
      for (const rt of this.rats) {
        rt.t += dt; rt.flash = Math.max(0, rt.flash - dt);
        if (rt.pause > 0) { rt.pause -= dt; continue; }
        rt.x += rt.dir * rt.speed * dt;
        if (this.R() < 0.004) rt.pause = 0.4 + this.R() * 0.8; // se para a olisquear
        if (this.R() < 0.003) rt.dir *= -1;
        const maxY = h - RAT_H * rt.sc - 1;
        rt.y = Math.max(groundY - 4, Math.min(maxY, rt.y + (this.R() - 0.5) * 0.6));
      }
      this.rats = this.rats.filter(rt => rt.x > -40 && rt.x < w + 40);
      this.fx.forEach(f => f.t += dt);
      this.fx = this.fx.filter(f => f.t < f.life);
      this.draw();
      requestAnimationFrame(t => this.loop(t));
    }
    draw() {
      const c = this.ctx;
      c.drawImage(this.bg, 0, 0);
      for (const f of this.fx) if (f.kind === 'splat') { c.globalAlpha = Math.min(1, (f.life - f.t) * 2); drawSprite(c, SPLAT, f.x, f.y); c.globalAlpha = 1; }
      const sorted = this.rats.slice().sort((a, b) => a.y - b.y);
      for (const rt of sorted) {
        const moving = rt.pause <= 0;
        drawRat(c, rt.type, rt.x, rt.y, { frame: moving ? Math.floor(rt.t * 8) % 2 : 0, flip: rt.dir < 0, flash: rt.flash > 0 });
        if (rt.maxHp > 1 && rt.hp < rt.maxHp) {
          const bw = 12 * rt.sc;
          rect(c, rt.x + 2, rt.y + 1, bw, 2, OUT);
          rect(c, rt.x + 2, rt.y + 1, Math.max(1, Math.round(bw * rt.hp / rt.maxHp)), 2, '#c8283a');
        }
      }
      for (const f of this.fx) {
        if (f.kind === 'hit') drawSprite(c, HIT, f.x, f.y);
        if (f.kind === 'num') drawNumber(c, f.text, f.x, f.y - f.t * 18, '#f2c94c');
        if (f.kind === 'coin') drawSprite(c, OBJ.moneda, f.x, f.y - f.t * 30);
      }
    }
  }

  let _cursor = null;
  function cursorUrl() {
    if (_cursor) return _cursor;
    const cv = document.createElement('canvas'); cv.width = 32; cv.height = 32;
    const c = cv.getContext('2d');
    c.save(); c.translate(16, 16); c.rotate(-0.6); c.translate(-8, -14);
    drawSprite(c, OBJ.mazo, 0, 0, { scale: 2 });
    c.restore();
    _cursor = 'url(' + cv.toDataURL() + ') 6 6, pointer';
    return _cursor;
  }

  global.RatArt = { rng, rect, px, drawSprite, drawRat, drawNumber, renderStreet, RatField, OBJ, RAT_TYPES, RAT_W, RAT_H, SPLAT };
})(window);
