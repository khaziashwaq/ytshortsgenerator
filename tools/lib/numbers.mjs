// Keeps one snapshot a day, so Shorts can be compared at the same age.
const DAY = 864e5;

/** Adds today's numbers to the saved ones. A second reading on the same UTC day replaces the first. */
export function record(saved, now, at) {
  const out = structuredClone(saved ?? { channel: [], videos: {} }), put = (list, x) => { if (list.at(-1)?.at.slice(0, 10) === at.slice(0, 10)) list.pop(); list.push({ at, ...x }); };
  put(out.channel, { subscribers: now.subscribers, views: now.views });
  for (const { id, title, publishedAt, views, likes } of now.videos) { const v = (out.videos[id] ??= { snaps: [] }); Object.assign(v, { title, publishedAt }); put(v.snaps, { views, likes }); }
  return out;
}

/** Views at an age in days, estimated between two readings at most 2 days apart. Null when there is no such pair. */
export function viewsAt(video, days) {
  const t0 = Date.parse(video.publishedAt), pts = [{ d: 0, v: 0 }, ...video.snaps.map((s) => ({ d: (Date.parse(s.at) - t0) / DAY, v: s.views }))];
  for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (a.d <= days && b.d >= days && b.d - a.d <= 2) return Math.round(a.v + ((b.v - a.v) * (days - a.d)) / (b.d - a.d || 1)); }
  return null;
}

export function table(saved) {
  const c = saved.channel.at(-1), p = saved.channel.at(-2), diff = (a, b) => (b == null || a == null ? '' : ` (${a >= b ? '+' : ''}${a - b} since ${p.at.slice(0, 10)})`), cell = (x) => String(x ?? '-').padStart(7);
  const rows = Object.values(saved.videos).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).map((v) => { const s = v.snaps.at(-1); return `${cell(s.views)}${cell(s.likes)}${cell(viewsAt(v, 1))}${cell(viewsAt(v, 7))}${cell(((Date.parse(s.at) - Date.parse(v.publishedAt)) / DAY).toFixed(1))}  ${v.title}`; });
  return [`Read ${c.at}`, `Subscribers ${c.subscribers ?? 'hidden'}${diff(c.subscribers, p?.subscribers)}, channel views ${c.views}${diff(c.views, p?.views)}`, `${['views', 'likes', 'day 1', 'day 7', 'age'].map(cell).join('')}  title`, ...rows].join('\n');
}
