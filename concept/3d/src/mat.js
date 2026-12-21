// Materiales: grano "por téxel" calculado en el shader, sin texturas externas.
import * as THREE from 'three';

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const RUIDO = `
float h31(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float vn(vec3 p){ vec3 i=floor(p),f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z); }
`;

// Material con grano. En InstancedMesh usa el atributo aGrain (escala xyz, amplitud).
export function matGrano(params, grano = [14, 14, 14, 0.25]) {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, ...params });
  m.userData.uGrano = { value: new THREE.Vector4(...grano) };
  m.userData.uEsc = { value: 1 }; // escala de manchas y suciedad (mayor en el mapa)
  m.onBeforeCompile = (s) => {
    s.uniforms.uGrano = m.userData.uGrano; s.uniforms.uEsc = m.userData.uEsc;
    s.vertexShader = s.vertexShader
      .replace('#include <common>', `#include <common>
        uniform vec4 uGrano; varying vec3 vGP; varying vec3 vWP; varying float vAmp;
        #ifdef USE_INSTANCING
        attribute vec4 aGrain;
        #endif`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
        #ifdef USE_INSTANCING
          vec3 sc=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
          vGP=(position*sc)*aGrain.xyz+fract(instanceMatrix[3].xyz*7.13)*40.+.37; vAmp=aGrain.w;
          vWP=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;
        #else
          vGP=position*uGrano.xyz+.37; vAmp=uGrano.w; vWP=(modelMatrix*vec4(position,1.)).xyz;
        #endif`);
    s.fragmentShader = s.fragmentShader
      .replace('#include <common>', `#include <common>
        varying vec3 vGP; varying vec3 vWP; varying float vAmp; uniform float uEsc; ${RUIDO}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        diffuseColor.rgb*=1.+(h31(floor(vGP))-.5)*vAmp;
        diffuseColor.rgb*=.82+.36*vn(vWP*1.3*uEsc);                       // manchas grandes
        diffuseColor.rgb*=mix(.62,1.,smoothstep(0.,1.1,vWP.y*uEsc+vn(vWP*3.)*.6+.35)); // suciedad cerca del suelo`);
  };
  m.customProgramCacheKey = () => 'grano';
  return m;
}
