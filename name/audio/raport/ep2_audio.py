# «РАПОРТ» серія 2 «КРОК»: synthesized SFX stem + original dark score, mirrored from src/videos/raport/ep2.ts
# (SHOTS2, KICKS2, BLACK2, LINES2). Same toolkit as ep1_audio.py. The voice is recorded by the channel author later;
# the score already ducks under the planned LINES windows.
# Usage: python3 ep2_audio.py OUTDIR   -> sfx.wav, music.wav, mix_novoice.wav (or mix.wav when OUTDIR/voice.wav exists)
import os
import sys
import numpy as np
from scipy import signal
from dsp import (SR, TAU, ns, tt, dbg, rng, lp, hp, bp, colored, smooth_noise, ramp, fades, curve, pan, st, place,
                 widen, make_ir, convolve_st, integrated, true_peak, write_wav)

FPS = 30
# the picture follows the author's take through a time warp (src/videos/raport/ep2.ts WARP2): every cue below is
# written in timeline frames and moved to output frames by Wf()
import json as _json
_W = _json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "ep2_warp.json")))
Wf = lambda f: float(np.interp(f, [a for a, _ in _W], [b for _, b in _W]))
at = lambda f: Wf(f) / 30
TOTAL = int(_W[-1][1])
DUR = TOTAL / FPS
N = ns(DUR)
fr = lambda f: f / FPS

SHOTS = [("1", 0, 60, "yard"), ("2", 60, 120, "yard"), ("3", 120, 138, "yard"), ("4", 138, 300, "insert"),
         ("5", 300, 390, "yard"), ("6", 390, 450, "yard"), ("7", 450, 510, "yard"), ("8", 510, 600, "day"),
         ("9a", 600, 652, "day"), ("9b", 652, 720, "insert"), ("10", 720, 810, "day"), ("11a", 810, 852, "day"),
         ("11b", 852, 930, "day"), ("12a", 930, 985, "med"), ("12b", 985, 1050, "insert"), ("13", 1050, 1140, "insert"),
         ("14", 1140, 1205, "insert"), ("15a", 1205, 1265, "corridor"), ("15b", 1265, 1370, "lawyer"),
         ("15c", 1370, 1420, "corridor"), ("15d", 1420, 1500, "lawyer"), ("16a", 1500, 1545, "corridor"),
         ("16b", 1545, 1620, "lawyer"), ("17", 1620, 1712, "darkoffice"), ("18", 1712, 1830, "insert"),
         ("19", 1830, 1915, "darkoffice"), ("20", 1915, 1955, "darkoffice"), ("21", 1955, TOTAL, "end")]
SHOTS = [(s, round(Wf(a)), round(Wf(b)), k) for s, a, b, k in SHOTS]
KICKS = [120, 282, 838, 1122, 1742, 1790]
BLACK = [(1945, 1955)]
LINES = [(4, 56), (62, 112), (142, 292), (304, 384), (398, 440), (454, 500), (516, 596), (604, 716), (724, 806),
         (812, 848), (856, 926), (934, 1046), (1144, 1200), (1210, 1352), (1358, 1494), (1504, 1540), (1548, 1616),
         (1626, 1706), (1714, 1826), (1834, 1912)]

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
    if kind == "insert":     # close, intimate: near-silent low air
        return widen(0.12 * lp(colored(n, r, 2.0), 400), r, 9, 0.5)
    return np.zeros((2, n))



AMB_DB = {"office": -36, "yard": -31, "day": -32, "med": -38, "corridor": -37, "barracks": -40, "insert": -46,
          "lawyer": -42, "darkoffice": -40, "end": -90}
for i, (sid, a, b, kind) in enumerate(SHOTS):
    a2, b2 = max(0, a - 2), min(TOTAL, b + 2)
    x = ambience(kind, fr(b2 - a2), 200 + i)
    x = fades(x, 0.06, 0.06) * dbg(AMB_DB[kind] + 20)
    place(amb, x, fr(a2))

# tinnitus in formation: the world goes under water (shots 10–11a), then he hits the ground
mute = np.ones(N)
seg_a, seg_b = ns(at(740)), ns(at(838))
mute[seg_a:seg_b] = np.linspace(1, 0.3, seg_b - seg_a)
mute[ns(at(1945)):ns(at(1955))] = 0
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


# ---- event list (frame, sound, dB, pan) — every cue is on a picture frame from ep2.ts
EV = []
E = lambda f, x, db, p=0.0, name="": EV.append((round(Wf(f)), x, db, p, name))
dur = lambda a, b: (Wf(b) - Wf(a)) / FPS
for k, f in enumerate([0, 30, 58]):
    E(f, heartbeat(300 + k), -15, 0, "серцебиття над лінією (сповільнення)")
E(0, lp(colored(ns(2.0), rng(301), 2.0), 90), -26, 0, "низький гул сповільнення")
E(78, metal_clank(302), -20, 0.1, "брязкіт ґрат (тінь)")
E(96, metal_clank(303) * 0.6, -26, -0.2, "ґрати змикаються")
E(104, whoosh(0.5, 200, 6000, 304, rev=True), -20, 0, "засмоктування перед титром")
E(120, impact(1.2, 305), -10, 0, "ТИТР «РАПОРТ · 2» — удар (KICK)")
E(138, whoosh(0.5, 300, 3000, 306), -24, 0, "перехід на сторінку кодексу")
E(140, paper(0.8, 307), -26, 0, "сторінка кодексу")
E(152, hit_short(308), -18, 0, "плашка «СТ. 407»")
E(236, hit_short(309), -15, -0.1, "цифра 5 падає")
E(270, hit_short(310), -14, 0.1, "цифра 10 падає")
E(282, impact(0.9, 311), -11, 0, "«десяти» — зум-удар (KICK)")
E(300, engine(5.0, 800, 820, 312), -24, -0.2, "двигун на холостих за воротами")
for k, f in enumerate([410, 424]):
    E(f, step(313 + k, 1.0), -24, 0, "крок НАЗАД")
E(450, engine(0.25, 820, 820, 315), -26, -0.1, "двигун (хвіст)")
E(452, door_slam(316), -12, -0.1, "грюкіт дверей машини")
E(462, engine(1.6, 900, 2600, 317), -20, 0, "газ, машина зривається")
E(470, bp(colored(ns(1.3), rng(318), 0.8), 300, 2500) * np.sin(np.pi * np.linspace(0, 1, ns(1.3))), -28, 0, "шини по мокрому")
E(500, engine(0.7, 2200, 1500, 319) * np.linspace(1, 0, ns(0.7)), -32, 0, "машина тане в тумані")
for k, f in enumerate(range(604, 720, 15)):
    E(f, watch_tick(k % 2 == 0), -30 + (2 if 652 <= f else 0), 0.2, "годинник Лисенка тікає")
E(662, pen_scratch(1.5, 320), -22, 0, "олівець: «Рудий — СЗЧ»")
E(724, tinnitus(dur(724, 838)), -30, 0, "дзвін у вухах наростає")
for k, f in enumerate([745, 772, 796, 816, 830]):
    E(f, heartbeat(321 + k), -18 + k * 1.5, 0, "серцебиття")
E(838, thud(326, 55), -10, 0, "тіло об асфальт (KICK)")
E(838, impact(0.7, 327) * 0.5, -18, 0, "удар падіння")
for k, f in enumerate([846, 852, 858, 866, 875, 883]):
    E(f, step(330 + k, 1.2), -24 - k, (-0.3, 0.3)[k % 2], "солдати розступаються")
E(930, paper(0.6, 340), -28, 0, "медпункт: журнал")
E(992, pen_scratch(1.8, 341), -22, 0, "ручка: дата, час, симптоми")
for k, f in enumerate(range(1058, 1076, 3)):
    E(f, key_tap(350 + k), -28, 0, "набір «Хто ти?»")
E(1084, whoosh(0.25, 1500, 6000, 357), -26, 0, "надіслано")
E(1122, vibrate(0.5, 358), -20, 0, "відповідь — вібро (KICK)")
E(1122, ping(), -20, 0, "відповідь — сповіщення")
E(1124, hit_short(359), -17, 0, "«Канцелярія. 21:00. Сам.» удар")
E(1150, ping() * 0.7, -22, 0, "контакт від Олі")
E(1210, ringback(dur(1210, 1262)), -30, 0, "гудки виклику")
E(1262, np.sin(TAU * 900 * tt(0.05)) * np.exp(-tt(0.05) / 0.01), -28, 0, "з'єднання")
for k, f in enumerate([1214, 1290, 1326, 1372, 1430]):
    E(f, check_click(360 + k), -22, 0, "галочка чек-листа")
E(1598, shutter(), -16, 0, "затвор камери — «фото»")
E(1620, whoosh(0.7, 150, 2000, 366), -24, 0, "перехід у темну канцелярію")
E(1622, hit_short(367), -20, 0, "21:00")
for f in [1640, 1668, 1838, 1864, 1886]:
    E(f, pen_click(368 + f % 7), -24, 0.15, "клацання ручки Світлани")
E(1652, paper(0.7, 375), -24, 0, "папка майора")
E(1712, paper(0.5, 376, 1.2), -26, 0, "рапорт з папки")
E(1742, impact(0.8, 377), -12, 0, "«Відмовити» — удар печатки в мінорі (KICK)")
E(1790, hit_short(378), -13, 0, "«Гнатюк» (KICK)")
E(1916, creak(dur(1916, 1936), 379), -20, -0.3, "скрип дверної ручки")
E(1936, door_click(380), -22, -0.3, "клямка")
E(1940, switch_click(), -18, 0.1, "клац вимикача")
E(1946, impact(0.6, 381) * 0.6, -18, 0, "відлуння в чорному")
E(1958, impact(0.8, 382) * 0.5, -20, 0, "кінцева картка")

ROOM = make_ir(0.6, 5, pre=0.008, hf=1.4)
for f, x, db, p, _ in EV:
    x = np.asarray(x, float)
    x = x / (np.max(np.abs(x)) + 1e-9)
    put(x, f, dbg(db + 6), p)
wet = convolve_st(sfx, ROOM)
sfx = sfx + 0.12 * wet
# the cut to black: only the echo hit survives
i, j = ns(at(1945)), ns(at(1946))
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
SECTIONS = [(0, 120, 0.45), (138, 300, 0.7), (300, 510, 0.5), (510, 720, 0.45), (720, 852, 0.75), (852, 930, 0.6),
            (930, 1050, 0.35), (1050, 1205, 0.55), (1205, 1500, 0.42), (1500, 1620, 0.55), (1620, 1712, 0.65),
            (1712, 1830, 0.85), (1830, 1898, 0.7), (1955, 2025, 0.4)]
SECTIONS = [(Wf(a), Wf(b), l) for a, b, l in SECTIONS]
bar = 4 * BEAT
for a, b, lvl in SECTIONS:
    t0, t1 = fr(a), fr(b)
    k = int(t0 / (2 * bar))
    t = t0
    while t < t1 - 0.05:
        rem = 2 * bar - (t % (2 * bar))
        d = min(rem if rem > 0.05 else 2 * bar, t1 - t)
        ch = CHORDS[k % 4]
        if Wf(930) <= a < Wf(1050):
            ch = [53, 57, 60, 65]          # the first warm chord of the series: F major, "someone wrote it down"
        place(m, widen(pad(ch, d + 0.3, mr, 500 + 900 * lvl), mr, 14, 1.0), t, 0.22 * (0.6 + 0.6 * lvl))
        t += d
        k += 1

POCKETS = [(Wf(a), Wf(b)) for a, b in [(108, 120), (826, 838), (1110, 1122), (1730, 1742), (1898, 1955)]]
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

MOTIF = [(0, 74), (1, 77), (2, 76), (3, 74), (5, 69)]
for start in [at(142), at(604), at(1214), at(1960)]:
    for bt, nt in MOTIF:
        place(m, pan(pluck_note(m2f(nt), 0.5, mr), -0.2 + 0.1 * bt), start + bt * BEAT, 0.16)
        place(m, pan(pluck_note(m2f(nt + 12), 0.2, mr, 0.8), 0.3), start + bt * BEAT + 0.012, 0.05)
# hope: a rising major-third figure over the medic's pen
for bt, nt in [(0, 65), (1, 69), (2, 72), (3.5, 77)]:
    place(m, pan(pluck_note(m2f(nt), 0.45, mr), 0.1), at(990) + bt * BEAT * 0.75, 0.14)

for a, b in [(60, 108), (790, 826), (1080, 1110), (1690, 1730), (1850, 1898)]:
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
# the score drops out on "відпустці" and stays out through the door and the black
i, j = ns(at(1898)), ns(at(1902))
m[:, i:j] *= np.linspace(1, 0, j - i) ** 2
m[:, j:ns(at(1955))] = 0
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
