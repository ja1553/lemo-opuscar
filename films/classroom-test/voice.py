"""voices/raw/*.wav -> voices/*.wav (48 kHz, treated) + voices/voice.json (loudness and brightness per 1/60 s, for the mouths)."""
import json, os, sys
import numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio')); import sfx as S
PITCH = {'done': 1.2}   # the student is a kid: raise pitch and formants together
out = {}
for l in json.load(open(H + '/lines.json')):
    i = l['id']; x, sr = sf.read(f'{H}/voices/raw/{i}.wav'); x = soxr.resample(x, sr * PITCH.get(i, 1), S.SR)
    x = S.hp(x, 90); x = S.norm(S.compress(S.norm(x), .22, 3)); a = np.where(np.abs(x) > .03)[0]; x = x[max(0, a[0] - 480):a[-1] + 2400]; n = 240; x[:n] *= np.linspace(0, 1, n); x[-1200:] *= np.linspace(1, 0, 1200)
    sf.write(f'{H}/voices/{i}.wav', x, S.SR); k = S.SR // 60; env, br = [], []
    for j in range(0, len(x), k):
        w = x[max(0, j - k // 2):j + k * 2]; env.append(np.sqrt((w ** 2).mean())); q = np.abs(np.fft.rfft(w * np.hanning(len(w)), 2048)); f = np.fft.rfftfreq(2048, 1 / S.SR); m = (f > 200) & (f < 3500); br.append((q[m] * f[m]).sum() / (q[m].sum() + 1e-6))
    ker = np.array([.25, .5, .25]); env = np.convolve(np.array(env) / max(env), ker, 'same') ** .8; br = np.clip((np.convolve(br, ker, 'same') - 500) / 1100, 0, 1)
    out[i] = {'dur': round(len(x) / S.SR, 3), 'env': env.round(3).tolist(), 'bright': br.round(3).tolist()}; print(i, out[i]['dur'])
json.dump(out, open(H + '/voices/voice.json', 'w'))
