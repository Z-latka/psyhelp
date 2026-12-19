import { strict as assert } from 'node:assert';
import { test } from 'node:test';
import { MAX_SESSIONS, planReducer, restorePlan } from '../src/planReducer.js';

test('adds a direction at most once and preserves the previous state', () => {
  const initial = Object.freeze([]);
  const add = { type: 'ADD_DIRECTION', id: 'study' };
  const next = planReducer(initial, add);
  assert.deepEqual(initial, []);
  assert.deepEqual(next, [{ id: 'study', sessions: 1 }]);
  assert.equal(planReducer(next, add), next);
  assert.equal(planReducer(next, { ...add, id: 'missing' }), next);
});

test('changes meeting count within limits without mutating the entry', () => {
  const initial = Object.freeze([Object.freeze({ id: 'stress', sessions: 1 })]);
  const change = { type: 'CHANGE_SESSIONS', id: 'stress', delta: 1 };
  const next = planReducer(initial, change);
  assert.equal(next[0].sessions, 2);
  assert.equal(initial[0].sessions, 1);
  assert.equal(planReducer(initial, { ...change, delta: -1 }), initial);
  assert.equal(planReducer(initial, { ...change, delta: '1' }), initial);
  const full = [{ id: 'stress', sessions: MAX_SESSIONS }];
  assert.equal(planReducer(full, change), full);
});

test('removes a direction and ignores unknown actions and missing entries', () => {
  const initial = [{ id: 'study', sessions: 3 }, { id: 'stress', sessions: 1 }];
  assert.deepEqual(planReducer(initial, { type: 'REMOVE_DIRECTION', id: 'study' }), [initial[1]]);
  assert.equal(planReducer(initial, { type: 'REMOVE_DIRECTION', id: 'missing' }), initial);
  assert.equal(planReducer(initial, { type: 'OTHER' }), initial);
});

test('restores valid, unique entries and ignores unsupported saved data', () => {
  assert.deepEqual(restorePlan(null), []);
  assert.deepEqual(restorePlan([
    null, { id: 'study', sessions: 0 }, { id: 'study', sessions: 2, extra: true },
    { id: 'study', sessions: 3 }, { id: 'stress', sessions: 13 }, { id: 'missing', sessions: 5 },
  ]), [{ id: 'study', sessions: 2 }]);
});
