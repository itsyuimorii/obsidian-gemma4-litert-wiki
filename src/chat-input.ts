// The rules behind the chat's input box, apart from the panel that draws it:
// what a selected passage turns into, and which Enter is not a send. Pure, so
// each can be tested without Obsidian.

/** A passage selected in a note, and the note it came from. */
export interface ChatSelection {
  text: string;
  /** Vault path of the note, with its extension. */
  path: string;
  title: string;
}

/**
 * How much of a selection is kept with a saved question. The model is handed
 * all of it that fits when the question is asked; the saved copy is there to
 * show what was meant and to ask again, and must not turn the thread file into
 * a second copy of the vault.
 */
export const SELECTION_SAVE_MAX = 8000;

/** One line of a selection, short enough for a pill. Cut by character, never inside an emoji. */
export function selectionQuote(text: string, max: number): string {
  const line = Array.from(text.replace(/\s+/g, ' ').trim());
  return line.length > max ? `${line.slice(0, max - 1).join('').trimEnd()}…` : line.join('');
}

export function selectionForRecord(sel: ChatSelection): ChatSelection {
  return sel.text.length > SELECTION_SAVE_MAX ? { ...sel, text: sel.text.slice(0, SELECTION_SAVE_MAX) } : { ...sel };
}

/** The selection as material, headed so that "this" has something to point at. */
export function selectionBlock(sel: ChatSelection): string {
  return `## Selected passage, from the note "${sel.title}"\n${sel.text}\n\n`;
}

/** Said before the material when it is a passage: what "this" means, and what is not shown. */
export const SELECTION_RULE =
  'The user selected a passage in one of their notes and is asking about it: "this", "it" and ' +
  '"here" mean that passage. You are shown the passage, not the rest of the note. If the answer ' +
  'would need the rest, say so.\n\n';

/**
 * Whether an Enter belongs to the input method rather than to the box.
 * Choosing a pinyin or kana candidate is an Enter too, and sending on it posts
 * a half-written question. 229 is what some systems report instead of the flag.
 */
export function isImeEnter(evt: { isComposing: boolean; keyCode: number }): boolean {
  return evt.isComposing || evt.keyCode === 229;
}

/** Longer than this after an `@` is a sentence, not the name of a note. */
const MENTION_MAX = 60;

/**
 * The `@…` being typed at the caret, or null.
 *
 * It opens at the start and after anything but a Latin letter or digit:
 * Chinese and Japanese put no space before it, and an e-mail address must not
 * open it. What follows may contain spaces, because note names do; the list
 * closes by itself once nothing matches.
 */
export function mentionAt(text: string, caret: number): { start: number; query: string } | null {
  const before = text.slice(0, caret);
  const start = before.lastIndexOf('@');
  if (start < 0) return null;
  if (start > 0 && /[A-Za-z0-9]/.test(before[start - 1])) return null;
  const query = before.slice(start + 1);
  if (query.length > MENTION_MAX || /^\s|\n/.test(query)) return null;
  return { start, query };
}

/**
 * Notes for a mention, best first: names that start with what was typed, then
 * names that contain it, then paths. Inside each, recently opened first. Every
 * word typed has to appear somewhere in the path, in any order.
 */
export function matchNotes<T extends { path: string; basename: string }>(
  query: string,
  notes: readonly T[],
  recent: readonly string[],
  limit = 8
): T[] {
  const typed = query.trim().toLowerCase().normalize('NFC');
  const words = typed.split(/\s+/).filter(Boolean);
  const seenAt = new Map(recent.map((p, i) => [p, i]));
  const scored: { note: T; rank: number; recency: number }[] = [];
  for (const note of notes) {
    const path = note.path.toLowerCase().normalize('NFC');
    if (!words.every((w) => path.includes(w))) continue;
    const name = note.basename.toLowerCase().normalize('NFC');
    const rank = name.startsWith(typed) ? 0 : words.every((w) => name.includes(w)) ? 1 : 2;
    scored.push({ note, rank, recency: seenAt.get(note.path) ?? Number.MAX_SAFE_INTEGER });
  }
  return scored
    .sort((a, b) => a.rank - b.rank || a.recency - b.recency || a.note.path.localeCompare(b.note.path))
    .slice(0, limit)
    .map((s) => s.note);
}
