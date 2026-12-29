# Chat selection and `@` mention: implementation plan

**Goal:** ask about the selected text, and attach a note by typing `@`.

**Architecture:** the rules live in a new pure module, `src/chat-input.ts`, with
tests. `src/chat-view.ts` wires them to the panel.

**Spec:** `docs/superpowers/specs/2026-12-29-chat-selection-and-mention-design.md`

## Global constraints

- One model call per question, as today.
- Text keys in en, ja and zh.
- Each task passes `npm run typecheck`, `lint`, `test`, `build`, `check:release`.

## Review focus

- "Search the vault instead" under an answer about a selection must not answer
  from the selection again.
- Whole-wiki chips and Vault chips ignore the selection.
- Regenerate, Edit and a restored thread keep the question's own selection.
- A huge selection must not bloat the saved thread.
- Enter that confirms an input-method candidate does not send or pick.

## Task 1: selection (branch `feat/chat-selection`, base `feat/chat-compact`)

- [ ] `tests/chat-input.test.ts`: `selectionQuote(text, max)`, `selectionForRecord(sel)`,
      `selectionPrompt(sel)`, `isImeEnter(evt)`; `capThread` counts selection text.
- [ ] Implement them; `ChatTurnRecord.selection?: ChatSelection` (`{text, path, title}`).
- [ ] Panel: capture, pill, `buildContext`, history key, quote under the question,
      Regenerate, Edit, restore, chips.
- [ ] Texts, styles, README, features, changelog. Commit.

## Task 2: mention (branch `feat/chat-mention`, base `feat/chat-selection`)

- [ ] Tests: `mentionAt(text, caret)`, `matchNotes(query, notes, recent, limit)`.
- [ ] Implement them; list above the input with Up, Down, Enter, Tab, Esc and mouse.
- [ ] Texts, styles, README, features, changelog. Commit.
