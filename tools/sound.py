"""Make every sound effect and the music bed from scratch, then mix them under the voice."""
import json, re, subprocess, sys
import numpy as np, soundfile as sf

SR = 48000
story, timing, out = json.load(open(sys.argv[1])), json.load(open(f"{sys.argv[2]}/timing.json")), sys.argv[2]
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d * SR)) / SR
noise = lambda d: rng.uniform(-1, 1, int(d * SR))


def band(x, lo, hi):
    f = np.fft.rfft(x); q = np.fft.rfftfreq(len(x), 1 / SR)
    f *= 1 / (1 + (lo / np.maximum(q, 1)) ** 6) / (1 + (q / hi) ** 6)
    return np.fft.irfft(f, len(x))


def tone(f0, f1, d, k=1.0):
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** k
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def env(x, a=0.005, p=4.0):
    t = np.linspace(0, 1, len(x)); return x * np.minimum(1, np.arange(len(x)) / (a * SR)) * np.exp(-p * t) * np.minimum(1, (1 - t) * 40)


def add(*xs):
    y = np.zeros(max(len(x) for x in xs))
    for x in xs: y[: len(x)] += x
    return y


def later(x, s): return np.concatenate([np.zeros(int(s * SR)), x])


def whoosh(d=0.35):
    n = noise(d); w = np.sin(np.pi * np.linspace(0, 1, len(n)) ** 0.7) ** 2
    return band(n, 500, 3500) * w * 1.4


FX = {
    "whoosh": whoosh,
    "hiss": lambda: env(band(noise(1.1), 2500, 11000), 0.01, 2.2) * 0.9,
    "puff": lambda: env(band(noise(0.45), 1200, 7000), 0.004, 5) * 1.0,
    "thud": lambda: add(env(tone(130, 42, 0.4, 0.5), 0.002, 6) * 1.3, env(band(noise(0.12), 200, 2500), 0.001, 6)),
    "clunk": lambda: add(env(tone(210, 90, 0.22, 0.5), 0.001, 7), env(tone(1370, 1330, 0.18), 0.001, 9) * 0.3, env(band(noise(0.06), 800, 5000), 0.001, 5)),
    "crash": lambda: add(env(band(noise(1.1), 150, 7000), 0.001, 5) * 1.5, env(tone(100, 34, 0.7, 0.5), 0.002, 5) * 1.3, *[later(env(tone(f, f * 0.98, 0.3), 0.001, 8) * 0.22, s) for f, s in [(2100, .08), (2900, .19), (1700, .3), (3400, .41)]]),
    "screech": lambda: env(add(tone(1500, 850, 1.0), 0.6 * tone(2280, 1290, 1.0), 0.35 * tone(3100, 1700, 1.0)) * (0.65 + 0.35 * np.sin(2 * np.pi * 47 * T(1.0))), 0.03, 1.8) * 0.45,
    "pop": lambda: env(tone(380, 1150, 0.09), 0.002, 4) * 0.7,
    "bang": lambda: add(env(band(noise(0.25), 300, 9000), 0.0005, 9) * 1.8, env(tone(260, 70, 0.2, 0.5), 0.001, 7)),
    "snap": lambda: add(env(band(noise(0.07), 1200, 9000), 0.0004, 7) * 1.7, env(tone(620, 300, 0.1), 0.001, 7) * 0.7),
    "boing": lambda: env(np.sin(2 * np.pi * np.cumsum(190 + 90 * np.sin(2 * np.pi * 13 * T(0.75)) * np.exp(-3 * T(0.75))) / SR), 0.003, 4) * 0.8,
    "chime": lambda: add(*[later(env(tone(f, f, 0.8), 0.002, 6) * 0.3, i * 0.055) for i, f in enumerate([1047, 1319, 1568, 2093])]),
    "buzzer": lambda: np.concatenate([np.sign(np.sin(2 * np.pi * 440 * T(0.13))) * 0.22, np.zeros(int(0.07 * SR))] * 4),
    "rumble": lambda: env(band(noise(1.8), 35, 170), 0.1, 1.2) * 3.2,
    "creak": lambda: env(np.sign(np.sin(2 * np.pi * np.cumsum(60 + 45 * np.sin(2 * np.pi * 2.1 * T(0.7))) / SR)) * 0.4 + 0.0, 0.05, 1.5) * 0.4,
    "click": lambda: add(env(band(noise(0.05), 1500, 9000), 0.0004, 7) * 1.5, later(add(env(tone(900, 420, 0.07), 0.0005, 6), env(band(noise(0.05), 900, 7000), 0.0004, 7)), 0.045)),
    "gush": lambda: env(band(noise(1.5), 250, 2600) * (0.8 + 0.2 * np.sin(2 * np.pi * 9 * T(1.5))), 0.03, 1.3) * 0.9,
    "splat": lambda: add(env(band(noise(0.3), 250, 3200), 0.001, 6) * 1.2, env(tone(320, 90, 0.16, 0.5), 0.001, 6) * 0.7),
    "slurp": lambda: env(band(noise(0.7), 700, 3000) * (0.55 + 0.45 * np.sin(2 * np.pi * 21 * T(0.7))), 0.05, 1.5) * 1.1,
    "flush": lambda: env(band(noise(2.6), 180, 2200) * (0.75 + 0.25 * np.sin(2 * np.pi * (5 * T(2.6) + 2 * T(2.6) ** 2))), 0.12, 1.4) * 1.0,
    "gurgle": lambda: add(*[later(env(tone(150 + 60 * (i % 3), 330 + 70 * (i % 4), 0.1), 0.004, 4) * (0.5 + 0.1 * (i % 3)), 0.085 * i + 0.02 * (i % 2)) for i in range(9)]),
    "burp": lambda: env(band(np.sign(np.sin(2 * np.pi * np.cumsum(98 - 30 * T(0.75) / 0.75 + 9 * np.sin(2 * np.pi * 17 * T(0.75))) / SR)), 90, 1100) * (0.7 + 0.3 * np.sin(2 * np.pi * 23 * T(0.75))), 0.03, 1.6) * 0.75,
    "tick": lambda: env(tone(1900, 1700, 0.04), 0.0005, 6) * 0.5,
}


def pluck(f, d=0.42):
    t = T(d); return sum(np.sin(2 * np.pi * f * n * t) * np.exp(-t * (7 + 4 * n)) / n ** 1.4 for n in range(1, 7)) * np.minimum(1, t / 0.003)


def music(total, seed, bpm=126):
    """Sneaky plucked loop. The seed changes key, chords and pattern so videos do not share a tune."""
    r = np.random.default_rng(seed); step = 60 / bpm / 2; y = np.zeros(int((total + 2) * SR))
    root = 45 + int(r.integers(0, 7)); chords = [[0, 0, 5, 7], [0, 3, 5, 0], [0, 8, 5, 7], [0, 10, 8, 7]][r.integers(0, 4)]
    pattern = r.permutation([0, 3, 7, 12, 7, 3, 10, 12]); hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    def put(x, s, g):
        i = int(s * SR); x = x[: max(0, len(y) - i)]; y[i: i + len(x)] += x * g
    for i in range(int(total / step) + 1):
        c = chords[(i // 8) % 4]; s = i * step + (0.018 if i & 1 else 0)
        if i % 4 == 0: put(pluck(hz(root + c - 12), 0.6), s, 0.6)
        if i % 4 == 2: put(pluck(hz(root + c - 5), 0.4), s, 0.32)
        if i % 8 not in (3, 6): put(pluck(hz(root + 12 + c + int(pattern[i % 8]))), s, 0.2)
        if i & 1: put(env(band(noise(0.05), 5000, 14000), 0.001, 6), s, 0.09)
    return y[: int(total * SR)]


def cue(at, line):
    if at is None: return line["start"]
    if isinstance(at, (int, float)): return line["start"] + at
    key = lambda s: re.sub(r"\W", "", s.lower())
    for w in line["words"]:
        if key(w["w"]) == key(at): return w["start"]
    sys.exit(f'Sound cue word "{at}" is not in the line.')


total = timing["duration"]; N = int(total * SR)
v, vsr = sf.read(f"{out}/voice.wav"); v = np.interp(np.arange(N) / SR, np.arange(len(v)) / vsr, v); v /= np.abs(v).max()
fx = np.zeros(N)
hits = 0
for s, line in zip(story["lines"], timing["lines"]):
    cues = [{"name": n} if isinstance(n, str) else n for n in s.get("sfx", [])]
    cues += [{"name": "whoosh", "at": x[1] if isinstance(x, list) else None, "gain": 0.35} for x in s["shots"]]
    cues += [{"name": "pop", "at": c.get("at"), "gain": 0.6} for c in ([s["call"]] if isinstance(s.get("call"), dict) else s.get("call", []))]
    for c in cues:
        if c["name"] not in FX: sys.exit(f'Unknown sound "{c["name"]}". Use one of: {", ".join(sorted(FX))}.')
        x = FX[c["name"]]() * c.get("gain", 1) * 0.5; i = int(max(0, cue(c.get("at"), line)) * SR); x = x[: max(0, N - i)]; fx[i: i + len(x)] += x; hits += 1
bed = music(total, sum(map(ord, story["title"])))
loud = np.sqrt(np.convolve(v ** 2, np.ones(4800) / 4800, "same")); duck = 1 - 0.45 * np.minimum(1, loud / 0.08)
bed = bed / np.abs(bed).max() * 0.17 * duck
for q in story.get("quiet", []):  # [line number, word] where the music drops out for a beat
    i = int(cue(q[1], timing["lines"][q[0] - 1]) * SR); bed[i: i + int(q[2] * SR)] *= 0.05
sf.write(f"{out}/premix.wav", np.tanh(v * 0.72 + fx * 0.62 + bed), SR)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{out}/premix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-ac", "2", f"{out}/mix.wav"], check=True)
print(f"sound: {hits} effects")
