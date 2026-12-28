import * as THREE from 'three';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
const vs = `varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy,0.,1.); }`, sh = (u, f) => new FullScreenQuad(new THREE.ShaderMaterial({ uniforms: Object.fromEntries(Object.entries(u).map(([k, x]) => [k, { value: x }])), vertexShader: vs, fragmentShader: 'varying vec2 v;' + f, depthTest: false, depthWrite: false }));
export function makePost(R, scene, W, H) {
  const T = (w, h, o = {}) => new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, ...o }), a = T(W, H, { samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.UnsignedIntType) }), b = T(W, H), c = T(W, H), d = T(W / 4, H / 4), e = T(W / 4, H / 4), res = new THREE.Vector2(W, H);
  const coc = sh({ t: null, z: null, n: .05, f: 40, F: 3, A: 10, M: 14 }, `uniform sampler2D t,z; uniform float n,f,F,A,M; void main(){ float d=texture2D(z,v).x; float Z=n*f/(f-d*(f-n)); gl_FragColor=vec4(min(texture2D(t,v).rgb,vec3(6.)), clamp(A*(1./F-1./Z)*F,-M,M)); }`);
  const gat = sh({ t: null, r: res, M: 14 }, `uniform sampler2D t; uniform vec2 r; uniform float M; void main(){ vec4 c=texture2D(t,v); float a=abs(c.a); vec3 s=c.rgb/(a*a+1.); float w=1./(a*a+1.); for(int i=0;i<80;i++){ float q=M*sqrt((float(i)+.5)/80.), h=float(i)*2.39996; vec4 k=texture2D(t,v+vec2(cos(h),sin(h))*q/r); float b=abs(k.a); if(k.a>c.a) b=min(b,a); float g=smoothstep(q-1.8,q+.6,b)/(b*b+1.); s+=k.rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`);
  const br = sh({ t: null }, `uniform sampler2D t; void main(){ vec3 c=texture2D(t,v).rgb; float l=max(c.r,max(c.g,c.b)); gl_FragColor=vec4(c*smoothstep(.85,1.7,l),1.); }`), bl = sh({ t: null, d: new THREE.Vector2() }, `uniform sampler2D t; uniform vec2 d; void main(){ vec3 s=vec3(0.); float w=0.; for(int i=-10;i<=10;i++){ float g=exp(-float(i*i)/40.); s+=texture2D(t,v+d*float(i)*1.6).rgb*g; w+=g; } gl_FragColor=vec4(s/w,1.); }`);
  const fin = sh({ t: null, b: null, vig: .5, ex: 1, dim: 0 }, `uniform sampler2D t,b; uniform float vig,ex,dim; void main(){ vec3 c=texture2D(t,v).rgb*ex+texture2D(b,v).rgb*.55; vec2 q=(v-.5)*vec2(1.15,1.); c*=mix(vec3(1.),vec3(.6,.45,.42),vig*smoothstep(.28,.8,length(q)));
    c=mix(c,c*vec3(.62,.5,.62),dim); float l=dot(c,vec3(.25,.65,.1)); c=mix(vec3(l),c,1.02); c=mix(c,1.-exp(-(c-.72)/.28)*.28,step(.72,c)); c=max(c,0.); c+=vec3(.010,.004,.008)*(1.-l); gl_FragColor=vec4(pow(c,vec3(1./2.2)),1.); }`);
  return (cam, o) => {
    R.setRenderTarget(a); R.clear(); R.render(scene, cam); const go = (q, u, to) => { for (const k in u) q.material.uniforms[k].value = u[k]; R.setRenderTarget(to); q.render(R); };
    go(coc, { t: a.texture, z: a.depthTexture, n: cam.near, f: cam.far, F: o.focus, A: o.aper, M: o.max || 14 }, b); go(gat, { t: b.texture, M: o.max || 14 }, c); go(br, { t: c.texture }, d);
    go(bl, { t: d.texture, d: new THREE.Vector2(4 / W, 0) }, e); go(bl, { t: e.texture, d: new THREE.Vector2(0, 4 / H) }, d); go(fin, { t: c.texture, b: d.texture, vig: o.vig ?? .5, dim: o.dim || 0 }, null);
  };
}
