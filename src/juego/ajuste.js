// Numbers that come out of playing, not out of thinking: pruebas/dureza.mjs plays the whole game and writes the toughness and the quotas;
// pruebas/afina.mjs measures every weapon on its own and writes the other two tables.

// Toughness of a common rat of each sector when you arrive, in times your base damage at that moment
export const PESO = [1, 2.5, 5, 25, 50, 90, 140, 260, 500, 1000, 2300, 5000, 11000, 25000, 56000, 124000, 273000, 601000, 1320000, 2900000, 6380000, 14000000, 30800000, 67800000, 149000000, 328000000];
// Health of a common rat, rats you have to kill, health of the boss (in common rats) and base damage people arrive with
export const HP = [1, 120, 3100, 270000, 6e6, 4.8e7, 6.3e8, 3.6e9, 1.6e10, 1.6e11, 9.6e11, 3.2e12, 1.6e13, 2.1e14, 2e15, 1.2e16, 5.6e16, 5e17, 1e19, 2.7e20, 2.1e22, 1.4e23, 8.2e23, 2.1e24, 7.8e24, 2.8e25, 1.1e26, 4e26];
export const CUOTA = [700, 7800, 21000, 50000, 79000, 110000, 160000, 230000, 320000, 390000, 500000, 600000, 770000, 990000, 1.3e6, 1.7e6, 1.8e6, 1.9e6, 2.2e6, 3e6, 3.1e6, 2.9e6, 2.9e6, 3.1e6, 3e6, 3.1e6, 3.2e6, 3.6e6];
export const JEFE = [42, 150, 200, 200, 120, 200, 150, 120, 80, 300, 300, 400, 500, 600, 600, 800, 1000];
export const DANO = [1, 34, 110, 300, 3800, 16000, 39000, 130000, 210000, 680000, 4.2e6, 2.1e7, 4.4e7, 1.1e8, 6.8e8, 1.8e9, 3.4e9, 7.8e9, 2.1e10, 6.3e10, 5.1e11, 5.8e12, 8.6e12, 1.9e13, 4.7e13, 7.6e13, 1.4e14, 4.1e14];
// What each weapon deals on the day you get it, as a share of the toughness of that sector
export const PARTE = { cepos: 10.9, tenazas: 16, ballesta: 44.6, veneno: 22.3, barril: 34.9, lupa: 129, choricera: 22.3, desague: 5.19, cuervos: 17, fuego: 32.2, guillotina: 48.8, campanas: 0.322, incienso: 10, vudu: 3.12, torres: 15.7, tormenta: 11.6, escarcha: 9.89, sierra: 4.85, automatas: 9.91, pendulo: 11.4, escoba: 0.139, gatos: 9.94 };
// Exponent of the skills that raise the damage of each weapon: above 1 they are worth more than what ramas.js says, below 1 less
export const EXPO = { dMazo: 0.9, dBal: 0.75, dFuego: 2.8, dLupa: 0.75, dVudu: 2.021, dTen: 0.75, dVen: 0.983, dBar: 1.477, dRayo: 1, dHielo: 1, dSierra: 1, dDes: 1.316, dCamp: 0.75, dEsc: 1, dGato: 1.476, dTrampa: 1.338, dCuervo: 2.02, dCho: 1.92, dIncen: 1.92, dGui: 2.367, dTorre: 1, dAuto: 1, dPen: 1 };
