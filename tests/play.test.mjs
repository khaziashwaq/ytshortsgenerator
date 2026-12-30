import test from 'node:test';
import assert from 'node:assert/strict';
import { cueTime, planShots } from '../kit/play.js';

const line = (start, words) => ({ start, end: start + words.length, words: words.map((w, i) => ({ w, start: start + i, end: start + i + 1 })) });
const timing = { duration: 8, lines: [line(0.2, ['Lose', 'the', 'air,']), line(4, ['Snap!'])] };

test('cues match words whatever the case or punctuation', () => assert.equal(cueTime('Air', timing.lines[0]), 2.2));
test('a number is seconds after the line starts', () => assert.equal(cueTime(0.5, timing.lines[1]), 4.5));
test('a cue word that is not spoken stops with a clear message', () => assert.throws(() => cueTime('brake', timing.lines[0]), /"brake" is not in the line/));
test('shots cover the whole video with no gaps', () => {
  const plan = planShots({ lines: [{ shots: ['a', ['b', 'air']] }, { shots: ['c'] }] }, timing);
  assert.deepEqual(plan.map((p) => [p.name, p.start, p.end]), [['a', 0, 2.2], ['b', 2.2, 4], ['c', 4, 8]]);
});
test('shots listed out of order are refused', () => assert.throws(() => planShots({ lines: [{ shots: [['a', 'air'], ['b', 'the']] }] }, { ...timing, lines: [timing.lines[0]] }), /starts before/));
