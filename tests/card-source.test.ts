// The tie between a card and its note: it survives a rename, and it breaks
// only when what the note says has changed.

import test from 'node:test';
import assert from 'node:assert/strict';
import { fakeVault, parseFrontmatter } from './helpers/fake-vault.ts';
import { contentHash, followMoves, noteHash, pairMovedNotes, sameNote } from '../src/pure.ts';

(globalThis as { window?: unknown }).window ??= globalThis;
const { addNoteHashes, followRenames, relinkMovedNotes } = await import('../src/card-source.ts');
const { findIngestCandidates } = await import('../src/auto-ingest.ts');
const { buildReviewBoard } = await import('../src/review-board.ts');
const { buildWikiPage } = await import('../src/wiki-store.ts');

type App = Parameters<typeof followRenames>[0];
type Files = Parameters<typeof relinkMovedNotes>[1];

const NOTE = '# Shot\n\nEighteen grams, see [[brew/Grinder]].\n';
const fields = { summary: 's', key_points: ['k'], tags: ['coffee'], confidence: 'high' as const };
const cardFor = (path: string, note: string, old = false) =>
  buildWikiPage('Shot', path, fields as Parameters<typeof buildWikiPage>[2], [], {
    source: contentHash(note),
    note: old ? undefined : noteHash(note),
  });
const CARD = 'gemma-wiki/cards/shot.md';

function vaultWith(files: Record<string, string>) {
  const v = fakeVault(files);
  const app = v.app as App;
  const notes = () => app.vault.getMarkdownFiles().filter((f) => !f.path.startsWith('gemma-wiki/')) as unknown as Files;
  const scan = async () =>
    (await findIngestCandidates(app, { quietHours: -1, maxPerRun: 99, includePrefixes: [], excludePrefixes: [] })).eligible
      .map((c) => `${c.reason} ${c.file.path}`);
  const fm = () => parseFrontmatter(v.read(CARD) ?? '');
  return { v, app, notes, scan, fm };
}

test('properties, the Related block and link paths are not what a note says', () => {
  const same = (other: string) => assert.equal(noteHash(other), noteHash(NOTE), other);
  same(`---\ntags:\n  - coffee\n---\n${NOTE}`);
  same(`${NOTE}\n## Related\n\n- [[gemma-wiki/cards/a|A]]\n- [[gemma-wiki/cards/b|B]]\n`);
  same(NOTE.replace('brew/Grinder', 'tools/coffee/Grinder'));
  same(NOTE.replace('brew/Grinder', 'Grinder'));
  same(NOTE.replace('[[brew/Grinder]]', '[Grinder](tools/Grinder.md)'));
  same(NOTE.replace(/\n/g, '\r\n'));
});

test('words, web addresses, images and a Related section with prose are', () => {
  const differs = (a: string, b: string) => assert.notEqual(noteHash(a), noteHash(b), b);
  differs(NOTE, NOTE.replace('Eighteen', 'Nineteen'));
  differs('see [docs](https://a.example/1)', 'see [docs](https://a.example/2)');
  differs('![[one.png|300]]', '![[two.png|300]]');
  differs(NOTE, `${NOTE}\n## Related\n\n- [[A]] disagrees with this\n`);
  differs('a --- b', 'a b');
});

test('a card without note_hash is still judged by the whole file', () => {
  const old = { source: contentHash(NOTE) };
  assert.equal(sameNote(NOTE, old), true);
  assert.equal(sameNote(`${NOTE}more`, old), false);
  assert.equal(sameNote(NOTE, {}), null);
});

test('moves are followed in order, folders included', () => {
  assert.equal(followMoves('a/n.md', [{ from: 'a', to: 'b' }, { from: 'b/n.md', to: 'b/m.md' }]), 'b/m.md');
  assert.equal(followMoves('ab/n.md', [{ from: 'a', to: 'c' }]), 'ab/n.md');
  // A folder and its note both reported, in either order.
  const both = [{ from: 'a', to: 'b' }, { from: 'a/n.md', to: 'b/n.md' }];
  assert.equal(followMoves('a/n.md', both), 'b/n.md');
  assert.equal(followMoves('a/n.md', [...both].reverse()), 'b/n.md');
  // Two notes trading names.
  const swap = [{ from: 'x.md', to: 't.md' }, { from: 'y.md', to: 'x.md' }, { from: 't.md', to: 'y.md' }];
  assert.equal(followMoves('x.md', swap), 'y.md');
  assert.equal(followMoves('y.md', swap), 'x.md');
});

test('notes that read the same are never paired by guessing', () => {
  const hashes = { note: noteHash(NOTE) };
  const n = (path: string) => ({ path, content: NOTE });
  assert.deepEqual(pairMovedNotes([n('a.md')], [{ card: 'c1', hashes }]), [{ note: 'a.md', card: 'c1' }]);
  assert.deepEqual(pairMovedNotes([n('a.md'), n('b.md')], [{ card: 'c1', hashes }]), []);
  assert.deepEqual(pairMovedNotes([n('a.md')], [{ card: 'c1', hashes }, { card: 'c2', hashes }]), []);
});

test('renaming a note takes its card along, and the scan has nothing to offer', async () => {
  const { v, app, scan, fm } = vaultWith({ 'notes/Shot.md': NOTE, [CARD]: cardFor('notes/Shot.md', NOTE) });
  v.remove('notes/Shot.md');
  v.set('coffee/Espresso.md', NOTE);
  assert.deepEqual(await scan(), ['new coffee/Espresso.md']);
  assert.equal(await followRenames(app, [{ from: 'notes', to: 'coffee' }, { from: 'coffee/Shot.md', to: 'coffee/Espresso.md' }]), 1);
  assert.equal(fm()?.source, 'coffee/Espresso.md');
  assert.deepEqual(await scan(), []);
});

test('a note moved outside Obsidian finds its card by content', async () => {
  const { app, notes, scan, fm } = vaultWith({ 'new/Shot.md': NOTE, [CARD]: cardFor('old/Shot.md', NOTE) });
  assert.equal(await relinkMovedNotes(app, notes()), 1);
  assert.equal(fm()?.source, 'new/Shot.md');
  assert.deepEqual(await scan(), []);
});

test('a copy does not take the card of a note that is still there', async () => {
  const { app, notes, fm } = vaultWith({ 'a.md': NOTE, 'copy.md': NOTE, [CARD]: cardFor('a.md', NOTE) });
  assert.equal(await relinkMovedNotes(app, notes()), 0);
  assert.equal(fm()?.source, 'a.md');
});

test('an old card gains note_hash, and a tag then changes nothing', async () => {
  const { v, app, notes, scan, fm } = vaultWith({ 'a.md': NOTE, [CARD]: cardFor('a.md', NOTE, true) });
  assert.equal(fm()?.note_hash, undefined);
  await addNoteHashes(app, notes());
  assert.equal(fm()?.note_hash, noteHash(NOTE));
  v.set('a.md', `---\ntags: x\n---\n${NOTE}`);
  assert.deepEqual(await scan(), []);
  assert.deepEqual((await buildReviewBoard(app, 9999)).items, []);
  v.set('a.md', NOTE.replace('Eighteen', 'Nineteen'));
  assert.deepEqual(await scan(), ['changed a.md']);
  assert.equal((await buildReviewBoard(app, 9999)).items[0].drifted, true);
});

test('an old card whose note already changed is not given a hash', async () => {
  const { app, notes, scan, fm } = vaultWith({ 'a.md': `${NOTE}more`, [CARD]: cardFor('a.md', NOTE, true) });
  await addNoteHashes(app, notes());
  assert.equal(fm()?.note_hash, undefined);
  assert.deepEqual(await scan(), ['changed a.md']);
});

test('hashes are quoted, so one of digits only stays text', () => {
  assert.match(cardFor('a.md', NOTE), /^source_hash: "[0-9a-f]{8}"\nnote_hash: "[0-9a-f]{8}"$/m);
});
