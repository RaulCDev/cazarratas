// Campaign layout: districts in order of progress, with their zones.
export const CIUDAD = 'Altamuralla';

// x,z = centre · giro = street orientation · plaza = radius without houses · ratas = [min, max] per house
export const K = 1.45; // city size: spreads everything out without enlarging the houses
const BASE = [
  { id: 'aldea', nombre: 'Haystead Village', x: -54, z: 34, giro: 0.3, plaza: 4, ratas: [3, 9], zonas: ['Threshing Floor', 'The Mill', 'The Hermitage'], tejas: [0xb5924e, 0xa38045, 0x8f6f3c], yesos: [0xc9b58c, 0xb39a70], w: [2.2, 2.9], d: 2.3, h: [1.2, 1.5],
    nota: 'Where it all begins: a few thatched houses and your first mallet.' },
  { id: 'arrabal', nombre: 'Westside Slums', x: -23, z: -3, giro: 0.12, plaza: 2.6, ratas: [8, 18], zonas: ['Old Gate', 'The Stables', 'The Ovens'], tejas: [0x74503a, 0x8a5a3e, 0x66493a], yesos: [0xb79f78, 0xa88e68, 0xc4b08a], w: [1.4, 1.9], d: 1.7, h: [1.3, 2.0],
    nota: 'The first street behind the wall. Poor, cramped houses.' },
  { id: 'tenerias', nombre: 'The Tanneries', x: 2, z: 14, giro: -0.22, plaza: 3.6, ratas: [14, 28], zonas: ['The Dyeworks', 'The Slaughterhouse', 'Leather Street', 'Lower Bank'], tejas: [0x5e4a3e, 0x6e4634, 0x54463e], yesos: [0x9c8a6c, 0xa8946e, 0x8e7c62], w: [1.5, 2.1], d: 1.7, h: [1.4, 2.1],
    nota: 'Leather, dye and waste: paradise for sewer rats.' },
  { id: 'gremios', nombre: 'The Guilds', x: -14, z: -23, giro: 0.42, plaza: 4, ratas: [20, 40], zonas: ['Smiths', 'Carpenters', 'Weavers', 'The Mint'], tejas: [0x4f5660, 0x5c626a, 0x474c56], yesos: [0xc8b894, 0xbca680, 0xd0c4a6], w: [1.6, 2.2], d: 1.8, h: [1.8, 2.6],
    nota: 'Workshops and forges. Tool upgrades come from here.' },
  { id: 'plaza', nombre: 'Main Square', x: 10, z: -7, giro: 0, plaza: 6.5, ratas: [30, 60], zonas: ['The Arcades', 'The Exchange', 'Spice Row', 'The Taverns'], tejas: [0x9a4a34, 0xa85238, 0x8a4230], yesos: [0xd8c8a0, 0xcdb78e, 0xe0d2b0], w: [1.5, 2.1], d: 1.8, h: [2.2, 3.1],
    nota: 'The heart of the city. So much food that the rats do not bother to hide.' },
  { id: 'catedral', nombre: 'The Cathedral', x: 9, z: -30, giro: -0.1, plaza: 7.5, ratas: [45, 80], zonas: ['The Cloister', 'The Hospital', 'The Scribes'], tejas: [0x5a5f6a, 0x6a5a52, 0x4e5562], yesos: [0xc8c2b2, 0xb8b2a2, 0xd2ccba], w: [1.6, 2.2], d: 1.8, h: [2.0, 2.9],
    nota: 'Source of the plague. The rats here are infectious.' },
  { id: 'puerto', nombre: 'The Port', x: 40, z: 10, giro: -0.35, plaza: 3, ratas: [60, 110], zonas: ['The Docks', 'Warehouses', 'Fishermen'], tejas: [0x3f6068, 0x4a5a5e, 0x5e4a3e], yesos: [0xa8a08c, 0x988c74, 0xb4a888], w: [1.7, 2.6], d: 2.0, h: [1.6, 2.4],
    nota: 'Across the river. Every ship brings more rats.' },
  { id: 'alta', nombre: 'Upper Town', x: 47, z: -10, giro: 0.2, plaza: 3.6, ratas: [90, 160], zonas: ['Mansions', 'The Gardens', 'Royal Street'], tejas: [0x34506e, 0x3c5a7a, 0x4a4e72], yesos: [0xe4dcc8, 0xdcd2bc, 0xece4d2], w: [2.4, 3.2], d: 2.4, h: [2.5, 3.4], ancho: 2.4,
    nota: 'Mansions with huge cellars. They pay very well.' },
  { id: 'castillo', nombre: 'The Castle', x: 38, z: -31, giro: 0, plaza: 8.6, ratas: [150, 260], zonas: ['The Barracks', 'The Royal Stables', 'The Bailey'], tejas: [0x4a5668, 0x545e70], yesos: [0x9a968c, 0x8e8a82], w: [1.8, 2.4], d: 2, h: [2.0, 2.8],
    nota: 'Lair of the Rat King. End of the campaign.' },
];
export const DISTRITOS = BASE.map((D) => ({ ...D, x: D.x * K, z: D.z * K }));
export const ALDEA = DISTRITOS[0];

const pts = (l) => l.map(([x, z]) => [x * K, z * K]);
export const RIO = pts([[34, -125], [27, -70], [23, -46], [24, -30], [26, -12], [23, 4], [22, 18], [27, 32], [38, 50], [46, 75], [52, 125]]);
export const CAMINOS = [
  [[-54, 34], [-50, 18], [-43, 3], [-36, -5], [-23, -3], [-8, -5], [10, -7], [25, -3], [40, 10]],
  [[10, -7], [6, 6], [2, 14], [2, 27], [-3, 42], [4, 75], [2, 125]],
  [[10, -7], [9, -30]],
  [[-8, -5], [-14, -23], [-20, -38], [-27, -60], [-24, -125]],
  [[9, -22], [24, -20], [47, -10], [60, -7], [90, -3], [140, -8]],
  [[47, -10], [42, -22]],
  [[-54, 34], [-78, 46], [-140, 52]],
  [[-54, 34], [-38, 45], [-3, 42]],
].map(pts);
