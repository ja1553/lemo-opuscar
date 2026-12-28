"""Score, foley and bubble blips from events.json -> out/mix.wav (all synthesised)."""
import json, os, sys
import numpy as np, soundfile as sf
HERE = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio'))
import sfx as S
SR = S.SR; E = json.load(open(HERE + '/events.json')); DUR = E['dur']; ev = E['ev']; N = int(DUR * SR); B = 60 / 96
mus, fx = np.zeros((N, 2)), np.zeros((N, 2))
def add(buf, x, at, g=1., pan=0.):
    i = int(at * SR); x = x[:max(0, N - i)]; a = (pan + 1) * np.pi / 4; buf[i:i + len(x), 0] += x * g * np.cos(a) * 1.41; buf[i:i + len(x), 1] += x * g * np.sin(a) * 1.41
hz = lambda m: 440 * 2 ** ((m - 69) / 12)
def pizz(m, d=.55):   # plucked bass with harmonics that survive a phone speaker
    t = S.t_(d); f = hz(m); return S.norm(sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (5 + 3 * k)) for k, a in [(1, 1), (2, .55), (3, .32), (4, .15)]) * np.minimum(1, t / .004) + S.lp(S.noise(d), 1500) * np.exp(-t / .006) * .15)
def mar(m, d=.5):     # marimba
    t = S.t_(d); f = hz(m); return S.norm(np.sin(2 * np.pi * f * t) * np.exp(-t / .16) + .35 * np.sin(2 * np.pi * f * 3.93 * t) * np.exp(-t / .035)) * np.minimum(1, t / .002)
def brush(d=.09): t = S.t_(d); return S.norm(S.bp(S.noise(d), 2500, 9000) * np.sin(np.pi * t / d) ** 2)
# a sly walking figure that stops dead on the throw
for b, m in [(0, 45), (1, 48), (2, 50), (3, 51), (4, 52), (5, 48), (6, 45), (7, 43)]: add(mus, pizz(m), b * B, .5)
for b, m in [(.67, 69), (1.67, 72), (2, 75), (2.67, 74), (4.67, 69), (5.67, 76), (6, 75), (7, 72)]: add(mus, mar(m), b * B, .2, .3)
for k in range(16): add(mus, brush(), (k // 2 + (.67 if k % 2 else 0)) * B, .1 if k % 2 else .06, -.35)
add(mus, pizz(45, .9), 10.5, .5); add(mus, mar(69, .8), 10.5, .16, .3); add(mus, pizz(40, .8), 10.28, .3)
# room tone, lower after the plop
t = np.arange(N) / SR; tone = S.lp(S.brown(DUR), 500)[:N]; tone = np.pad(tone, (0, N - len(tone))); g = .035 * np.where(t < 6.575, 1, .45); fx += (tone * np.convolve(g, np.ones(2400) / 2400, 'same'))[:, None]
r = np.random.default_rng(4)
for e in ev:
    if e['type'] == 'bubble': add(fx, S.pop(), e['t'], .13)
    if e['type'] == 'throw': add(fx, S.bp(S.whoosh(.22), 300, 3000), e['t'] - .42, .16, -.3); add(fx, S.whoosh(.5), e['t'] - .05, .5, -.1)
    if e['type'] == 'plop':
        for k, (f0, a) in enumerate([(260, 1), (420, .45), (610, .3)]):
            d = .16; q = S.t_(d); add(fx, np.sin(2 * np.pi * np.cumsum(f0 + 1500 * q) / SR) * np.exp(-q / .045) * np.minimum(1, q / .003), e['t'] + k * .07, .65 * a)
        add(fx, S.norm(S.bp(S.noise(.3), 900, 6000) * S.env_exp(.3, .06)), e['t'], .2)
        for k, p in enumerate([.3, .36, .43, .5]): add(fx, S.norm(np.sin(2 * np.pi * (1300 + 170 * k) * S.t_(.05)) * S.env_exp(.05, .008)), e['t'] + p, .07, (-1) ** k * .4)
        q = S.t_(.35); add(fx, sum(a * np.sin(2 * np.pi * f * q) * np.exp(-q / u) for f, a, u in [(1870, 1, .09), (4120, .5, .05), (6230, .2, .03)]), e['t'] + .01, .13)
    if e['type'] == 'lift': q = S.t_(.2); add(fx, S.norm(S.bp(S.noise(.14), 700, 4000) * np.sin(np.pi * S.t_(.14) / .14)), e['t'] - .12, .07); add(fx, np.sin(2 * np.pi * 2100 * q) * np.exp(-q / .04), e['t'] - .1, .09)
d = .5; q = S.t_(d); add(fx, S.norm(S.bp(S.noise(d), 700, 2600) * np.sin(np.pi * q / d) * (.6 + .4 * np.sin(2 * np.pi * 14 * q))), 5.975, .1, .3)   # paper in the air
# voices: dry centre plus a little classroom, music and room duck under them
vo = np.zeros((N, 2)); duck = np.ones(N); 
ir = np.random.default_rng(9).standard_normal((int(.45 * SR), 2)) * np.exp(-np.arange(int(.45 * SR)) / SR / .09)[:, None]; ir[:int(.012 * SR)] = 0; ir = np.stack([S.bp(ir[:, c], 250, 4500) for c in (0, 1)], 1); ir /= np.sqrt((ir ** 2).sum(0))
from scipy.signal import fftconvolve
for e in ev:
    if e['type'] == 'voice':
        v, _ = sf.read(f"{HERE}/voices/{e['id']}.wav"); v = v * .13 / np.sqrt((v[np.abs(v) > .02] ** 2).mean()); wide = e['id'] == 'quiz'
        add(vo, v, e['t'], 1, .22 if wide else 0); w = fftconvolve(np.stack([v, v], 1), ir, axes=0); [vo[:, c].__iadd__(np.pad(w[:, c], (int(e['t'] * SR), N))[:N] * (.09 if wide else .04)) for c in (0, 1)]
        duck[int((e['t'] - .05) * SR):int((e['t'] + e['dur'] + .05) * SR)] = .45
duck = np.convolve(np.pad(duck, 2400, mode='edge'), np.ones(4801) / 4801, 'valid')[:, None]
rms = lambda q: 20 * np.log10(np.sqrt((q[int(.6 * SR):int(1.5 * SR)] ** 2).mean()) + 1e-9); print('voice over music, dB:', round(rms(vo) - rms(mus * .45 * duck), 1))
x = mus * .45 * duck + fx * .5 + vo; x *= .8 / np.abs(x).max(); x[-1200:] *= np.linspace(1, 0, 1200)[:, None]; os.makedirs(HERE + '/out', exist_ok=True); sf.write(HERE + '/out/mix.wav', x, SR)
