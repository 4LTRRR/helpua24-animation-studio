# «РАПОРТ» серія 3 «ПІДПИС»: synthesized SFX stem + original dark score, mirrored from src/videos/raport/ep3.ts
# (SHOTS3, KICKS3, BLACK3, LINES3). Same toolkit as ep1_audio.py. The voice is recorded by the channel author later;
# the score already ducks under the planned LINES windows.
# Usage: python3 ep3_audio.py OUTDIR   -> sfx.wav, music.wav, mix_novoice.wav (or mix.wav when OUTDIR/voice.wav exists)
import os
import sys
import numpy as np
from scipy import signal
from dsp import (SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, smooth_noise, ramp, fades, curve, pan, st, place,
                 widen, make_ir, convolve_st, integrated, true_peak, write_wav)

FPS = 30
# the picture follows the author's take through a time warp (src/videos/raport/ep3.ts WARP3): every cue below is
# written in timeline frames and moved to output frames by Wf()
import json as _json
_W = _json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ep3_warp.json")))
Wf = lambda f: float(np.interp(f, [a for a, _ in _W], [b for _, b in _W]))
at = lambda f: Wf(f) / 30
TOTAL = int(_W[-1][1])
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS

SHOTS = [("1", 0, 98, "insert"), ("2", 98, 116, "insert"), ("3", 116, 210, "darkoffice"), ("4", 210, 240, "darkoffice"),
         ("5a", 240, 290, "darkoffice"), ("5b", 290, 378, "darkoffice"), ("6a", 378, 412, "darkoffice"), ("6b", 412, 470, "insert"),
         ("7a", 470, 520, "barracks"), ("7b", 520, 630, "lawyer"), ("7c", 630, 676, "barracks"), ("7d", 676, 750, "lawyer"),
         ("8", 750, 850, "day"), ("9a", 850, 886, "office"), ("9b", 886, 960, "insert"), ("10", 960, 1026, "office"),
         ("11", 1026, 1140, "office"), ("12", 1140, 1260, "office"), ("13", 1260, 1290, "insert"), ("14", 1290, 1380, "insert"),
         ("15", 1380, 1500, "corridor"), ("16", 1500, 1590, "mri"), ("17", 1590, 1720, "insert"), ("18", 1720, 1810, "insert"),
         ("19a", 1810, 1840, "insert"), ("19b", 1840, 1950, "yard"), ("20", 1950, 1990, "insert"), ("21", 1990, TOTAL, "end")]
SHOTS = [(s, round(Wf(a)), round(Wf(b)), k) for s, a, b, k in SHOTS]
KICKS = [80, 900, 1004, 1271]
BLACK = [(1985, 1990)]
LINES = [(6, 98), (135, 205), (240, 282), (294, 318), (380, 468), (489, 624), (633, 744), (753, 828), (852, 912), (960, 1014),
         (1026, 1134), (1143, 1248), (1290, 1368), (1380, 1452), (1458, 1500), (1518, 1584), (1596, 1710), (1722, 1746),
         (1755, 1812), (1827, 1950)]

OUT = sys.argv[1] if len(sys.argv) > 1 else "."
VOICE = os.path.join(OUT, "voice.wav")
if os.path.exists(os.path.join(OUT, "lines_voice.json")):   # the author's take, placed by the voice script
    import json
    LINES = [(l["a"], l["b"]) for l in json.load(open(os.path.join(OUT, "lines_voice.json")))]

R = rng(2412)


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
    if kind == "day":        # overcast morning on the parade ground: steady wind, far road, a crow now and then
        g = 0.7 + 0.3 * smooth_noise(n, r, 0.3)
        wind = bp(colored(n, r, 1.3), 120, 2500) * g
        t = np.arange(n) / SR
        crow = np.zeros(n)
        for c0 in r.uniform(0.5, max(0.6, dur - 0.5), int(dur / 2.5)):
            m_ = (t > c0) & (t < c0 + 0.32)
            crow[m_] = bp(np.sign(np.sin(TAU * 620 * t[m_])) * np.sin(np.pi * (t[m_] - c0) / 0.32), 500, 2400)
        return widen(0.5 * wind + 0.35 * lp(colored(n, r, 2.0), 200) + 0.05 * crow, r, 17, 1.0)
    if kind == "lawyer":     # quiet office in town: soft HVAC, a far street
        return widen(0.18 * bp(colored(n, r, 1.4), 80, 1800) + 0.08 * lp(colored(n, r, 2.0), 180), r, 11, 0.7)
    if kind == "darkoffice": # night office: lamp transformer hum, nothing else
        t = np.arange(n) / SR
        return widen(0.035 * (np.sin(TAU * 100 * t) + 0.4 * np.sin(TAU * 200 * t)) + 0.1 * lp(colored(n, r, 2.0), 300), r, 9, 0.6)
    if kind == "mri":        # MRI: rhythmic knocking gradient pulses over a cold hum
        t = np.arange(n) / SR
        knock = (np.sin(TAU * 4.0 * t) > 0.6).astype(float) * (np.sin(TAU * 0.5 * t) > -0.3)
        k_ = bp(lp(knock, 200) * np.sin(TAU * 520 * t), 300, 2000)
        return widen(0.05 * np.sin(TAU * 50 * t) + 0.35 * k_ + 0.12 * bp(colored(n, r, 1.2), 200, 3000), r, 9, 0.6)
    if kind == "insert":     # close, intimate: near-silent low air
        return widen(0.12 * lp(colored(n, r, 2.0), 400), r, 9, 0.5)
    return np.zeros((2, n))



AMB_DB = {"office": -36, "yard": -31, "day": -32, "med": -38, "corridor": -37, "barracks": -40, "insert": -46,
          "lawyer": -42, "darkoffice": -40, "mri": -36, "end": -90}
for i, (sid, a, b, kind) in enumerate(SHOTS):
    a2, b2 = max(0, a - 2), min(TOTAL, b + 2)
    x = ambience(kind, fr(b2 - a2), 200 + i)
    x = fades(x, 0.06, 0.06) * dbg(AMB_DB[kind] + 20)
    place(amb, x, fr(a2))

mute = np.ones(N)
mute[ns(at(1985)):ns(at(1990))] = 0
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



def engine(dur, rpm0=780, rpm1=780, seed=71):
    """old car: firing harmonics + exhaust noise; rpm glides rpm0 -> rpm1"""
    n = ns(dur)
    t = np.arange(n) / SR
    r = rng(seed)
    rpm = rpm0 + (rpm1 - rpm0) * (t / dur) ** 1.5
    f0 = rpm / 60 * 2                        # 4-cylinder: 2 firings per rev
    ph = TAU * np.cumsum(f0) / SR
    y = sum(a * np.sin(h * ph + r.uniform(0, TAU)) for h, a in [(1, 1), (2, 0.6), (3, 0.3), (4, 0.15)])
    y *= 0.8 + 0.2 * np.sin(ph / 2)
    return lp(y + 0.3 * lp(r.standard_normal(n), 400) * (0.5 + 0.5 * np.sin(ph)), 900)


def door_slam(seed=72):
    n = ns(1.0)
    t = np.arange(n) / SR
    r = rng(seed)
    body = sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in [(95, 1, 0.12), (180, 0.5, 0.08), (410, 0.3, 0.05)])
    latch = bp(r.standard_normal(n), 1500, 7000) * np.exp(-t / 0.01)
    return body + 0.6 * lp(r.standard_normal(n), 900) * np.exp(-t / 0.03) + 0.5 * latch


def metal_clank(seed=73):  # gate bars: a struck steel bar, inharmonic ring
    n = ns(2.2)
    t = np.arange(n) / SR
    r = rng(seed)
    y = sum(a * np.sin(TAU * f * t + r.uniform(0, TAU)) * np.exp(-t / d) for f, a, d in [(212, 1, 0.9), (583, 0.7, 0.6), (1141, 0.5, 0.35), (1890, 0.3, 0.2), (2770, 0.2, 0.12)])
    return y + 0.6 * bp(r.standard_normal(n), 800, 5000) * np.exp(-t / 0.008)


def watch_tick(big=False):
    t = tt(0.04)
    return np.sin(TAU * (3300 if big else 2600) * t) * np.exp(-t / 0.004) + 0.4 * hp(R.standard_normal(len(t)), 5000) * np.exp(-t / 0.002)


def key_tap(seed):
    t = tt(0.05)
    return bp(rng(seed).standard_normal(len(t)), 1200, 6000) * np.exp(-t / 0.006)


def ringback(dur):  # outgoing call tone: 425 Hz, 1 s on / 3 s off
    t = tt(dur)
    gate = lp(((t % 4.0) < 1.0).astype(float), 40)
    return np.sin(TAU * 425 * t) * gate


def shutter():
    t = tt(0.3)
    r = rng(74)
    a = bp(r.standard_normal(len(t)), 1500, 9000) * np.exp(-t / 0.006)
    b = bp(r.standard_normal(len(t)), 1000, 7000) * np.exp(-np.maximum(t - 0.07, 0) / 0.01) * (t > 0.07)
    return a + 0.8 * b


def pen_click(seed=75):
    t = tt(0.12)
    r = rng(seed)
    return bp(r.standard_normal(len(t)), 2500, 9000) * (np.exp(-t / 0.003) + 0.7 * np.exp(-np.maximum(t - 0.045, 0) / 0.003) * (t > 0.045))


def creak(dur, seed=76):  # door handle: dry friction squeak, pitch wobble
    n = ns(dur)
    t = np.arange(n) / SR
    r = rng(seed)
    f = 520 + 160 * np.sin(TAU * 1.7 * t) + 60 * smooth_noise(n, r, 6)
    y = np.sign(np.sin(TAU * np.cumsum(f) / SR)) * (0.6 + 0.4 * smooth_noise(n, r, 25))
    return bp(y, 400, 3500) * np.sin(np.pi * t / dur) ** 0.6


def switch_click():
    t = tt(0.15)
    return hp(rng(77).standard_normal(len(t)), 1800) * np.exp(-t / 0.005) + 0.5 * np.sin(TAU * 140 * t) * np.exp(-t / 0.02)


def check_click(seed):
    t = tt(0.08)
    kt = np.pad(key_tap(seed), (0, len(t)))[:len(t)]
    return np.sin(TAU * 1800 * t) * np.exp(-t / 0.012) + 0.3 * kt


def glass_crack(seed=401):
    n = ns(1.4)
    t = np.arange(n) / SR
    r = rng(seed)
    y = np.zeros(n)
    for c0 in np.sort(r.uniform(0, 0.25, 14)):
        m_ = t >= c0
        y[m_] += hp(r.standard_normal(m_.sum()), 3000) * np.exp(-(t[m_] - c0) / 0.004) * r.uniform(0.3, 1)
    ring = sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in [(3150, 0.3, 0.3), (4720, 0.2, 0.2), (6130, 0.15, 0.15)])
    return y + ring + 0.5 * lp(r.standard_normal(n), 300) * np.exp(-t / 0.06)


def stamp_hit(seed=402):
    n = ns(1.2)
    t = np.arange(n) / SR
    r = rng(seed)
    wood = sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in [(140, 1, 0.07), (310, 0.6, 0.04), (720, 0.3, 0.02)])
    return wood + 0.8 * lp(r.standard_normal(n), 1200) * np.exp(-t / 0.02) + 0.6 * sub_tone(t)


def sub_tone(t):
    return np.sin(TAU * (45 + 40 * np.exp(-t / 0.04)) * t) * np.exp(-t / 0.35)


def door_creak_open(seed=403):
    return creak(1.1, seed) * 0.8 + 0.4 * np.pad(whoosh(1.0, 200, 1500, seed), (0, ns(1.1) - ns(1.0)))


def wall_clock(f0, f1):
    for k, f in enumerate(range(f0, f1, 30)):
        E(f, watch_tick(k % 2 == 0) * 0.8 + 0.3 * thud(450 + k, 900)[:ns(0.04)], -26, -0.25, "настінний годинник")


def intercom(dur):
    t = tt(dur)
    return np.sin(TAU * 1000 * t) * lp(((t % 0.5) < 0.25).astype(float), 50)


def warm_chime():
    t = tt(2.5)
    return sum(a * np.sin(TAU * f * t) * np.exp(-t / d) for f, a, d in [(523.3, 1, 1.2), (659.3, 0.7, 1.0), (784, 0.5, 0.9), (1046.5, 0.3, 0.6)]) * np.minimum(1, t / 0.004)


# ---- event list (frame, sound, dB, pan) — every cue is on a picture frame from ep3.ts
EV = []
E = lambda f, x, db, p=0.0, name="": EV.append((round(Wf(f)), x, db, p, name))
dur = lambda a, b: (Wf(b) - Wf(a)) / FPS
E(0, lp(colored(ns(3.0), rng(400), 2.0), 90), -26, 0, "низький гул над підписом")
E(40, glass_crack(401) * 0.4, -24, 0, "тріщина пішла")
E(80, glass_crack(404), -12, 0, "«частині» — скло розколюється (KICK)")
E(80, impact(0.8, 405) * 0.5, -18, 0, "бас під тріщиною")
E(88, whoosh(0.4, 200, 6000, 406, rev=True), -20, 0, "засмоктування перед титром")
E(98, impact(1.2, 407), -10, 0, "ТИТР «РАПОРТ · 3» — удар")
E(116, door_creak_open(408), -18, -0.4, "скрип дверей канцелярії")
E(118, door_click(409), -22, -0.4, "клямка")
for k, f in enumerate(range(130, 378, 15)):
    E(f, watch_tick(k % 2 == 0), -31, 0.1, "годинник Лисенка тікає")
for k, f in enumerate([212, 230]):
    E(f, heartbeat(410 + k), -14, 0, "серцебиття за шафою")
E(222, np.sin(TAU * 1200 * tt(0.03)) * np.exp(-tt(0.03) / 0.005), -26, 0, "екран телефона гасне")
E(300, step(412, 1.0), -24, -0.1, "крок до столу")
E(318, paper(0.7, 413), -18, 0.1, "забирає папку")
for k, f in enumerate([344, 356, 368]):
    E(f, step(414 + k, 1.1), -24 - 2 * k, -0.4, "кроки віддаляються")
E(376, door_click(418) * 0.7, -26, -0.5, "двері зачинились")
E(412, whoosh(0.35, 400, 3000, 419), -26, 0, "галерея")
E(470, whoosh(0.6, 150, 2000, 420), -26, 0, "світанок")
E(472, ringback(dur(472, 520)), -32, 0, "гудки")
E(556, hit_short(421), -16, 0, "плашка «СТ. 366»")
E(568, hit_short(422) * 0.7, -19, 0, "«СЛУЖБОВЕ ПІДРОБЛЕННЯ»")
for k, f in enumerate([640, 662, 688, 726]):
    E(f, check_click(423 + k), -22, 0, "галочка")
E(752, engine(2.3, 950, 700, 430), -22, -0.1, "машина заїжджає")
E(752, bp(colored(ns(1.8), rng(431), 0.8), 300, 2500) * np.sin(np.pi * np.linspace(0, 1, ns(1.8))), -30, 0, "шини")
E(806, engine(0.8, 700, 700, 432) * np.linspace(1, 0, ns(0.8)), -26, 0, "двигун глушиться")
E(812, door_slam(433), -16, 0.2, "двері машини")
for k, f in enumerate([818, 828]):
    E(f, step(434 + k, 1.0), -24, 0.2, "кроки капітана")
wall_clock(850, 1260)
E(900, hit_short(436), -13, 0, "«підпис» — удар (KICK)")
E(988, intercom(0.5), -30, 0.2, "виклик")
E(1004, hit_short(437), -14, 0, "«Зараз» (KICK)")
E(1026, whoosh(0.3, 300, 5000, 438), -20, 0, "ривок-наїзд на Лисенка")
E(1140, whoosh(0.8, 150, 1500, 439), -26, 0, "капітан встає")
E(1254, whoosh(0.4, 200, 6000, 440, rev=True), -18, 0, "замах печатки")
E(1271, stamp_hit(441), -8, 0, "УДАР ПЕЧАТКИ (KICK)")
E(1271, impact(0.9, 442) * 0.5, -16, 0, "бас печатки")
E(1300, pen_scratch(1.2, 443), -22, 0, "номер вписують від руки")
for k, f in enumerate(range(1336, 1348, 3)):
    E(f, key_tap(444 + k), -22, 0, "HUD друкує номер")
E(1348, check_click(449), -18, 0, "задоволений «клік»")
E(1348, warm_chime(), -22, 0, "теплий акорд — ВХ. № 1147")
E(1590, whoosh(0.6, 200, 2500, 450), -24, 0, "інфографіка")
E(1624, thud(451, 90), -16, 0, "папка «СКАРГА» лягає на стос")
E(1624, paper(0.4, 452), -22, 0, "папір")
E(1668, hit_short(453) * 0.6, -20, 0, "«РЕЗУЛЬТАТ: ?»")
E(1720, ping() * 0.6, -24, 0, "відеодзвінок")
E(1810, vibrate(dur(1810, 1840), 454), -20, 0, "вібро: невідомий номер")
E(1810, ringtone(dur(1810, 1840)), -26, 0, "рингтон")
E(1950, whoosh(0.3, 800, 4000, 455), -26, 0, "контакт")
E(1984, hit_short(456), -14, 0, "один удар → чорний")
E(1994, impact(0.8, 457) * 0.5, -20, 0, "ДАЛІ БУДЕ")
E(2016, warm_chime() * 0.7, -22, 0, "HelpUA24")

ROOM = make_ir(0.6, 5, pre=0.008, hf=1.4)
for f, x, db, p, _ in EV:
    x = np.asarray(x, float)
    x = x / (np.max(np.abs(x)) + 1e-9)
    put(x, f, dbg(db + 6), p)
wet = convolve_st(sfx, ROOM)
sfx = sfx + 0.12 * wet
# the cut to black: only the echo hit survives
i, j = ns(at(1984)), ns(at(1986))
sfx[:, i:j] *= np.linspace(1, 0, j - i) ** 2


# ================================================================ MUSIC  (D minor, 84 bpm, dark pulse; same theme as ep.1)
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



mr = rng(98)
CHORDS = [[50, 57, 62], [46, 53, 58], [48, 55, 60], [45, 52, 57]]   # Dm, Bb, C, A
HOPE = [[53, 57, 60, 65], [46, 53, 58, 62], [48, 55, 60, 64], [53, 57, 60, 65]]   # F, Bb, C, F
SECTIONS = [(0, 98, 0.5), (116, 378, 0.55), (378, 470, 0.45), (470, 750, 0.42), (750, 850, 0.5), (850, 1026, 0.55),
            (1026, 1140, 0.8), (1140, 1210, 0.85), (1290, 1500, 0.4), (1500, 1590, 0.38), (1590, 1720, 0.35),
            (1720, 1810, 0.38), (1990, 2070, 0.4)]
SECTIONS = [(Wf(a), Wf(b), l) for a, b, l in SECTIONS]
bar = 4 * BEAT
for a, b, lvl in SECTIONS:
    t0, t1 = fr(a), fr(b)
    k = int(t0 / (2 * bar))
    t = t0
    while t < t1 - 0.05:
        rem = 2 * bar - (t % (2 * bar))
        d = min(rem if rem > 0.05 else 2 * bar, t1 - t)
        ch = (HOPE if Wf(1290) <= a < Wf(1810) or a >= Wf(1990) else CHORDS)[k % 4]
        place(m, widen(pad(ch, d + 0.3, mr, 500 + 900 * lvl), mr, 14, 1.0), t, 0.22 * (0.6 + 0.6 * lvl))
        t += d
        k += 1

POCKETS = [(Wf(a), Wf(b)) for a, b in [(70, 98), (890, 900), (996, 1004), (1206, 1271)]]
in_pocket = lambda f: any(a <= f < b for a, b in POCKETS)
for a, b, lvl in SECTIONS:
    if lvl < 0.45 or a >= Wf(1290):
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

MOTIF = [(0, 74), (1, 77), (2, 76), (3, 74), (5, 69)]
for start in [at(120), at(860)]:
    for bt, nt in MOTIF:
        place(m, pan(pluck_note(m2f(nt), 0.5, mr), -0.2 + 0.1 * bt), start + bt * BEAT, 0.16)
        place(m, pan(pluck_note(m2f(nt + 12), 0.2, mr, 0.8), 0.3), start + bt * BEAT + 0.012, 0.05)
# the theme turns major: the registration, the corridor, the call home, the end card
for start in [at(1352), at(1724), at(2000)]:
    for bt, nt in [(0, 65), (1, 69), (2, 72), (3.5, 77)]:
        place(m, pan(pluck_note(m2f(nt), 0.45, mr), 0.1), start + bt * BEAT * 0.75, 0.14)
# the hook: Taras calls — the music thins to a single low drone, the wind takes over
place(m, widen(pad([38, 45], dur(1840, 1984), mr, 300), mr, 9, 1.0), at(1840), 0.12)

for a, b in [(40, 80), (1100, 1140), (1210, 1271)]:
    place(m, widen(riser(dur(a, b), a), mr, 11, 1.0), at(a), 0.25)
for f in KICKS:
    place(m, sub_boom(2.5), at(f), 0.5)

m = convolve_st(m, make_ir(2.2, 78, pre=0.02, hf=1.6)) * 0.35 + m
duck = np.ones(N)
for a, b in LINES:
    i, j = ns(fr(a - 4)), ns(fr(b + 6))
    duck[i:j] = np.minimum(duck[i:j], dbg(-6))
duck = signal.sosfiltfilt(signal.butter(1, 6 / (SR / 2), output="sos"), duck)
m *= duck
# the score drops out on "лікарі" until the stamp, and at the cut to black
i, j = ns(at(1206)), ns(at(1212))
m[:, i:j] *= np.linspace(1, 0, j - i) ** 2
m[:, j:ns(at(1271))] = 0
m[:, ns(at(1984)):ns(at(1990))] = 0
m = fades(m, 0.01, 1.5)


# ================================================================ MIX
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



out = OUT
os.makedirs(out, exist_ok=True)
music_g = m * dbg(-16 - integrated(m))
sfx_g = sfx * dbg(-19 - integrated(sfx))
mix = music_g + sfx_g
if os.path.exists(VOICE):
    from dsp import read_wav
    v, _ = read_wav(VOICE)
    v = np.pad(v, ((0, 0), (0, max(0, N - v.shape[1]))))[:, :N]
    v = v * dbg(-16 - integrated(v))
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
