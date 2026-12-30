"""Speak each story line with Kokoro and record when every word is said."""
import json, os, re, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
from pocketsphinx import Decoder

GAP = 0.16  # seconds between lines
story_path, out = sys.argv[1], sys.argv[2]
story = json.load(open(story_path))
cache = os.path.expanduser("~/.cache/hyperframes/tts")
tts = Kokoro(f"{cache}/models/kokoro-v1.0.onnx", f"{cache}/voices/voices-v1.0.bin")
voice, speed = story.get("voice", "bm_george"), story.get("speed", 1.25)


def trim(a, sr, pad=0.03):
    loud = np.flatnonzero(np.abs(a) > 0.012)
    if not len(loud):
        sys.exit("The voice came out silent.")
    p = int(pad * sr)
    return a[max(0, loud[0] - p): loud[-1] + p]


def time_words(text, start, end):
    """Share a line's time by word length, with extra for punctuation pauses."""
    ws = text.split()
    cost = [len(re.sub(r"\W", "", w)) + 2 + (3 if w[-1] in ",;:" else 5 if w[-1] in ".?!" else 0) for w in ws]
    cost[-1] = max(1, cost[-1] - 5)
    k, t, res = (end - start) / sum(cost), start, []
    for w, c in zip(ws, cost):
        res.append({"w": w, "start": round(t, 3), "end": round(t + c * k, 3)})
        t += c * k
    return res


aligner = Decoder(lm=None, samprate=16000, loglevel="FATAL")


def align_words(text, spoken, audio, sr, start, end):
    """Find when each word is really said. Returns None if the line cannot be matched."""
    if spoken != text:
        return None
    ws = text.split()
    parts = [[p for p in (re.sub(r"[^a-z']", "", q) for q in w.lower().split("-")) if p] for w in ws]
    if not all(parts) or any(aligner.lookup_word(p) is None for w in parts for p in w):
        return None
    n = int(len(audio) * 16000 / sr)
    x = np.interp(np.arange(n) * sr / 16000, np.arange(len(audio)), audio)
    aligner.set_align_text(" ".join(p for w in parts for p in w))
    aligner.start_utt(); aligner.process_raw((x / np.abs(x).max() * 28000).astype(np.int16).tobytes(), full_utt=True); aligner.end_utt()
    if aligner.hyp() is None:
        return None
    hits = [s.start_frame / 100 for s in aligner.seg() if s.word[0] not in "<["]
    if len(hits) != sum(map(len, parts)):
        return None
    starts, i = [], 0
    for w in parts:
        starts.append(start + hits[i]); i += len(w)
    return [{"w": w, "start": round(a, 3), "end": round(b, 3)} for w, a, b in zip(ws, starts, starts[1:] + [end])]


parts, lines, t, sr, measured = [], [], 0.0, 24000, 0
for line in story["lines"]:
    audio, sr = tts.create(line.get("speak", line["say"]), voice=voice, speed=line.get("speed", speed), lang="en-gb")
    audio = trim(audio, sr)
    dur, gap = len(audio) / sr, line.get("gap", GAP)
    words = align_words(line["say"], line.get("speak", line["say"]), audio, sr, t, t + dur)
    measured += words is not None
    lines.append({"start": round(t, 3), "end": round(t + dur, 3), "words": words or time_words(line["say"], t, t + dur)})
    parts += [audio, np.zeros(int(gap * sr), np.float32)]
    t += dur + int(gap * sr) / sr
tail = story.get("tail", 0.5)
parts.append(np.zeros(int(tail * sr), np.float32))
sf.write(f"{out}/voice.wav", np.concatenate(parts), sr)
json.dump({"duration": round(t + tail, 3), "lines": lines}, open(f"{out}/timing.json", "w"))
print(f"voice: {t + tail:.1f}s, word times measured on {measured} of {len(lines)} lines")
