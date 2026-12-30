// Turns story + timing + shots into one seekable timeline. Every frame is a pure function of time.
import gsap from 'gsap';
import { clamp, pop } from './stage.js';

const plain = (s) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** When a cue happens: a word in the line ("spring"), or seconds after the line starts. */
export function cueTime(at, line) {
  if (at === undefined) return line.start;
  if (typeof at === 'number') return line.start + at;
  const w = line.words.find((x) => plain(x.w) === plain(at));
  if (!w) throw new Error(`The word "${at}" is not in the line "${line.words.map((x) => x.w).join(' ')}"`);
  return w.start;
}

/** Flat list of { name, start, end, line } covering the whole video with no gaps. */
export function planShots(story, timing) {
  const cuts = story.lines.flatMap((l, i) => l.shots.map((s, j) => {
    const [name, at] = [].concat(s), line = timing.lines[i];
    return { name, line, start: at === undefined ? line.start + (line.end - line.start) * (j / l.shots.length) : cueTime(at, line) };
  }));
  cuts.forEach((c, i) => { if (i && c.start <= cuts[i - 1].start) throw new Error(`Shot "${c.name}" starts before the shot ahead of it.`); });
  cuts[0].start = 0;
  return cuts.map((c, i) => ({ ...c, end: cuts[i + 1]?.start ?? timing.duration }));
}

export function play({ story, timing, shots, reset, stage }) {
  const plan = planShots(story, timing);
  const missing = [...new Set(plan.map((p) => p.name).filter((n) => !shots[n]))];
  if (missing.length) throw new Error(`Shots named in the story but missing from the scene: ${missing.join(', ')}`);
  const words = timing.lines.flatMap((l, i) => l.words.map((w) => ({ ...w, key: (story.lines[i].key ?? []).some((k) => plain(k) === plain(w.w)) })));
  const calls = story.lines.flatMap((l, i) => (l.call ? [].concat(l.call) : []).map((c) => {
    const start = cueTime(c.at, timing.lines[i]); const shot = plan.find((s) => start < s.end); return { ...c, start, end: Math.min(start + (c.for ?? 1.5), shot.end) }; // never spills into the next shot
  }));
  const cap = document.getElementById('cap'), call = document.getElementById('call');

  function draw(T) {
    const now = clamp(T, 0, timing.duration - 1e-3);
    const p = plan.find((s) => now >= s.start && now < s.end);
    reset();
    const t = now - p.start, d = p.end - p.start;
    shots[p.name]({ t, d, u: clamp(t / d), T: now, at: (w) => cueTime(w, p.line) - p.start });
    stage.render();
    const w = words.findLast((x) => x.start <= now + 0.03);
    const show = w && now < w.end + 0.25;
    cap.textContent = show ? w.w.replace(/[.,;:]+$/, '') : '';
    if (show) { cap.className = w.key ? 'key' : ''; cap.style.transform = `scale(${0.86 + 0.14 * pop(now, w.start - 0.03, 0.12)})`; }
    const c = calls.findLast((x) => now >= x.start && now < x.end);
    call.textContent = c?.text ?? '';
    if (c) { call.className = c.color ?? 'yellow'; call.style.top = `${c.y ?? 20}%`; call.style.transform = `rotate(${c.tilt ?? (c.color === 'red' ? -4 : 0)}deg) scale(${pop(now, c.start, 0.2)})`; }
  }
  // Drawing hangs off a setter, not onUpdate, because seek() skips callbacks unless told otherwise.
  let time = 0;
  const clock = { get t() { return time; }, set t(v) { time = v; draw(v); } }, tl = gsap.timeline({ paused: true });
  tl.to(clock, { t: timing.duration, duration: timing.duration, ease: 'none' });
  (window.__timelines ??= {}).main = tl;
  draw(0);
}
