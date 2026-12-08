"""Зведення серії з озвучкою: voice/seriya-N.mp3 + музика (дакінг під голос) + SFX.
Кадри серії розтягнуті під озвучку, тож події зі sound.py переносяться в нові таймінги.
Запуск: python3 voice_mix.py 1|2 → name/public/audio/zm-mix-N.mp3
"""
import os
import sys
import subprocess
import wave

import numpy as np

import sound as S

EP = int(sys.argv[1]) if len(sys.argv) > 1 else 1
CFG = {
    1: dict(
        # межі кадрів: стара анімація → нові кадри під голос
        old=S.EP1 + [1776],
        new=[0, 112, 179, 358, 492, 621, 742, 875, 980, 1137, 1210, 1296, 1348, 1468, 1568, 1658],
        cuts=[112, 179, 358, 492, 621, 742, 875, 980, 1137, 1210, 1296, 1348, 1468, 1568],
        tension=875,
        events=[
            ("boom", [0], 1.0), ("stamp", [16], 1.0), ("paper", [4, 732, 1000], 0.8),
            ("step", S.steps(96, 144), 0.5), ("paper", [160], 0.5),
            ("glitch", [216], 0.5), ("beep", [338, 346], 1.0), ("boom", [338], 0.5),
            ("heart", [436, 460, 484, 508, 532, 556], 0.9), ("beep", [440, 470, 500, 530, 560], 0.8), ("stamp", [548], 0.9), ("paper", [512], 0.7),
            ("step", S.steps(586, 626), 0.5), ("ping", [826], 0.6),
            ("boom", [934], 0.8), ("stamp", [1060], 1.0), ("boom", [1062], 0.5),
            ("buzz", S.buzzes(1406) + S.buzzes(1490), 1.0), ("riser", [1496], 0.9),
            ("boom", [1586], 1.2), ("glitch", [1586, 1626], 0.8), ("boom", [1686], 0.7),
        ]),
    2: dict(
        old=[0, 56, 120, 230, 330, 440, 520, 590, 740, 890, 1000, 1080, 1160, 1310, 1430, 1550, 1610, 1710, 1800],
        new=[0, 64, 175, 248, 350, 467, 584, 685, 817, 1006, 1103, 1227, 1285, 1419, 1514, 1677, 1726, 1860, 1950],
        cuts=[175, 248, 350, 467, 685, 817, 1006, 1103, 1285, 1419, 1514, 1677, 1860],
        tension=817,
        events=[
            ("boom", [0], 1.0), ("buzz", S.buzzes(0, 4), 1.0), ("glitch", [0], 0.5),
            ("ring", [250], 0.6), ("glitch", [266], 0.6),
            ("step", S.steps(330, 410), 0.5), ("paper", [440, 880, 1000], 0.8), ("boom", [510], 0.5),
            ("boom", [590, 618], 0.8), ("heart", [600, 624, 648, 672, 696], 0.9), ("beep", [596, 626, 656, 686], 0.7),
            ("stamp", [780], 1.0), ("paper", [740], 0.7),
            ("riser", [1070], 0.8), ("boom", [1160, 1200], 1.0), ("glitch", [1160], 0.7),
            ("step", S.steps(1430, 1530, 8), 0.5),
            ("knock", [1558, 1566, 1574], 1.0), ("creak", [1602], 1.0), ("boom", [1612], 1.0), ("boom", [1710], 0.7),
        ]),
}[EP]
OLD, NEW, EVENTS = CFG["old"], CFG["new"], CFG["events"]
FR = NEW[-1]


def warp(fr):
    for i in range(len(OLD) - 1):
        if OLD[i] <= fr < OLD[i + 1]:
            return int(round(NEW[i] + (fr - OLD[i]) * (NEW[i + 1] - NEW[i]) / (OLD[i + 1] - OLD[i])))
    return fr


HERE = os.path.dirname(os.path.abspath(__file__))
tmp = os.path.join(HERE, "voice", "_vo.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(HERE, "voice", f"seriya-{EP}.mp3"), "-ar", str(S.SR), "-ac", "1", tmp], check=True)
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
       "heart": S.heartbeat, "step": S.step, "ring": S.ring, "knock": S.knock, "creak": S.creak, "riser": S.riser, "glitch": S.glitch}
for kind, frames, g in EVENTS:
    for fr in frames:
        S.place(sfx, fns[kind](), warp(fr), g * 0.8)
for st in CFG["cuts"]:
    S.place(sfx, S.whoosh(), st - 6, 0.4)
sfx = S.reverb(sfx, 0.9, 0.18)
mus = S.music(FR / S.FPS, CFG["tension"] / S.FPS)

out = voice / (np.abs(voice).max() + 1e-9) * 0.85 + mus * duck * 0.55 + sfx * 0.45
out[-int(0.05 * S.SR):] *= np.linspace(1, 0, int(0.05 * S.SR))
out = np.tanh(out * 1.2) / np.tanh(1.2)
out = out / np.abs(out).max() * 0.89
wav = os.path.join(S.OUT, f"zm-mix-{EP}.wav")
with wave.open(wav, "wb") as w:
    w.setnchannels(1)
    w.setsampwidth(2)
    w.setframerate(S.SR)
    w.writeframes((out * 32767).astype(np.int16).tobytes())
mp3 = wav[:-4] + ".mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-codec:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
os.remove(wav)
print(mp3, FR)
