"""Зведення серії 1 з озвучкою: voice/seriya-1.mp3 + музика (дакінг під голос) + SFX.
Кадри серії розтягнуті під озвучку, тож події зі sound.py переносяться в нові таймінги.
Запуск: python3 ep1_mix.py → name/public/audio/zm-mix-1.mp3
"""
import os
import subprocess
import wave

import numpy as np

import sound as S

OLD = S.EP1 + [1776]  # старі межі кадрів
NEW = [0, 112, 179, 358, 492, 621, 742, 875, 980, 1137, 1210, 1296, 1348, 1468, 1568, 1658]
FR = NEW[-1]


def warp(fr):
    for i in range(len(OLD) - 1):
        if OLD[i] <= fr < OLD[i + 1]:
            return int(round(NEW[i] + (fr - OLD[i]) * (NEW[i + 1] - NEW[i]) / (OLD[i + 1] - OLD[i])))
    return fr


EVENTS = [
    ("boom", [0], 1.0), ("stamp", [16], 1.0), ("paper", [4, 732, 1000], 0.8),
    ("step", S.steps(96, 144), 0.5), ("paper", [160], 0.5),
    ("glitch", [216], 0.5), ("beep", [338, 346], 1.0), ("boom", [338], 0.5),
    ("heart", [436, 460, 484, 508, 532, 556], 0.9), ("beep", [440, 470, 500, 530, 560], 0.8), ("stamp", [548], 0.9), ("paper", [512], 0.7),
    ("step", S.steps(586, 626), 0.5), ("ping", [826], 0.6),
    ("boom", [934], 0.8), ("stamp", [1060], 1.0), ("boom", [1062], 0.5),
    ("buzz", S.buzzes(1406) + S.buzzes(1490), 1.0), ("riser", [1496], 0.9),
    ("boom", [1586], 1.2), ("glitch", [1586, 1626], 0.8), ("boom", [1686], 0.7),
]

HERE = os.path.dirname(os.path.abspath(__file__))
tmp = os.path.join(HERE, "voice", "_vo.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(HERE, "voice", "seriya-1.mp3"), "-ar", str(S.SR), "-ac", "1", tmp], check=True)
with wave.open(tmp) as w:
    vo = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
os.remove(tmp)

n = int(FR / S.FPS * S.SR)
voice = np.zeros(n)
voice[: min(n, len(vo))] = vo[:n]

blk = 1200
env = np.repeat([np.sqrt(np.mean(voice[i:i + blk] ** 2)) for i in range(0, n, blk)], blk)[:n]
env = np.convolve(env, np.ones(9600) / 9600, mode="same")
duck = 1 - 0.65 * np.clip(env / (env.max() * 0.35), 0, 1)

sfx = np.zeros(n)
fns = {"boom": S.boom, "stamp": S.stamp, "paper": S.paper, "buzz": S.buzz, "ping": S.ping, "beep": S.beep,
       "heart": S.heartbeat, "step": S.step, "riser": S.riser, "glitch": S.glitch}
for kind, frames, g in EVENTS:
    for fr in frames:
        S.place(sfx, fns[kind](), warp(fr), g * 0.8)
for st in NEW[1:-1]:
    S.place(sfx, S.whoosh(), st - 6, 0.4)
sfx = S.reverb(sfx, 0.9, 0.18)
mus = S.music(FR / S.FPS, NEW[7] / S.FPS)

out = voice / (np.abs(voice).max() + 1e-9) * 0.85 + mus * duck * 0.55 + sfx * 0.45
out[-int(0.05 * S.SR):] *= np.linspace(1, 0, int(0.05 * S.SR))
out = np.tanh(out * 1.2) / np.tanh(1.2)
out = out / np.abs(out).max() * 0.89
wav = os.path.join(S.OUT, "zm-mix-1.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(S.SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
mp3 = wav[:-4] + ".mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-codec:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
os.remove(wav)
print(mp3, FR)
