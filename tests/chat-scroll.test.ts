// The chat list follows new messages only while the reader is at the bottom.
// Scrolled up to read an older answer, a new question or a streaming reply
// must leave them where they are.

import test from 'node:test';
import assert from 'node:assert/strict';
import { isAtBottom } from '../src/pure.ts';

test('isAtBottom: scrolled all the way down', () => {
  assert.equal(isAtBottom(600, 400, 1000), true);
});

test('isAtBottom: a fractional gap at the bottom still counts', () => {
  assert.equal(isAtBottom(599.5, 400, 1000), true);
  assert.equal(isAtBottom(580, 400, 1000), true);
});

test('isAtBottom: scrolled up to read an older message', () => {
  assert.equal(isAtBottom(300, 400, 1000), false);
});

test('isAtBottom: a list shorter than the panel is at the bottom', () => {
  assert.equal(isAtBottom(0, 400, 300), true);
});
