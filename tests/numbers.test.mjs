import test from 'node:test';
import assert from 'node:assert/strict';
import { record, table, viewsAt } from '../tools/lib/numbers.mjs';

const read = (views, subscribers = 9) => ({ subscribers, views, videos: [{ id: 'a', title: 'A', publishedAt: '2027-01-01T00:00:00Z', views, likes: 1 }] });
test('keeps one reading a day, the latest', () => {
  let s = record(null, read(10), '2027-01-01T12:00:00Z'); s = record(s, read(12), '2027-01-01T18:00:00Z'); s = record(s, read(30, 11), '2027-01-02T12:00:00Z');
  assert.deepEqual(s.videos.a.snaps.map((x) => x.views), [12, 30]); assert.equal(s.channel.length, 2); assert.match(table(s), /Subscribers 11 \(\+2 since 2027-01-01\)/);
});
test('estimates views at an age between two close readings', () => {
  const v = { publishedAt: '2027-01-01T00:00:00Z', snaps: [{ at: '2027-01-01T12:00:00Z', views: 10 }, { at: '2027-01-02T12:00:00Z', views: 30 }] };
  assert.equal(viewsAt(v, 1), 20); assert.equal(viewsAt(v, 7), null);
});
test('does not guess across a long gap', () => assert.equal(viewsAt({ publishedAt: '2026-12-01T00:00:00Z', snaps: [{ at: '2027-01-01T00:00:00Z', views: 300 }] }, 7), null));
test('a hidden subscriber count is shown as hidden', () => assert.match(table(record(null, read(5, null), '2027-01-01T12:00:00Z')), /Subscribers hidden/));
