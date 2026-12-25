import test from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS, abre, calc, nuevo } from '../src/juego/logica.js';
import { LOGROS, revisa } from '../src/juego/logros.js';
import { PENA, apresa, hiere } from '../src/juego/presos.js';
import { APEGOS, GOLPES, LUTO, MATERIAL, golpea, intacta } from '../src/juego/apegos.js';
import { ASPECTO, JEFES } from '../src/juego/aspecto.js';
import { preso } from '../src/motor/preso.js';

const visita = (tipo, nivel = 12) => {
  const e = nuevo(), S = calc(e);
  apresa(e, S, tipo, nivel);
  return { e, S, p: e.presos[0] };
};

test('every prisoner has a keepsake, a material, an effect and two lines of dialogue', () => {
  for (const t of TIPOS) {
    const a = APEGOS[t];
    assert.ok(a && MATERIAL[a.mat] && a.grita && a.luego, t);
    assert.match(a.sale, /^[mracphefnq]$/, t);
    if (a.sale === 'a') assert.match(a.c, /^#[0-9a-f]{6}$/i, t);
  }
});

test('every keepsake can be drawn separately and removed without taking its passengers with it', () => {
  for (const t of TIPOS) {
    const modelo = preso(ASPECTO[t] || JEFES[t], t);
    const { cara, cosa, pon, solo, tira } = modelo.userData;
    try {
      assert.ok(cosa?.children.length, t);
      const antes = modelo.children.map(o => o.visible);
      solo(true);
      assert.deepEqual(modelo.children.filter(o => o.visible), [cosa], t);
      solo(false);
      assert.deepEqual(modelo.children.map(o => o.visible), antes, t);
      Object.assign(cara, { cosaN: GOLPES, rota: 1 });
      pon();
      assert.equal(cosa.visible, false, t);
      if (['moco', 'minera', 'hueso'].includes(t)) {
        const pasajero = modelo.getObjectsByProperty('visible', true).find(o => o.userData.pasajero);
        assert.ok(pasajero && !cosa.getObjectById(pasajero.id), t);
      }
    } finally { tira(); }
  }
});

test('three blows, one payout, even if the player saves between blows and clicks again', () => {
  for (const t of TIPOS) {
    let { e, S, p } = visita(t, 70);
    const oro = e.oro, ganado = e.ganado;
    for (let i = 1; i <= 3; i++) {
      const { q, premio } = golpea(e, S, p, 10, () => 1);
      const { d } = hiere(e, S, p, 'cosa', q);
      assert.equal(p.c, i);
      assert.equal(intacta(p), i < 3);
      if (i < 3) {
        assert.equal(premio, null);
        assert.equal(e.oro, oro);
        assert.equal(p.pena, undefined);
      } else {
        assert.ok(Math.abs(d - 0.2) < 1e-8, t);
        assert.equal(premio.oro, (APEGOS[t].sale === 'm' ? 200 : 80) * S.oPreso);
        assert.equal(premio.caja, null);
        assert.equal(e.oro, oro + premio.oro);
        assert.equal(e.ganado, ganado + premio.oro);
      }
      e = abre(JSON.stringify(e));
      p = e.presos[0];
    }
    assert.equal(p.pena, LUTO);
    const antes = JSON.stringify(e);
    assert.equal(golpea(e, S, p, 100, () => 0), null);
    assert.equal(JSON.stringify(e), antes);
    assert.equal(e.trastos[t], 1);
    assert.equal(e.cuenta.disgustos, 1);
    assert.deepEqual(p.f, {});
  }
});

test('grief only boosts subsequent actions on that prisoner and stacks with fear', () => {
  const { e, S, p } = visita('rey');
  for (let i = 0; i < GOLPES; i++) golpea(e, S, p);
  const conPena = hiere(e, S, p, 'gato', 1, 1.35);
  p.pena = 0;
  const normal = hiere(e, S, p, 'gato', 1, 1.35);
  assert.ok(Math.abs(conPena.d / normal.d - PENA) < 1e-8);
});

test('crates and feats distinguish bosses, repeated guests and different guests', () => {
  const e = nuevo(), S = calc(e);
  const rompe = (t, r) => {
    const p = { t, n: 9, v: 1, f: {}, c: GOLPES - 1 };
    return golpea(e, S, p, 0, () => r).premio.caja;
  };
  assert.equal(rompe('rey', 0.24), 'hierro');
  assert.equal(rompe('rey', 0.25), null);
  assert.equal(rompe('comun', 0.1), null);
  assert.equal(rompe('comun', 0.09), 'madera');
  assert.equal(e.cajas.hierro, 1);
  assert.equal(e.cajas.madera, 1);
  const logros = () => revisa(e).filter(q => /^p1[678]$/.test(q.k)).map(q => q.k);
  assert.deepEqual(logros(), ['p16']);
  while (e.cuenta.disgustos < 40) rompe('comun', 1);
  assert.deepEqual(logros(), ['p17']);
  assert.equal(LOGROS.p18.v(e), 2);
  for (const t of TIPOS) rompe(t, 1);
  assert.deepEqual(logros(), ['p18']);
  assert.deepEqual(logros(), []);
});
