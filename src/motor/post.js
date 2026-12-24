// Low-resolution render + occlusion + outlines + reduced palette.
import * as THREE from 'three';

export class PixelPost {
  constructor(renderer) {
    this.r = renderer;
    this.normales = new THREE.MeshNormalMaterial();
    this.cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    this.mat = new THREE.ShaderMaterial({
      depthTest: false, depthWrite: false,
      uniforms: {
        tC: { value: null }, tN: { value: null }, tD: { value: null },
        res: { value: new THREE.Vector2() }, nf: { value: new THREE.Vector2() }, orto: { value: 0 },
        cielo1: { value: new THREE.Color() }, cielo2: { value: new THREE.Color() },
        niveles: { value: 20 }, contorno: { value: 1 }, expo: { value: 1 }, sat: { value: 1 },
        ppu: { value: 20 }, lluvia: { value: 0 }, t: { value: 0 }, transparente: { value: 0 }, umbral: { value: 0.28 }, vin: { value: 0 },
        golpe: { value: new THREE.Vector4(0.5, 0.5, 0, 0) }, tinte: { value: new THREE.Vector4(1, 1, 1, 0) }, filtro: { value: new THREE.Vector3(1, 1, 1) }, borde: { value: 0 }, bordeC: { value: new THREE.Color(1, 0.45, 0.08) }, // shock wave (x, y, radius, strength), full-screen flash, coloured glass and burning edges
        cv: { value: 0 }, rayo: { value: 0 }, giroC: { value: 0 }, franja: { value: new THREE.Vector2(0.35, 1) }, luna: { value: new THREE.Vector4(0, 2, 0.1, 0) }, // sky: clouds, lightning, rotation, gradient height and moon (x, y, radius, brightness)
      },
      vertexShader: 'varying vec2 u0; void main(){ u0=uv; gl_Position=vec4(position.xy,0.,1.); }',
      fragmentShader: `
        varying vec2 u0; vec2 u; uniform vec4 golpe,tinte; uniform float borde; uniform vec3 bordeC,filtro; uniform sampler2D tC,tN,tD; uniform vec2 res,nf; uniform float orto,niveles,contorno,expo,sat,ppu,lluvia,t,transparente,umbral,vin,cv,rayo,giroC; uniform vec2 franja; uniform vec4 luna;
        uniform vec3 cielo1,cielo2;
        float ld(vec2 p){ float d=texture2D(tD,p).r; return orto>.5? nf.x+d*(nf.y-nf.x) : nf.x*nf.y/(nf.y-d*(nf.y-nf.x)); }
        vec3 nn(vec2 p){ return texture2D(tN,p).xyz*2.-1.; }
        float bayer(vec2 p){ vec2 q=mod(floor(p),4.); float a=mod(q.x,2.),b=mod(q.y,2.),c=floor(q.x/2.),d=floor(q.y/2.);
          return (4.*(2.*mod(a+b,2.)+b)+(2.*mod(c+d,2.)+d))/16.-.47; }
        float hh(vec2 p){ return fract(sin(dot(p,vec2(12.98,78.23)))*43758.5); }
        vec3 aces(vec3 x){ return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.); }
        float vn(vec2 p){ vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y); }
        vec3 cielo(){ vec3 c=mix(cielo2,cielo1,smoothstep(franja.x,franja.y,u.y)); if(cv<=0.) return c;
          vec2 s=vec2((u.x-.5)*res.x/res.y+giroC,u.y), g=floor(s*res.y)/res.y; float al=smoothstep(franja.x,franja.y,u.y);
          float n=vn(g*vec2(2.4,6.5)+vec2(t*.02,0.))*.55+vn(g*vec2(6.,15.)-vec2(t*.035,3.))*.3+vn(g*vec2(15.,34.)+vec2(t*.05,7.))*.15;
          float nb=floor(smoothstep(.4,.68,n)*4.+.5)/4.; c+=vec3(.8,.75,.7)*step(.9982,hh(floor(s*res.y)))*al*(1.-nb)*(.5+.5*sin(t*2.+g.x*90.));
          if(luna.w>0.){ vec2 m=g-luna.xy; float d=length(m); if(d<luna.z){ float cr=vn(m*26.+4.)*.6+vn(m*60.)*.4; c=mix(vec3(1.05,.86,.58),vec3(.62,.44,.3),step(.52,cr))*luna.w*(1.-.35*smoothstep(.6,1.,d/luna.z)); } else c+=vec3(.5,.3,.16)*luna.w*floor(6.*exp(-(d-luna.z)*7.))/6.; }
          vec3 kn=mix(cielo1*.55,cielo2*.9,smoothstep(.62,.42,n)*(1.-.5*al)); if(luna.w>0.) kn+=vec3(.42,.27,.16)*exp(-length(g-luna.xy)*3.4)*smoothstep(.66,.46,n); c=mix(c,kn,nb*cv); return c+rayo*vec3(.45,.5,.8)*(.25+nb); }
        void main(){
          u=u0; if(golpe.w>0.){ vec2 v=(u0-golpe.xy)*vec2(res.x/res.y,1.); float q=length(v), k=(q-golpe.z)/.06; if(abs(k)<1.) u=clamp(u0-v/max(q,.001)*vec2(res.y/res.x,1.)*golpe.w*(1.-k*k),vec2(.001),vec2(.999)); }
          vec2 px=1./res; float raw=texture2D(tD,u).r; float d=ld(u); vec3 n=nn(u);
          bool fondo=raw>.99999;
          vec4 c4=texture2D(tC,u); vec3 c=c4.rgb; bool solido=c4.a>.5;
          if(fondo) c=cielo();
          // cheap ambient occlusion
          float k=orto>.5? ppu : ppu/d, oc=0.;
          if(!fondo&&solido){ for(int i=0;i<16;i++){ float a=float(i)*2.4; float r=(.12+.5*float(i)/16.)*k;
              vec2 o=vec2(cos(a),sin(a))*clamp(r,1.,26.)*px; float dd=d-ld(u+o);
              oc+=smoothstep(.04,.25,dd)*(1.-smoothstep(.7,1.6,dd)); }
            c*=1.-.62*oc/16.*1.6; }
          // outlines: dark silhouette and lit edges
          float s=0.,e=0.; vec2 dir[4]; dir[0]=vec2(1,0);dir[1]=vec2(-1,0);dir[2]=vec2(0,1);dir[3]=vec2(0,-1);
          float um=orto>.5? umbral : .10+.035*d;
          for(int i=0;i<4;i++){ vec2 q=u+dir[i]*px; float dd=ld(q)-d; s=max(s,smoothstep(um,um*2.,dd));
            if(abs(dd)<um) e=max(e,smoothstep(.35,.9,1.-dot(n,nn(q)))*step(0.,dot(n-nn(q),vec3(.5,1.,.3)))); }
          if(!fondo&&solido){ c*=mix(1.,.38,s*contorno); c*=1.+.35*e*(1.-s)*contorno; }
          if(lluvia>.5){ vec2 g=gl_FragCoord.xy; float col=floor(g.x+g.y*.18); float v=fract(hh(vec2(col,3.))+t*(1.6+hh(vec2(col,7.)))+g.y/res.y*(1.+hh(vec2(col,1.))));
            if(hh(vec2(col,9.))>.72 && v<.07) c+=vec3(.10,.13,.17); }
          c*=1.-vin*smoothstep(.28,.95,length((u-vec2(.5,.47))*vec2(1.25,1.15))); // vignette
          c=pow(aces(c*expo),vec3(1./2.2));
          float y=dot(c,vec3(.299,.587,.114)); if(fondo||c4.a<.2||c4.a>.4) c=mix(vec3(y),c,sat)*filtro; // an alpha of .3 marks what is not seen through the coloured glass
          if(borde>0.){ float m=min(res.x,res.y); vec2 g=floor(u0*res/2.)*2./m, lim=res/m; // flames licking the frame: tall at the bottom, short at the top
            float f=vn(vec2(g.x*13.,g.y*8.-t*3.4))*.55+vn(vec2(g.x*28.+7.,g.y*19.-t*6.5))*.3+vn(vec2(g.x*58.,g.y*40.-t*11.))*.15, h=borde*(.012+.26*f*f);
            float q=max(1.-g.y/(h*1.35),max(1.-min(g.x,lim.x-g.x)/(h*.8),1.-(lim.y-g.y)/(h*.5))); if(q>0.){ q=floor(q*7.+.5+bayer(gl_FragCoord.xy/2.)*.7)/7.;
              vec3 l=mix(bordeC*vec3(.42,.12,.2),bordeC,smoothstep(0.,.5,q)); l=mix(l,mix(bordeC,vec3(1.,.95,.5),.75),smoothstep(.55,.95,q)); c=mix(c,l,min(1.,.3+q*1.1)); } }
          c=mix(c,tinte.rgb,tinte.a); y=dot(c,vec3(.299,.587,.114));
          // palette: luminance and chroma in steps, with very light dithering
          float b=bayer(gl_FragCoord.xy); vec3 cr=c-y;
          float yq=clamp(floor(y*niveles+.5+b*.3)/niveles,0.,1.); cr=floor(cr*niveles*1.2+.5)/(niveles*1.2);
          gl_FragColor=vec4(clamp(yq+cr,0.,1.), fondo&&transparente>.5?0.:1.);
        }`,
    });
    this.quad = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), this.mat);
    this.quad.frustumCulled = false;
  }
  tam(w, h) {
    this.a?.dispose(); this.b?.dispose();
    const o = { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter };
    this.a = new THREE.WebGLRenderTarget(w, h, { ...o, type: THREE.HalfFloatType });
    this.a.depthTexture = new THREE.DepthTexture(w, h, THREE.FloatType);
    this.b = new THREE.WebGLRenderTarget(w, h, o);
    this.r.setSize(w, h, false);
    this.mat.uniforms.res.value.set(w, h);
  }
  render(scene, cam, sinNormales = []) {
    const U = this.mat.uniforms;
    U.orto.value = cam.isOrthographicCamera ? 1 : 0;
    U.nf.value.set(cam.near, cam.far);
    U.ppu.value = cam.isOrthographicCamera ? U.res.value.y / (cam.top - cam.bottom) * cam.zoom
      : U.res.value.y / (2 * Math.tan(cam.fov * Math.PI / 360));
    this.r.setRenderTarget(this.a); this.r.clear(); this.r.render(scene, cam);
    sinNormales.forEach((o) => { o.visible = false; });
    const f = scene.fog; scene.fog = null; scene.overrideMaterial = this.normales;
    this.r.setRenderTarget(this.b); this.r.clear(); this.r.render(scene, cam);
    scene.overrideMaterial = null; scene.fog = f; sinNormales.forEach((o) => { o.visible = true; });
    U.tC.value = this.a.texture; U.tN.value = this.b.texture; U.tD.value = this.a.depthTexture;
    this.r.setRenderTarget(null); this.r.render(this.quad, this.cam);
  }
}
