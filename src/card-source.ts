import { TFile, type App } from 'obsidian';
import { contentHash, followMoves, noteHash, pairMovedNotes, type CardHashes, type Move } from './pure';
import { fmOf, wikiDir } from './wiki-store';

// The tie between a card and the note it was made from. Notes are read-only
// here: everything below writes to the card's properties and nothing else.

interface CardRef {
  file: TFile;
  source: string;
  hashes: CardHashes;
}

/** The hashes in a page's properties. */
export function cardHashes(fm: Record<string, unknown> | undefined): CardHashes {
  const text = (v: unknown) => (typeof v === 'string' && v ? v : undefined);
  return { source: text(fm?.source_hash), note: text(fm?.note_hash) };
}

function cardsWithSource(app: App): CardRef[] {
  const cards: CardRef[] = [];
  for (const file of app.vault.getMarkdownFiles()) {
    if (!file.path.startsWith(`${wikiDir()}/`)) continue;
    const fm = fmOf(app, file);
    if (typeof fm?.source === 'string' && fm.source) cards.push({ file, source: fm.source, hashes: cardHashes(fm) });
  }
  return cards;
}

/**
 * Write a card's properties, and wait for the metadata cache to have them:
 * the lookups that follow read the cache, and would still see the old note.
 */
async function writeProperties(app: App, file: TFile, values: Record<string, string>): Promise<void> {
  let done = () => {};
  const cached = new Promise<void>((resolve) => (done = resolve));
  const ref = app.metadataCache.on('changed', (f) => {
    if (f.path === file.path) done();
  });
  const timer = window.setTimeout(done, 1000);
  try {
    await app.fileManager.processFrontMatter(file, (fm: Record<string, unknown>) => {
      Object.assign(fm, values);
    });
    await cached;
  } finally {
    window.clearTimeout(timer);
    app.metadataCache.offref(ref);
  }
}

/** Point cards at notes renamed or moved inside Obsidian. Returns how many changed. */
export async function followRenames(app: App, moves: readonly Move[]): Promise<number> {
  let changed = 0;
  for (const card of cardsWithSource(app)) {
    const source = followMoves(card.source, moves);
    if (source === card.source || !(app.vault.getAbstractFileByPath(source) instanceof TFile)) continue;
    await writeProperties(app, card.file, { source });
    changed++;
  }
  return changed;
}

/**
 * The same for notes moved outside Obsidian, where there is no event to
 * follow: a note with no card, and a card whose note is gone, that say the
 * same thing.
 */
export async function relinkMovedNotes(app: App, notes: readonly TFile[]): Promise<number> {
  const orphans = cardsWithSource(app).filter((c) => !app.vault.getAbstractFileByPath(c.source));
  if (!orphans.length || !notes.length) return 0;
  const read = await Promise.all(notes.map(async (f) => ({ path: f.path, content: await app.vault.read(f) })));
  const pairs = pairMovedNotes(read, orphans.map((o) => ({ card: o.file.path, hashes: o.hashes })));
  for (const { note, card } of pairs) {
    const orphan = orphans.find((o) => o.file.path === card);
    if (orphan) await writeProperties(app, orphan.file, { source: note });
  }
  return pairs.length;
}

/**
 * Give cards from before `note_hash` one, while the old hash still proves the
 * note is as it was. After any edit that proof is gone, so this runs on a scan
 * and just before the plugin edits a note itself.
 */
export async function addNoteHashes(app: App, notes: readonly TFile[]): Promise<void> {
  const paths = new Set(notes.map((f) => f.path));
  for (const card of cardsWithSource(app)) {
    if (card.hashes.note || !card.hashes.source || !paths.has(card.source)) continue;
    const note = app.vault.getAbstractFileByPath(card.source);
    if (!(note instanceof TFile)) continue;
    const content = await app.vault.read(note);
    if (contentHash(content) !== card.hashes.source) continue;
    await writeProperties(app, card.file, { note_hash: noteHash(content) });
  }
}

/** Each carded note's path, with the hashes on its card. */
export function hashesByNote(app: App): Map<string, CardHashes> {
  return new Map(cardsWithSource(app).map((c) => [c.source, c.hashes]));
}
