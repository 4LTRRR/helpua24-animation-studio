# [ep.3 copy of ep2_voice.py] Place the author's voice track (one continuous take) into the ep2 picture: split at the quietest points before each
# line's first word, put each line at its planned LINES window (pushed later if the previous line still runs), write
# voice.wav and lines_voice.json (frame of every caption word) for src/videos/raport/ep3.ts.
# Usage: python3 ep3_voice.py WORKDIR   (WORKDIR has voice48.raw f32 48 kHz mono, voice16.raw, words.json)
import json, sys, os
import numpy as np
from dsp import write_wav, fades
D = sys.argv[1]
W = [w for w in json.load(open(os.path.join(D, "words.json"))) if w[2] not in ("—", "-", "–")]
x16 = np.fromfile(os.path.join(D, "voice16.raw"), np.float32)
x = np.fromfile(os.path.join(D, "voice48.raw"), np.float32).astype(float)
SR = 48000
LEAD = 4 / 30   # voice leads the planned window (and the cut) by 4 frames
WIN = [(6, 98), (172, 205), (240, 282), (294, 318), (380, 468), (489, 624), (633, 744), (753, 828), (852, 912), (1030, 1006),
       (1026, 1134), (1143, 1248), (1395, 1420), (1455, 1440), (1458, 1500), (1518, 1584), (1596, 1710), (1722, 1746),
       (1755, 1812), (1827, 1950)]
TEXT = ["Підпис був його. Але того дня його не було в частині.", "Світлано Петрівно. Чому ви ще тут?", "Звіт… доробляю.", "Папку.",
        "Папку він забрав. Але фото вже було в телефоні.", "Якщо підпис не його — це вже може бути службове підроблення. Окрема стаття.",
        "Тільки факти. Копії. Скарга — вищому командиру. Без погроз.", "А в обід із відпустки повернувся капітан.", "Це не мій підпис.",
        "Лисенко. До мене. Зараз.", "Людей нема, капітане! Усіх на ВЛК — хто воюватиме?", "Придатний він чи ні — вирішують лікарі. Не ти. І не я.",
        "Цього разу рапорт зареєстрували. З номером.", "Мені сказали їх не реєструвати. Пробачте.", "Дякую, що не змовчали.",
        "Добре, що ви не стали чекати.", "За скаргою призначили перевірку. Чим вона закінчиться — поки невідомо.", "Ти як?",
        "Тепер — справді нормально.", "Андрюхо… це я. Я хочу повернутися. Мені страшно."]
# (WIN b only sets the breath kept before the next line.)
# (take-specific: line 2 waits for the title stamp; a beat after "підпис"; line 13 waits for the stamp hit; a breath after the HUD number)
# line starts in the take: the first recognised word of each line, matched in order by its first letters
norm = lambda z: "".join(ch for ch in z.lower() if ch.isalpha())
STARTS, k = [], 0
for li, tx in enumerate(TEXT):
    key = norm(tx.split()[0])[:3]
    while k < len(W) and not norm(W[k][2]).startswith(key):
        k += 1
    STARTS.append(W[k][0] if k < len(W) else (STARTS[-1] + 1.0 if STARTS else 0.0)); k += 1
STARTS[0] = 0.0
# per-take overrides: starts.json (first-word time of every line), text19 (what the take actually says)
if os.path.exists(os.path.join(D, "starts.json")):
    STARTS = json.load(open(os.path.join(D, "starts.json")))
if os.path.exists(os.path.join(D, "texts.json")):
    TEXT = json.load(open(os.path.join(D, "texts.json")))
rms = lambda t: np.sqrt(np.mean(x16[int(t * 16000):int(t * 16000) + 160] ** 2) + 1e-12)
def cut(t):
    c = np.arange(max(0, t - 0.4), t + 0.03, 0.005)
    return float(c[np.argmin([rms(v) for v in c])])
cuts = [0.0] + [cut(s) for s in STARTS[1:]] + [len(x) / SR]
peak = np.abs(x).max()
N = int(80 * SR)   # generous: the mix script crops/pads to the picture length
out = np.zeros(N)
MAXGAP = 0.25          # pauses inside a line longer than this are shortened to it
ANCHOR = {}


def chunks(a, b):
    """speech chunks [(s0, s1)] inside [a, b): -40 dB envelope, splits at pauses > 0.3 s"""
    seg = x[int(a * SR):int(b * SR)]
    env = np.convolve(np.abs(seg), np.ones(480) / 480, "same") > peak * 0.01
    idx = np.where(env)[0]
    out_, st_ = [], idx[0]
    for p0, p1 in zip(idx[:-1], idx[1:]):
        if (p1 - p0) / SR > 0.3:
            out_.append((a + st_ / SR, a + p0 / SR)); st_ = p1
    out_.append((a + st_ / SR, a + idx[-1] / SR))
    return out_


lines, prev_end = [], 0.0
for i in range(len(WIN)):
    a, b = cuts[i], cuts[i + 1]
    ch = chunks(a, b)
    ws = [w for w in W if a - 0.05 <= w[0] < b - 0.05]
    tok = [z for z in TEXT[i].split() if z != "—"]
    # source time -> output time, chunk by chunk
    gap = 0.0 if i == 0 else min(0.6, max(0.05, 0.6 * (WIN[i][0] - WIN[i - 1][1]) / 30))   # keep part of the planned breath
    t = max(0.0, WIN[i][0] / 30 - LEAD, prev_end + gap)
    maps = []
    for j, (c0, c1) in enumerate(ch):
        if j:
            t += min(c0 - ch[j - 1][1], MAXGAP)
        anc = ANCHOR.get(i, {})
        for w in ws:   # anchored word starting in this chunk pulls the chunk to its frame
            if w[2] in anc and c0 - 0.1 <= w[0] <= c1:
                t = max(t, anc[w[2]] / 30 - LEAD - (w[0] - c0))
        maps.append((c0, c1, t))
        p0, p1 = max(a, c0 - 0.06), min(b, c1 + 0.12)
        clip = fades(x[int(p0 * SR):int(p1 * SR)], 0.01, 0.04)
        k = int((t - (c0 - p0)) * SR)
        if k < 0:
            clip, k = clip[-k:], 0
        out[k:k + len(clip)] += clip
        t += c1 - c0
    prev_end = t
    def o(v):
        for c0, c1, tt in maps:
            if v <= c1 + 0.05:
                return tt + max(0.0, v - c0)
        return maps[-1][2] + v - maps[-1][0]
    fr = lambda v: round(o(v) * 30)
    s0, s1 = ch[0][0], ch[-1][1]
    if len(ws) == len(tok):
        wf = [max(fr(s0), fr(w[0])) for w in ws]
    else:   # recogniser merged/split words: spread tokens over the spoken span by length
        L = [len(z) + 2 for z in tok]
        wf = [round(fr(s0) + c * (fr(s1) - fr(s0))) for c in np.cumsum([0] + L[:-1]) / sum(L)]
    lines.append(dict(a=fr(s0), b=fr(s1), w=wf, text=TEXT[i], heard=[[fr(w[0]), w[2]] for w in ws]))
write_wav(os.path.join(D, "voice.wav"), np.stack([out, out]))
json.dump(lines, open(os.path.join(D, "lines_voice.json"), "w"), ensure_ascii=False)
for l in lines:
    print(l["a"], l["b"], l["w"], l["text"], " | ", " ".join(f"{f}:{w}" for f, w in l["heard"]))
