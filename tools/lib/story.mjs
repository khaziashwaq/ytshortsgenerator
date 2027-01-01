// Rules every story must pass before anything is made. See RESEARCH.md section 3.
export const SHAPES = {
  mystery: 'Something looks wrong or impossible. The hidden reason turns it around.',
  'bad-build': 'Build it badly; each failure adds one real safety feature.',
  rival: 'Otto does something that looks stupid; the "perfect" rival fails because of it.',
  'hidden-hero': 'Follow one tiny part and what happens without it.',
  timeline: 'The same few seconds, moment by moment, with the clock on screen.',
  myth: 'Everyone believes X. Test it. It fails for an interesting reason.',
};
const WORDS = [60, 175], FIRST_LINE = 14;
const words = (s) => (s.match(/[\p{L}\p{N}][\p{L}\p{N}'’-]*/gu) ?? []);
const opening = (s) => words(s ?? '').slice(0, 2).join(' ').toLowerCase();

/** @returns {string[]} problems, empty when the story may be made */
export function checkStory(story, history) {
  const out = [];
  const prev = history.at(-1);
  if (!story.title || story.title.length >= 60) out.push('Title must be under 60 characters.');
  if (history.some((h) => h.title?.toLowerCase() === story.title?.toLowerCase())) out.push('This title was already used.');
  if (!SHAPES[story.shape]) out.push(`Unknown shape "${story.shape}". Use one of: ${Object.keys(SHAPES).join(', ')}.`);
  for (const [key, label] of [['shape', 'shape'], ['titlePattern', 'title pattern'], ['ending', 'ending']]) {
    if (!story[key]) out.push(`Missing ${label}.`);
    else if (prev?.[key] === story[key]) out.push(`Same ${label} ("${story[key]}") as the previous video.`);
  }
  const lines = story.lines ?? [];
  if (prev && opening(prev.opening) === opening(lines[0]?.say)) out.push('Same opening words as the previous video.');
  if (words(lines[0]?.say ?? '').length > FIRST_LINE) out.push(`The first line must be ${FIRST_LINE} words or fewer.`);
  lines.forEach((l, i) => {
    if (!words(l.say ?? '').length) out.push(`Line ${i + 1} has no words.`);
    if (!l.shots?.length) out.push(`Line ${i + 1} has no shot.`);
  });
  const n = lines.reduce((sum, l) => sum + words(l.say ?? '').length, 0);
  if (n < WORDS[0] || n > WORDS[1]) out.push(`${n} words. Aim for ${WORDS[0]}-${WORDS[1]}.`);
  const hosts = new Set();
  for (const s of story.sources ?? []) {
    try { hosts.add(new URL(s.url).hostname.replace(/^www\./, '')); } catch { out.push(`"${s.url}" is not a valid link.`); }
  }
  if (hosts.size < 2) out.push('Needs sources from at least two different sites.');
  return out;
}
