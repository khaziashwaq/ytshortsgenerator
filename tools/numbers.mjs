#!/usr/bin/env node
// npm run numbers            shows the saved numbers
// node tools/numbers.mjs --read   (on GitHub) reads them from YouTube and saves them
import fs from 'node:fs';
import { connect } from './lib/youtube.mjs';
import { record, table } from './lib/numbers.mjs';

const FILE = 'data/numbers.json', saved = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : null;
if (process.argv.includes('--read')) {
  const { YT_CLIENT_ID: clientId, YT_CLIENT_SECRET: clientSecret, YT_REFRESH_TOKEN: refreshToken } = process.env, { channelId } = JSON.parse(fs.readFileSync('data/posting.json', 'utf8'));
  const yt = await connect({ fetch, clientId, clientSecret, refreshToken, channelId }), next = record(saved, await yt.numbers(), new Date().toISOString());
  fs.writeFileSync(FILE, `${JSON.stringify(next, null, 1)}\n`); console.log(table(next));
} else console.log(saved ? table(saved) : 'No numbers saved yet.');
