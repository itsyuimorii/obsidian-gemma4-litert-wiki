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
