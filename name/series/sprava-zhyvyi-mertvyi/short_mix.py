"""Зведення ролика «Підпис об 11:00»: озвучка + музика (з дакінгом під голос) + SFX.
Запуск: python3 short_mix.py → name/public/audio/zm-short-szch-mix.mp3
"""
import os
import subprocess
import wave

import numpy as np

import sound as S

FR = 968
HERE = os.path.dirname(os.path.abspath(__file__))
tmp = os.path.join(HERE, "voice", "_vo.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(HERE, "voice", "pidpys-o-11.mp3"), "-ar", str(S.SR), "-ac", "1", tmp], check=True)
with wave.open(tmp) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
os.remove(tmp)

n = int(FR / S.FPS * S.SR)
voice = np.zeros(n)
voice[: min(n, len(vo))] = vo[:n]

# огинаюча голосу → дакінг музики
blk = 1200
env = np.repeat([np.sqrt(np.mean(voice[i:i + blk] ** 2)) for i in range(0, n, blk)], blk)[:n]
env = np.convolve(env, np.ones(9600) / 9600, mode="same")
duck = 1 - 0.65 * np.clip(env / (env.max() * 0.35), 0, 1)

sfx = np.zeros(n)
for kind, frames, g in [
    ("boom", [0], 0.9), ("stamp", [32], 1.0), ("paper", [4, 162, 650], 0.7),
    ("beep", list(range(60, 160, 24)), 0.6), ("heart", [56, 80, 104, 128], 0.5),
    ("buzz", [272, 300, 328], 0.9), ("boom", [325], 0.5),
    ("step", list(range(378, 400, 8)), 0.5), ("boom", [382], 0.4),
    ("boom", [574], 0.6), ("paper", [630], 0.8),
    ("boom", [735], 0.7), ("riser", [770], 0.6), ("stamp", [805], 0.8),
    ("boom", [874], 1.2), ("glitch", [874], 0.6), ("boom", [908], 0.7),
]:
    snd = {"boom": S.boom, "stamp": S.stamp, "paper": S.paper, "buzz": S.buzz, "beep": S.beep, "heart": S.heartbeat,
           "step": S.step, "riser": S.riser, "glitch": S.glitch}[kind]
    for fr in frames:
        S.place(sfx, snd(), fr, g)
for st in [55, 161, 271, 378, 482, 617, 649, 763, 842, 908]:
    S.place(sfx, S.whoosh(), st - 6, 0.4)
sfx = S.reverb(sfx, 0.9, 0.18)
mus = S.music(FR / S.FPS, 12.6)

out = voice / (np.abs(voice).max() + 1e-9) * 0.85 + mus * duck * 0.55 + sfx * 0.45
out = np.tanh(out * 1.2) / np.tanh(1.2)
out = out / np.abs(out).max() * 0.89
wav = os.path.join(S.OUT, "zm-short-szch-mix.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(S.SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
mp3 = wav[:-4] + ".mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-codec:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
os.remove(wav)
print(mp3)
