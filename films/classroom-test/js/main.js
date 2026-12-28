import * as THREE from 'three';
import { V, SUN, toon, mesh, tube, wire } from './kit.js';
import { buildRoom } from './room.js';
import { person } from './people.js';
import { makePost } from './post.js';
import { clamp, lerp, seg, ss, eo, eio, ei, back, track, hash, vnoise } from '/core/lib.js';
const W = innerWidth, H = innerHeight, gl = document.getElementById('gl'), ui = document.getElementById('ui'); gl.width = ui.width = W; gl.height = ui.height = H; const g2 = ui.getContext('2d');
await Promise.all(['Bub', 'Sign', 'Hand'].map(f => document.fonts.load(`40px ${f}`)));
const R = new THREE.WebGLRenderer({ canvas: gl, antialias: false, preserveDrawingBuffer: true }); R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color('#5a3a2a');
const sun = new THREE.DirectionalLight('#ffdb98', 4.3); sun.position.copy(SUN).multiplyScalar(14).add(V(0, 0, 1.5)); sun.target.position.set(0, 0, 1.5); sun.castShadow = true; sun.shadow.mapSize.set(4096, 4096); Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 6, bottom: -6, near: 1, far: 26 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .02; sun.shadow.radius = 3; scene.add(sun, sun.target);
scene.add(new THREE.HemisphereLight('#fff4e6', '#d8b49c', 2.75));
const room = buildRoom(scene), D = room.desk, draw = makePost(R, scene, W, H), cam = new THREE.PerspectiveCamera(35, W / H, .05, 40);
// —— leads ——
const miss = person({ stand: 1, kind: 'cardigan', top: '#2f8f8a', trim: '#1f6a68', tie: '#e0562f', cuff: '#1f6a68', pants: '#5b4a5e', shoes: '#a63f2a', hair: 'updo', hc: '#8a4a34', hc2: '#e8b23c' }); miss.root.position.set(-.45, 0, -3.62); scene.add(miss.root);
const juno = person({ kind: 'hoodie', top: '#e4573d', trim: '#e8b23c', cuff: '#b83f2c', badge: '#3f86a0', pants: '#4a5f8a', shoes: '#efe6d2', hair: 'curls', hc: '#4d2f45', hc2: '#f0c04a' }); juno.root.position.set(room.seats[3][0], 0, room.seats[3][1]); juno.root.rotation.y = Math.PI; scene.add(juno.root);
// —— mug, coffee, paper plane ——
const mug = new THREE.Group(), white = toon('#f4f1e8', { double: 1, rim: .2 });
mug.add(mesh(new THREE.LatheGeometry([[0, .004], [.036, .004], [.043, .012], [.046, .03], [.047, .112], [.0445, .1155], [.042, .112], [.041, .03]].map(p => new THREE.Vector2(...p)), 40), white, { cast: true })); mug.add(mesh(wire([[.045, .092, 0], [.074, .096, 0], [.086, .068, 0], [.076, .036, 0], [.044, .028, 0]], .0085, 22, 10), white));
const coffee = mesh(new THREE.CircleGeometry(.0425, 32), toon('#5a2f1d', { rim: .05 }), { r: [-Math.PI / 2, 0, 0], p: [0, .088, 0], ink: false }); mug.add(coffee); const ring = mesh(new THREE.TorusGeometry(1, .06, 6, 30), toon('#a5683f'), { r: [Math.PI / 2, 0, 0], p: [0, .0885, 0], ink: false }); mug.add(ring); scene.add(mug);
const planeGeo = () => { const n = [0, 0, .13], P = [[n, [-.075, .012, -.1], [-.012, .008, -.1]], [n, [.012, .008, -.1], [.075, .012, -.1]], [n, [-.012, .008, -.1], [0, -.034, -.1]], [n, [0, -.034, -.1], [.012, .008, -.1]]], g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P.flat(2), 3)); g.computeVertexNormals(); return g; };
const plane = new THREE.Group(); { const m = new THREE.MeshLambertMaterial({ color: '#e9e4d8', side: THREE.DoubleSide, emissive: '#6a6258', emissiveIntensity: .28 }), p = new THREE.Mesh(planeGeo(), m); p.castShadow = true; plane.add(p); const L = [[[0, 0, .13], [-.075, .012, -.1], [-.012, .008, -.1], [0, 0, .13]], [[0, 0, .13], [.075, .012, -.1], [.012, .008, -.1], [0, 0, .13]], [[0, 0, .13], [0, -.034, -.1], [.012, .008, -.1]], [[0, -.034, -.1], [-.012, .008, -.1]], [[-.03, .0095, -.1], [-.006, .004, .03]], [[.03, .0095, -.1], [.006, .004, .03]]]; L.forEach((q, i) => { for (let k = 0; k < q.length - 1; k++) plane.add(mesh(tube([V(...q[k]), V(...q[k + 1])], i < 4 ? [.0016, .0016] : [.0007, .0007], 6), new THREE.MeshBasicMaterial({ color: i < 4 ? '#191217' : '#a8958a' }), { ink: false })); }); } scene.add(plane);
const drops = [...Array(16)].map((_, i) => { const d = mesh(new THREE.SphereGeometry(.0028 + hash(i) * .0042, 10, 8), toon('#6a371f', { rim: .2 }), { ink: false }); scene.add(d); return d; });
const steam = [...Array(5)].map((_, i) => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 0, 32, 32, 32); k.addColorStop(0, 'rgba(255,255,255,1)'); k.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false })); scene.add(s); return s; });
// —— timeline ——
export const CUT = [0, 2.5, 5.0, 6.9, 10], REL = 4.46, PLOP = 5.95, CPS = 20;
const BUB = [{ id: 'quiz', who: miss, text: ['Pop quiz.'], t0: .35, t1: 2.5, x: .70, y: .2, tail: 1 }, { id: 'done', who: juno, text: ['Already', 'done.'], t0: 2.58, t1: 5.0, x: .765, y: .25, tail: -1 }, { id: 'credit', who: miss, text: ['Extra credit.'], t0: 7.58, t1: 10, x: .74, y: .16, tail: -1 }];
window.DUR = 10; const EV = []; for (const b of BUB) { EV.push({ t: b.t0, type: 'bubble' }); [...b.text.join(' ')].forEach((c, i) => c !== ' ' && EV.push({ t: b.t0 + .12 + i / CPS, type: 'blip', who: b.id === 'done' ? 'juno' : 'miss', i })); } EV.push({ t: REL, type: 'throw' }, { t: PLOP, type: 'plop' }, { t: 7.15, type: 'lift' }); window.EV = EV;
const typed = (b, t) => Math.floor((t - b.t0 - .12) * CPS), talking = (b, t) => t > b.t0 + .1 && t < b.t0 + .15 + b.text.join(' ').length / CPS;
const two = t => Math.floor(t * 12 + 1e-6) / 12, blink = (t, ...at) => Math.max(0, ...at.map(a => 1 - Math.abs(t - a - .08) / .09));
const px = v => { const q = v.clone().project(cam); return [(q.x + 1) / 2 * W, (1 - q.y) / 2 * H]; };
const flyPos = track([[5.0, [D.x + .62, D.y + .3, D.z + .5]], [5.3, [D.x + .3, D.y + .23, D.z + .42]], [5.55, [D.x + .02, D.y + .25, D.z + .22]], [5.78, [D.x + .06, D.y + .27, D.z + .03]], [PLOP, [D.x + .163, D.y + .165, D.z - .028]]]);
const MUG = [D.x + .16, D.y, D.z - .03];
function planeInMug(k) { plane.scale.setScalar(.82); plane.position.set(.004, .186, 0); plane.rotation.set(1.3 + k, .5, .12, 'YXZ'); }
function update(t) {
  const u = two(t), shot = CUT.findIndex((c, i) => t < CUT[i + 1] && t >= c), s = t - CUT[shot];
  for (const { p, base, i } of room.extras) { const look = i % 3 === 0 ? .3 : -.12, q = vnoise(u * .5 + i * 7) - .5; p.pose({ ...base, lean: (base.lean || 0) + Math.sin(u * 1.7 + i) * .01, yaw: look + q * .5, pitch: .04 + (vnoise(u * .4 + i * 3) - .5) * .16, face: { blink: blink((u + i * .77) % 3.1, 1.2), lid: [1, .62, .85][i % 3], curve: [.012, .002, -.006, .009][i % 4], open: i % 4 === 1 ? .003 : .007, gx: q * .03 } }); }
  // teacher
  { const a = talking(BUB[0], u), b = talking(BUB[2], u), m = a || b ? .5 + .5 * Math.sin(u * 38) : 0, up = ss(seg(u, 1.0 - .7, .75));
    if (shot < 3) miss.pose({ lean: .1 - up * .05, yaw: -.25 - .1 * up, pitch: .1 - .16 * up, R: [-.17, .02 + .05 * 0, .3], L: [lerp(.2, .24, up), lerp(.02, .3, up), lerp(.3, .3, up)], poleL: [1, -.5, -.3], face: { lid: .8, curve: .006, open: .006 + m * .02 } });
    else { const l = back(seg(u, 7.0, 7.42), 1.3), dn = ss(seg(u, 6.9, 7.0)) * (1 - ss(seg(u, 7.42, 7.62))), sag = ss(seg(u, 7.45, 7.6));
      miss.pose({ lean: -.01, tilt: 0, sq: 1 + .008 * Math.sin(u * 2.2), yaw: lerp(.12, -.06, sag) - .12 * dn, pitch: .26 * dn - .02, roll: .035 * sag, L: [lerp(.19, .125, l), lerp(-.05, .25, l), lerp(.18, .28, l)], poleL: [1, -.75, -.1], R: [-.2, -.02, .06], poleR: [-1, 0, -.6], face: { lid: lerp(.86, .5, sag), slant: 0, gy: -.012 * dn, gx: .012 * dn, curve: lerp(.0, -.0015, sag), open: .0035 + m * .013, mw: .022, blink: blink(u, 7.4, 9.25) } }); } }
  // student
  { const T = talking(BUB[1], u), m = T ? .5 + .5 * Math.sin(u * 40) : 0, hR = track([[2.5, [-.24, .36, .24]], [3.0, [-.28, .43, .23]], [3.9, [-.27, .42, .24]], [4.12, [-.27, .5, .02]], [4.3, [-.28, .52, -.03]], [REL, [-.27, .56, .3]], [4.66, [-.27, .36, .38]], [5, [-.25, .32, .38]]])(clamp(u, 2.5, 5)), wind = ss(seg(u, 3.95, 4.25)) * (1 - ss(seg(u, 4.32, 4.5))), fol = ss(seg(u, 4.36, 4.55)) * (1 - .4 * ss(seg(u, 4.6, 5)));
    juno.pose(shot === 1 ? { lean: -.03 - .1 * wind + .13 * fol, twist: -.28 * wind + .22 * fol, yaw: .1 + .22 * wind - .16 * fol, pitch: -.03 + .04 * Math.sin(u * 5) * (T ? 1 : 0), roll: .07 * Math.sin(u * 2.3) - .05 * fol, R: [hR[0] + .008 * Math.sin(u * 8), hR[1] + .012 * Math.sin(u * 8), hR[2]], poleR: [-1, -.45, -.35], L: [.16, .235, .3], face: { lid: lerp(.74, 1, fol), curve: lerp(.014, .02, fol), open: .009 + m * .016 + fol * .006, mw: .032, mx: .006, blink: blink(u, 3.35, 4.2), wide: 1 + .06 * fol } } : { lean: -.1, R: [-.13, .66, -.13], L: [.13, .66, -.13], poleL: [1, .2, 0], poleR: [-1, .2, 0], yaw: -.15, face: { lid: .7, curve: .013, blink: blink(u, 1.4) } }); }
  scene.updateMatrixWorld(true);
  // mug: on the desk, or in her hand
  const hit = Math.max(0, u - PLOP), after = u >= PLOP, wob = after && shot === 2 ? Math.exp(-hit * 6) * Math.sin(hit * 34) : 0;
  if (shot === 3) { const h = miss.hand(1).getWorldPosition(V(0, 0, 0)); miss.root.add(mug); mug.position.copy(miss.root.worldToLocal(h)).add(V(-.056, -.062, .012)); mug.rotation.set(0, Math.PI * 0 + .35, .0); mug.scale.setScalar(1.12); } else { scene.add(mug); mug.position.set(...MUG); mug.rotation.set(wob * .05, 2.55, wob * .09); mug.scale.setScalar(1); }
  coffee.position.y = .088 + wob * .003; { const k = clamp(hit / .5); ring.visible = after && k < 1 && shot === 2; ring.scale.setScalar(lerp(.012, .04, k)); }
  // plane
  plane.visible = true; plane.scale.setScalar(shot === 1 ? 1.25 : .95);
  if (shot === 0) { plane.visible = false; } else if (shot === 1) { if (u < REL) { const h = juno.hand(0).getWorldPosition(V(0, 0, 0)); scene.add(plane); plane.position.copy(h).add(V(.012, .07, -.03)); plane.rotation.set(-.12 - .25 * ss(seg(u, 4, 4.25)), Math.PI + .75 * (1 - ss(seg(u, 4.0, 4.3))), .12, 'YXZ'); } else { const k = (t - REL) / .32, a = V(room.seats[3][0] + .27, 1.17, -.42), b = cam.position.clone().add(V(.16, .1, -.35)); scene.add(plane); plane.position.lerpVectors(a, b, k); plane.position.y += Math.sin(clamp(k) * 3.1) * .06; plane.lookAt(b.clone().add(V(0, .1, -1))); plane.visible = k < 1; } }
  else if (shot === 2) { scene.add(plane); if (!after) { const p = flyPos(t), q = flyPos(Math.min(PLOP, t + .03)), o = flyPos(t - .03); plane.position.set(...p); const d = V(q[0] - o[0], q[1] - o[1], q[2] - o[2]).normalize(); plane.lookAt(plane.position.clone().add(d)); plane.rotateX(ss(seg(t, 5.7, PLOP)) * .25); plane.rotateZ(Math.sin(t * 9) * .3); } else { mug.add(plane); planeInMug(wob * .22); } }
  else { mug.add(plane); planeInMug(0); plane.rotation.y = -.55; plane.rotation.x = 1.3; plane.position.set(.008, .186, 0); }
  drops.forEach((d, i) => { d.visible = shot === 2 && after && hit < .55; const a = i * 2.4, v = .12 + hash(i + 20) * .3, y = .1 + 1.0 * (.55 + hash(i + 50) * .6) * hit - 3.4 * hit * hit; d.position.set(MUG[0] + Math.cos(a) * (.02 + v * hit), D.y + Math.max(.003, y), MUG[2] + Math.sin(a) * (.02 + v * hit)); });
  steam.forEach((q, i) => { const k = (t * .32 + i / 5) % 1, w = mug.getWorldPosition(V(0, 0, 0)); q.position.set(w.x + Math.sin(k * 5 + i) * .014, w.y + .13 + k * .22, w.z - .01); q.scale.setScalar(.05 + k * .09); q.material.opacity = (shot === 3 ? .07 : .15) * Math.sin(k * Math.PI); });
  room.dust(t); room.motes.visible = shot === 0;
  // cameras: always smooth, never stepped
  const C = [
    () => { const k = ss(s / 2.9); cam.fov = 40; cam.position.set(lerp(1.15, .95, k), lerp(2.45, 2.12, k), lerp(-6.5, -6.15, k)); cam.lookAt(lerp(.72, .66, k), lerp(.92, 1.0, k), 0); return { focus: 5.2, aper: 2.2, max: 7, vig: .55 }; },
    () => { const x = room.seats[3][0], k = eo(s / 2.5), th = ss(seg(t, REL - .1, REL + .3)); cam.fov = 31 - 1.5 * k; cam.position.set(x + .5 - .1 * k, 1.14, -1.98 + .14 * k); cam.lookAt(x - .2 + .03 * k, 1.0 + .03 * th, .1); return { focus: 2.0, aper: 15, max: 13, vig: .45 }; },
    () => { const k = ss(s / 1.9), sh = after ? Math.exp(-(t - PLOP) * 9) * Math.sin((t - PLOP) * 60) * .004 : 0; cam.fov = 33; cam.position.set(D.x - .16 + .05 * k, D.y + .52 - .1 * k + sh, D.z - .78 + .08 * k); cam.lookAt(D.x + .13, D.y + .085 - .02 * (1 - k) + sh, D.z + .02); return { focus: .86, aper: 12, max: 12, vig: .6 }; },
    () => { const k = ss(s / 3.4); cam.fov = 32; cam.position.set(-.0, 1.5, -1.98 - .1 * k); cam.lookAt(-.27, 1.425 + .01 * k, -3.6); return { focus: 1.45, aper: 13, max: 13, vig: .5 }; }];
  room.front.visible = shot !== 0; const o = C[shot](); cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); return { o, shot };
}
function bubbles(t, shot) {
  g2.clearRect(0, 0, W, H);
  for (const b of BUB) { if (t < b.t0 || t >= b.t1) continue; const k = back(seg(t, b.t0, b.t0 + .2), 2), fs = W * .037, lh = fs * 1.12; g2.font = `${fs}px Bub`; const w = Math.max(...b.text.map(q => g2.measureText(q).width)) + fs * 2.1, h = lh * b.text.length + fs * 1.0, cx = b.x * W, cy = b.y * H, r = Math.min(h / 2, fs * 1.25);
    const hw = b.who.HG.getWorldPosition(V(0, 0, 0)), rt = V(1, 0, 0).applyQuaternion(cam.quaternion), side = cx > px(hw)[0] ? 1 : -1, tip = px(hw.addScaledVector(rt, side * .2).add(V(0, -.0, 0))), sx = Math.abs(tip[0] - cx) > w / 2 ? cx + Math.sign(tip[0] - cx) * (w / 2 - r * .75) : clamp(tip[0], cx - w / 2 + r, cx + w / 2 - r), below = tip[1] > cy;
    g2.save(); g2.translate(tip[0], tip[1]); g2.scale(k, k); g2.translate(-tip[0], -tip[1]); const pill = () => { g2.beginPath(); g2.roundRect(cx - w / 2, cy - h / 2, w, h, r); }, tail = () => { const inside = Math.abs(tip[0] - cx) < w / 2 - r, bx = inside ? sx : cx + Math.sign(tip[0] - cx) * (w / 2 - r * .9), by = inside ? cy + (below ? 1 : -1) * h * .35 : cy + (below ? 1 : -1) * h * .12, dx = tip[0] - bx, dy = tip[1] - by, L = Math.hypot(dx, dy), nx = -dy / L * fs * .42, ny = dx / L * fs * .42, mx = (bx + tip[0]) / 2 - (inside ? 0 : ny * .3), my = (by + tip[1]) / 2 - (below ? 1 : -1) * L * .07; g2.beginPath(); g2.moveTo(bx + nx, by + ny); g2.quadraticCurveTo(mx + nx * .35, my + ny * .35, tip[0], tip[1]); g2.quadraticCurveTo(mx - nx * .35, my - ny * .35, bx - nx, by - ny); g2.closePath(); };
    g2.lineJoin = 'round'; g2.lineWidth = W * .0072; g2.strokeStyle = '#120d12'; g2.fillStyle = '#fff'; pill(); g2.stroke(); tail(); g2.stroke(); pill(); g2.fill(); tail(); g2.fill();
    let n = typed(b, t); g2.fillStyle = '#120d12'; g2.textBaseline = 'alphabetic'; g2.textAlign = 'left'; b.text.forEach((q, i) => { const c = q.slice(0, Math.max(0, n)); n -= q.length + 1; g2.fillText(c, cx - g2.measureText(q).width / 2 - fs * .04, cy + (i - (b.text.length - 1) / 2) * lh + fs * .34); }); b.box = [cx - w / 2, cy - h / 2, cx + w / 2, cy + h / 2]; g2.restore(); }
}
window.TEXTS = t => BUB.filter(b => t >= b.t0 && t < b.t1).map(b => ({ id: b.id, text: b.text.join(' '), x0: b.box?.[0] ?? 100, y0: b.box?.[1] ?? 100, x1: b.box?.[2] ?? 200, y1: b.box?.[3] ?? 200 }));
window.render = t => { t = Math.min(t, window.DUR - 1e-3); const { o, shot } = update(t); draw(cam, o); bubbles(t, shot); };
window.render(0); window.READY = true;
