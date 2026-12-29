// Typing "@" in the chat box: when it opens the list of notes, and which notes
// the list holds.

import test from 'node:test';
import assert from 'node:assert/strict';
import { matchNotes, mentionAt } from '../src/chat-input.ts';

const at = (text: string) => mentionAt(text, text.length);

// Escaped, because the repository's text stays in English.
test('mentionAt: at the start, after a space, and straight after Chinese or Japanese', () => {
  assert.deepEqual(at('@'), { start: 0, query: '' });
  assert.deepEqual(at('compare @rea'), { start: 8, query: 'rea' });
  assert.deepEqual(at('\u603b\u7ed3@\u95ed\u5305'), { start: 2, query: '\u95ed\u5305' });
  assert.deepEqual(at('\u3053\u308c\u3092@\u30e1\u30e2'), { start: 3, query: '\u30e1\u30e2' });
});

test('mentionAt: an e-mail address does not open it', () => {
  assert.equal(at('write to me@example'), null);
  assert.equal(at('v2@next'), null);
});

test('mentionAt: names may contain spaces; a space or a new line right away ends it', () => {
  assert.deepEqual(at('@React Hooks'), { start: 0, query: 'React Hooks' });
  assert.equal(at('@ react'), null);
  assert.equal(at('@react\nnext'), null);
  assert.equal(at(`@${'x'.repeat(61)}`), null);
});

test('mentionAt reads what is before the caret, not after it', () => {
  assert.deepEqual(mentionAt('@react is good', 3), { start: 0, query: 're' });
  assert.equal(mentionAt('hello @react', 5), null);
});

const note = (path: string) => ({ path, basename: path.replace(/^.*\//, '').replace(/\.md$/, '') });
const notes = ['b/My React.md', 'react/Setup.md', 'a/React Hooks.md', 'a/Vue.md'].map(note);
const names = (q: string, recent: string[] = [], limit?: number) =>
  matchNotes(q, notes, recent, limit).map((n) => n.basename);

test('matchNotes: name starts, then name contains, then folder', () => {
  assert.deepEqual(names('react'), ['React Hooks', 'My React', 'Setup']);
});

test('matchNotes: an empty query lists recent notes first, up to the limit', () => {
  assert.deepEqual(names('', ['a/Vue.md', 'react/Setup.md'], 2), ['Vue', 'Setup']);
});

test('matchNotes: every word has to match, in any order; nothing matches nothing', () => {
  assert.deepEqual(names('hooks react'), ['React Hooks']);
  assert.deepEqual(names('react is good'), []);
});

test('matchNotes: a file name stored decomposed is found by typing it composed', () => {
  const decomposed = [note(`${'\u30ac\u30a4\u30c9'.normalize('NFD')}.md`)];
  assert.equal(matchNotes('\u30ac\u30a4\u30c9'.normalize('NFC'), decomposed, []).length, 1);
});
