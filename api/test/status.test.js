import test from 'node:test'; import assert from 'node:assert/strict'; import { STATUSES, OPEN_STATUSES, TRANSITIONS, canTransition } from '../src/lib/status.js';
const T = { new: ['reviewing', 'offered', 'declined'], reviewing: ['offered', 'declined'], offered: ['active', 'withdrawn'], active: ['completed', 'withdrawn'], completed: [], declined: ['reviewing'], withdrawn: [] };
test('lists', () => { assert.deepEqual(STATUSES, Object.keys(T)); assert.deepEqual(OPEN_STATUSES, ['new', 'reviewing', 'offered', 'active']); assert.deepEqual(TRANSITIONS, T); });
test('every pair', () => { for (const a of STATUSES) for (const b of STATUSES) assert.equal(canTransition(a, b), T[a].includes(b), `${a}>${b}`); });
test('unknown values', () => { assert.equal(canTransition('x', 'new'), false); assert.equal(canTransition('constructor', 'new'), false); assert.equal(canTransition(undefined, undefined), false); });
