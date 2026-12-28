import * as THREE from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const SUN = V(1, .52, -.22).normalize();
const ramp = new THREE.DataTexture(new Uint8Array([0, 0, 0, 105, 255].map(v => v * .3)), 5, 1, THREE.RedFormat); ramp.minFilter = ramp.magFilter = THREE.LinearFilter; ramp.needsUpdate = true;
const cache = {};
// flat cloth: two tones with a soft step, plus a warm edge light on the window side
export function toon(color, o = {}) {
  const key = color + JSON.stringify(o); if (cache[key]) return cache[key];
  const m = new THREE.MeshToonMaterial({ color, gradientMap: ramp, side: o.double ? THREE.DoubleSide : THREE.FrontSide, map: null });
  m.onBeforeCompile = s => {
    s.uniforms.uSun = { value: SUN }; s.uniforms.uRim = { value: o.rim ?? .32 };
    s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform vec3 uSun; uniform float uRim;\nvoid main() {').replace('#include <opaque_fragment>', `
      vec3 sv = normalize((viewMatrix * vec4(uSun, 0.)).xyz); float fr = 1. - clamp(dot(normalize(vViewPosition), normal), 0., 1.);
      outgoingLight += vec3(1., .74, .45) * uRim * smoothstep(.55, .8, fr) * smoothstep(.1, .55, dot(normal, sv));
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'toonrim'; return cache[key] = m;
}
export const SKIN = () => toon('#1c191f', { rim: .5 });
const inkMat = c => cache['ink' + c] ??= new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { c: { value: new THREE.Color(c) } },
  vertexShader: `void main(){ vec4 p = modelViewMatrix * vec4(position,1.); vec3 n = normalize(normalMatrix * normal); p.xyz += n * (.0022 + .0009 * -p.z); gl_Position = projectionMatrix * p; }`,
  fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.); }` });
export function ink(mesh, c = '#120d12', smooth = true) {
  let g = mesh.geometry; if (!smooth) { g = new THREE.BufferGeometry(); g.setAttribute('position', mesh.geometry.attributes.position); if (mesh.geometry.index) g.setIndex(mesh.geometry.index); g = mergeVertices(g, 1e-4); g.computeVertexNormals(); }
  const o = new THREE.Mesh(g, inkMat(c)); o.frustumCulled = false; mesh.add(o); return mesh;
}
export const mesh = (g, m, o = {}) => { const k = new THREE.Mesh(g, m); k.castShadow = o.cast ?? true; k.receiveShadow = o.recv ?? false; k.frustumCulled = false; if (o.p) k.position.set(...o.p); if (o.r) k.rotation.set(...o.r); if (o.s) k.scale.set(...o.s); if (o.ink !== false) ink(k, o.ink, o.smooth ?? true); return k; };
const _m = new THREE.Matrix4();
export const at = (g, x, y, z, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(_m.compose(V(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), V(1, 1, 1)));
export const rbox = (w, h, d, r = .012) => new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 2.1, h / 2.1, d / 2.1));
export const merge = l => mergeGeometries(l.map(g => { g = g.index ? g.toNonIndexed() : g; for (const k in g.attributes) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); return g; }));
// tube through points, radius per point, rounded ends
export function tube(P, R, rad = 14, into) {
  const pts = [], rs = [], first = P[1].clone().sub(P[0]).normalize(), last = P.at(-1).clone().sub(P.at(-2)).normalize();
  for (const a of [1, .7, .35]) { pts.push(P[0].clone().addScaledVector(first, -a * R[0] * .8)); rs.push(R[0] * Math.sqrt(1 - a * a) + 1e-4); }
  P.forEach((p, i) => { pts.push(p); rs.push(R[i]); });
  for (const a of [.35, .7, 1]) { pts.push(P.at(-1).clone().addScaledVector(last, a * R.at(-1) * .8)); rs.push(R.at(-1) * Math.sqrt(1 - a * a) + 1e-4); }
  const n = pts.length, pos = [], nor = [], uv = []; let N = null;
  for (let i = 0; i < n; i++) {
    const T = pts[Math.min(n - 1, i + 1)].clone().sub(pts[Math.max(0, i - 1)]).normalize();
    if (!N) N = Math.abs(T.y) < .9 ? V(0, 1, 0) : V(1, 0, 0); N = N.clone().addScaledVector(T, -N.dot(T)).normalize(); const B = T.clone().cross(N);
    const dr = (rs[Math.min(n - 1, i + 1)] - rs[Math.max(0, i - 1)]) / (pts[Math.min(n - 1, i + 1)].distanceTo(pts[Math.max(0, i - 1)]) + 1e-6);
    for (let j = 0; j <= rad; j++) { const a = j / rad * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), d = N.clone().multiplyScalar(c).addScaledVector(B, s), q = pts[i].clone().addScaledVector(d, rs[i]); pos.push(q.x, q.y, q.z); d.addScaledVector(T, -dr).normalize(); nor.push(d.x, d.y, d.z); uv.push(j / rad, i / n); }
  }
  if (into) { into.attributes.position.array.set(pos); into.attributes.normal.array.set(nor); into.attributes.position.needsUpdate = into.attributes.normal.needsUpdate = true; return into; }
  const g = new THREE.BufferGeometry(), ix = []; for (let i = 0; i < n - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; ix.push(a, a + 1, b, b, a + 1, b + 1); }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
export const curve = (p, n = 16) => new THREE.CatmullRomCurve3(p.map(q => V(...q))).getPoints(n);
export const wire = (p, r, n = 16, rad = 8) => { const c = curve(p, n); return tube(c, c.map(() => r), rad); };
