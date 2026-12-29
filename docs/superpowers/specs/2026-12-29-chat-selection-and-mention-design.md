# Chat: ask about a selection, and `@` to attach a note

Status: draft, waiting for approval. Size: small change, two PRs.

## Why

Both are quicker ways to say what a question is about. Today the chat reads
the whole open note even when the question is about one paragraph, and
attaching another note means leaving the keyboard for the `+` button. The idea
comes from Local LLM Hub (`{selection}` and `@` mentions).

## Goals

- Select text in a note, ask, and get an answer from that text only.
- Attach a note without leaving the input box.

## Non-goals

- PDF. Agreed as a later step.
- Mentioning folders, headings or blocks.
- Editing the note from the chat.

## 1. Ask about a selection

- While text is selected in the open note, a "Selected text" pill with its
  first words shows above the input, in the row the attachments use.
- The pill mirrors the note: a new selection replaces it, and deselecting
  removes it. Moving the focus into the chat panel does not count as
  deselecting. The cross hides it until the selection changes.
- With the pill showing, the material is the selection plus any attached
  notes. The rest of the open note is not sent and no search runs, in all
  three modes. The scope setting itself does not change.
- The question keeps a short quote of the selection under it, saved with the
  thread, so an old question still shows what "this" meant. Regenerate uses
  the same selection.
- Sources names the note the selection came from. History is that note's.
- Works in editing view, live preview and reading view.
- A selection over the budget is cut, with the existing notice.

## 2. `@` attaches a note

- Typing `@` opens a list of notes above the input. Typing on filters it by
  name and path; recently opened notes come first.
- Up and Down move, Enter or Tab picks, Esc closes and leaves the text alone.
- Picking removes the typed `@...` and adds the same pill `+` adds. Reading,
  the size cap and Sources are the existing attachment code.
- `@` opens the list at the start of the text or after anything except a
  Latin letter or a digit. Chinese and Japanese have no space before it, and
  an email address must not open it.
- An Enter that confirms an input-method candidate neither picks nor sends.
  The box does not check for this today, so Send gets the same guard.

## Approaches

Selection:
- **Pill (picked).** Visible, removable, and matches attachments.
- `{selection}` placeholder in the text, as Local LLM Hub does. More flexible,
  but it is syntax to learn and it sits in the question.
- A right-click command on the selection. Could be added later.

Mention:
- **List that adds a pill (picked).** Reuses the attachment code whole.
- Keep a `[[link]]` in the question. Local LLM Hub needs it because its model
  calls a tool to read the note; ours is handed the text.

## Constraints

- One structured ask per question, with no extra model calls.
- All text in English, Japanese and Simplified Chinese.
- Matching, the trigger rule and the pill text are pure functions with tests.
- Stacked on `feat/chat-compact` (#204), which edits the same input code.
  Retarget to main once #204 merges.

## Left to the builder

Names, styling within the existing pill styles, and the length of the quote.
