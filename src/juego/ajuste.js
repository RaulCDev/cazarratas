// Numbers that come out of playing, not out of thinking: pruebas/dureza.mjs plays the whole game and writes the toughness, the quotas and the bosses;
// pruebas/afina.mjs measures every weapon on its own and writes the other two tables.

// Toughness of a common rat of each sector when you arrive, in times your base damage at that moment
export const PESO = [1, 2.5, 5, 25, 50, 90, 140, 260, 500, 1000, 2300, 5000, 11000, 25000, 56000, 124000, 273000, 601000, 1320000, 2900000, 6380000, 14000000, 30800000, 67800000, 149000000, 328000000];
// Health of a common rat, rats you have to kill, health of the boss (in common rats) and base damage people arrive with
export const HP = [1, 81, 1700, 110000, 1.9e6, 2.4e7, 4e8, 2.2e9, 4.7e9, 4.3e10, 4.3e11, 1.4e12, 5.5e12, 3.7e13, 4.4e14, 1.1e16, 1.1e17, 8.3e17, 7.7e19, 2.4e21];
export const CUOTA = [770, 6900, 19000, 42000, 70000, 100000, 150000, 190000, 260000, 350000, 450000, 520000, 670000, 850000, 1.2e6, 1.6e6, 1.7e6, 2.1e6, 2.7e6, 3e6];
export const JEFE = [42, 1500, 1500, 870, 360, 240, 42, 60, 42, 81, 120, 190, 1200, 1200, 110, 620, 2000, 2000, 2000, 2000];
export const DANO = [1, 34, 81, 220, 1800, 11000, 28000, 85000, 210000, 360000, 1.8e6, 9.3e6, 2.1e7, 8e7, 1.7e8, 1.4e9, 3.4e9, 1e10, 6.7e10, 3.6e11];
// What each weapon deals on the day you get it, as a share of the toughness of that sector
export const PARTE = { cepos: 10.9, tenazas: 16, ballesta: 44.6, veneno: 22.3, barril: 34.9, lupa: 129, choricera: 22.3, desague: 5.19, cuervos: 17, fuego: 32.2, guillotina: 48.8, campanas: 0.322, incienso: 10, vudu: 3.12, torres: 15.7, tormenta: 11.6, escarcha: 9.89, sierra: 4.85, automatas: 9.91, pendulo: 11.4, escoba: 0.139, gatos: 9.94 };
// Exponent of the skills that raise the damage of each weapon: above 1 they are worth more than what ramas.js says, below 1 less
export const EXPO = { dMazo: 0.9, dBal: 0.75, dFuego: 2.8, dLupa: 0.75, dVudu: 2.021, dTen: 0.75, dVen: 0.983, dBar: 1.477, dRayo: 1, dHielo: 1, dSierra: 1, dDes: 1.316, dCamp: 0.75, dEsc: 1, dGato: 1.476, dTrampa: 1.338, dCuervo: 2.02, dCho: 1.92, dIncen: 1.92, dGui: 2.367, dTorre: 1, dAuto: 1, dPen: 1 };
