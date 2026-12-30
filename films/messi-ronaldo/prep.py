"""Checks every take by speech-to-text, times every script word, and lays the film out: voices/timeline.json (+ subtitles)."""
import re, json, os, sys, difflib
import numpy as np, soundfile as sf, soxr
H = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, os.path.join(os.environ['LIB'], 'core/audio')); import sfx as S
CH = 3.6; norm = lambda w: re.sub(r'[^a-z0-9]', '', w.lower())
rows = [l.rstrip('\n').split('|') for l in open(H + '/script.txt') if l.strip() and l[0] != '#']
cache = json.load(open(H + '/voices/asr.json')) if os.path.exists(H + '/voices/asr.json') else {}; model = None
T = []; t = .5; bad = []
for a in rows:
    if a[1] == 'Chapter': T.append({'id': a[0], 'chapter': a[2:], 't': t, 'dur': CH if a[0] != 'C0' else 0}); t += T[-1]['dur']; continue
    i, gap, raw = a[0], float(a[1]), a[2]; f = f'{H}/voices/raw/{i}.wav'; written = re.sub(r'\{([^=}]*)=[^}]*\}', r'\1', raw); say = re.sub(r'\{[^=}]*=([^}]*)\}', r'\1', raw)
    x, sr = sf.read(f); k = f'{i}:{len(x)}:{abs(float(x.sum())):.4f}'
    n = sr // 100; e = np.array([np.sqrt((x[j:j + n] ** 2).mean()) for j in range(0, len(x) - n, n)]); on = np.where(e > .025 * max(e.max(), .2))[0]; a0 = max(0, on[0] * n - int(.03 * sr)); a1 = min(len(x), (on[-1] + 1) * n + int(.12 * sr))
    if k not in cache:
        if model is None: from faster_whisper import WhisperModel; model = WhisperModel(os.environ.get('WHISPER','base.en'), device='cpu', compute_type='int8', cpu_threads=4)
        segs, _ = model.transcribe(soxr.resample(x, sr, 16000).astype('f4'), word_timestamps=True, language='en', beam_size=3); cache[k] = [[w.word.strip(), round(w.start, 3), round(w.end, 3)] for s in segs for w in s.words]
    A = cache[k]; sw = [w for w in re.split(r'[\s-]+', say) if norm(w)]; m = difflib.SequenceMatcher(None, [norm(w) for w in sw], [norm(w[0]) for w in A], autojunk=False); tm = {}
    for q in m.get_matching_blocks():
        for z in range(q.size): tm[q.a + z] = A[q.b + z][1]
    cum = np.cumsum([0] + [len(w) + 1 for w in sw]); D = (a1 - a0) / sr; kx = [-1] + sorted(tm) + [len(sw)]; ky = [a0 / sr] + [tm[z] for z in sorted(tm)] + [a1 / sr]; cx = [0] + [cum[z] for z in sorted(tm)] + [cum[-1]]
    wt = [[norm(w), round(float(np.interp(cum[j], cx, ky)) - a0 / sr, 3)] for j, w in enumerate(sw)]; r = len(tm) / len(sw)
    heard = ' '.join(w[0] for w in A)
    if r < .86: bad.append((i, round(r, 2), say, heard))
    y = soxr.resample(x[a0:a1], sr, S.SR); y = S.hp(y, 70); y = S.compress(S.norm(y), .25, 2.6); y = y * .115 / np.sqrt((y[np.abs(y) > .02] ** 2).mean()); y[:240] *= np.linspace(0, 1, 240); y[-960:] *= np.linspace(1, 0, 960); sf.write(f'{H}/voices/{i}.wav', y, S.SR)
    T.append({'id': i, 't': round(t, 3), 'v': round(D, 3), 'dur': round(D + gap, 3), 'text': written, 'w': wt}); t += D + gap
json.dump(cache, open(H + '/voices/asr.json', 'w')); json.dump({'lines': T, 'end': round(t, 3)}, open(H + '/voices/timeline.json', 'w')); print('end', round(t, 1), 'voice', round(sum(l.get('v', 0) for l in T), 1)); [print('CHECK', *b, sep=' | ') for b in bad]
