import * as K from '../js/kit.js'; import { set, finish } from '../js/sets.js';
const c = document.getElementById('c').getContext('2d'); K.use(c); window.DUR = 30;
const N = ['training','day','night','nightGoal','street','gate','locker','villa','gym','bedroom','stage','hotel','island','table','warm','red'];
window.render = t => { c.setTransform(1,0,0,1,0,0); const i = Math.floor(t);
 if (i === 0) { set('cream'); const L = ['you','messi','cr','modric','paco','mate','gk','evra','rio','ref','mum','kid']; const M = Object.keys(K.MOOD); L.forEach((w,j) => K.person(w, 130 + (j%6)*330, 500 + Math.floor(j/6)*520, 3.9, { t: 1, mood: M[j%M.length], turn: j%3*.3 })); }
 else if (i === 1) { set('day'); K.person('you', 420, 960, 6, { ...K.run(1.05), mood:'shock', t:1 }); K.person('messi', 900, 960, 6, { ...K.walk(1.2), t:1, mood:'calm' }); K.person('cr', 1400, 760, 5.4, { t:.35, up:0, feet:[[-14,-20],[6,-34]], la:[-2.6,.3], ra:[2.6,-.3], mood:'grin' }); K.ball(1100, 930, 34, .4); K.sign(1,[0,4,1],[0,.2,0],2012); K.aura(-10000, 960, 420, .6); }
 else if (i === 2) { set('red'); K.meter(960, 700, 1.4, .1, 1); K.chat(4, ['cooked','F in the chat','W coach','he fell off','bro thinks he can defend'], 1400, 640); K.goldball(300, 500, 110, 1); K.person('you', 480, 980, 7, { ...K.SIT, up: 0, t:1, mood:'dead' }); K.bubble('Run.', 300, 200, 80, 60, 120); }
 else { const a = (i-3)*4; [0,1,2,3].forEach(k => { if (N[a+k]) K.at((k%2)*960, Math.floor(k/2)*540, .5, 0, () => { K.clip(()=>c.rect(0,0,1920,1080), () => set(N[a+k])); }); }); } finish(); };
document.fonts.load('40px Londrina').then(() => document.fonts.load('40px Patrick')).then(() => { window.READY = true; });
