# Cards keep track of their note

Status: built. Size: small change, one PR.

## Why

A card records its note as a plain path and a hash of the whole file.

- **Rename or move the note** and the card points at a path that is gone. The
  note is offered as new, a second card can be written for it, and the first
  card is skipped by the drift check and the spot-check.
- **Suggest tags & links**, our own command, changes the file. The card is then
  reported as out of date though nothing the note says has changed. Obsidian
  rewriting a link path after a move does the same.

## Goals

- A card follows its note through a rename or a move, folders included.
- "Source changed" means that what the note says has changed.

## Non-goals

- Merging duplicate cards that already exist.
- Changing cards for notes that were deleted.

## Design

1. **Rename inside Obsidian.** On a rename, update `source` on that note's
   card. Events are collected and settled first, as deletes are since 1.0.28,
   so moving a folder is one pass. Only the property is written; the links in
   the card are Obsidian's to update.
2. **Rename outside Obsidian** (sync, git, Finder). A scan that meets a new
   note looks for a card whose note is missing and whose hash matches. One
   match: relink it. More than one: leave them, because guessing could join
   two notes.
3. **A second hash, `note_hash`,** over the note as a reader sees it: without
   properties, without the `## Related` block Suggest appends, and with each
   link reduced to its display text. Drift compares this one.
4. **Older cards** have only `source_hash` and keep being compared by it, so
   an update does not flag every card at once. `note_hash` is added when a
   scan finds the old hash still matching, and just before Suggest writes.

## Approaches

- **Second hash beside the first (picked).** Nothing changes for old cards.
- Replace the hash. Simpler, but every existing card reads as changed once.
- An ID written into the user's note. Survives anything, but notes are
  read-only to the wiki, and that promise is worth more.

## Calls made here

- Editing only the properties of a note does not mark its card. Someone who
  keeps real content in properties has to ingest again by hand.
- Improve still marks the card: it rewrites the text.

## Tests

Pure tests for the reduced note, the hash rules and the relink choice. In the
panel harness: rename a note, move a folder, run Suggest, then scan.
