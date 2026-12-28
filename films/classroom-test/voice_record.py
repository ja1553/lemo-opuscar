"""How voices/raw was recorded (the chosen takes are kept in the repo; run this only for new lines).
Free and offline: Qwen3-TTS VoiceDesign (Apache-2.0, github.com/QwenLM/Qwen3-TTS) invents a voice from a description.
  uv venv --python 3.11 v && uv pip install --python v/bin/python qwen-tts soundfile torch==2.8.0 torchaudio==2.8.0
One take holds all of a character's lines, so the voice stays the same person; cut it afterwards.
Kept: teach seed 25 (0-1.55 s quiz, 1.75 s-end credit), kid seed 25 (0-1.6 s done)."""
import torch, soundfile as sf
from qwen_tts import Qwen3TTSModel
m = Qwen3TTSModel.from_pretrained('Qwen/Qwen3-TTS-12Hz-1.7B-VoiceDesign', device_map='cpu', dtype=torch.bfloat16, attn_implementation='sdpa')
TEACHER = "Female, mid thirties, slightly husky. A worn-out teacher in an internet comedy cartoon: deadpan, dry, unimpressed, talking casually like to a friend, not announcing. Fast natural conversational pace, pitch moves up and down, slight vocal fry at the end of sentences."
KID = "Teenage girl, bright, slightly nasal. Smug and cheeky in an internet comedy cartoon: casual, fast, playful, big ups and downs in pitch, showing off to a friend. Improvised, not read aloud."
for name, text, who in [('teach', 'Okay, pop quiz. ... Wow. Extra credit.', TEACHER), ('kid', 'Um, already done! It was, like, really easy.', KID)]:
    torch.manual_seed(25); w, sr = m.generate_voice_design(text=text, instruct=who, language='English'); sf.write(f'{name}.wav', w[0], sr)
