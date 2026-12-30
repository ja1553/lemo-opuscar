"""The score: a small vintage comedy band (double bass, saloon piano, brushes, clarinet, muted trumpet, vibes), written for this film and played from
free recorded instruments. One tune, 'The Decorative Left Foot', runs through every chapter in a new coat. python score.py <cue index> -> out/cue_<n>.npz"""
import json, os, sys
import numpy as np
LIB = os.environ['LIB']; H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, LIB)
from core.audio import sampler as S
from core.audio.sfx import SR
T = {l['id']: l for l in json.load(open(H + '/voices/timeline.json'))['lines']}; END = json.load(open(H + '/voices/timeline.json'))['end']
def at(i, w=None, n=0):
    l = T[i]
    if w is None: return l['t']
    h = [x[1] for x in l['w'] if x[0].startswith(w)]; return l['t'] + (h[n] if h else l['v'] * .6)
PC = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)
def ch(s):   # 'Am7' -> root pc, chord tones
    r = PC[s[0]]; k = s[1:]
    if k[:1] == '#': r += 1; k = k[1:]
    if k[:1] == 'b': r -= 1; k = k[1:]
    q = {'': [0, 4, 7, 9], 'm': [0, 3, 7, 10], '7': [0, 4, 7, 10], 'd': [0, 3, 6, 9], 'M': [0, 4, 7, 11]}[k]; return r % 12, q
# the tune: (beat, degree in semitones from A minor's root, length)
TUNE = [[(0, 0, .6), (.67, 3, .3), (1, 7, .9), (2.67, 6, .3), (3, 5, .8)], [(0, 3, .6), (.67, 5, .3), (1, 3, .6), (2, 0, 1.6)], [(0, 5, .6), (.67, 8, .3), (1, 12, .9), (2.67, 10, .3), (3, 8, .8)], [(0, 7, 1), (1.67, 8, .3), (2, 7, 1.6)],
        [(0, 0, .6), (.67, 3, .3), (1, 7, .9), (2.67, 6, .3), (3, 5, .8)], [(0, 8, .6), (.67, 7, .3), (1, 5, .6), (2, 3, 1.4)], [(0, 2, .6), (.67, 4, .3), (1, 7, .6), (2, 11, .6), (3, 8, .6)], [(0, 0, 1.2), (2, -5, .5), (3, 0, .8)]]
MIN = ['Am', 'Am', 'Dm', 'Am', 'Am', 'F', 'E7', 'Am']
MAJT = [[(0, 0, .6), (.67, 4, .3), (1, 7, .9), (2.67, 9, .3), (3, 7, .8)], [(0, 4, .6), (.67, 5, .3), (1, 4, .6), (2, 0, 1.6)], [(0, 5, .6), (.67, 9, .3), (1, 12, .9), (2.67, 11, .3), (3, 9, .8)], [(0, 7, 1), (1.67, 9, .3), (2, 7, 1.6)],
        [(0, 0, .6), (.67, 4, .3), (1, 7, .9), (2.67, 9, .3), (3, 12, .8)], [(0, 9, .6), (.67, 7, .3), (1, 5, .6), (2, 4, 1.4)], [(0, 2, .6), (.67, 5, .3), (1, 7, .6), (2, 11, .6), (3, 9, .6)], [(0, 12, 1.2), (2, 7, .5), (3, 12, .8)]]
MAJ = ['C', 'C', 'F', 'C', 'C', 'Dm', 'G7', 'C']
# start, end, bpm, mode, transpose, lead, feel, gain
CUES = [(.25, at('o13') + T['o13']['dur'], 100, 'min', 0, 'clarinet_stac', 'sneak', 1.), (at('C1'), at('a14', 'stops') - .15, 122, 'maj', 0, 'honky_tonk', 'rag', .95), (at('a15'), at('a17') - .1, 138, 'min', 3, 'clarinet_stac', 'rag', .95), (at('a19'), at('C2'), 122, 'maj', 0, 'honky_tonk', 'rag', .95),
        (at('C2'), at('b6') - .2, 104, 'min', -2, 'clarinet_stac', 'sneak', 1.), (at('b7'), at('b13', 'still') - .2, 128, 'min', 0, 'trumpet_mute', 'rag', .85), (at('b14'), at('C3'), 116, 'maj', 5, 'clarinet_stac', 'rag', .9),
        (at('C3'), at('c4') - .3, 98, 'min', 2, 'vibraphone', 'sneak', 1.), (at('c5'), at('c10', 'you', 1) - .1, 126, 'maj', -3, 'honky_tonk', 'rag', .9), (at('c11'), at('C4'), 104, 'min', 0, 'clarinet_stac', 'sneak', 1.),
        (at('C4'), at('d6') - .1, 132, 'maj', 2, 'trumpet_mute', 'rag', .85), (at('d6'), at('d7') + .1, 76, 'min', 0, 'vibraphone', 'sneak', .8), (at('d8'), at('d9') - .1, 150, 'min', 0, 'honky_tonk', 'rag', .9), (at('d10'), at('C5'), 122, 'maj', 0, 'honky_tonk', 'rag', .95),
        (at('C5'), at('e3') - .1, 92, 'min', -2, 'clarinet_stac', 'sneak', 1.), (at('e3') + .7, at('e4') - .1, 152, 'min', 0, 'trumpet_mute', 'rag', .8), (at('e4'), at('e10') - .1, 66, 'maj', 0, 'piano', 'warm', 1.05), (at('e10'), at('e12', 'and') - .1, 116, 'maj', -3, 'honky_tonk', 'rag', .9),
        (at('C6'), at('f3') - .1, 120, 'maj', 5, 'trumpet_mute', 'rag', .85), (at('f4'), at('f9') - .1, 66, 'maj', -4, 'piano', 'warm', 1.05), (at('f9'), at('f11', 'oh') - .15, 90, 'min', 0, 'vibraphone', 'sneak', .95), (at('f12'), at('f13'), 146, 'min', 2, 'honky_tonk', 'rag', .8),
        (at('f14') + .1, at('f17') - .1, 132, 'maj', 2, 'trumpet_mute', 'rag', .95), (at('f17'), at('C7'), 66, 'maj', 0, 'piano', 'warm', 1.05), (at('g7', 'modrich') + .5, END + 1.1, 132, 'maj', 0, 'honky_tonk', 'rag', .95), (at('C7'), at('g5') - .1, 70, 'maj', 0, 'piano', 'warm', 1.05), (at('g5'), at('g6', 'whole') - .3, 70, 'maj', 0, 'piano', 'warm', 1.05)]
def build(k):
    a, b, bpm, mode, tr, lead, feel, g = CUES[k]; D = b - a; B = 60 / bpm; ev = []; r = np.random.default_rng(100 + k); hum = lambda: float(r.normal(0, .006)); tune, prog, base = (TUNE, MIN, 69) if mode == 'min' else (MAJT, MAJ, 72)
    e = lambda t, i, p, d, v, pan, gn=1.: ev.append((max(0, t + hum()), i, p, d, float(np.clip(v + r.normal(0, .03), .05, 1)), pan, gn)) if t < D - .05 else None
    nb = int(np.ceil(D / (4 * B)))
    for m in range(nb):
        t0 = m * 4 * B; root, q = ch(prog[m % 8]); nr = ch(prog[(m + 1) % 8])[0]; R = 36 + (root + tr) % 12; N = 36 + (nr + tr) % 12; lp = m // 8; play = lp % 2 == 0 or feel == 'warm'; V = [48 + (root + tr + x) % 12 for x in q[1:]]
        if feel == 'warm':
            for i, x in enumerate([0, 1, 2, 3, 2, 1, 3, 2]): e(t0 + i * B / 2, 'piano', sorted(V + [R + 12])[x % 4] + (12 if i in (3, 6) else 0), B * 1.4, .3 + .06 * (i == 0), -.15, .8)
            e(t0, 'piano', R, 3.8 * B, .36, -.2); e(t0, 'jazz_bass', R, 2.4 * B, .4, 0, .7)
            if m % 8 >= 4 or lp % 2: [e(t0, 'cellos', V[j] , 4 * B, .3, .3, .5) for j in (0, 1)] if HAVE_CELLO else None
            for (bt, dg, ln) in tune[m % 8]: e(t0 + round(bt * 2) / 2 * B, 'piano' if lp % 2 == 0 else 'clarinet', base + tr + dg, ln * B * 1.5, .44, .15, .9 if lp % 2 == 0 else .6)
            continue
        last = m == nb - 1
        walk = [R, R + q[1], R + q[2], N + (1 if N <= R else -1)] if feel == 'rag' else [R, R + q[2] - (12 if R > 41 else 0), R + 12 if m % 2 else R, N + 1]
        for i, p in enumerate(walk): e(t0 + i * B, 'jazz_bass', p, B * .85, .66 if i % 2 == 0 else .54, 0, 1.)
        if feel == 'rag':
            for i in (1, 3): [e(t0 + i * B, 'honky_tonk', x + 12, B * .4, .42, -.25, .62) for x in V]
            if m % 4 == 3: [e(t0 + (3 + j / 3) * B, 'honky_tonk', 72 + tr + x, .2, .5, -.2, .6) for j, x in enumerate([7, 4, 0])]
        elif m % 2: [e(t0 + 1.67 * B, 'violin_pizz', x + 12, .3, .5, -.35, .6) for x in V[:2]]
        for i in range(4):   # brushes and hat, swung
            e(t0 + i * B, 'hihat', 'closed' if i % 2 == 0 else 'pedal', None, .26 if feel == 'sneak' else .34, .35, .5)
            if feel == 'rag': e(t0 + (i + .67) * B, 'hihat', 'closed', None, .2, .35, .4)
            if i % 2: e(t0 + i * B, 'drum_kit', 'snare_rest_1', None, .3 if feel == 'rag' else .2, .1, .6)
            elif feel == 'rag': e(t0 + i * B, 'drum_kit', 'kick_drum_left', None, .3, 0, .6)
        if m % 8 == 7: [e(t0 + (3 + j / 3) * B, 'drum_kit', 'tom_%d' % (j + 1), None, .34, .1, .55) for j in range(3)]
        if m == 0: e(t0, 'triangle', 'open', None, .3, .4, .5)
        if play:
            for (bt, dg, ln) in tune[m % 8]: e(t0 + bt * B, lead, base + tr + dg - (12 if lead == 'trumpet_mute' and base + tr + dg > 79 else 0), ln * B * .9, .58, .22, {'trumpet_mute': .5, 'vibraphone': .8, 'honky_tonk': .85}.get(lead, .75))
        elif m % 2 == 0:   # answers, leaving room for the narrator
            for j, x in enumerate(q[:3]): e(t0 + (2 + j * .67) * B, 'bassoon_stac', 48 + (root + tr) % 12 + x, .25, .5, -.4, .7)
    x = S.render(ev, D + 1.6, master=False) if 'master' in S.render.__code__.co_varnames else S.render(ev, D + 1.6)
    x = S.room(x, size=.3 if feel != 'warm' else .5, mix=.12 if feel != 'warm' else .2); n = int(D * SR); f = int((.35 if feel != 'warm' else .9) * SR); w = np.ones(len(x)); w[n - f // 3:n - f // 3 + f] = np.linspace(1, 0, f)[:len(w[n - f // 3:n - f // 3 + f])]; w[n - f // 3 + f:] = 0
    return (x * w[:, None]).astype('f4'), a, g, feel
HAVE_CELLO = True
if __name__ == '__main__':
    for k in range(int(sys.argv[1]), len(CUES), int(sys.argv[2])):
        if CUES[k][1] - CUES[k][0] < .4: print('short', k); continue
        S.seed(k); x, a, g, feel = build(k); r = np.sqrt((x ** 2).mean()) + 1e-9; np.savez(f'{H}/out/cue_{k:02d}.npz', x=x * (.05 / r) * g, a=a); print(k, round(a, 1), len(x) // SR, feel, flush=True)
    if sys.argv[1] == '0': open(H + '/out/instruments.txt', 'w').write('\n'.join(S.credits(['jazz_bass', 'honky_tonk', 'clarinet', 'clarinet_stac', 'trumpet_mute', 'drum_kit', 'hihat', 'vibraphone', 'violin_pizz', 'bassoon_stac', 'piano', 'triangle', 'cellos'])) if isinstance(S.credits(['piano']), list) else S.credits(['jazz_bass', 'honky_tonk', 'clarinet', 'trumpet_mute', 'drum_kit', 'hihat', 'vibraphone', 'violin_pizz', 'bassoon_stac', 'piano', 'triangle', 'cellos']))
