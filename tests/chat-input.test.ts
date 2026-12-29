// What a selected passage becomes on its way to the model and to the saved
// thread, and which Enter is not a send.

import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SELECTION_SAVE_MAX,
  isImeEnter,
  selectionBlock,
  selectionForRecord,
  selectionQuote,
} from '../src/chat-input.ts';
import { capThread } from '../src/chat-archive.ts';

const sel = (text: string) => ({ text, path: 'JS/Closures.md', title: 'Closures' });

test('selectionQuote: one line, cut with an ellipsis inside the limit', () => {
  assert.equal(selectionQuote('  a\n\n b\tc ', 20), 'a b c');
  assert.equal(selectionQuote('abcdefghij', 10), 'abcdefghij');
  assert.equal(selectionQuote('abcdefghijk', 10), 'abcdefghi…');
});

test('selectionQuote: an emoji at the cut stays whole', () => {
  assert.equal(selectionQuote('ab😀cd', 4), 'ab😀…');
});

test('selectionBlock names the note and carries the text verbatim', () => {
  const block = selectionBlock(sel('line one\n  line two'));
  assert.ok(block.includes('"Closures"'));
  assert.ok(block.includes('line one\n  line two'));
});

test('selectionForRecord: a huge selection is cut, and the original is left alone', () => {
  const big = sel('x'.repeat(SELECTION_SAVE_MAX + 1));
  assert.equal(selectionForRecord(big).text.length, SELECTION_SAVE_MAX);
  assert.equal(big.text.length, SELECTION_SAVE_MAX + 1);
  assert.deepEqual(selectionForRecord(sel('short')), sel('short'));
});

test('capThread counts the selections, not only the messages', () => {
  const turns = Array.from({ length: 30 }, (_, i) => [
    { role: 'user' as const, content: `q${i}`, selection: sel('x'.repeat(SELECTION_SAVE_MAX)) },
    { role: 'assistant' as const, content: `a${i}` },
  ]).flat();
  const kept = capThread(turns);
  assert.ok(kept.length > 0);
  assert.ok(kept.length < capThread(turns.map(({ role, content }) => ({ role, content }))).length);
});

test('isImeEnter: confirming a candidate is not a send', () => {
  assert.equal(isImeEnter({ isComposing: true, keyCode: 13 }), true);
  assert.equal(isImeEnter({ isComposing: false, keyCode: 229 }), true);
  assert.equal(isImeEnter({ isComposing: false, keyCode: 13 }), false);
});
