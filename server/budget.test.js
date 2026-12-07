import { test } from 'node:test';
import assert from 'node:assert/strict';

process.env.DB_PATH = ':memory:';
process.env.GEMINI_API_KEY = '';
// small limits so the tests can reach them
process.env.AI_MARKS_PER_10MIN = '2';
process.env.AI_MARKS_PER_DAY = '3';
process.env.AI_CLUES_PER_DAY = '2';
process.env.AI_TOTAL_PER_DAY = '6';
const { withinBurst, spendDaily, leftToday } = await import('./ai/budget.js');

test('burst: a few marks per 10 minutes, then wait; the window slides', () => {
  const t0 = 1_000_000;
  assert.equal(withinBurst(1, 'mark', t0), true);
  assert.equal(withinBurst(1, 'mark', t0 + 1000), true);
  assert.equal(withinBurst(1, 'mark', t0 + 2000), false);
  // another learner is not affected
  assert.equal(withinBurst(2, 'mark', t0 + 2000), true);
  // after 10 minutes the first calls have left the window
  assert.equal(withinBurst(1, 'mark', t0 + 10 * 60000 + 1500), true);
});

test('daily cap per learner and per kind', () => {
  assert.deepEqual(spendDaily(10, 'mark'), { ok: true });
  assert.deepEqual(spendDaily(10, 'mark'), { ok: true });
  assert.deepEqual(spendDaily(10, 'mark'), { ok: true });
  assert.deepEqual(spendDaily(10, 'mark'), { ok: false, reason: 'mine' });
  assert.equal(leftToday(10, 'mark'), 0);
  // clues have their own allowance
  assert.deepEqual(spendDaily(10, 'clues'), { ok: true });
  assert.equal(leftToday(10, 'clues'), 1);
});

test('the total for all learners stops everyone once it is reached', () => {
  // 4 calls used above; two more reach the total of 6
  assert.deepEqual(spendDaily(11, 'mark'), { ok: true });
  assert.deepEqual(spendDaily(12, 'mark'), { ok: true });
  assert.deepEqual(spendDaily(13, 'mark'), { ok: false, reason: 'total' });
});
