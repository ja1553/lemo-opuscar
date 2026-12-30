"""Narration: Qwen3-TTS (Apache-2.0). narrator_ref.wav was invented by the VoiceDesign model from a written description; the Base model
reads the whole script in that same invented voice. Resumable: python voice_record.py <0.6B-Base folder> [id ...]"""
import re, sys, os, time, torch, soundfile as sf
from qwen_tts import Qwen3TTSModel as Q
H = os.path.dirname(os.path.abspath(__file__)); torch.set_num_threads(int(os.environ.get('NT', 4)))
L = [l.rstrip('\n').split('|') for l in open(H + '/script.txt') if l.strip() and l[0] != '#']
L = [(a[0], re.sub(r'\{[^=}]*=([^}]*)\}', r'\1', a[2])) for a in L if a[1] != 'Chapter']
only = sys.argv[2:]; seed = int(os.environ.get('SEED', 1)); out = os.environ.get('OUT', H + '/voices/raw')
todo = [x for x in L if (x[0] in only if only else not os.path.exists(f'{out}/{x[0]}.wav'))]
m = Q.from_pretrained(sys.argv[1], device_map='cpu', dtype=torch.bfloat16, attn_implementation='sdpa')
R = "You wake up in nineteen thirty. No phone. No wallet. And your left boot weighs more than your cat. But don't panic! You know something nobody else on Earth knows. You know every score."
p = m.create_voice_clone_prompt(ref_audio=H + '/voices/narrator_ref.wav', ref_text=R); os.makedirs(out, exist_ok=True); t0 = time.time()
todo.sort(key=lambda x: len(x[1]))   # similar lengths batch well
for i in range(0, len(todo), 4):
    b = todo[i:i + 4]; torch.manual_seed(seed * 100 + i); w, sr = m.generate_voice_clone(text=[x[1] for x in b], language=['English'] * len(b), voice_clone_prompt=p * len(b))
    for x, y in zip(b, w): sf.write(f'{out}/{x[0]}.wav', y, sr); print(x[0], round(len(y) / sr, 2), round(time.time() - t0), flush=True)
