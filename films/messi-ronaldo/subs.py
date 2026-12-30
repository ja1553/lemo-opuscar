"""voices/timeline.json -> messi-ronaldo.srt (sentence-sized cues, timed to the spoken words)"""
import json, os, re
H = os.path.dirname(os.path.abspath(__file__)); L = json.load(open(H + '/voices/timeline.json'))['lines']; C = []
n = lambda w: re.sub(r'[^a-z0-9]', '', w.lower()); rows = {l.split('|')[0]: l.rstrip('\n').split('|')[2] for l in open(H + '/script.txt') if l[:1].isalpha() and '|Chapter|' not in l}
for l in L:
    if 'v' not in l: continue
    toks = []; k = 0
    for w in re.findall(r'\{[^}]*\}\S*|\S+', rows[l['id']]):
        m = re.match(r'\{([^=]*)=([^}]*)\}(.*)', w); shown, said = (m[1] + m[3], m[2]) if m else (w, w)
        c = sum(1 for x in re.split(r'[\s-]+', said) if n(x)); toks.append((shown, l['w'][min(k, len(l['w']) - 1)][1])); k += c
    cur = []
    for i, (w, t) in enumerate(toks):
        cur.append((w, t)); s = ' '.join(x[0] for x in cur); nxt = toks[i + 1][1] if i + 1 < len(toks) else l['v']
        if i + 1 == len(toks) or (re.search(r'[.!?:]["”]?$', w) and len(s) > 24) or len(s) > 62: C.append([l['t'] + cur[0][1], l['t'] + nxt, s]); cur = []
f = lambda t: '%02d:%02d:%02d,%03d' % (t // 3600, t // 60 % 60, t % 60, round(t % 1 * 1000) % 1000)
out = []
for i, (a, b, s) in enumerate(C):
    b = max(b, a + 1.0); b = min(b, C[i + 1][0] - .02) if i + 1 < len(C) else b
    if len(s) > 42: q = min((abs(m.start() - len(s) / 2), m.start()) for m in re.finditer(' ', s))[1]; s = s[:q] + '\n' + s[q + 1:]
    out.append(f'{i + 1}\n{f(a)} --> {f(b)}\n{s}\n')
open(H + '/messi-ronaldo.srt', 'w').write('\n'.join(out)); print(len(out), 'subtitles')
