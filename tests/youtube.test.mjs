import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { connect, details, status, todo } from '../tools/lib/youtube.mjs';

const now = Date.parse('2027-01-02T00:00:00Z');
function fake({ channel = 'ME', titles = ['Old One'], tokenOk = true } = {}) {
  const calls = [], reply = (body, ok = true, headers = {}) => ({ ok, status: ok ? 200 : 400, json: async () => body, headers: new Headers(headers) });
  return { calls, fetch: async (url, init = {}) => {
    calls.push({ url: String(url), init });
    if (url.includes('/token')) return tokenOk ? reply({ access_token: 'A' }) : reply({ error: 'invalid_grant', error_description: 'Token has been expired or revoked.' }, false);
    if (url.includes('channels?part=statistics')) return reply({ items: [{ statistics: { subscriberCount: '9', viewCount: '61', hiddenSubscriberCount: false } }] });
    if (url.includes('playlistItems?part=contentDetails')) return reply({ items: [{ contentDetails: { videoId: 'a' } }, { contentDetails: { videoId: 'b' } }] });
    if (url.includes('videos?part=snippet,status,statistics')) return reply({ items: [{ id: 'a', snippet: { title: 'A', publishedAt: '2027-01-01T00:00:00Z' }, status: { privacyStatus: 'public' }, statistics: { viewCount: '45' } }, { id: 'b', snippet: { title: 'B', publishedAt: '2027-01-01T00:00:00Z' }, status: { privacyStatus: 'private' }, statistics: {} }] });
    if (url.includes('/channels')) return reply({ items: [{ id: channel, contentDetails: { relatedPlaylists: { uploads: 'UP' } } }] });
    if (url.includes('playlistItems')) { const second = url.includes('pageToken=2'); return reply({ items: (second ? titles.slice(1) : titles.slice(0, 1)).map((title, i) => ({ snippet: { title, resourceId: { videoId: `v${i}${second ? 'b' : 'a'}` } } })), nextPageToken: !second && titles.length > 1 ? '2' : undefined }); }
    if (url.includes('v3/videos?part=status&')) return reply({ items: [{ id: 'a', status: { privacyStatus: 'private', uploadStatus: 'processed' } }] });
    if (url.includes('uploadType')) return reply({}, true, { location: 'https://up.example/session' });
    if (url.includes('up.example')) return reply({ id: 'NEW', status: { privacyStatus: JSON.parse(calls.find((c) => c.url.includes('uploadType')).init.body).status.privacyStatus } });
    throw new Error(url);
  } };
}
const open = (f) => connect({ fetch: f.fetch, clientId: 'c', clientSecret: 's', refreshToken: 'r', channelId: 'ME' });

test('every video folder has a title YouTube accepts, and no description', () => {
  for (const id of fs.readdirSync('videos')) assert.equal(details(JSON.parse(fs.readFileSync(`videos/${id}/story.json`, 'utf8'))).description, '');
});
test('a bad title is refused', () => assert.throws(() => details({ title: 'a < b' }), /title/));
test('reports what YouTube says, and missing videos', async () => assert.deepEqual(await (await open(fake())).check(['a', 'b']), { a: 'private, processed', b: 'not found' }));
test('reads the numbers of public videos only', async () => assert.deepEqual(await (await open(fake())).numbers(), { subscribers: 9, views: 61, videos: [{ id: 'a', title: 'A', publishedAt: '2027-01-01T00:00:00Z', views: 45, likes: 0 }] }));
test('only approved and rehearsal posts are picked up', () => assert.deepEqual(todo(['approved', 'posted', 'scheduled', 'rehearsal', 'rehearsed', undefined].map((state) => ({ state }))).map((p) => p.state), ['approved', 'rehearsal']));
test('a future time is scheduled, a past one goes public', () => {
  assert.deepEqual(status('2027-01-02T16:00:00Z', false, now), { selfDeclaredMadeForKids: false, privacyStatus: 'private', publishAt: '2027-01-02T16:00:00.000Z' });
  assert.equal(status('2027-01-01T16:00:00Z', false, now).privacyStatus, 'public');
});
test('private stays private, with no publish time', () => assert.deepEqual(status('private', true, now), { selfDeclaredMadeForKids: true, privacyStatus: 'private' }));
test('nothing posts until the owner answers the kids question', () => assert.throws(() => status(null, null, now), /made for kids/));
test('a bad time is refused', () => assert.throws(() => status('soon', false, now), /not a time/));
test('a sign-in for another channel is refused', () => assert.rejects(open(fake({ channel: 'OTHER' })), /different YouTube channel/));
test('an expired sign-in says so', () => assert.rejects(open(fake({ tokenOk: false })), /expired or revoked/));
test('finds an existing title on a later page', async () => { const yt = await open(fake({ titles: ['A', 'My Short'] })); assert.equal(await yt.find('my short'), 'v0b'); assert.equal(await yt.find('Nope'), null); });
test('uploads the bytes with the right settings', async () => {
  const f = fake(), yt = await open(f), r = await yt.upload(Buffer.from('mp4'), { title: 'T', description: '' }, status('2027-01-02T16:00:00Z', false, now));
  assert.deepEqual(r, { id: 'NEW' }); const body = JSON.parse(f.calls.find((c) => c.url.includes('uploadType')).init.body);
  assert.equal(body.snippet.title, 'T'); assert.equal(body.status.selfDeclaredMadeForKids, false); assert.equal(f.calls.at(-1).init.body.toString(), 'mp4');
});
