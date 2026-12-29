// Only a Markdown note may be read or written as one. A PDF, an image or a
// canvas can be the open file too, and writing text into it would break it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { noteOnly } from '../src/active-note.ts';

test('a note passes through, whatever the case of its extension', () => {
  const note = { extension: 'md' };
  assert.equal(noteOnly(note), note);
  assert.ok(noteOnly({ extension: 'MD' }));
});

test('anything else is not a note', () => {
  for (const extension of ['pdf', 'png', 'canvas', 'base', 'docx', '']) assert.equal(noteOnly({ extension }), null);
  assert.equal(noteOnly(null), null);
});

test('main.ts takes the open file only through activeNote', () => {
  const main = readFileSync(new URL('../src/main.ts', import.meta.url), 'utf8');
  assert.equal(main.match(/getActiveFile\(\)/g)?.length, 1);
});
