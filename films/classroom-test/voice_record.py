"""How voices/raw was recorded (the chosen takes are kept in the repo; run this only for new lines).
Free and offline: Chatterbox Turbo (MIT) acts the line; its timbre comes from a short Kokoro reading.
  uv venv --python 3.11 v && uv pip install --python v/bin/python chatterbox-tts "setuptools<81"
  python core/tts/tts.py refs.json ref/     # teacher: af_kore; student: af_sky, then asetrate x1.22
Tags it performs: [sigh] [groan] [chuckle] [laugh] [gasp] [sniff] [cough] [clear throat]"""
import torch, soundfile as sf
from chatterbox.tts_turbo import ChatterboxTurboTTS
m = ChatterboxTurboTTS.from_pretrained('cpu')
for id_, text, ref, seed in [('quiz', '[sigh] Pop quiz.', 'ref/kore.wav', 0), ('done', 'Already done! Heh heh heh! [chuckle]', 'ref/sky_kid.wav', 9), ('credit', '[sigh] Extra credit.', 'ref/kore.wav', 900)]:
    torch.manual_seed(seed); sf.write(f'voices/raw/{id_}.wav', m.generate(text, audio_prompt_path=ref).squeeze().numpy(), m.sr)
