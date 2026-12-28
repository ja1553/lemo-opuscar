// The cast: black ball heads with cut-out white eyes, flat cloth, tube limbs solved per frame.
import * as THREE from 'three';
import { V, toon, SKIN, mesh, tube, wire, rbox, merge, at } from './kit.js';
import { lerp, clamp, mulberry } from '/core/lib.js';
const HR = .172, WHITE = new THREE.MeshBasicMaterial({ color: '#fffdf6', side: THREE.DoubleSide });
// two-bone arm, bend rounded
function limb(S, H, pole, l1, l2) {
  const d = H.clone().sub(S), L = Math.min(d.length(), (l1 + l2) * .995), n = d.clone().normalize(), h = S.clone().addScaledVector(n, L);
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), q = Math.sqrt(Math.max(0, l1 * l1 - a * a)), p = pole.clone().addScaledVector(n, -pole.dot(n)).normalize(), E = S.clone().addScaledVector(n, a).addScaledVector(p, q);
  const pts = [S], k = .085, A = E.clone().lerp(S, k / l1), B = E.clone().lerp(h, k / l2); pts.push(S.clone().lerp(A, .5));
  for (let i = 0; i <= 6; i++) { const t = i / 6; pts.push(A.clone().multiplyScalar((1 - t) ** 2).addScaledVector(E, 2 * t * (1 - t)).addScaledVector(B, t * t)); }
  pts.push(B.clone().lerp(h, .5), h); return { pts, h, dir: h.clone().sub(B).normalize() };
}
// flat white shape wrapped on the head
function decal(n) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((2 * n + 1) * 3), 3)); const ix = []; for (let i = 0; i < n; i++) { const j = (i + 1) % n; ix.push(0, 1 + i, 1 + j, 1 + i, 1 + n + i, 1 + j, 1 + j, 1 + n + i, 1 + n + j); } g.setIndex(ix); const m = new THREE.Mesh(g, WHITE); m.frustumCulled = false; m.userData.n = n; return m; }
function wrap(m, P, cx, cy) { const n = m.userData.n, a = m.geometry.attributes.position; const put = (i, x, y) => { const u = x / HR, v = y / HR, r = HR * 1.022; a.setXYZ(i, Math.sin(u) * Math.cos(v) * r, Math.sin(v) * r * 1.04, Math.cos(u) * Math.cos(v) * r); }; put(0, cx, cy); P.forEach(([x, y], i) => { put(1 + i, (x + cx) / 2, (y + cy) / 2); put(1 + n + i, x, y); }); a.needsUpdate = true; }
function drawFace(F, e) {
  const n = 28; [-1, 1].forEach((s, k) => { const cx = s * .058 + (e.gx || 0), cy = .012 + (e.gy || 0), w = .0255 * (e.wide || 1), h = .041 * (e.wide || 1), top = lerp(-h * .72, h, clamp((e.lid ?? 1) * (1 - (e.blink || 0)))), P = [];
    for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, c = Math.cos(a), q = Math.sin(a), y = Math.sign(q) * Math.abs(q) ** .75 * h, x = Math.sign(c) * Math.abs(c) ** .75 * w; P.push([cx + x, cy + Math.min(y, top + (e.slant || 0) * s * x)]); } wrap(F.eyes[k], P, cx, cy + Math.min(0, (top - h) / 2)); });
  const w = e.mw ?? .03, c = e.curve ?? .012, h = e.open ?? .008, P = [], mx = (e.mx || 0) + (e.gx || 0) * .6, my = -.062;
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2, s = Math.cos(a); P.push([mx + s * w, my - c * (1 - s * s) + Math.sin(a) * h * (Math.sin(a) > 0 ? .45 : 1)]); } wrap(F.mouth, P, mx, my - c);
}
const cap = (r, th, m, tilt = -.35, sy = 1.04) => { const g = new THREE.SphereGeometry(r, 36, 18, 0, 7, 0, th); return mesh(g, m, { r: [tilt, 0, 0], s: [1, sy, 1] }); };
const HAIR = {
  buzz: (h, c) => h.add(cap(HR * 1.045, 1.25, toon(c, { double: 1 }))),
  beanie: (h, c, c2) => { h.add(cap(HR * 1.12, 1.35, toon(c, { double: 1 }), -.25)); const g = new THREE.TorusGeometry(HR * 1.08, .022, 10, 36); h.add(mesh(g, toon(c2), { p: [0, .05, -.012], r: [Math.PI / 2 - .25, 0, 0] })); h.add(mesh(new THREE.SphereGeometry(.045, 14, 10), toon(c2), { p: [0, .215, -.055] })); },
  cap: (h, c, c2) => { h.add(cap(HR * 1.08, 1.4, toon(c, { double: 1 }), -.3)); const b = at(new THREE.CylinderGeometry(.12, .12, .014, 24, 1, false, -1.57, 3.14), 0, .072, .1, -.05, 0, 0); h.add(mesh(b, toon(c2, { double: 1 }))); },
  mohawk: (h, c) => { h.add(cap(HR * 1.03, 1.1, toon('#2a2230', { double: 1 }))); for (let i = 0; i < 6; i++) { const a = .75 - i * .42, d = V(0, Math.cos(a), Math.sin(a)); h.add(mesh(tube([d.clone().multiplyScalar(HR), d.clone().multiplyScalar(HR + .06), d.clone().multiplyScalar(HR + .13 - Math.abs(i - 2) * .012)], [.036, .03, .006], 10), toon(c))); } },
  curls: (h, c, c2) => { const r = mulberry(5), L = []; for (let i = 0; i < 46; i++) { const y = 1 - i / 46 * 1.35, a = i * 2.4, q = Math.sqrt(Math.max(0, 1 - y * y)), z = Math.sin(a) * q; if (z > .45 && y < .52) continue; L.push(at(new THREE.SphereGeometry(.046 + r() * .024, 10, 8), Math.cos(a) * q * HR * 1.12, y * HR * 1.14 + .012, z * HR * 1.12 - .014)); } h.add(mesh(merge(L), toon(c))); if (c2) h.add(mesh(new THREE.TorusGeometry(HR * 1.12, .024, 10, 40), toon(c2), { p: [0, .075, -.004], r: [Math.PI / 2 - .3, 0, 0] })); },
  bob: (h, c) => { h.add(cap(HR * 1.1, 1.3, toon(c, { double: 1 }), -.3)); const g = new THREE.SphereGeometry(HR * 1.13, 32, 16, Math.PI / 2 + .85, Math.PI * 2 - 1.7, .5, 1.75); h.add(mesh(g, toon(c, { double: 1 }), { s: [1, 1.1, 1] })); },
  buns: (h, c, c2) => { h.add(cap(HR * 1.06, 1.35, toon(c, { double: 1 }))); for (const s of [-1, 1]) { h.add(mesh(new THREE.SphereGeometry(.072, 16, 12), toon(c), { p: [s * .125, .165, -.03] })); h.add(mesh(new THREE.TorusGeometry(.045, .014, 8, 18), toon(c2), { p: [s * .1, .128, -.025], r: [1.2, s * .6, 0] })); } },
  phones: (h, c, c2) => { h.add(cap(HR * 1.05, 1.2, toon(c, { double: 1 }))); h.add(mesh(new THREE.TorusGeometry(HR * 1.13, .015, 8, 30, Math.PI), toon(c2))); for (const s of [-1, 1]) h.add(mesh(at(new THREE.CylinderGeometry(.055, .055, .045, 20), s * HR * 1.08, -.01, 0, 0, 0, 1.57), toon(c2))); },
  // teacher: swept locks into a bun, with a pencil through it
  updo: (h, c, c2) => { h.add(cap(HR * 1.055, 1.42, toon(c, { double: 1 }), -.42)); const m = toon(c); for (let i = 0; i < 9; i++) { const a = -1.35 + i * .3375, x = Math.sin(a), z = Math.cos(a), P = [[x * HR * 1.0, .058 + .045 * z, z * HR * .99], [x * HR * .98, .13, z * HR * .72], [x * HR * .55, .195, z * .03 - .025], [x * .03, .2, -.075]]; const q = new THREE.CatmullRomCurve3(P.map(p => V(...p))).getPoints(12); h.add(mesh(tube(q, q.map((_, k) => .008 + .019 * Math.sin(Math.min(1, k / 9) * Math.PI * .75)), 10), m)); }
    h.add(mesh(new THREE.SphereGeometry(.088, 20, 14), m, { p: [0, .245, -.085], s: [1.1, .85, 1] })); h.add(mesh(wire([[-.05, .23, -.02], [0, .262, -.005], [.055, .28, -.03]], .016), m));
    h.add(mesh(at(new THREE.CylinderGeometry(.0095, .0095, .27, 6), 0, 0, 0), toon(c2), { p: [.015, .262, -.08], r: [.15, 0, -1.05] })); h.add(mesh(new THREE.ConeGeometry(.0095, .03, 6), toon('#f0d3a0'), { p: [-.1145, .187, -.0695], r: [.15, 0, 2.09] })); for (const s of [-1, 1]) h.add(mesh(new THREE.SphereGeometry(.017, 10, 8), toon('#e8b23c'), { p: [s * HR * .98, -.055, .02] })); },
};
export function person(o) {
  const root = new THREE.Group(), T = new THREE.Group(), H = new THREE.Group(), hip = o.stand ? .86 : .47, m = toon(o.top), skin = SKIN(); root.add(T); T.position.y = hip;
  // torso: lofted rounded box
  const prof = [[-.075, .125], [-.045, .146], [.03, .143], [.16, .136], [.28, .152], [.36, .158], [.405, .14], [.435, .095], [.452, .05]], g = new THREE.LatheGeometry(prof.map(([y, r]) => new THREE.Vector2(r, y)), 32); const pa = g.attributes.position; for (let i = 0; i < pa.count; i++) pa.setZ(i, pa.getZ(i) * .74); g.computeVertexNormals(); T.add(mesh(g, m));
  const surf = (x, y) => { let k = 0; while (k < prof.length - 2 && prof[k + 1][0] < y) k++; const r = lerp(prof[k][1], prof[k + 1][1], clamp((y - prof[k][0]) / (prof[k + 1][0] - prof[k][0]))); return Math.sqrt(Math.max(0, r * r - x * x)) * .74; };
  // a flat patch that hugs the chest
  const patch = (pts, c, off = .006, inkc) => { const n = 7, pos = [], ix = []; pts.forEach(([y, a, b]) => { for (let i = 0; i <= n; i++) { const x = lerp(a, b, i / n); pos.push(x, y, surf(x, y) + off); } }); for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < n; i++) { const p = j * (n + 1) + i, q = p + n + 1; ix.push(p, p + 1, q, q, p + 1, q + 1); } const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); k.setIndex(ix); k.computeVertexNormals(); T.add(mesh(k, toon(c, { double: 1 }), { ink: inkc ?? false, cast: false })); };
  const line = (P, c, r = .0035) => T.add(mesh(wire(P.map(([x, y, d = .008]) => [x, y, surf(x, y) + d]), r, 14, 6), toon(c), { ink: false, cast: false }));
  if (o.kind === 'cardigan') { patch([[-.03, -.03, .03], [.1, -.036, .036], [.26, -.046, .046], [.36, -.06, .06], [.415, -.05, .05]], '#f3ead4'); for (const s of [-1, 1]) { line([[s * .031, -.03], [s * .037, .1], [s * .047, .26], [s * .062, .36], [s * .052, .42]], o.trim, .0085); line([[s * .062, .06], [s * .115, .06]], '#120d12'); line([[s * .062, .06], [s * .064, -.01], [s * .11, -.01], [s * .115, .06]], '#120d12', .0025); } for (let i = 0; i < 4; i++) T.add(mesh(new THREE.SphereGeometry(.0085, 10, 8), toon('#e8b23c'), { p: [-.045 - i * .003, .02 + i * .07, surf(.045, .02 + i * .07) + .012], ink: false }));
    const bow = toon(o.tie); T.add(mesh(new THREE.SphereGeometry(.014, 10, 8), bow, { p: [0, .402, .098] })); for (const s of [-1, 1]) T.add(mesh(at(new THREE.ConeGeometry(.03, .058, 14), s * .034, .402, .096, 0, 0, s * 1.57), bow)); }
  if (o.kind === 'hoodie') { T.add(mesh(new THREE.TorusGeometry(.083, .034, 12, 28), m, { p: [0, .428, -.018], r: [Math.PI / 2 + .25, 0, 0], s: [1.12, 1, .9] })); T.add(mesh(new THREE.SphereGeometry(.1, 18, 12), m, { p: [0, .39, -.115], s: [1.05, .85, .55] })); for (const s of [-1, 1]) { line([[s * .036, .385, .03], [s * .042, .34, .012], [s * .037, .25 + s * .015, .012]], '#fff6e4', .0052); line([[s * .037, .25 + s * .015, .012], [s * .037, .232 + s * .015, .012]], o.trim, .0072); } patch([[.0, -.085, .085], [.085, -.06, .06], [.09, -.056, .056]], o.top, .012, '#120d12'); T.add(mesh(new THREE.CylinderGeometry(.085, .085, .004, 28), toon('#7d2a22'), { p: [0, .436, -.012], r: [.2, 0, 0], ink: false })); if (o.badge) { T.add(mesh(at(new THREE.CylinderGeometry(.026, .026, .006, 20), .085, .315, surf(.085, .315) + .004, 1.45, 0, -.45), toon(o.badge))); T.add(mesh(at(new THREE.CylinderGeometry(.011, .011, .006, 5), .0865, .315, surf(.085, .315) + .0095, 1.45, 0, -.45), toon('#fff3d6'), { ink: false })); } }
  if (o.kind === 'stripe') for (let i = 0; i < 4; i++) { const y = .05 + i * .085, r = lerp(.137, .157, i / 4); T.add(mesh(new THREE.TorusGeometry(r, .017, 8, 36), toon(o.trim), { p: [0, y, 0], r: [Math.PI / 2, 0, 0], s: [1.0, .74, 1], ink: false, cast: false })); }
  if (o.kind === 'jacket') { patch([[-.02, -.05, .05], [.2, -.055, .055], [.36, -.06, .06], [.43, -.045, .045]], o.trim); for (const s of [-1, 1]) line([[s * .052, -.02], [s * .056, .2], [s * .062, .36], [s * .047, .43]], '#120d12'); }
  if (o.kind === 'dungarees') { patch([[-.04, -.12, .12], [.1, -.115, .115], [.24, -.075, .075], [.3, -.07, .07]], o.trim, .008, '#120d12'); for (const s of [-1, 1]) line([[s * .06, .29, .01], [s * .075, .36, .01], [s * .07, .43, .012]], o.trim, .012); }
  T.add(mesh(new THREE.CylinderGeometry(.036, .042, .1, 16), skin, { p: [0, .47, 0], ink: false }));
  // head
  H.position.y = .5; T.add(H); const HG = new THREE.Group(); HG.position.y = .158; H.add(HG); HG.add(mesh(new THREE.SphereGeometry(HR, 40, 28), skin, { s: [1, 1.04, 1] }));
  for (const s of [-1, 1]) HG.add(mesh(new THREE.SphereGeometry(.03, 12, 10), skin, { p: [s * HR * .98, -.012, 0], s: [.55, 1, .8], ink: false }));
  const F = { eyes: [decal(28), decal(28)], mouth: decal(28) }; HG.add(...F.eyes, F.mouth); HAIR[o.hair]?.(HG, o.hc, o.hc2);
  // arms
  const S = [-1, 1].map(s => V(s * .148, .375, 0)), RAD = [.058, .056, .054, .052, .051, .05, .049, .048, .047, .046, .046], arms = S.map((s, i) => { const a = limb(s, V(s.x * 1.2, 0, .1), V(s.x, 0, -1), .245, .235), am = mesh(tube(a.pts, RAD), m), cuff = mesh(new THREE.TorusGeometry(.044, .013, 8, 20), toon(o.cuff || o.top)), hand = mesh(new THREE.SphereGeometry(.054, 18, 14), skin, { ink: false }), th = mesh(new THREE.SphereGeometry(.021, 10, 8), skin, { ink: false }); T.add(am, cuff, hand, th); return { am, cuff, hand, th }; });
  // legs
  const pants = toon(o.pants), shoe = toon(o.shoes); for (const s of [-1, 1]) { const P = o.stand ? [V(s * .066, hip + .01, 0), V(s * .068, .5, .012), V(s * .07, .12, 0)] : [V(s * .07, hip + .02, 0), V(s * .085, hip + .035, .2), V(s * .09, hip + .015, .33), V(s * .09, hip - .06, .385), V(s * .09, .28, .385), V(s * .09, .11, .37)]; root.add(mesh(tube(P, P.map((_, i) => lerp(.074, .056, i / P.length)), 14), pants)); const f = o.stand ? 0 : .37; root.add(mesh(new THREE.SphereGeometry(.07, 18, 12, 0, 7, 0, 1.75), shoe, { p: [s * .09 - (o.stand ? s * .018 : 0), .03, f + .035], s: [.82, .85, 1.45] })); root.add(mesh(at(new THREE.CylinderGeometry(.071, .071, .02, 20), 0, 0, 0), toon('#efe6d2'), { p: [s * .09 - (o.stand ? s * .018 : 0), .012, f + .035], s: [.82, 1, 1.45] })); }
  root.add(mesh(new THREE.SphereGeometry(.13, 24, 14), pants, { p: [0, hip - .0, 0], s: [.98, .6, .7] }));
  const zax = V(0, 0, 1);
  function pose(p) {
    T.rotation.set(p.lean || 0, p.twist || 0, p.tilt || 0); T.position.y = hip + (p.dy || 0); H.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0, 'YXZ'); T.scale.y = p.sq || 1; HG.scale.y = 1 / (p.sq || 1);
    arms.forEach((a, i) => { const h = i ? p.L : p.R; if (!h) return; const s = i ? 1 : -1, sh = S[i].clone(); const up = clamp((h[1] - .35) / .4); sh.y += up * .03; const q = limb(sh, V(...h), V(...((i ? p.poleL : p.poleR) || [s * .8, -.6, -.5])), .245, .235); tube(q.pts, RAD, 14, a.am.geometry); a.cuff.position.copy(q.h).addScaledVector(q.dir, .004); a.cuff.quaternion.setFromUnitVectors(zax, q.dir); a.hand.position.copy(q.h).addScaledVector(q.dir, .042); const tv = V(-s * .6, .8, .3).addScaledVector(q.dir, .4).normalize(); a.th.position.copy(a.hand.position).addScaledVector(tv, .044); });
    drawFace(F, p.face || {});
  }
  pose({ L: [.16, .23, .3], R: [-.16, .23, .3], ...(o.pose || {}) });
  return { root, T, H, HG, pose, hand: i => arms[i].hand };
}
