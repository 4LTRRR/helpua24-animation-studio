"""Оригінальна музика й звуки для Stolen-Tomorrow. Час подій береться з shots.json.
Запуск: python3 scripts/stolen-tomorrow-audio.py (потрібні numpy та ffmpeg)."""
import json, os, subprocess, tempfile, wave
import numpy as np
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 44100
shots = json.load(open(f"{R}/src/StolenTomorrow/shots.json"))
at, n = {}, 0
for s in shots:
    at[s["id"]] = n / 30; n += s["d"]
T = n / 30
mus, sfx = np.zeros(int(T * SR)), np.zeros(int(T * SR))
rng = np.random.default_rng(4)
def add(b, x, t, g=1.0):
    i = int(t * SR)
    if i < len(b):
        x = x[: len(b) - i]; b[i:i + len(x)] += x * g
def tt(d): return np.arange(int(d * SR)) / SR
def hz(m): return 440 * 2 ** ((m - 69) / 12)
def lp(x, w): return np.convolve(x, np.ones(w) / w, "same")
def pluck(m, d=1.1):
    t = tt(d); f = hz(m)
    return (np.sin(6.283 * f * t) + .45 * np.sin(12.566 * f * t) * np.exp(-6 * t) + .2 * np.sin(25.3 * f * t) * np.exp(-14 * t)) * np.exp(-4 * t) * np.minimum(1, t * 400)
def pad(m, d):
    t = tt(d); f = hz(m); e = np.minimum(1, t / .4) * np.minimum(1, (d - t) / .4)
    return sum(np.sin(6.283 * f * q * t + k) / k for q in (1, 1.004) for k in (1, 2, 3)) * e
def kick():
    t = tt(.32); return np.sin(6.283 * (48 * t + 9 * (1 - np.exp(-t * 28)))) * np.exp(-9 * t)
def tick(f=2600): t = tt(.05); return np.sin(6.283 * f * t) * np.exp(-90 * t)
def whoosh(d=.4):
    t = tt(d); x = rng.normal(size=len(t)); return (lp(x, 14) - lp(x, 90)) * np.sin(np.pi * t / d) ** 2 * 3
def boom(d=1.3):
    t = tt(d); return np.sin(6.283 * (38 * t + 6 * (1 - np.exp(-t * 14)))) * np.exp(-3.2 * t) + lp(rng.normal(size=len(t)), 60) * np.exp(-6 * t) * 2.5
def clang(f=520, d=1.2):
    t = tt(d); return sum(np.sin(6.283 * f * q * t) * np.exp(-(3 + q) * t) for q in (1, 1.51, 2.27, 3.41)) / 2.5
def splat():
    t = tt(.5); return lp(rng.normal(size=len(t)), 26) * np.exp(-9 * t) * 5 + np.sin(6.283 * (220 * t - 170 * t * t)) * np.exp(-11 * t)
def caw(): 
    t = tt(.3); p = 6.283 * (620 * t - 420 * t * t); return np.tanh(3 * np.sin(p + 2 * np.sin(p * .5))) * np.sin(np.pi * t / .3) * .5
def boing():
    t = tt(.5); return np.sin(6.283 * 240 * t + 9 * np.sin(6.283 * 7 * t)) * np.exp(-5 * t)
# музика: 120 уд/хв, мінор до світанку, мажор після
beat = .5; minor = [(45, 48, 52), (41, 45, 48), (38, 41, 45), (40, 44, 47)]; major = [(48, 52, 55), (43, 47, 50), (45, 48, 52), (41, 45, 48)]
arp = [0, 1, 2, 1, 0, 2, 1, 2]
t0, bar = 0., 0
while t0 < T:
    d = t0 >= at["dawn"] - .2; end = t0 >= at["end"]
    ch = (minor if (not d or end) else major)[bar % 4]
    quiet = at["line1"] - 1 <= t0 < at["return"]
    fight = at["march"] - .5 <= t0 < at["meet"]
    for m in ch: add(mus, pad(m, 2.1), t0, .045)
    add(mus, pad(ch[0] - 12, 2.1), t0, .09)
    for i in range(8):
        if not (quiet and i % 2): add(mus, pluck(ch[arp[i]] + (36 if d and not end else 24)), t0 + i * beat / 2, .10)
        if not quiet and i % 2: add(mus, tick(5200), t0 + i * beat / 2, .06)
    if not quiet and not end and t0 > 1:
        for i in range(4):
            if fight or i % 2 == 0: add(mus, kick(), t0 + i * beat, .42)
    t0 += 2.; bar += 1
F = 1 / 30
add(sfx, whoosh(.25), 0, .5)
for i in range(7): add(sfx, tick(), at["hook"] + i * .12, .5)
add(sfx, boom(), at["hook"] + 26 * F, .8); add(sfx, clang(300), at["hook"] + 26 * F, .4)
for s in shots[1:]: add(sfx, whoosh(.3), at[s["id"]] - .15, .35)
E = [("villain", 40, clang(1400, .7), .22), ("toys", 20, boing(), .22), ("notice", 34, boom(.8), .7), ("steal", 44, clang(420, 1.6), .5), ("steal", 44, boom(), .6),
 ("loop", 40, clang(700, .5), .3), ("loop", 64, clang(780, .5), .3), ("loop", 82, clang(880, .5), .3), ("lada", 34, tick(900), .5), ("cakeeye", 14, boing(), .35), ("cakeeye", 34, tick(500), .5),
 ("throw", 27, whoosh(.5), .8), ("splat", 1, splat(), .9), ("splat", 1, boom(.7), .4), ("line2", 36, boom(1.6), .35), ("return", 48, clang(520, 2), .5), ("return", 48, boom(), .6),
 ("dawn", 0, clang(784, 2), .28), ("ruin", 22, boom(1.6), 1.), ("tent", 8, boing(), .3), ("end", 58, boom(1.2), .7), ("end", 58, boing(), .4)]
for k, f, x, g in E: add(sfx, x, at[k] + f * F, g)
for i in range(30): add(sfx, tick(1500 + i * 30), at["cake"] + .2 + i * .055, .25)
for i in range(7): add(sfx, caw(), at["crows"] + .1 + i * .36, .28)
for i in range(6): add(sfx, clang(260 + i * 40, .5), at["splat"] + 1 + i * .15, .2)
for i in range(4): add(sfx, tick(1800), at["kids"] + .3 + i * .75, .35)
for i, m in enumerate((72, 76, 79, 84)): add(sfx, pluck(m, 1.6), at["dawn"] + .1 + i * .1, .25)
fade = np.minimum(1, (T - np.arange(len(mus)) / SR) / .8)
x = np.tanh((mus * .9 + sfx * .8) * 1.1) * fade
w = tempfile.mktemp(".wav")
with wave.open(w, "wb") as o:
    o.setnchannels(1); o.setsampwidth(2); o.setframerate(SR); o.writeframes((x / abs(x).max() * 30000).astype("<i2").tobytes())
out = f"{R}/public/audio/stolen-tomorrow.mp3"
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", w, "-af", "aecho=0.8:0.7:60|110:0.18|0.1,loudnorm=I=-15:TP=-1.5", "-ar", "48000", "-ac", "2", "-b:a", "192k", out], check=True)
os.remove(w); print(T, out)
