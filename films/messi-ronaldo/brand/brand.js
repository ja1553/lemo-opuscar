// t = 0 thumbnail A, 1 thumbnail B, 2 profile picture (centre square of the frame)
import * as K from '../js/kit.js'; import { set, finish } from '../js/sets.js';
const c = document.getElementById('c').getContext('2d'); K.use(c); window.DUR = 3;
const { person, rays, shout, goldball, spark, curve, rr, txt, at, line, alpha } = K, INK = '#1d2142', CREAM = '#f7ecd0';
const bg = (a, b, x, y, n = 18) => { c.fillStyle = a; c.fillRect(0, 0, 1920, 1080); rays(x, y, n, b, 1, .08); };
// a person placed by the centre of the head, s = px per unit
const bust = (who, x, y, s, p) => { const h = K.WHO[who].h ?? 1, k = s * h, q = { t: .3, shadow: 0, ...p }, fy = y + 95 * k; person(who, x, fy, s, q);
  if (who === 'you') [-1, 1].forEach(d => { const ex = x + (q.headAt[0] + d * 4.7 + (q.turn ?? 0) * 3.4) * k, ey = fy + (q.headAt[1] - .9) * k; K.ell(ex, ey, 3.9 * k, 4.6 * k, 0, '#fffdf4', INK, .7 * k); K.circ(ex + q.look[0] * 1.7 * k, ey + q.look[1] * 2 * k, 1.6 * k, INK);   // close-up eyes sit in front of the curls
    line([[ex - 3 * k, ey - (6 + d * 1.1) * k - k], [ex + 3 * k, ey - (6 - d * 1.1) * k - k]], '#7a4a8c', 1.7 * k); }); };
const drop = (x, y, s, r = 0) => at(x, y, s, r, () => curve('M0 -30 C16 -6 22 6 22 16 A22 22 0 0 1 -22 16 C-22 6 -16 -6 0 -30Z', '#bfe9f5', INK, 6));
window.render = t => { c.setTransform(1, 0, 0, 1, 0, 0); const i = Math.floor(t + .01);
  if (i === 0) { bg('#1f7f8c', '#36a3a6', 960, 640);
    bust('messi', 390, 400, 21, { mood: 'smug', nonum: 1, look: [.95, .5], turn: .5 }); bust('cr', 1530, 455, 20, { mood: 'grin', look: [-.95, .5], turn: -.5, nonum: 0 });
    bust('you', 960, 500, 19, { mood: 'shock', look: [0, -.2], turn: 0, face: { lid: 0 } });
    drop(690, 330, 1.5, .3); drop(1232, 330, 1.3, -.3);
    shout('YOU VS THEM', 960, 925, 270, '#ffd23c', { sw: 46 }); }
  else if (i === 1) { bg('#1f7f8c', '#36a3a6', 1450, 600); K.use(c);
    bust('you', 1450, 520, 27, { mood: 'worry', look: [-.95, -.1], turn: -.3, face: { lid: 0 } }); drop(1090, 330, 1.7, .3); drop(1800, 380, 1.5, -.3);
    [['MESSI', '5', INK], ['RONALDO', '5', INK], ['YOU', '0', '#d8281c']].forEach(([n, v, col], j) => { const y = 60 + j * 325; rr(60, y, 920, 295, 34, j === 2 ? '#ffd23c' : CREAM, INK, 14); txt(n, 105, y + 156, j === 1 ? 165 : 190, INK, { a: 'left' }); txt(v, 865, y + 158, 290, col); }); }
  else { bg('#157f8a', '#2a9da3', 960, 560, 12); bust('you', 960, 575, 27, { mood: 'worry', look: [.75, -.1], turn: 0, nonum: 1, face: { lid: 0 } }); drop(1330, 350, 1.6, -.25); }
  if (i < 2) finish(); };
document.fonts.load('40px Londrina').then(() => { window.READY = true; });
