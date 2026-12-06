# «РАПОРТ» серія 1: synthesized SFX stem + original dark score, mirrored from src/videos/raport/ep1.ts
# (shots, KICKS, BLACK, LINES). numpy + scipy only. Voice is recorded by the channel author later:
# the score already ducks under the planned LINES windows so a voice dropped in sits on top.
# Usage: python3 ep1_audio.py OUTDIR   -> sfx.wav, music.wav, mix_novoice.wav (48 kHz, stereo, 24-bit)
import os
import sys
import numpy as np
from scipy import signal
from dsp import (SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, smooth_noise, ramp, fades, curve, pan, st, place,
                 widen, make_ir, convolve_st, integrated, true_peak, write_wav)

FPS = 30
TOTAL = 1965
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS

SHOTS = [("1", 0, 48, "office"), ("2", 48, 78, "office"), ("3", 78, 96, "office"), ("4", 96, 180, "yard"),
         ("5", 180, 315, "yard"), ("6", 315, 435, "yard"), ("7", 435, 525, "yard"), ("8", 525, 645, "med"),
         ("9a", 645, 700, "insert"), ("9b", 700, 750, "corridor"), ("10", 750, 870, "office"), ("11", 870, 945, "insert"),
         ("12a", 945, 980, "office"), ("12b", 980, 1015, "barracks"), ("12c", 1015, 1050, "insert"),
         ("13a", 1050, 1150, "insert"), ("13b", 1150, 1185, "barracks"), ("14a", 1185, 1248, "office"),
         ("14b", 1248, 1305, "office"), ("15", 1305, 1380, "insert"), ("16", 1380, 1470, "insert"),
         ("17", 1470, 1560, "corridor"), ("18", 1560, 1680, "yard"), ("19", 1680, 1770, "yard"),
         ("20", 1770, 1830, "insert"), ("21", 1830, 1890, "yard"), ("22", 1890, TOTAL, "end")]
KICKS = [80, 489, 900, 1386, 1424, 1782, 1880]
BLACK = [(505, 525), (1880, 1890)]
LINES = [(3, 45), (50, 76), (100, 175), (185, 305), (318, 430), (440, 500), (532, 640), (650, 745), (765, 860),
         (875, 940), (950, 1045), (1055, 1085), (1092, 1142), (1152, 1180), (1190, 1245), (1252, 1300), (1310, 1375),
         (1385, 1465), (1480, 1555), (1565, 1675), (1690, 1762)]

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
VOICE = os.path.join(OUT, "voice.wav")
if os.path.exists(os.path.join(OUT, "lines_voice.json")):   # the author's take placed by ep1_voice.py
    import json
    LINES = [(l["a"], l["b"]) for l in json.load(open(os.path.join(OUT, "lines_voice.json")))]

R = rng(2411)


def env_ad(n, a, d):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-np.maximum(t - a, 0) / d)


def noise(dur, slope=0.0, seed=None):
    return colored(ns(dur), rng(seed) if seed is not None else R, slope)


# ================================================================ SFX
sfx = np.zeros((2, N))
amb = np.zeros((2, N))


def put(x, f, g=1.0, p=0.0):
    x = np.asarray(x)
    place(sfx, pan(x, p) if x.ndim == 1 else x, fr(f), g)


# ---- ambiences per set (crossfaded at cuts, 2 frames)
def ambience(kind, dur, seed):
    n = ns(dur)
    r = rng(seed)
    if kind == "office":     # fluorescent buzz 100 Hz + harmonics, HVAC air
        t = np.arange(n) / SR
        buzz = sum(a * np.sin(TAU * 100 * k * t + r.uniform(0, TAU)) for k, a in [(1, 1), (2, 0.5), (3, 0.35), (5, 0.12)])
        air = bp(colored(n, r, 1.0), 120, 2500)
        return widen(0.05 * buzz + 0.35 * air, r, 13, 0.8)
    if kind == "yard":       # November wind gusts, distant road, flag cloth
        g = 0.55 + 0.45 * smooth_noise(n, r, 0.25)
        wind = bp(colored(n, r, 1.6), 80, 1400) * g
        road = lp(colored(n, r, 2.0), 160) * 0.5
        return widen(0.6 * wind + road, r, 17, 1.0)
    if kind == "med":
        t = np.arange(n) / SR
        return widen(0.03 * np.sin(TAU * 50 * t) + 0.25 * bp(colored(n, r, 1.2), 200, 3000), r, 9, 0.6)
    if kind == "corridor":
        return widen(0.35 * bp(colored(n, r, 1.4), 60, 900), r, 21, 1.0)
    if kind == "barracks":   # night: snoring room tone, very low
        t = np.arange(n) / SR
        snore = bp(colored(n, r, 1.0), 90, 400) * (0.5 + 0.5 * np.sin(TAU * t / 3.7)) ** 3
        return widen(0.25 * lp(colored(n, r, 1.8), 300) + 0.18 * snore, r, 15, 0.9)
    if kind == "insert":     # close, intimate: near-silent low air
        return widen(0.12 * lp(colored(n, r, 2.0), 400), r, 9, 0.5)
    return np.zeros((2, n))


AMB_DB = {"office": -36, "yard": -31, "med": -38, "corridor": -37, "barracks": -40, "insert": -46, "end": -90}
for i, (sid, a, b, kind) in enumerate(SHOTS):
    a2, b2 = max(0, a - 2), min(TOTAL, b + 2)
    x = ambience(kind, fr(b2 - a2), 100 + i)
    x = fades(x, 0.06, 0.06) * dbg(AMB_DB[kind] + 20)
    place(amb, x, fr(a2))

# tinnitus: muffle the world while the ring rises (shot 6–7), then everything cuts at the black
mute = np.ones(N)
seg_a, seg_b = ns(fr(330)), ns(fr(505))
mute[seg_a:seg_b] = np.linspace(1, 0.25, seg_b - seg_a)
mute[ns(fr(505)):ns(fr(525))] = 0
mute[ns(fr(1880)):ns(fr(1890))] = 0
amb_lp = lp(amb, 500)
k = np.clip((1 - mute) * 1.4, 0, 1)
amb = (amb * (1 - k) + amb_lp * k) * np.maximum(mute, 0)
sfx += amb


# ---- event builders
def whoosh(dur=0.5, lo=300, hi=3500, seed=None, rev=False):
    n = ns(dur)
    x = colored(n, rng(seed) if seed else R, 1.0)
    f = np.geomspace(lo, hi, 24)
    out = np.zeros(n)
    for j, fc in enumerate(f):
        s = slice(j * n // 24, (j + 1) * n // 24)
        out[s] = bp(x, fc * 0.7, min(fc * 1.4, 20000))[s]
    e = np.sin(np.pi * np.linspace(0, 1, n)) ** 2
    y = out * e
    return y[::-1] if rev else y


def riser(dur, seed=7):
    n = ns(dur)
    t = np.arange(n) / SR
    u = t / dur
    x = colored(n, rng(seed), 0.6)
    y = np.zeros(n)
    for fc in np.geomspace(300, 6000, 18):
        y += bp(x, fc, fc * 1.12) * np.exp(-((u - np.log(fc / 300) / np.log(20)) ** 2) / 0.02)
    tone = np.sin(TAU * np.cumsum(110 * 2 ** (2 * u)) / SR) * 0.15
    return (y + tone) * u ** 2


def impact(big=1.0, seed=3):
    n = ns(2.6)
    t = np.arange(n) / SR
    r = rng(seed)
    sub = np.sin(TAU * (38 + 50 * np.exp(-t / 0.05)) * t) * np.exp(-t / (0.5 * big))
    body = lp(r.standard_normal(n), 900) * np.exp(-t / 0.08)
    crack = hp(r.standard_normal(n), 2500) * np.exp(-t / 0.015)
    y = 1.0 * sub + 0.6 * body + 0.25 * crack
    return np.tanh(1.5 * y) / 1.2


def hit_short(seed=4):
    n = ns(0.6)
    t = np.arange(n) / SR
    r = rng(seed)
    return np.tanh(2 * (np.sin(TAU * (60 + 90 * np.exp(-t / 0.02)) * t) * np.exp(-t / 0.12) + 0.4 * bp(r.standard_normal(n), 400, 4000) * np.exp(-t / 0.03)))


def paper(dur, seed, bright=1.0):
    n = ns(dur)
    r = rng(seed)
    x = bp(colored(n, r, 0.5), 800, 9000 * bright)
    g = np.abs(smooth_noise(n, r, 18)) ** 1.5
    return x * g * fades(np.ones(n), 0.02, 0.05)


def pen_scratch(dur, seed):
    n = ns(dur)
    r = rng(seed)
    t = np.arange(n) / SR
    strokes = (np.sin(TAU * 6.5 * t + 2 * smooth_noise(n, r, 3)) > 0.1).astype(float)
    strokes = lp(strokes, 40)
    return bp(colored(n, r, 0.3), 1800, 7000) * strokes


def step(seed, hard=1.0):
    n = ns(0.25)
    t = np.arange(n) / SR
    r = rng(seed)
    heel = lp(r.standard_normal(n), 700) * np.exp(-t / 0.018)
    scuff = bp(r.standard_normal(n), 1500, 5000) * np.exp(-((t - 0.05) / 0.03) ** 2) * 0.3
    return (heel * hard + scuff)


def clink(seed):  # mug on ground: ceramic modal ring
    n = ns(0.8)
    t = np.arange(n) / SR
    r = rng(seed)
    y = sum(a * np.sin(TAU * f * t + r.uniform(0, TAU)) * np.exp(-t / d) for f, a, d in [(1870, 1, 0.12), (3120, 0.6, 0.08), (4610, 0.4, 0.05), (690, 0.5, 0.06)])
    return y + 0.5 * hp(r.standard_normal(n), 3000) * np.exp(-t / 0.006)


def thud(seed, f0=70):
    n = ns(0.7)
    t = np.arange(n) / SR
    r = rng(seed)
    return np.sin(TAU * f0 * t) * np.exp(-t / 0.12) + 0.5 * lp(r.standard_normal(n), 500) * np.exp(-t / 0.04)


def vibrate(dur, seed=11):
    n = ns(dur)
    t = np.arange(n) / SR
    buzz = np.sign(np.sin(TAU * 172 * t)) * (np.sin(TAU * 2.0 * t) > -0.2)
    return lp(buzz, 900) * (0.6 + 0.4 * rng(seed).standard_normal(n) * 0.05)


def ping():
    t = tt(1.2)
    return sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in [(1318.5, 1, 0.35), (1975.5, 0.6, 0.25), (2637, 0.25, 0.15)]) * np.minimum(1, t / 0.003)


def ringtone(dur):
    t = tt(dur)
    gate = ((t % 1.6) < 0.9).astype(float)
    tone = np.sin(TAU * 880 * t) * 0.6 + np.sin(TAU * 1108.7 * t) * 0.4
    tone *= 0.5 + 0.5 * np.sin(TAU * 12 * t)
    return lp(tone * lp(gate, 30), 4000)


def heartbeat(seed=21):
    t = tt(0.9)
    beat = lambda d: np.sin(TAU * 52 * (t - d)) * np.exp(-np.maximum(t - d, 0) / 0.07) * (t >= d)
    return beat(0) + 0.7 * beat(0.28)


def zipper(dur, seed=31):
    n = ns(dur)
    t = np.arange(n) / SR
    r = rng(seed)
    rate = 45 + 35 * np.sin(np.pi * t / dur)
    clicks = (np.sin(TAU * np.cumsum(rate) / SR) > 0.95).astype(float)
    return bp(clicks + 0.1 * r.standard_normal(n), 1500, 9000) * np.sin(np.pi * t / dur)


def match_strike(seed=41):
    n = ns(1.6)
    t = np.arange(n) / SR
    r = rng(seed)
    scrape = bp(r.standard_normal(n), 2000, 8000) * np.exp(-((t - 0.08) / 0.05) ** 2)
    flare = bp(colored(n, r, 1.0), 300, 4000) * np.exp(-np.maximum(t - 0.12, 0) / 0.35) * (t > 0.1)
    return scrape + 0.7 * flare


def door_click(seed=51):
    n = ns(0.5)
    t = np.arange(n) / SR
    r = rng(seed)
    return bp(r.standard_normal(n), 800, 6000) * (np.exp(-t / 0.01) + 0.6 * np.exp(-np.maximum(t - 0.09, 0) / 0.012) * (t > 0.09))


def tinnitus(dur):
    t = tt(dur)
    u = t / dur
    return np.sin(TAU * 7400 * t) * u ** 1.5 + 0.3 * np.sin(TAU * 3700 * t + 0.4) * u ** 2


def penlight_click():
    t = tt(0.1)
    return hp(R.standard_normal(len(t)), 2500) * np.exp(-t / 0.004)


def flip(seed):
    return paper(0.35, seed, 1.1) + 0.4 * whoosh(0.35, 600, 4000, seed)


def marker(dur, seed=61):  # red circles drawn on the photo
    n = ns(dur)
    r = rng(seed)
    t = np.arange(n) / SR
    f = 1500 + 400 * np.sin(TAU * 3 * t)
    sq = np.sin(TAU * np.cumsum(f) / SR) * 0.2 + bp(r.standard_normal(n), 2500, 8000)
    return sq * np.sin(np.pi * t / dur)


# ---- event list (frame, sound, dB, pan)  — every cue is on a picture frame from ep1.ts
EV = []
E = lambda f, x, db, p=0.0, name="": EV.append((f, x, db, p, name))
E(2, paper(1.4, 1, 0.9), -24, 0.1, "палець по порожніх рядках журналу")
E(46, whoosh(0.25, 500, 4000, 2), -26, -0.2, "різка на Андрія")
E(66, whoosh(0.45, 200, 6000, 3, rev=True), -20, 0, "засмоктування перед титром")
E(78, impact(1.2, 4), -10, 0, "ТИТР — удар")
E(96, whoosh(1.2, 150, 1500, 5), -24, 0, "кран у туман")
for k, f in enumerate(range(186, 300, 19)):
    E(f, step(70 + k, 0.8), -30, 0.15, "кроки на посту (гравій)")
E(318, tinnitus(fr(505 - 318)), -32, 0, "дзвін у вухах наростає")
for k, f in enumerate([340, 372, 404, 436, 462]):
    E(f, heartbeat(80 + k), -18 + k * 1.5, 0, "серцебиття")
E(478, clink(5), -18, 0.35, "кружка об асфальт")
E(486, clink(6) * 0.5, -24, 0.35, "кружка відскок")
E(489, thud(7, 60), -12, 0, "тіло по стіні будки (KICK)")
E(525, penlight_click(), -22, 0.2, "клац ліхтарика")
E(540, penlight_click(), -26, 0.2, "клац ліхтарика 2")
E(648, pen_scratch(1.6, 8), -24, 0, "ручка по паперу")
for k, f in enumerate(range(702, 750, 14)):
    E(f, step(90 + k, 1.0), -24, -0.1 + 0.07 * k, "кроки коридором")
E(808, paper(0.5, 9), -22, 0, "рапорт лягає на стос")
E(812, thud(10, 120) * 0.5, -28, 0, "стос")
E(870, whoosh(0.4, 300, 3000, 11), -26, 0, "наїзд на поле Вх. №")
E(900, hit_short(12), -14, 0, "порожнє поле (KICK)")
for k, f in enumerate([945, 980, 1015]):
    E(f, flip(13 + k), -18, 0, "лист календаря")
    E(f, hit_short(20 + k), -20 + 2 * k, 0, "лічильник днів")
for f in range(945, 1050, 15):
    E(f, np.sin(TAU * 2000 * tt(0.03)) * np.exp(-tt(0.03) / 0.006), -32, 0.4, "годинник цокає")
E(1050, vibrate(0.8), -26, 0, "дзвінок Олі — вібро")
E(1052, ringtone(3.2), -30, 0, "відеодзвінок")
E(1150, heartbeat(30), -16, 0, "«Він збрехав» — серце")
E(1185, thud(31, 90), -14, -0.1, "долоня по столу")
E(1186, whoosh(0.3, 400, 5000, 32), -24, 0, "різка")
E(1248, whoosh(0.25, 800, 4000, 33), -28, 0.2, "згори на Світлану")
E(1300, whoosh(0.7, 150, 3000, 34, rev=True), -22, 0, "пірнання в телефон")
E(1318, np.sin(TAU * 3000 * tt(0.04)) * np.exp(-tt(0.04) / 0.008), -24, 0, "тап по фото")
E(1386, hit_short(35), -14, 0, "без номера (KICK)")
E(1388, marker(0.5, 36), -24, 0, "червоне коло 1")
E(1424, hit_short(37), -13, 0, "без відмітки (KICK)")
E(1426, marker(0.5, 38), -24, 0, "червоне коло 2")
E(1472, door_click(39), -24, 0.3, "двері командира")
E(1572, match_strike(40), -20, -0.25, "сірник Тараса")
E(1692, zipper(0.9), -22, 0.1, "блискавка рюкзака")
for k, f in enumerate(range(1700, 1770, 17)):
    E(f, step(100 + k, 0.9), -28 - k * 0.6, 0, "кроки до воріт")
E(1782, vibrate(0.6, 12), -22, 0, "SMS вібро")
E(1782, ping(), -20, 0, "SMS (KICK)")
E(1784, hit_short(41), -16, 0, "SMS удар")
E(1836, np.sin(TAU * 60 * tt(0.4)) * np.exp(-tt(0.4) / 0.05), -24, 0, "світло у вікні штабу")
E(1840, riser(fr(1880 - 1840), 42), -16, 0, "наїзд на вікно")
E(1880, impact(1.6, 43), -8, 0, "СНЕП У ЧОРНЕ")
E(1892, impact(0.8, 44) * 0.5, -18, 0, "кінцева картка")

ROOM = make_ir(0.6, 5, pre=0.008, hf=1.4)
for f, x, db, p, _ in EV:
    x = np.asarray(x, float)
    x = x / (np.max(np.abs(x)) + 1e-9)
    if f >= 1880 and f < 1890 and db > -10:
        pass
    put(x, f, dbg(db + 6), p)
wet = convolve_st(sfx, ROOM)
sfx = sfx + 0.12 * wet
# respect the hard cut to black: only the snap hit survives inside BLACK
for a, b in BLACK:
    i, j = ns(fr(a)) + ns(0.0), ns(fr(b))
    keep = np.zeros((2, j - i))
    if a == 1880:
        keep = sfx[:, i:j]
    sfx[:, i:j] = keep if a == 1880 else sfx[:, i:j] * np.linspace(1, 0, j - i) ** 4


# ================================================================ MUSIC  (D minor, 84 bpm, dark pulse)
BPM = 84
BEAT = 60 / BPM
m = np.zeros((2, N))
t_all = np.arange(N) / SR


def m2f(n):
    return 440 * 2 ** ((n - 69) / 12)


def saw(f, n, r):
    t = np.arange(n) / SR
    ph = r.uniform(0, 1)
    return 2 * ((f * t + ph) % 1) - 1


def pad(notes, dur, r, cut=900):
    n = ns(dur)
    y = np.zeros(n)
    for nt in notes:
        for d in (-0.08, 0.0, 0.07):
            y += saw(m2f(nt + d), n, r)
    y = lp(y, cut, 2)
    a = min(1.5, dur * 0.3)
    return y * fades(np.ones(n), a, a) / len(notes)


def pulse_bass(f, dur, r):
    n = ns(dur)
    t = np.arange(n) / SR
    y = np.tanh(2 * (np.sin(TAU * f * t) + 0.3 * saw(f, n, r)))
    return lp(y, 400) * np.exp(-t / 0.18) * np.minimum(1, t / 0.004)


def pluck_note(f, vel, r, dur=1.4):
    n = ns(dur)
    t = np.arange(n) / SR
    y = sum(a * np.sin(TAU * f * h * t + r.uniform(0, TAU)) * np.exp(-t / (0.8 / h)) for h, a in [(1, 1), (2, 0.4), (3, 0.2), (4.2, 0.08)])
    return vel * y * np.minimum(1, t / 0.002)


def sub_boom(dur=3.0):
    t = tt(dur)
    return np.sin(TAU * (32 + 20 * np.exp(-t / 0.1)) * t) * np.exp(-t / 1.0)


def tick(r):
    t = tt(0.05)
    return hp(r.standard_normal(len(t)), 6000) * np.exp(-t / 0.008)


mr = rng(99)
# sections: (frame a, frame b, intensity 0..1, chord roots)
CHORDS = [[50, 57, 62], [46, 53, 58], [48, 55, 60], [45, 52, 57]]   # Dm, Bb, C, A (low register)
SECTIONS = [(0, 96, 0.35), (96, 315, 0.45), (315, 505, 0.7), (525, 750, 0.4), (750, 945, 0.5), (945, 1185, 0.55),
            (1185, 1305, 0.65), (1305, 1470, 0.8), (1470, 1680, 0.6), (1680, 1782, 0.85), (1782, 1880, 1.0), (1890, TOTAL, 0.4)]

# pads: one chord per 2 bars, continuous through each section
bar = 4 * BEAT
for a, b, lvl in SECTIONS:
    t0, t1 = fr(a), fr(b)
    k = int(t0 / (2 * bar))
    t = t0
    while t < t1 - 0.05:
        rem = 2 * bar - (t % (2 * bar))
        d = min(rem if rem > 0.05 else 2 * bar, t1 - t)
        ch = CHORDS[k % 4]
        place(m, widen(pad(ch, d + 0.3, mr, 500 + 900 * lvl), mr, 14, 1.0), t, 0.22 * (0.6 + 0.6 * lvl))
        t += d
        k += 1

# pulse bass 8ths, gets denser with intensity; stops before twists (silence pockets)
POCKETS = [(70, 80), (480, 525), (888, 900), (1372, 1386), (1770, 1782), (1874, 1892)]
in_pocket = lambda f: any(a <= f < b for a, b in POCKETS)
for a, b, lvl in SECTIONS:
    if lvl < 0.45:
        continue
    step8 = BEAT / 2 if lvl >= 0.6 else BEAT
    t = np.ceil(fr(a) / step8) * step8
    while t < fr(b):
        f = t * FPS
        if not in_pocket(f):
            root = CHORDS[int(t / (2 * bar)) % 4][0] - 12
            place(m, pulse_bass(m2f(root), step8 * 0.95, mr), t, 0.30 * lvl)
            if lvl >= 0.8:
                place(m, pan(tick(mr), 0.3), t + step8 / 2, 0.06)
        t += step8

# motif: sparse plucks (the "report" theme: D F E D  A), mournful, on intro / waiting / ending
MOTIF = [(0, 74), (1, 77), (2, 76), (3, 74), (5, 69)]
for start in [fr(100), fr(650), fr(950), fr(1565), fr(1895)]:
    for bt, nt in MOTIF:
        place(m, pan(pluck_note(m2f(nt), 0.5, mr), -0.2 + 0.1 * bt), start + bt * BEAT, 0.16)
        place(m, pan(pluck_note(m2f(nt + 12), 0.2, mr, 0.8), 0.3), start + bt * BEAT + 0.012, 0.05)

# builds before twists: risers + snare-ish rolls into each kick
for a, b in [(420, 480), (1330, 1372), (1720, 1770), (1840, 1874)]:
    place(m, widen(riser(fr(b - a), a), mr, 11, 1.0), fr(a), 0.25)
for f in [80, 489, 1386, 1782, 1880]:
    place(m, sub_boom(2.5 if f != 1880 else 4.0), fr(f), 0.55)

m = convolve_st(m, make_ir(2.2, 77, pre=0.02, hf=1.6)) * 0.35 + m
# duck under planned voice windows (−6 dB), hard mute in black cut except the 1880 boom tail
duck = np.ones(N)
for a, b in LINES:
    i, j = ns(fr(a - 4)), ns(fr(b + 6))
    duck[i:j] = np.minimum(duck[i:j], dbg(-6))
duck = signal.sosfiltfilt(signal.butter(1, 6 / (SR / 2), output="sos"), duck)
m *= duck
i, j = ns(fr(505)), ns(fr(525))
m[:, i:j] *= np.linspace(1, 0, j - i) ** 3
m = fades(m, 0.01, 1.5)


# ================================================================ MIX (no voice): music +3 dB over SFX bed
def lim(x, ceil_db=-1.5):
    """look-ahead peak limiter: per-sample gain, 5 ms min-hold, 5 ms smoothing, delayed signal; then true-peak trim"""
    from scipy.ndimage import minimum_filter1d, uniform_filter1d
    c = dbg(ceil_db)
    w = ns(0.005)
    g = np.minimum(1, c / (np.max(np.abs(x), axis=0) + 1e-9))
    g = minimum_filter1d(g, 2 * w + 1)
    g = uniform_filter1d(g, w)
    y = x * g
    tp = dbg(true_peak(y))
    return y * min(1.0, dbg(-1.05) / tp)


out = sys.argv[1] if len(sys.argv) > 1 else "."
os.makedirs(out, exist_ok=True)
music_g = m * dbg(-16 - integrated(m))
sfx_g = sfx * dbg(-19 - integrated(sfx))
mix = music_g + sfx_g
if os.path.exists(VOICE):
    from dsp import read_wav
    v, _ = read_wav(VOICE)
    v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]
    v = v * dbg(-16 - integrated(v))
    # voice on top: score -9 LU and SFX -12 LU under it (score is also ducked under each line)
    music_g, sfx_g = music_g * dbg(-25 - integrated(music_g)), sfx_g * dbg(-28 - integrated(sfx_g))
    write_wav(os.path.join(OUT, "stem_voice.wav"), v)
    mix = v + music_g + sfx_g
mix = mix * dbg(-14 - integrated(mix))
mix = lim(mix)
write_wav(os.path.join(out, "music.wav"), music_g)
write_wav(os.path.join(out, "sfx.wav"), sfx_g)
write_wav(os.path.join(out, "mix.wav" if os.path.exists(VOICE) else "mix_novoice.wav"), mix)
with open(os.path.join(out, "cues.md"), "w") as fh:
    fh.write("| кадр | час | звук | дБ |\n|---|---|---|---|\n")
    for f, _, db, _, name in sorted(EV, key=lambda e: e[0]):
        fh.write(f"| {f} | {f / FPS:05.2f} | {name} | {db} |\n")
print(f"len {mix.shape[1] / SR:.3f}s  I={integrated(mix):.1f} LUFS  TP={true_peak(mix):.1f} dBTP")
