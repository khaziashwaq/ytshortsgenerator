#!/usr/bin/env node
// Runs on GitHub. Uploads approved videos and writes what happened to data/posting.json.
// node tools/post.mjs --list   prints the folders to make first
import fs from 'node:fs';
import { connect, details, status, todo } from './lib/youtube.mjs';

const FILE = 'data/posting.json', plan = JSON.parse(fs.readFileSync(FILE, 'utf8')), jobs = todo(plan.posts);
for (const p of jobs) if (!/^[\w-]+$/.test(p.id)) throw new Error(`"${p.id}" is not a video folder name.`);
if (process.argv.includes('--list')) { console.log(jobs.map((p) => p.id).join(' ')); process.exit(0); }

const save = () => fs.writeFileSync(FILE, `${JSON.stringify(plan, null, 2)}\n`);
const { YT_CLIENT_ID: clientId, YT_CLIENT_SECRET: clientSecret, YT_REFRESH_TOKEN: refreshToken } = process.env;
let yt = null, failed = false;
plan.signIn = 'not set up';
if (clientId && clientSecret && refreshToken) {
  try { yt = await connect({ fetch, clientId, clientSecret, refreshToken, channelId: plan.channelId }); plan.signIn = 'working'; } catch (e) { plan.signIn = e.message; failed = true; }
}
console.log(`sign-in: ${plan.signIn}`); save();

for (const p of jobs) {
  const dir = `videos/${p.id}`;
  try {
    delete p.error;
    const info = details(JSON.parse(fs.readFileSync(`${dir}/story.json`, 'utf8'))), bytes = fs.readFileSync(`${dir}/final.mp4`);
    if (p.state === 'rehearsal') { p.state = 'rehearsed'; p.bytes = bytes.length; } else if (!yt) { p.error = 'Waiting for the YouTube sign-in.'; } else {
      const st = status(p.publishAt, plan.madeForKids), there = await yt.find(info.title); // stops a second copy after a manual upload or a rerun
      if (there) Object.assign(p, { state: 'already on YouTube', videoId: there });
      else { const r = await yt.upload(bytes, info, st); Object.assign(p, { state: st.publishAt ? 'scheduled' : st.privacyStatus === 'private' ? 'uploaded as private' : 'posted', videoId: r.id, ...(r.warning && { warning: r.warning }) }); }
    }
  } catch (e) { p.error = e.message; failed = true; }
  console.log(`${p.id}: ${p.state}${p.error ? `, ${p.error}` : ''}`); save();
}
const sent = plan.posts.filter((p) => p.videoId);
if (yt && sent.length) {
  try { const now = await yt.check(sent.slice(-50).map((p) => p.videoId)); for (const p of sent) if (now[p.videoId]) { p.onYouTube = now[p.videoId]; console.log(`${p.id}: YouTube says ${p.onYouTube}`); } save(); } catch (e) { console.log(e.message); failed = true; }
}
process.exitCode = failed ? 1 : 0;
