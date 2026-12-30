import test from 'node:test';
import assert from 'node:assert/strict';
import { checkStory } from '../tools/lib/story.mjs';

const lines = Array.from({ length: 12 }, (_, i) => ({ say: `Line ${i} has exactly nine short words in it.`, shots: ['a'] }));
const good = () => ({
  title: 'A Good Title', shape: 'mystery', titlePattern: 'contradiction', ending: 'own-goal',
  lines: structuredClone(lines),
  sources: [{ claim: 'x', url: 'https://a.gov/1' }, { claim: 'x', url: 'https://b.org/2' }],
});
const has = (problems, re) => assert.ok(problems.some((p) => re.test(p)), `expected ${re} in ${JSON.stringify(problems)}`);

test('a good story passes with an empty history', () => assert.deepEqual(checkStory(good(), []), []));
test('repeating the previous shape, pattern, ending or opening is blocked', () => {
  const prev = { shape: 'mystery', titlePattern: 'contradiction', ending: 'own-goal', opening: 'Line 0 has something else' };
  const p = checkStory(good(), [prev]);
  has(p, /shape/); has(p, /title pattern/); has(p, /ending/); has(p, /opening/);
});
test('a repeat from two videos ago is allowed', () => {
  const old = { shape: 'mystery', titlePattern: 'contradiction', ending: 'own-goal', opening: 'zzz' };
  const last = { shape: 'bad-build', titlePattern: 'question', ending: 'loop', opening: 'yyy' };
  assert.deepEqual(checkStory(good(), [old, last]), []);
});
test('a used title is blocked however old it is', () => {
  const old = { title: 'a good title', shape: 'x', opening: 'q' };
  has(checkStory(good(), [old, { opening: 'y' }]), /already used/);
});
test('two links to one site count as one source', () => {
  const s = good(); s.sources[1].url = 'https://a.gov/2'; has(checkStory(s, []), /two different sites/);
});
test('a broken source link is reported, not thrown', () => {
  const s = good(); s.sources[0].url = 'nope'; has(checkStory(s, []), /not a valid link/);
});
test('empty or punctuation-only lines are blocked', () => {
  const s = good(); s.lines[3].say = ' ... '; has(checkStory(s, []), /line 4.*no words/i);
});
test('a line without a shot is blocked', () => {
  const s = good(); s.lines[2].shots = []; has(checkStory(s, []), /line 3.*shot/i);
});
test('long title, unknown shape, too few and too many words are blocked', () => {
  const s = good(); s.title = 'x'.repeat(60); s.shape = 'hmm'; s.lines = s.lines.slice(0, 2);
  const p = checkStory(s, []); has(p, /60 characters/); has(p, /unknown shape/i); has(p, /words/);
  const l = good(); l.lines = [...lines, ...lines, ...lines]; has(checkStory(l, []), /words/);
});
