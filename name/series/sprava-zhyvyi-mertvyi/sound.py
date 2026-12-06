"""Синтезований звук для міні-серіалу «Живий за документами мертвий».

Оригінальна музика (темний пульс + піаніно) і SFX, згенеровані кодом.
Запуск: python3 sound.py  → name/public/audio/zm-mix-{1,2,3}.mp3 (48 кГц, точна довжина серії).
Час подій — у кадрах (30 fps), збігається з кадрами в ep1.tsx / ep2.tsx / ep3.tsx.
"""
import os
import wave

import numpy as np

SR = 48000
FPS = 30
RNG = np.random.default_rng(7)
OUT = os.path.join(os.path.dirname(__file__), "..", "..", "public", "audio")


def t_(sec):
    return np.arange(int(sec * SR)) / SR


def env(n, a=0.005, r=0.2):
    e = np.ones(n)
    na, nr = int(a * SR), int(r * SR)
    if na:
        e[:na] = np.linspace(0, 1, na)
    if nr and nr < n:
        e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def lowpass(x, k):
    # простий однополюсний фільтр
    y = np.empty_like(x)
    acc = 0.0
    a = k
    for i in range(len(x)):
        acc += a * (x[i] - acc)
        y[i] = acc
    return y


def lp_fast(x, cutoff):
    # FFT-фільтр низьких частот
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def reverb(x, sec=1.6, mix=0.25):
    n = int(sec * SR)
    ir = RNG.standard_normal(n) * np.exp(-np.linspace(0, 7, n))
    ir = lp_fast(ir, 5000)
    ir /= np.sqrt((ir ** 2).sum())
    wet = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n))[: len(x)]
    return x * (1 - mix) + wet * mix * 2.2


# ------------------------------------------------------------------ SFX
def whoosh(d=0.45):
    n = int(d * SR)
    x = RNG.standard_normal(n)
    sweep = np.sin(np.linspace(0, np.pi, n)) ** 2
    x = lp_fast(x * sweep, 2500) * 0.5 + hp_fast(x * sweep, 3000) * 0.15
    return x * 0.9


def boom(d=1.6, f0=55):
    t = t_(d)
    f = f0 * (1 + 2.5 * np.exp(-t * 18))
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.2)
    x += lp_fast(RNG.standard_normal(len(t)) * np.exp(-t * 25), 900) * 0.6
    return x * 1.1


def stamp():
    t = t_(0.35)
    x = lp_fast(RNG.standard_normal(len(t)) * np.exp(-t * 40), 1500) * 1.2
    x += np.sin(2 * np.pi * 90 * t) * np.exp(-t * 22) * 0.9
    return x


def paper(d=0.5):
    n = int(d * SR)
    x = hp_fast(RNG.standard_normal(n), 2500) * (RNG.random(n) > 0.6)
    return lp_fast(x, 7000) * env(n, 0.02, 0.2) * 0.35


def buzz(d=0.45):
    t = t_(d)
    x = np.sign(np.sin(2 * np.pi * 150 * t)) * 0.25 + np.sin(2 * np.pi * 300 * t) * 0.2
    x *= (np.sin(2 * np.pi * 26 * t) > -0.2)
    return lp_fast(x, 1200) * env(len(t), 0.01, 0.05)


def ping():
    t = t_(0.7)
    x = (np.sin(2 * np.pi * 1318 * t) + 0.5 * np.sin(2 * np.pi * 1975 * t)) * np.exp(-t * 7)
    x[int(0.09 * SR):] += (np.sin(2 * np.pi * 1760 * t) * np.exp(-t * 7))[: len(t) - int(0.09 * SR)]
    return x * 0.25


def beep():
    t = t_(0.12)
    return np.sin(2 * np.pi * 1000 * t) * env(len(t), 0.005, 0.03) * 0.18


def heartbeat():
    t = t_(0.7)
    k = np.sin(2 * np.pi * 50 * t) * np.exp(-t * 20)
    k2 = np.zeros_like(t)
    o = int(0.22 * SR)
    k2[o:] = k[: len(t) - o] * 0.7
    return lp_fast(k + k2, 200) * 1.4


def knock():
    t = t_(0.25)
    x = lp_fast(RNG.standard_normal(len(t)) * np.exp(-t * 60), 1800)
    x += np.sin(2 * np.pi * 180 * t) * np.exp(-t * 35) * 0.8
    return x * 1.2


def creak(d=1.1):
    t = t_(d)
    f = 180 + 90 * np.sin(2 * np.pi * 0.9 * t) + 40 * RNG.standard_normal(len(t)).cumsum() / SR
    x = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (np.sin(2 * np.pi * 23 * t) > 0)
    return lp_fast(hp_fast(x, 300), 2500) * env(len(t), 0.05, 0.3) * 0.25


def step():
    t = t_(0.12)
    return lp_fast(RNG.standard_normal(len(t)) * np.exp(-t * 50), 700) * 0.7


def ring(d=5.0):
    t = t_(d)
    tone = np.sin(2 * np.pi * 880 * t) + np.sin(2 * np.pi * 1108 * t)
    gate = ((t % 1.6) < 0.9) * ((t * 12 % 1) < 0.85)
    return tone * gate * 0.12


def riser(d=3.0):
    t = t_(d)
    x = hp_fast(RNG.standard_normal(len(t)), 800) * (t / d) ** 2 * 0.35
    f = 200 + 600 * (t / d) ** 2
    x += np.sin(2 * np.pi * np.cumsum(f) / SR) * (t / d) ** 2 * 0.2
    return x


def glitch(d=0.6):
    n = int(d * SR)
    x = RNG.standard_normal(n)
    hold = np.repeat(RNG.standard_normal(n // 600 + 1), 600)[:n]
    return (np.sign(hold) * 0.3 + hp_fast(x, 4000) * 0.2) * env(n, 0.002, 0.05)


# ------------------------------------------------------------------ МУЗИКА
NOTE = {"A1": 55.0, "E2": 82.41, "A2": 110.0, "C3": 130.81, "D3": 146.83, "E3": 164.81, "F3": 174.61, "G3": 196.0,
        "A3": 220.0, "C4": 261.63, "D4": 293.66, "E4": 329.63, "F4": 349.23, "G4": 392.0, "A4": 440.0, "B3": 246.94}


def piano(freq, d=2.2, v=0.25):
    t = t_(d)
    x = sum(np.sin(2 * np.pi * freq * k * t) * np.exp(-t * (2.2 + k * 1.3)) / k for k in (1, 2, 3, 4))
    return x * env(len(t), 0.004, 0.3) * v


def music(total_s, tension_at, bpm=96):
    n = int(total_s * SR)
    mix = np.zeros(n)
    t = np.arange(n) / SR
    # дрон Am з повільним рухом фільтра
    drone = (np.sin(2 * np.pi * 55 * t) + 0.6 * np.sin(2 * np.pi * 82.41 * t) + 0.4 * np.sin(2 * np.pi * 110.3 * t))
    drone = lp_fast(drone + 0.05 * RNG.standard_normal(n), 400) * (0.6 + 0.4 * np.sin(2 * np.pi * t / 8))
    mix += drone * 0.11
    beat = 60 / bpm
    # пульс (бочка) + «тік» хай-хету після першої напруги
    k = boom(0.5, 48) * 0.5
    hh = hp_fast(RNG.standard_normal(int(0.05 * SR)), 6000) * env(int(0.05 * SR), 0.001, 0.04) * 0.05
    i = 0
    while i * beat < total_s - 0.5:
        s = int(i * beat * SR)
        strength = 0.45 if i * beat < tension_at else 0.8
        seg = k[: n - s] * strength
        mix[s: s + len(seg)] += seg
        if i * beat > 3:
            s2 = int((i + 0.5) * beat * SR)
            seg = hh[: max(0, n - s2)]
            mix[s2: s2 + len(seg)] += seg
        i += 1
    # піаніно: тривожна фігура Am – F – Dm – E
    prog = [["A3", "C4", "E4"], ["F3", "A3", "C4"], ["D3", "F3", "A3"], ["E3", "G3", "B3"]]
    bar = beat * 4
    j = 0
    while j * bar < total_s - 1:
        ch = prog[j % 4]
        for q, nm in enumerate([ch[0], ch[2], ch[1], ch[2]]):
            s = int((j * bar + q * beat) * SR)
            p = piano(NOTE[nm] * 2, 1.8, 0.07)[: max(0, n - s)]
            mix[s: s + len(p)] += p
        j += 1
    return reverb(mix, 2.2, 0.3)


# ------------------------------------------------------------------ ЗБІРКА
def place(buf, snd, frame, gain=1.0):
    s = int(frame / FPS * SR)
    if s >= len(buf):
        return
    seg = snd[: len(buf) - s] * gain
    buf[s: s + len(seg)] += seg


def build(ep, starts, total, ev, tension):
    n = int(total / FPS * SR)
    sfx = np.zeros(n)
    for st in starts[1:]:
        place(sfx, whoosh(), st - 6, 0.5)
    for kind, frames, g in ev:
        for fr in frames:
            snd = {"boom": boom, "stamp": stamp, "paper": paper, "buzz": buzz, "ping": ping, "beep": beep,
                   "heart": heartbeat, "knock": knock, "creak": creak, "step": step, "ring": ring,
                   "riser": riser, "glitch": glitch, "whoosh": whoosh}[kind]()
            place(sfx, snd, fr, g)
    sfx = reverb(sfx, 0.9, 0.18)
    mus = music(total / FPS, tension / FPS)
    # музика стихає на «ударах» і повертається на фінальній плашці
    out = mus * 0.9 + sfx * 0.8
    out[-int(0.05 * SR):] *= np.linspace(1, 0, int(0.05 * SR))
    out = np.tanh(out * 1.4) / np.tanh(1.4)
    peak = np.abs(out).max()
    out = out / peak * 0.89
    os.makedirs(OUT, exist_ok=True)
    path = os.path.join(OUT, f"zm-mix-{ep}.wav")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((out * 32767).astype(np.int16).tobytes())
    # MP3 для репозиторію (WAV видаляється)
    import subprocess
    mp3 = path[:-4] + ".mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-codec:a", "libmp3lame", "-b:a", "192k", mp3], check=True)
    os.remove(path)
    print(mp3, round(len(out) / SR, 2), "s")


def steps(a, b, every=9):
    return list(range(a, b, every))


def buzzes(a, count=3):
    return [a + i * 28 for i in range(count)]


EP1 = [0, 96, 186, 326, 436, 586, 726, 876, 996, 1166, 1276, 1406, 1490, 1586, 1686]
EP2 = [0, 120, 230, 330, 440, 590, 740, 890, 1000, 1160, 1310, 1430, 1550, 1710]
EP3 = [0, 120, 230, 400, 510, 630, 750, 950, 1050, 1230, 1340, 1510, 1680]

if __name__ == "__main__":
    build(1, EP1, 1776, [
        ("boom", [0], 1.0), ("stamp", [16], 1.0), ("paper", [4, 732, 1000], 0.8),
        ("step", steps(96, 144), 0.5), ("paper", [160], 0.5),
        ("glitch", [216], 0.5), ("beep", [326 + 12, 326 + 20], 1.0), ("boom", [338], 0.5),
        ("heart", [436, 460, 484, 508, 532, 556], 0.9), ("beep", [440, 470, 500, 530, 560], 0.8), ("stamp", [436 + 112], 0.9), ("paper", [512], 0.7),
        ("step", steps(586, 626), 0.5), ("ping", [826], 0.6),
        ("boom", [876 + 58], 0.8), ("stamp", [996 + 64], 1.0), ("boom", [996 + 66], 0.5),
        ("buzz", buzzes(1406) + buzzes(1490), 1.0), ("riser", [1496], 0.9),
        ("boom", [1586], 1.2), ("glitch", [1586, 1626], 0.8), ("boom", [1686], 0.7),
    ], tension=876)
    build(2, EP2, 1800, [
        ("boom", [0], 1.0), ("buzz", buzzes(0, 4), 1.0), ("glitch", [0], 0.5),
        ("ring", [250], 0.6), ("glitch", [266], 0.6),
        ("step", steps(330, 410), 0.5), ("paper", [440, 900 - 10, 1000], 0.8), ("boom", [510], 0.5),
        ("boom", [590, 618], 0.8), ("heart", [600, 624, 648, 672, 696], 0.9), ("beep", [596, 626, 656, 686], 0.7),
        ("stamp", [780], 1.0), ("paper", [740], 0.7),
        ("riser", [1070], 0.8), ("boom", [1160, 1200], 1.0), ("glitch", [1160], 0.7),
        ("step", steps(1430, 1530, 8), 0.5),
        ("knock", [1558, 1566, 1574], 1.0), ("creak", [1602], 1.0), ("boom", [1612], 1.0), ("boom", [1710], 0.7),
    ], tension=740)
    build(3, EP3, 1770, [
        ("boom", [0], 1.0), ("glitch", [0], 0.4), ("step", steps(140, 170), 0.5),
        ("paper", [236], 0.5), ("ping", [242, 270, 310, 334], 0.5),
        ("buzz", buzzes(510, 4), 1.0), ("boom", [510, 570], 0.9),
        ("heart", [630, 654, 678, 702, 726], 1.0), ("riser", [650], 0.5),
        ("paper", [760, 786, 812, 838, 864], 0.6),
        ("paper", [980, 1050], 0.8), ("boom", [1366], 1.1), ("glitch", [1366], 0.6), ("riser", [1300], 0.6),
        ("ring", [1510], 1.0), ("buzz", buzzes(1510, 6), 0.8), ("boom", [1680], 0.8),
    ], tension=510)
