# Place the author's voice track (one continuous take) into the ep1 picture: split at the quietest points before each
# line's first word, put each line at its planned LINES window (pushed later if the previous line still runs), write
# voice.wav and lines_voice.json (frame of every caption word) for src/videos/raport/ep1.ts.
# Usage: python3 ep1_voice.py WORKDIR   (WORKDIR has voice48.raw f32 48 kHz mono, voice16.raw, words.json)
import json, sys, os
import numpy as np
from dsp import write_wav, fades
D = sys.argv[1]
W = [w for w in json.load(open(os.path.join(D, "words.json"))) if w[2] not in ("—", "-", "–")]
x16 = np.fromfile(os.path.join(D, "voice16.raw"), np.float32)
x = np.fromfile(os.path.join(D, "voice48.raw"), np.float32).astype(float)
SR = 48000
LEAD = 4 / 30   # voice leads the planned window (and the cut) by 4 frames
STARTS = [0.0, 2.02, 3.16, 6.06, 9.8, 13.36, 15.16, 18.26, 21.34, 23.28, 25.1, 28.26, 29.24, 31.02, 32.12, 34.38, 36.38, 38.12, 41.66, 43.86, 48.28]
WIN = [(3, 45), (50, 76), (100, 175), (185, 305), (318, 430), (440, 500), (532, 640), (650, 745), (765, 860), (846, 940), (912, 1045), (1055, 1085), (1092, 1142), (1152, 1180), (1190, 1245), (1252, 1300), (1310, 1375), (1385, 1465), (1480, 1555), (1565, 1675), (1690, 1762)]
TEXT = ["Ковалю, твого рапорту немає.", "Як — немає?", "Тижнем раніше. Військова частина. Ніч.", "Сержант Андрій Коваль. Три місяці тому — контузія.", "Відтоді — дзвін у вухах. І біль, від якого темніє в очах.", "На посту він знепритомнів.", "Тобі потрібне обстеження. Пиши рапорт на ВЛК.", "Він написав рапорт. І сам відніс у канцелярію.", "Залиш. Потім зареєструю.", "Вхідного номера йому так і не дали.", "Він чекав. День. Три. Тиждень.", "Ти як там?", "Нормально. Усе вирішується.", "Він збрехав.", "Я вам його особисто віддавав!", "У журналі порожньо, Ковалю.", "Але в нього було фото рапорту.", "Без номера. Без відмітки про прийняття.", "Немає рапорту — немає питання.", "Є машина. Уночі — і додому. Багато хто так робить.", "Тієї ночі він узяв рюкзак."]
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
N = int(1965 / 30 * SR)
out = np.zeros(N)
MAXGAP = 0.25          # pauses inside a line longer than this are shortened to it
ANCHOR = {10: {"День.": 945, "Три.": 980, "Тиждень.": 1015}}   # line index -> word -> picture frame (counters)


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
for i in range(21):
    a, b = cuts[i], cuts[i + 1]
    ch = chunks(a, b)
    ws = [w for w in W if a - 0.05 <= w[0] < b - 0.05]
    tok = [z for z in TEXT[i].split() if z != "—"]
    # source time -> output time, chunk by chunk
    t = max(0.0, WIN[i][0] / 30 - LEAD, prev_end + 0.05)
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
    lines.append(dict(a=fr(s0), b=fr(s1), w=wf, text=TEXT[i]))
write_wav(os.path.join(D, "voice.wav"), np.stack([out, out]))
json.dump(lines, open(os.path.join(D, "lines_voice.json"), "w"), ensure_ascii=False)
for l in lines:
    print(l["a"], l["b"], l["w"], l["text"])
