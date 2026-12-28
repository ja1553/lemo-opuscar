// Every surface is painted on a canvas: base coat, long strokes, then wear.
import * as THREE from 'three';
import { mulberry } from '/core/lib.js';
export function tex(w, h, draw, o = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw(g, w, h, mulberry(o.seed ?? 7));
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.wrapS = t.wrapT = o.repeat ? THREE.RepeatWrapping : THREE.ClampToEdgeWrapping; return t;
}
const hsl = (h, s, l, a = 1) => `hsla(${h},${s}%,${l}%,${a})`;
// a tapered brush stroke
export function stroke(g, x0, y0, x1, y1, w, col, bend = 0) {
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, mx = (x0 + x1) / 2 + nx * bend, my = (y0 + y1) / 2 + ny * bend;
  g.fillStyle = col; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(mx + nx * w, my + ny * w, x1, y1); g.quadraticCurveTo(mx - nx * w, my - ny * w, x0, y0); g.fill();
}
function blotch(g, x, y, r, col, a) { const k = g.createRadialGradient(x, y, 0, x, y, r); k.addColorStop(0, col.replace('A', a)); k.addColorStop(1, col.replace('A', 0)); g.fillStyle = k; g.fillRect(x - r, y - r, 2 * r, 2 * r); }
// planks running along x (rotate the uv for the other way)
export function wood(g, w, h, r, { rows, hue = 22, sat = 58, lum = 42, dark = 14, streaks = 60, cut = .5, scratch = 0, gap = 3 }) {
  const ph = h / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * w * .5; const y = i * ph;
    while (x < w) {
      const L = cut ? w * (cut * (.6 + r() * .8)) : w * 2, dl = (r() - .5) * 10, dh = (r() - .5) * 8;
      g.save(); g.beginPath(); g.rect(x, y, L, ph); g.clip();
      g.fillStyle = hsl(hue + dh, sat, lum + dl); g.fillRect(x, y, L, ph);
      const n = streaks * L / w * (ph / 60 + .6);
      for (let k = 0; k < n; k++) {
        const yy = y + r() * ph, xx = x + r() * L, l = (.05 + r() * .28) * w, li = r();
        stroke(g, xx, yy, xx + l, yy + (r() - .5) * ph * .16, .6 + r() * ph * .05, hsl(hue + dh + (li > .5 ? 6 : -6), sat + 4, lum + dl + (li > .5 ? 9 : -dark), .12 + r() * .3), (r() - .5) * ph * .2);
      }
      if (r() < .35) { const kx = x + r() * L, ky = y + ph * (.3 + r() * .4); for (let q = 4; q > 0; q--) { g.strokeStyle = hsl(hue - 6, sat, lum - 18, .35); g.lineWidth = 1.5; g.beginPath(); g.ellipse(kx, ky, q * ph * .13, q * ph * .055, 0, 0, 7); g.stroke(); } }
      g.fillStyle = hsl(hue + 10, sat, lum + 18, .35); g.fillRect(x, y + gap, L, Math.max(1, ph * .03));
      g.fillStyle = hsl(hue - 8, sat, 12, .75); g.fillRect(x, y, L, gap); if (cut) { g.fillRect(x, y, gap, ph); for (const q of [.25, .75]) { g.beginPath(); g.arc(x + ph * .18, y + ph * q, gap * .7, 0, 7); g.fill(); } }
      g.restore(); x += L;
    }
  }
  for (let k = 0; k < scratch; k++) { const x = r() * w, y = r() * h, a = -1.1 + r() * .9, l = (20 + r() * 70) * w / 2048; stroke(g, x, y, x + Math.cos(a) * l, y + Math.sin(a) * l, 1 + r() * 2, r() > .45 ? 'rgba(255,205,150,.6)' : 'rgba(50,20,8,.6)'); }
  for (let k = 0; k < 40; k++) blotch(g, r() * w, r() * h, (.04 + r() * .1) * w, r() > .5 ? 'rgba(255,190,110,A)' : 'rgba(70,20,10,A)', .1);
}
export const plaster = (g, w, h, r) => {
  g.fillStyle = '#e3cda6'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 420; k++) { const x = r() * w, y = r() * h, l = 40 + r() * 190; stroke(g, x, y, x + l, y + (r() - .5) * 60, 6 + r() * 24, r() > .5 ? 'rgba(246,224,184,.13)' : 'rgba(160,118,78,.10)', 20); }
  const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(110,60,40,.42)'); k.addColorStop(.35, 'rgba(120,70,40,.05)'); k.addColorStop(1, 'rgba(110,50,30,.2)'); g.fillStyle = k; g.fillRect(0, 0, w, h);
  for (let i = 0; i < 26; i++) { const x = r() * w, y = r() * h * .8, s = 5 + r() * 16; g.fillStyle = 'rgba(126,86,56,.6)'; g.beginPath(); for (let a = 0; a < 7; a++) g.lineTo(x + Math.cos(a * .9) * s * (.6 + r()), y + Math.sin(a * .9) * s * (.5 + r() * .7)); g.fill(); g.strokeStyle = 'rgba(250,232,198,.6)'; g.lineWidth = 2; g.stroke(); }
  for (let i = 0; i < 7; i++) { let x = r() * w, y = r() * h * .5; g.strokeStyle = 'rgba(90,55,36,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (r() - .5) * 60; y += 10 + r() * 28; g.lineTo(x, y); } g.stroke(); }
};
export const wainscot = (g, w, h, r) => {
  const n = 64; for (let i = 0; i < n; i++) { const x = i * w / n; g.fillStyle = hsl(8 + r() * 5, 56, 33 + r() * 6); g.fillRect(x, 0, w / n, h); for (let k = 0; k < 9; k++) { const xx = x + r() * w / n, y = r() * h; stroke(g, xx, y, xx + 2, y + 60 + r() * 150, 2, r() > .5 ? 'rgba(235,130,90,.22)' : 'rgba(60,8,8,.3)'); } g.fillStyle = 'rgba(50,8,8,.7)'; g.fillRect(x, 0, 3, h); g.fillStyle = 'rgba(255,170,120,.25)'; g.fillRect(x + 3, 0, 2, h); }
  const k = g.createLinearGradient(0, 0, 0, h); k.addColorStop(0, 'rgba(0,0,0,0)'); k.addColorStop(1, 'rgba(40,5,10,.5)'); g.fillStyle = k; g.fillRect(0, 0, w, h);
};
export const outside = (g, w, h, r) => {
  const s = g.createLinearGradient(0, 0, 0, h); s.addColorStop(0, '#fff3cf'); s.addColorStop(.6, '#ffe3b0'); s.addColorStop(1, '#e8c892'); g.fillStyle = s; g.fillRect(0, 0, w, h);
  for (let L = 0; L < 3; L++) for (let x = -20; x < w; x += 60 + r() * 90) {
    const bw = 60 + r() * 100, bh = h * (.62 - L * .12) * (.65 + r() * .5), y = h - bh; g.fillStyle = ['#efd9b6', '#e6bd95', '#d99a73'][L]; g.fillRect(x, y, bw, bh);
    if (r() > .5) { g.beginPath(); g.moveTo(x - 6, y); g.lineTo(x + bw / 2, y - 34); g.lineTo(x + bw + 6, y); g.fill(); }
    g.fillStyle = ['rgba(255,250,225,.6)', 'rgba(255,240,200,.7)', 'rgba(130,80,80,.4)'][L]; for (let a = x + 10; a < x + bw - 12; a += 20) for (let b = y + 14; b < h; b += 30) if (r() > .25) g.fillRect(a, b, 9, 15);
  }
  for (let k = 0; k < 260; k++) { const x = r() * w, y = h * (.74 + r() * .26), q = 18 + r() * 34; g.fillStyle = hsl(78 + r() * 30, 42, 44 + r() * 20, .8); g.beginPath(); g.ellipse(x, y, q, q * .75, 0, 0, 7); g.fill(); }
};
const T = (g, s, x, y, px, f = 'Hand', c = '#3a2a26', al = 'center') => { g.font = `${px}px ${f}`; g.fillStyle = c; g.textAlign = al; g.textBaseline = 'middle'; g.fillText(s, x, y); };
export const chalkboard = (g, w, h, r) => {
  g.fillStyle = '#4e5d4c'; g.fillRect(0, 0, w, h);
  for (let k = 0; k < 260; k++) { const x = r() * w, y = r() * h; stroke(g, x, y, x + 200 + r() * 420, y + (r() - .5) * 90, 10 + r() * 34, r() > .5 ? 'rgba(190,200,170,.05)' : 'rgba(16,24,20,.10)', 40); }
  const ch = (f, lw = 5) => { for (let q = 0; q < 3; q++) { g.strokeStyle = 'rgba(246,248,238,.5)'; g.lineWidth = lw * (1 - q * .22); g.save(); g.translate((r() - .5) * 4, (r() - .5) * 4); g.beginPath(); f(); g.stroke(); g.restore(); } };
  // a volcano in section, orbits, and a sum
  ch(() => { g.moveTo(150, 790); g.lineTo(400, 380); g.quadraticCurveTo(470, 430, 540, 380); g.lineTo(800, 790); g.closePath(); g.moveTo(455, 410); g.quadraticCurveTo(430, 600, 470, 790); g.moveTo(490, 410); g.quadraticCurveTo(515, 600, 510, 790); });
  ch(() => { for (const [a, b] of [[400, 230], [470, 180], [550, 235]]) { g.moveTo(a + 55, b); g.ellipse(a, b, 55, 42, 0, 0, 7); } }); T(g, 'VOLCANO', 480, 850, 76, 'Hand', 'rgba(238,238,216,.85)'); T(g, '(also late)', 770, 855, 46, 'Hand', 'rgba(238,238,216,.6)');
  ch(() => { for (let i = 1; i < 5; i++) { g.moveTo(2220 + i * 105, 420); g.ellipse(2220, 420, i * 105, i * 62, 0, 0, 7); } g.moveTo(2255, 420); g.arc(2220, 420, 35, 0, 7); });
  g.fillStyle = 'rgba(240,238,216,.85)'; for (const [i, a] of [[1, .4], [2, 2.5], [3, 5.2], [4, 1.1]]) { g.beginPath(); g.arc(2220 + Math.cos(a) * i * 105, 420 + Math.sin(a) * i * 62, 14 + i * 3, 0, 7); g.fill(); }
  T(g, 'YOU ARE HERE', 2220, 770, 66, 'Hand', 'rgba(238,238,216,.8)'); T(g, 'Homework:', 1330, 200, 84, 'Hand', 'rgba(238,238,216,.85)'); T(g, 'yes', 1330, 320, 96, 'Hand', 'rgba(250,214,120,.9)');
  for (let k = 0; k < 50; k++) blotch(g, r() * w, r() * h, 60 + r() * 200, 'rgba(215,220,195,A)', .05);
};
const paper = (g, w, h, c = '#ead9b4') => { g.fillStyle = c; g.fillRect(0, 0, w, h); const k = g.createLinearGradient(0, 0, w, h); k.addColorStop(0, 'rgba(255,250,225,.35)'); k.addColorStop(1, 'rgba(150,90,40,.22)'); g.fillStyle = k; g.fillRect(0, 0, w, h); };
export const POSTERS = {
  moth: (g, w, h) => { paper(g, w, h); T(g, 'THE MOTH', w / 2, h * .1, w * .2, 'Sign'); g.fillStyle = '#7d6a8c'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(w / 2 + s * w * .2, h * .42, w * .21, h * .13, s * -.5, 0, 7); g.fill(); g.beginPath(); g.ellipse(w / 2 + s * w * .14, h * .6, w * .13, h * .1, s * .6, 0, 7); g.fill(); } g.fillStyle = '#efc873'; for (const s of [-1, 1]) { g.beginPath(); g.arc(w / 2 + s * w * .23, h * .41, w * .06, 0, 7); g.fill(); } g.fillStyle = '#3a2a26'; g.beginPath(); g.ellipse(w / 2, h * .5, w * .05, h * .15, 0, 0, 7); g.fill(); T(g, 'likes: lamps', w / 2, h * .86, w * .13); },
  trip: (g, w, h) => { paper(g, w, h, '#e9c98a'); T(g, 'FIELD TRIP', w / 2, h * .13, w * .21, 'Sign'); g.fillStyle = '#5f8f86'; g.beginPath(); g.moveTo(w * .08, h * .72); g.lineTo(w * .4, h * .3); g.lineTo(w * .6, h * .55); g.lineTo(w * .72, h * .42); g.lineTo(w * .92, h * .72); g.fill(); g.save(); g.translate(w / 2, h * .54); g.rotate(-.25); g.strokeStyle = '#c23a2a'; g.lineWidth = w * .025; g.strokeRect(-w * .44, -h * .08, w * .88, h * .16); T(g, 'CANCELLED', 0, h * .008, w * .2, 'Sign', '#c23a2a'); g.restore(); T(g, '(again)', w / 2, h * .87, w * .15); },
  tidy: (g, w, h) => { paper(g, w, h, '#c9d6c0'); ['TIDY', 'DESK', 'TIDY', 'MIND'].forEach((s, i) => T(g, s, w / 2, h * (.17 + i * .2), w * .33, 'Sign', i > 1 ? '#b2432f' : '#3a2a26')); T(g, 'nobody has managed it', w / 2, h * .93, w * .095); },
  board: (g, w, h, r) => { g.fillStyle = '#b98550'; g.fillRect(0, 0, w, h); for (let k = 0; k < 900; k++) { g.fillStyle = r() > .5 ? 'rgba(90,50,20,.25)' : 'rgba(255,220,160,.25)'; g.fillRect(r() * w, r() * h, 5, 4); } [['LOST', 'one sock'], ['FOUND', 'other sock'], ['BAND', 'needs a drum'], ['MENU', 'beige'], ['CHESS', 'knights only'], ['SALE', 'this board']].forEach(([a, b], i) => { g.save(); g.translate(w * (.18 + (i % 3) * .32), h * (.28 + (i / 3 | 0) * .45)); g.rotate((r() - .5) * .2); g.fillStyle = ['#f3e6c4', '#f0d488', '#e8b9a0', '#cfe0d0', '#f3e6c4', '#d8d0e4'][i]; g.fillRect(-w * .13, -h * .18, w * .26, h * .36); T(g, a, 0, -h * .06, w * .075, 'Sign'); T(g, b, 0, h * .07, w * .043); g.fillStyle = '#c23a2a'; g.beginPath(); g.arc(0, -h * .16, w * .012, 0, 7); g.fill(); g.restore(); }); },
  photo: (g, w, h, r) => { g.fillStyle = '#cdb68e'; g.fillRect(0, 0, w, h); g.fillStyle = '#a98f68'; g.fillRect(0, h * .72, w, h * .28); for (let q = 0; q < 3; q++) for (let i = 0; i < 9; i++) { const x = w * (.1 + i * .1) + (q % 2) * 10, y = h * (.32 + q * .17); g.fillStyle = ['#7d8f8a', '#b5684b', '#d4a24c', '#6b6a88', '#e7dcc0'][r() * 5 | 0]; g.fillRect(x - w * .035, y, w * .07, h * .2); g.fillStyle = '#191518'; g.beginPath(); g.arc(x, y, w * .036, 0, 7); g.fill(); g.fillStyle = '#fff'; g.fillRect(x - 5, y - 3, 3, 4); g.fillRect(x + 3, y - 3, 3, 4); } },
  clock: (g, w, h) => { g.fillStyle = '#f1e4c6'; g.beginPath(); g.arc(w / 2, h / 2, w / 2, 0, 7); g.fill(); g.strokeStyle = '#33262a'; g.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; g.lineWidth = i % 3 ? 6 : 12; g.beginPath(); g.moveTo(w / 2 + Math.cos(a) * w * .4, h / 2 + Math.sin(a) * h * .4); g.lineTo(w / 2 + Math.cos(a) * w * .45, h / 2 + Math.sin(a) * h * .45); g.stroke(); } g.lineWidth = 16; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * .32, h * .38); g.stroke(); g.lineWidth = 10; g.beginPath(); g.moveTo(w / 2, h / 2); g.lineTo(w * .55, h * .14); g.stroke(); },
};
export const note = (g, w, h, r, o = {}) => { paper(g, w, h, o.c || '#efdfba'); if (o.title) T(g, o.title, w * .1, h * .1, w * .11, 'Sign', '#3b3550', 'left'); for (let i = 0; i < (o.n || 12); i++) { const y = h * (.22 + i * .062); g.strokeStyle = '#5a4a6e'; g.lineWidth = w * .008; g.beginPath(); g.moveTo(w * .1, y); const L = w * (.45 + r() * .4); for (let x = w * .1; x < w * .1 + L; x += 6) g.lineTo(x, y + Math.sin(x * .3) * r() * h * .008); g.stroke(); } if (o.grade) { T(g, o.grade, w * .8, h * .14, w * .24, 'Hand', '#d0402c'); g.strokeStyle = '#d0402c'; g.lineWidth = w * .012; g.beginPath(); g.ellipse(w * .8, h * .13, w * .15, h * .09, .2, 0, 7); g.stroke(); } };
export const register = (g, w, h, r) => { paper(g, w, h, '#f0e2bd'); g.fillStyle = 'rgba(120,70,40,.25)'; g.fillRect(w * .485, 0, w * .03, h); T(g, 'ROOM 9', w * .05, h * .09, h * .11, 'Sign', '#3b3550', 'left'); ['Ada', 'Bram', 'Cleo', 'Dot', 'Emil', 'Flo', 'Hugo', 'Ines', 'Juno', 'Lars', 'Mika'].forEach((n, i) => { const y = h * (.21 + i * .07); T(g, n, w * .05, y, h * .058, 'Hand', '#4a3c56', 'left'); g.strokeStyle = 'rgba(90,70,100,.45)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w * .04, y + h * .034); g.lineTo(w * .46, y + h * .034); g.stroke(); for (let k = 0; k < 5; k++) { const x = w * (.2 + k * .053); if (n === 'Juno' ? 1 : r() < .2) T(g, 'late', x, y, h * .038, 'Hand', '#c4452e'); else { g.strokeStyle = '#4a3c56'; g.lineWidth = 3; g.beginPath(); g.moveTo(x - 9, y); g.lineTo(x - 3, y + 9); g.lineTo(x + 10, y - 10); g.stroke(); } } }); T(g, 'WEEK 1', w * .55, h * .09, h * .09, 'Sign', '#3b3550', 'left'); for (let i = 0; i < 10; i++) { const y = h * (.22 + i * .07); g.strokeStyle = '#7a6880'; g.lineWidth = 3; g.beginPath(); g.moveTo(w * .55, y); g.lineTo(w * (.75 + r() * .2), y); g.stroke(); } };
