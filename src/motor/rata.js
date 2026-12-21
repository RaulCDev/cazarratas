// Rata 3D procedural: cuerpo por secciones, pelo por capas, cola articulada y ciclo de carrera.
import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { RUIDO, matGrano } from './mat.js';

// luz propia mínima para que las ratas se lean de noche (se ajusta por ambiente)
export const BRILLO = { value: 0 };

export const TIPOS = {
  comun: { nombre: 'Rata común', lomo: 0x6b5844, vientre: 0xa8987f, piel: 0xc98f86, ojo: 0x0a0708 },
  cloaca: { nombre: 'Rata de cloaca', lomo: 0x2b2624, vientre: 0x5a4c42, piel: 0x8f6a62, ojo: 0x0a0708 },
  peste: { nombre: 'Rata de la peste', lomo: 0x5c5c40, vientre: 0x8c8a5c, piel: 0xa88a5a, ojo: 0xffc72e, calva: 0.36 },
  albina: { nombre: 'Rata albina', lomo: 0xd8d0c4, vientre: 0xf0eae0, piel: 0xe6a5a0, ojo: 0xd01822 },
  rey: { nombre: 'Rey Rata', lomo: 0x46343a, vientre: 0x745850, piel: 0xa06a68, ojo: 0xe02418, corona: true, escala: 1.9 },
};

// x, centro y, radio y, radio z, largo de pelo
const SEC = [
  [-0.50, 0.17, 0.004, 0.004, 0.5], [-0.48, 0.175, 0.07, 0.06, 1], [-0.40, 0.205, 0.145, 0.125, 1], [-0.25, 0.232, 0.19, 0.165, 1],
  [-0.08, 0.225, 0.18, 0.155, 1], [0.08, 0.212, 0.15, 0.122, 1], [0.18, 0.218, 0.125, 0.1, 0.9], [0.26, 0.235, 0.115, 0.098, 0.6],
  [0.34, 0.232, 0.1, 0.086, 0.45], [0.42, 0.212, 0.074, 0.062, 0.3], [0.49, 0.194, 0.05, 0.043, 0.2], [0.54, 0.184, 0.03, 0.028, 0.1], [0.56, 0.182, 0.004, 0.004, 0],
];

function tubo(sec, anillos, seg, aplanar) {
  const cr = (i, k) => {
    const n = sec.length - 1, f = i * n, a = Math.min(n - 1, Math.floor(f)), t = f - a;
    const p = [sec[Math.max(0, a - 1)][k], sec[a][k], sec[a + 1][k], sec[Math.min(n, a + 2)][k]];
    return 0.5 * (2 * p[1] + (p[2] - p[0]) * t + (2 * p[0] - 5 * p[1] + 4 * p[2] - p[3]) * t * t + (3 * p[1] - p[0] - 3 * p[2] + p[3]) * t * t * t);
  };
  const pos = [], uv = [], fur = [], idx = [];
  for (let i = 0; i <= anillos; i++) {
    const t = i / anillos, [x, y, ry, rz, fl] = [0, 1, 2, 3, 4].map((k) => cr(t, k));
    for (let j = 0; j <= seg; j++) {
      const a = (j / seg) * Math.PI * 2 - Math.PI / 2, s = Math.sin(a);
      pos.push(x, y + Math.max(ry, 0.003) * s * (s < 0 ? aplanar : 1), Math.max(rz, 0.003) * Math.cos(a));
      uv.push(j / seg, t); fur.push(Math.max(0, fl));
      if (i < anillos && j < seg) { const q = i * (seg + 1) + j; idx.push(q, q + seg + 1, q + 1, q + 1, q + seg + 1, q + seg + 2); }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('aFur', new THREE.Float32BufferAttribute(fur, 1));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}

let geoCuerpo;
function cuerpoGeo() {
  if (geoCuerpo) return geoCuerpo;
  const partes = [tubo(SEC, 48, 28, 0.82)];
  for (const z of [-1, 1]) {
    for (const [x, y, zz, a, b, c, rot] of [[-0.27, 0.165, 0.115, 0.15, 0.125, 0.065, 0.35], [0.12, 0.16, 0.08, 0.065, 0.09, 0.04, -0.2]]) {
      const g = new THREE.SphereGeometry(1, 18, 12).scale(a, b, c).rotateZ(rot).translate(x, y, z * zz);
      g.setAttribute('aFur', new THREE.Float32BufferAttribute(new Array(g.attributes.position.count).fill(0.8), 1));
      partes.push(g);
    }
  }
  return (geoCuerpo = mergeGeometries(partes));
}

function matPelo(t, capa, capas) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.75 });
  const u = {
    uLomo: { value: new THREE.Color(t.lomo) }, uVientre: { value: new THREE.Color(t.vientre) }, uPiel: { value: new THREE.Color(t.piel) },
    uH: { value: capa / capas }, uCalva: { value: t.calva || 0 }, uBrillo: BRILLO,
  };
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, u);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aFur; uniform float uH; varying vec3 vP; varying float vF; varying vec3 vNo;')
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        vP=position; vF=aFur; vNo=normal;
        transformed+=normal*aFur*.045*uH+vec3(-.05,-.018,0.)*aFur*uH*uH;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
        uniform vec3 uLomo,uVientre,uPiel; uniform float uH,uCalva,uBrillo; varying vec3 vP; varying float vF; varying vec3 vNo; ${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        float mech=h31(floor(vP*vec3(62.,105.,105.))+3.);
        float man=vn(vP*13.+5.); float calva=step(man,uCalva)*step(vP.x,.16);
        if(uH>0. && (mech<uH*.95+.05 || calva>.5)) discard;
        float lado=smoothstep(.075,.21,vP.y+(vn(vP*20.)-.5)*.07+max(0.,vP.x-.2)*.12);
        vec3 pelo=mix(uVientre,uLomo,lado);
        pelo*=.72+.6*vn(vP*vec3(16.,40.,40.));            // mechones
        pelo*=mix(.5,1.25,uH)*(.85+.3*mech);              // raíz oscura, punta clara
        pelo=mix(pelo,uPiel*.8,smoothstep(.22,.02,vF)*.7); // hocico
        if(calva>.5) pelo=mix(uPiel*.75,vec3(.30,.09,.07),smoothstep(uCalva-.02,uCalva-.16,man));
        diffuseColor.rgb=pelo;`)
      .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
        totalEmissiveRadiance+=(diffuseColor.rgb+.035)*uBrillo;`);
  };
  m.customProgramCacheKey = () => 'pelo';
  return m;
}

const cache = {};
function mats(tipo, capas) {
  const k = tipo + capas;
  if (cache[k]) return cache[k];
  const t = TIPOS[tipo];
  return (cache[k] = {
    pelo: Array.from({ length: capas + 1 }, (_, i) => matPelo(t, i, capas)),
    piel: matGrano({ color: t.piel, roughness: 0.6 }, [60, 60, 60, 0.25]),
    ojo: new THREE.MeshStandardMaterial({ color: t.ojo, roughness: 0.08, emissive: t.ojo, emissiveIntensity: t.ojo > 0x101010 ? 1.2 : 0 }),
    dedo: matGrano({ color: new THREE.Color(t.piel).multiplyScalar(0.85), roughness: 0.6 }),
  });
}

export function crearRata(tipo = 'comun', { capas = 6, bigotes = false } = {}) {
  const t = TIPOS[tipo], M = mats(tipo, capas), raiz = new THREE.Group(), cuerpo = new THREE.Group();
  raiz.add(cuerpo);
  const add = (g, m, p, x = 0, y = 0, z = 0) => {
    const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o;
  };
  M.pelo.forEach((m, i) => { const o = add(cuerpoGeo(), m, cuerpo); o.castShadow = i === 0; });

  for (const z of [-1, 1]) {
    const oreja = add(new THREE.SphereGeometry(0.052, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.55), M.piel, cuerpo, 0.232, 0.325, z * 0.078);
    oreja.scale.set(0.9, 0.35, 1.15); oreja.rotation.set(z * 0.9, z * 0.35, -1.15); oreja.material.side = THREE.DoubleSide;
    add(new THREE.SphereGeometry(0.0195, 10, 8), M.ojo, cuerpo, 0.362, 0.268, z * 0.069);
    if (bigotes) {
      for (let i = 0; i < 5; i++) {
        const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.5, 0.19, z * 0.035),
          new THREE.Vector3(0.49 - i * 0.02, 0.2 + (i - 2) * 0.022, z * 0.12), new THREE.Vector3(0.45 - i * 0.03, 0.18 + (i - 2) * 0.045, z * 0.2)]);
        cuerpo.add(new THREE.Line(g, new THREE.LineBasicMaterial({ color: 0xb8a894 })));
      }
    }
  }
  add(new THREE.SphereGeometry(0.02, 8, 6), M.piel, cuerpo, 0.558, 0.187, 0);
  add(new THREE.BoxGeometry(0.012, 0.03, 0.022), new THREE.MeshStandardMaterial({ color: 0xe0c890 }), cuerpo, 0.51, 0.142, 0);

  // cola articulada
  const cola = []; let padre = cuerpo;
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group(); g.position.set(i ? -0.062 : -0.485, i ? 0 : 0.165, 0); padre.add(g);
    const r = 0.032 * (1 - i / 15) + 0.004;
    add(new THREE.CylinderGeometry(r, r * 0.92, 0.072, 8).rotateZ(Math.PI / 2), i % 2 ? M.piel : M.dedo, g, -0.031, 0, 0);
    cola.push(g); padre = g;
  }
  // patas: [x, y, z, largo, trasera]
  const patas = [];
  for (const [x, z, tras, fase] of [[-0.27, 0.115, 1, 0], [-0.27, -0.115, 1, 0.6], [0.13, 0.085, 0, Math.PI], [0.13, -0.085, 0, Math.PI + 0.6]]) {
    const g = new THREE.Group(); g.position.set(x, 0.13, z); raiz.add(g);
    add(new THREE.CylinderGeometry(tras ? 0.04 : 0.03, 0.017, 0.12, 8), M.dedo, g, tras ? -0.015 : 0, -0.055, 0).rotation.z = tras ? -0.25 : 0.1;
    const lp = tras ? 0.15 : 0.08;
    add(new THREE.BoxGeometry(lp, 0.02, 0.045), M.piel, g, tras ? 0.035 : 0.025, -0.118, 0);
    for (const d of [-1, 0, 1]) add(new THREE.BoxGeometry(0.045, 0.014, 0.011), M.piel, g, (tras ? 0.125 : 0.08), -0.122, d * 0.019);
    patas.push({ g, fase, tras });
  }
  if (t.corona) {
    const oro = new THREE.MeshStandardMaterial({ color: 0xe0a828, roughness: 0.3, metalness: 0.5, emissive: 0x5a3800, emissiveIntensity: 0.5 });
    const c = new THREE.Group(); c.position.set(0.285, 0.37, 0); c.rotation.z = -0.18; cuerpo.add(c);
    add(new THREE.CylinderGeometry(0.07, 0.062, 0.035, 14, 1, true), oro, c).material.side = THREE.DoubleSide;
    for (let i = 0; i < 7; i++) {
      const a = (i / 7) * Math.PI * 2;
      add(new THREE.ConeGeometry(0.018, 0.06, 5), oro, c, Math.cos(a) * 0.066, 0.042, Math.sin(a) * 0.066);
    }
  }
  raiz.scale.setScalar(t.escala || 1);
  raiz.userData = {
    tipo, cuerpo, cola,
    // f = fase de carrera, v = intensidad 0..1, s = tiempo
    animar(f, v, s) {
      cuerpo.position.y = Math.abs(Math.sin(f)) * 0.035 * v + Math.sin(s * 5) * 0.003;
      cuerpo.rotation.z = Math.sin(f * 2 + 0.6) * 0.07 * v;
      for (const p of patas) {
        p.g.rotation.z = Math.sin(f * 2 + p.fase) * (p.tras ? 0.75 : 0.85) * v;
        p.g.position.y = 0.13 + Math.max(0, Math.cos(f * 2 + p.fase)) * 0.04 * v;
      }
      cola.forEach((g, i) => {
        g.rotation.y = Math.sin(s * 2.2 + f - i * 0.45) * (0.1 + 0.06 * v);
        g.rotation.z = i === 0 ? 0.42 - 0.2 * v : i < 4 ? -0.1 + 0.03 * v : 0.0;
      });
    },
  };
  raiz.userData.animar(0, 0, 0);
  return raiz;
}
