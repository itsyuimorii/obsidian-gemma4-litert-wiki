// The plugin keeps the text a note had before Improve or Suggest wrote into
// it, so the write can be put back. These are the parts that decide what is
// kept and what the restore preview shows.

import test from 'node:test';
import assert from 'node:assert/strict';
import { diffLines, pruneAiEdits, type AiEdit } from '../src/pure.ts';

const DAY = 24 * 60 * 60 * 1000;
const edit = (id: string, at: number): AiEdit => ({ id, path: `${id}.md`, op: 'improve', at, before: '', afterHash: '0' });

test('pruneAiEdits: newest first, capped', () => {
  const edits = [edit('a', 1), edit('b', 3), edit('c', 2)];
  assert.deepEqual(pruneAiEdits(edits, 3, 2).map((e) => e.id), ['b', 'c']);
});

test('pruneAiEdits: drops edits past the age limit', () => {
  const now = 40 * DAY;
  const edits = [edit('old', now - 31 * DAY), edit('new', now - DAY)];
  assert.deepEqual(pruneAiEdits(edits, now).map((e) => e.id), ['new']);
});

test('diffLines: identical text is all unchanged', () => {
  assert.deepEqual(diffLines('a\nb', 'a\nb'), [
    { kind: 'same', text: 'a' },
    { kind: 'same', text: 'b' },
  ]);
});

test('diffLines: a changed line in the middle reads as removed then added', () => {
  assert.deepEqual(diffLines('a\nold\nc', 'a\nnew\nc'), [
    { kind: 'same', text: 'a' },
    { kind: 'del', text: 'old' },
    { kind: 'add', text: 'new' },
    { kind: 'same', text: 'c' },
  ]);
});

test('diffLines: an appended section is all added', () => {
  const d = diffLines('body', 'body\n\n## Related\n\n- [[x]]');
  assert.equal(d[0].kind, 'same');
  assert.deepEqual(d.slice(1).map((l) => l.kind), ['add', 'add', 'add', 'add']);
});

test('diffLines: past the size limit, still correct, only coarser', () => {
  const d = diffLines('a\nb\nc', 'x\ny\nz', 4);
  assert.deepEqual(d.map((l) => l.kind), ['del', 'del', 'del', 'add', 'add', 'add']);
});
