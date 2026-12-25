// The main pass draws into half-float pixels, and solid things only need their alpha to say "solid". So the alpha carries the
// normal of the surface as well (octahedral, 32 x 32 directions, as a whole number from 2 to 1025): the outlines get their
// normals for free, instead of drawing the whole city a second time just for them.
import * as THREE from 'three';

export const ALFA_N = 'float alfaN(vec3 n){ n/=max(1e-5,abs(n.x)+abs(n.y)+abs(n.z)); vec2 p=n.z>=0.? n.xy : (1.-abs(n.yx))*vec2(n.x>=0.? 1. : -1.,n.y>=0.? 1. : -1.); p=floor((p*.5+.5)*31.+.5); return 2.+p.x+p.y*32.; }';
export const N_DE_ALFA = 'vec3 nDe(float a){ a-=2.; vec2 p=vec2(mod(a,32.),floor(a/32.))/15.5-1.; vec3 n=vec3(p,1.-abs(p.x)-abs(p.y)); if(n.z<0.) n.xy=(1.-abs(n.yx))*vec2(n.x>=0.? 1. : -1.,n.y>=0.? 1. : -1.); return normalize(n); }';

// three's own materials learn to do it. Drawn into ordinary 8-bit targets (the sprite oven) that alpha is clamped to 1, as always
const L = THREE.ShaderLib, FIN = '#include <dithering_fragment>', cambia = (k, donde, a, b) => { const t = L[k][donde]; if (!t.includes(a)) throw new Error(`normal.js: ${k} has no ${a}`); L[k][donde] = t.replace(a, b); };
for (const k of ['lambert', 'standard', 'physical']) { cambia(k, 'fragmentShader', '#include <common>', `#include <common>\n${ALFA_N}`); cambia(k, 'fragmentShader', FIN, `${FIN}\n#ifdef OPAQUE\ngl_FragColor.a=alfaN(normal);\n#endif`); }
cambia('basic', 'vertexShader', '#include <common>', '#include <common>\nvarying vec3 vNg;'); // the unlit one has no normals: it gets them
cambia('basic', 'vertexShader', '#include <begin_vertex>', '#if !defined(USE_ENVMAP) && !defined(USE_SKINNING)\n#include <beginnormal_vertex>\n#include <defaultnormal_vertex>\n#endif\nvNg=transformedNormal;\n#include <begin_vertex>');
cambia('basic', 'fragmentShader', '#include <common>', `#include <common>\nvarying vec3 vNg;\n${ALFA_N}`);
cambia('basic', 'fragmentShader', FIN, `${FIN}\n#ifdef OPAQUE\ngl_FragColor.a=alfaN(normalize(vNg+vec3(0.,1e-6,0.))*(gl_FrontFacing? 1. : -1.));\n#endif`);
