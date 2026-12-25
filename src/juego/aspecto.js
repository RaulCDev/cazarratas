// What each kind of rat looks like: colours, fur pattern, proportions and accessories. The models are in motor/fauna.js.
import { COSAS, esqueleto, gelatina, nudo, rata } from '../motor/fauna.js';
import { GALAS, balaC, calavera, coloso, peluca, rueda, tomo } from '../motor/galas.js';
import { OFICIOS } from '../motor/oficios.js';
import { PERFIL } from '../motor/atuendo.js';
import { carton, jaula, tunel } from '../motor/captura.js';
import { metal, tono } from '../motor/tono.js';

Object.assign(COSAS, GALAS, OFICIOS, PERFIL); const PIEL = 0xe89a94;
export const ASPECTO = {
  // the horde
  comun: { lomo: 0x8a6846, vientre: 0xcdb48e, piel: PIEL },
  parda: { lomo: 0xa4602c, vientre: 0xe0ac70, piel: PIEL, oreja: 1.15, gordo: 0.94 },
  negra: { lomo: 0x4e4854, vientre: 0x857a84, piel: 0xc08890, ojo: 0xffc040, gordo: 0.9, largo: 1.06, cola: 1.1 },
  raton: { lomo: 0x9a96a0, vientre: 0xe4dcdc, piel: 0xffb0b0, oreja: 1.65, cabeza: 1.25, escala: 0.8, cola: 1.15 },
  tinosa: { lomo: 0x7a7050, vientre: 0xb4a47c, piel: 0xc88a78, mancha: 0xe0a08c, pat: 1, mp: [9, 0.36, 2], pelo: 0.36, rota: true, gordo: 0.88, ceja: true, ojo: 0xffd040 },
  manchada: { lomo: 0xf0e8dc, vientre: 0xffffff, piel: 0xffb0a8, mancha: 0x4a3c3c, pat: 3, mp: [8, 0.02, 1], manchaH: 0x4a3c3c, mpH: [8, -9, 1], pelo: 0.14, orejaM: 0x4a3c3c },
  // special ones
  lazo: { lomo: 0xff86b8, vientre: 0xffd8e8, piel: 0xffb8c0, ojo: 0x4a1030, pestana: true, pelo: 0.12, oreja: 1.15, a: ['lazo'] },
  dorada: { lomo: 0xf6b428, vientre: 0xffe898, piel: 0xffcf90, ojo: 0x3a1c08, brillo: 16, pelo: 0.05, contraste: 1.25, a: ['corona'] },
  albina: { lomo: 0xe4ecff, vientre: 0xffffff, piel: 0xffb8c0, ojo: 0xe82038, gordo: 0.84, largo: 1.12, pelo: 0.12, a: ['bufanda'] },
  bomba: { lomo: 0xee7020, vientre: 0xffc070, piel: 0xf0a888, ceja: true, a: ['dinamita'] },
  peste: { lomo: 0x5a9c34, vientre: 0xb4d468, piel: 0xb8c468, mancha: 0xa8e048, pat: 1, mp: [10, 0.33, 4], pelo: 0.3, a: ['peste'] },
  ladrona: { lomo: 0x8458c0, vientre: 0xc4a4e8, piel: 0xe0a8d0, a: ['antifaz', 'saco'] },
  sargento: { lomo: 0xc03228, vientre: 0xf09070, piel: 0xe89484, gordo: 1.14, ceja: true, a: ['casco'] },
  hucha: { lomo: 0xffa0b4, vientre: 0xffd0d8, piel: 0xff8ca4, gordo: 1.5, pelo: 0, brillo: 18, cola: 0.6, pata: 0.8, pesada: true, a: ['hucha'] },
  clueca: { lomo: 0xa07858, vientre: 0xf0c8a8, piel: PIEL, gordo: 1.26, largo: 1.06, ceja: true, pesada: true, a: ['crias'] },
  cria: { lomo: 0xf4a8a8, vientre: 0xffd0cc, piel: 0xffb8b4, escala: 0.5, cabeza: 1.5, oreja: 0.6, pelo: 0, cola: 0.8 },
  hueso: { modelo: esqueleto },
  globo: { lomo: 0xc09468, vientre: 0xf0dcb8, piel: PIEL, gordo: 1.05, flota: 0.12, escala: 0.8, cola: 0.8, a: ['globos'] },
  maga: { lomo: 0x7c8cb4, vientre: 0xd4dcf0, piel: 0xe0b0c0, a: ['mago'] },
  acero: { lomo: 0x5a5460, vientre: 0x8c8490, piel: 0xb88890, gordo: 1.08, pesada: true, a: ['armadura'] },
  reloj: { lomo: 0xc88a3c, vientre: 0xe8b868, piel: 0xa87840, ojo: 0x60f0ff, brillo: 18, pelo: 0, contraste: 1.3, oreja: 0.95, a: ['cuerda'], metal: true },
  moco: { modelo: gelatina, lomo: 0x5ad848 },
  diamante: { lomo: 0x7ce0ff, vientre: 0xd8f8ff, piel: 0xa8ecff, ojo: 0x1030a0, facetas: true, pelo: 0, contraste: 1.35, nariz: 0xffffff },
  cofre: { lomo: 0x94683c, vientre: 0xdcb884, piel: PIEL, gordo: 1.1, pesada: true, a: ['cofre'] },
  obispa: { lomo: 0xb89cd8, vientre: 0xf0e4ff, piel: 0xe8b0c8, a: ['mitra'] },
  minera: { lomo: 0x8a7462, vientre: 0xc8b094, piel: PIEL, gordo: 1.08, oreja: 1.12, cabeza: 1.2, a: ['minero'] },
  presidiaria: { lomo: 0xb4a698, vientre: 0xe0d6c8, piel: PIEL, gordo: 1.04, ceja: true, pesada: true, a: ['preso'] },
  mutante: { lomo: 0x24b8a0, vientre: 0xb8f4d4, piel: 0xe088d8, mancha: 0xb048d8, pat: 1, mp: [10, 0.32, 3], ojo: 0xffe040, pelo: 0.18, a: ['probeta'] },
  diva: { lomo: 0xe8a884, vientre: 0xffe4cc, piel: 0xf4a4a4, gordo: 1.3, pelo: 0.12, pestana: true, pesada: true, a: ['diva'] },
  tragaperras: { lomo: 0xf4e6cc, vientre: 0xffffff, piel: PIEL, gordo: 1.08, pelo: 0.14, pesada: true, a: ['tragaperras'] },
  flautista: { lomo: 0xb87c48, vientre: 0xf0d4a8, piel: PIEL, cola: 1.1, alza: 0.34, a: ['flautista'] },
  vampira: { lomo: 0xccc4e0, vientre: 0xf4f0fc, piel: 0xd898b4, ojo: 0xf01830, oreja: 1.12, pelo: 0.12, a: ['vampira'] },
  pirata: { lomo: 0x946a48, vientre: 0xdcb88c, piel: PIEL, gordo: 1.04, a: ['pirata'] },
  colmena: { lomo: 0xffc628, vientre: 0xfff0b0, piel: 0xf0a070, mancha: 0x30242c, pat: 2, mp: [5.6, 0.42, -9], gordo: 1.12, pelo: 0.3, pesada: true, a: ['colmena'] },
  camarera: { lomo: 0xb8a8b8, vientre: 0xf4ecf4, piel: PIEL, pestana: true, a: ['camarera'] },
  papa: { lomo: 0xa88468, vientre: 0xf0dcc4, piel: PIEL, gordo: 1.16, nariz: 0xff2030, a: ['navidad', 'regalos'] },
};
export const JEFES = { // in a bigger cell
  rey: { lomo: 0x6a3488, vientre: 0xb080c8, piel: 0xe098b8, ojo: 0xff4028, gordo: 1.3, ceja: true, pesada: true, a: ['capa', 'corona', 'cetro'] },
  carnicera: { lomo: 0xb07c70, vientre: 0xf0c8b8, piel: 0xe09088, gordo: 1.42, ceja: true, pesada: true, a: ['delantal'] },
  caldera: { lomo: 0x7a6a68, vientre: 0x988884, piel: 0xa07040, gordo: 1.15, pesada: true, a: ['caldera'], metal: true },
  abadesa: { lomo: 0x7c9440, vientre: 0xc8d878, piel: 0xb0b860, gordo: 1.2, pelo: 0.34, pesada: true, a: ['abadesa'] },
  verdugo: { lomo: 0x54404c, vientre: 0x8c7078, piel: 0xb07c84, gordo: 1.25, pesada: true, a: ['verdugo'] },
  nudo: { modelo: nudo, lomo: 0x8a4a34, vientre: 0xd8a078, piel: PIEL, ceja: true },
  posadera: { lomo: 0xc48c5c, vientre: 0xf4d4ac, piel: PIEL, gordo: 1.3, ceja: true, pesada: true, a: ['posadera'] },
  quesona: { lomo: 0xa89484, vientre: 0xe0d0bc, piel: PIEL, gordo: 1.06, cabeza: 1.3, oreja: 1.1, ceja: true, pesada: true, a: ['quesona'] },
  buzo: { lomo: 0xd4b070, vientre: 0xb89458, piel: 0x5c5468, gordo: 1.24, pelo: 0.06, pesada: true, a: ['buzo'] },
  bibliotecaria: { lomo: 0xa898b0, vientre: 0xe8dce4, piel: PIEL, gordo: 1.2, oreja: 0.78, ceja: true, pesada: true, a: ['bibliotecaria'] },
  coloso: { modelo: coloso },
  capitana: { lomo: 0x9a6c44, vientre: 0xe0bc90, piel: PIEL, gordo: 1.3, ceja: true, pesada: true, a: ['capitana'] },
  alquimista: { lomo: 0xb8a48c, vientre: 0xf0e0c8, piel: 0xf0c840, gordo: 1.16, oreja: 0.8, pesada: true, a: ['alquimista'] },
  marquesa: { lomo: 0xf4dcd8, vientre: 0xfff4f0, piel: 0xffb4b4, gordo: 1.24, pelo: 0.08, pestana: true, pesada: true, a: ['marquesa'] },
  relojera: { lomo: 0x948a98, vientre: 0xd8d0d4, piel: PIEL, gordo: 1.18, oreja: 0.85, ceja: true, pesada: true, a: ['relojera'] },
  fantasma: { lomo: 0x54486a, vientre: 0x8c7ca0, piel: 0xc89aa8, gordo: 1.22, pesada: true, a: ['fantasma'] },
  pinata: { lomo: 0xff4f9a, vientre: 0xff80b8, piel: 0x38c0f0, ojo: 0x201028, gordo: 1.3, pelo: 0, pata: 0.85, pestana: true, nariz: 0xffe040, a: ['flecos'] }, // not a boss, but it needs the big cell
  forajida: { lomo: 0xc07238, vientre: 0xf4cc98, piel: PIEL, gordo: 1.1, gorro: ['extramuros', 0], a: ['parche', 'bandolera'] }, // neither is the outlaw of the day: `disfraza` says what she looks like
};
// the same ones in the middle of a trick, and the things that fly across the arena. After the bosses: their row in the sheet is the number of their kind
const pose = (k, d) => ({ ...JEFES[k], ...d }); Object.assign(JEFES, {
  posadera_bebe: pose('posadera', { pose: 'bebe', alza: 0.42 }), quesona_rueda: { modelo: rueda }, bibliotecaria_calla: pose('bibliotecaria', { pose: 'calla' }), coloso_roto: { modelo: coloso, sinCabeza: true }, alquimista_bebe: pose('alquimista', { pose: 'bebe', alza: 0.42 }),
  marquesa_3: pose('marquesa', { pelucas: 3 }), marquesa_2: pose('marquesa', { pelucas: 2 }), marquesa_1: pose('marquesa', { pelucas: 1 }), marquesa_0: pose('marquesa', { pelucas: 0 }), calavera: { modelo: calavera }, bala: { modelo: balaC }, tomo: { modelo: tomo }, peluca: { modelo: peluca },
});
const BUSCADA = { forajida: {}, forajida_burla: { pose: 'pie' }, forajida_ko: { pose: 'mareo' }, forajida_carton: { modelo: carton }, forajida_tunel: { modelo: tunel } }; Object.assign(JEFES, { jaula: { modelo: jaula } });
export const FILAS_BUSCADA = Object.keys(BUSCADA);
export function disfraza(d) { for (const k in BUSCADA) JEFES[k] = { ...d, ...BUSCADA[k] }; } disfraza(JEFES.forajida);
export function crea(d) {
  if (d.modelo) return d.modelo(d); const q = { ...d }; if (d.metal) { q.cuerpoM = metal(d.lomo, { vientre: d.vientre, corte: 0.12 }); q.pielM = metal(d.piel); } if (typeof d.orejaM === 'number') q.orejaM = tono(d.orejaM); return rata(q);
}
