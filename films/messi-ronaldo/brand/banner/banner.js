// YouTube banner, 2560x1440, drawn in 1920x1080 units. Phones show only x 380..1540, y 381..698; computers show that strip at full width; TVs show it all.
import * as K from '../../js/kit.js'; import { finish } from '../../js/sets.js';
const c = document.getElementById('c').getContext('2d'); K.use(c); window.DUR = 1; const INK = '#1d2142';
const bust = (who, x, y, s, p = {}) => { const w = typeof who === 'string' ? K.WHO[who] : who, k = s * (w.h ?? 1), q = { t: .3, shadow: 0, look: [0, 0], ...p }, fy = y + 95 * k; K.person(who, x, fy, s, q);
  if (who === 'you') [-1, 1].forEach(d => { const ex = x + (q.headAt[0] + d * 4.7 + (q.turn ?? 0) * 3.4) * k, ey = fy + (q.headAt[1] - .9) * k; K.ell(ex, ey, 3.9 * k, 4.6 * k, 0, '#fffdf4', INK, .7 * k); K.circ(ex + q.look[0] * 1.7 * k, ey + q.look[1] * 2 * k, 1.6 * k, INK);
    K.line([[ex - 3 * k, ey - (7 + d * 1.1) * k], [ex + 3 * k, ey - (7 - d * 1.1) * k]], '#7a4a8c', 1.7 * k); }); };
const drop = (x, y, s, r) => K.at(x, y, s, r, () => K.curve('M0 -30 C16 -6 22 6 22 16 A22 22 0 0 1 -22 16 C-22 6 -16 -6 0 -30Z', '#bfe9f5', INK, 6));
window.render = () => { c.setTransform(4 / 3, 0, 0, 4 / 3, 0, 0); c.fillStyle = '#1f7f8c'; c.fillRect(0, 0, 1920, 1080); K.rays(570, 560, 22, '#36a3a6', 1, .08);
  // everyone else is doing great
  bust('gk', 60, 520, 7.6, { mood: 'smug', look: [.9, .1], turn: .5 }); bust('mum', 262, 548, 7.6, { mood: 'grin', look: [.9, 0], turn: .4 });
  bust('paco', 1676, 565, 7.2, { mood: 'flat', look: [-.9, 0], turn: -.5 }); bust('kid', 1862, 585, 7.8, { mood: 'smug', look: [-.9, -.1], turn: -.4 });
  bust('you', 580, 552, 8.8, { mood: 'worry', look: [.85, 0], turn: 0, nonum: 1 }); drop(455, 484, .8, .3); drop(704, 470, .8, -.3);
  K.shout('PAINFULLY', 1110, 460, 130, '#ffd23c', { sw: 24 }); K.shout('AVERAGE', 1110, 563, 130, '#f7ecd0', { sw: 24 });
  K.label('Ordinary person. Extraordinary situations.', 1110, 645, 35, { f: 'Patrick' }); finish(); };
Promise.all([document.fonts.load('40px Londrina'), document.fonts.load('40px Patrick')]).then(() => { window.READY = true; });
