# Changelog

All notable changes to this plugin are recorded here. Versions follow
[semantic versioning](https://semver.org/); the store reads them from
`manifest.json` and `versions.json`.

## 1.0.30 — 2026-12-29

The panel opens as a plain chat with Gemma, and what Improve and Suggest
wrote can be put back.

- **The panel opens on Vault, as a plain chat with Gemma.** A new install
  now starts in Vault mode with **Notes first** unticked, so the first
  question goes straight to Gemma 4 E4B, with no note to open first and no
  search to wait for. Tick **Notes first** to search your notes before the
  model answers; the box unticks itself again whenever you return to Vault.
  While it is unticked, the chip under the title, the placeholder and the
  box itself say that your notes are not searched. Existing installs move
  too: a saved default of This note becomes Vault, once, on update (it was
  almost always the old default, not a choice). A saved Wiki is kept, and
  This note can be picked again in settings and stays picked.
- **What Improve and Suggest tags & links wrote can be put back.** They are
  the two commands that write into a note you wrote, and both show a
  preview first, but a preview is read before the write and regretted
  after it. Each write now keeps the text from before it, for 30 days (the
  last 50 writes), in the plugin's own folder rather than your vault. The
  notice after a write has an **Undo** button, and the new **AI edit
  history** command lists every write, shows what a restore would change,
  and puts the earlier version back. If you edited the note after the
  write, it says so and asks before removing those edits; a restore is
  recorded too, so it can be undone in turn.
- **A card follows its note.** Rename or move a note, or the folder it is
  in, and its card now points at the new place. Before, the note was
  offered as new, a second card could be written for it, and the first was
  left behind. A note moved outside Obsidian is matched to its card by
  content on the next scan, when only one of each fits.
- **"Source changed" means the note says something else.** Adding a tag,
  running Suggest tags & links, or moving a note that yours links to
  marked the card as out of date though the text was the same. Cards made
  before this update keep the old check until a scan finds their note
  unchanged. Editing only a note's properties no longer marks its card.
- **A long conversation can be compacted.** The model reads only the most
  recent turns, about 15% of its window, and older ones dropped out
  without a word: a follow-up to something said ten minutes earlier got
  an answer as if it had never been said. Now, when earlier turns no
  longer reach the model, a line above the box says how many, with
  **Compact** beside it. Compact has Gemma condense the conversation so
  far into a short summary, recorded in the thread (folded, and labelled
  as what the model reads) and sent with every later question in place
  of the turns it stands for. Nothing is removed from the screen or the
  saved thread. Typing `/` in the box lists `/compact`, `/new` and
  `/skills`.
- **Ask about the text you have selected.** Select a passage in a note and
  a **Selected text** pill appears above the box. While it is there the
  answer comes from that passage, plus any notes you attached: the rest
  of the note is not read and nothing is searched, in all three modes.
  Deselect, or press the pill's cross, to go back to the whole note. The
  question keeps a short quote of the passage under it.
- **Type `@` to attach a note.** A list of notes opens above the box,
  recent ones first, and narrows as you type. Up, Down and Enter pick
  one, Esc closes it. The note becomes the same pill the `+` button adds.
- **Enter no longer sends while you are choosing a word in an input
  method.** Confirming a pinyin or kana candidate with Enter could post
  the half-written question.
- **An edited question stays on screen.** Editing a question and asking
  again removed the old wording and did not draw the new one.
- **Commands for notes refuse any other file.** With a PDF, an image or a
  canvas open, Improve and Suggest tags & links read it as text, and
  approving the preview would have written text into the file and broken
  it. They now say that the file is not a note and stop, and so does
  Ingest. The chat's This note mode no longer reads such a file either.

## 1.0.29 — 2026-12-10

The chat stops pulling you to the bottom while you read an older answer.

- **Reading an older answer no longer gets interrupted** (#198). Every new
  message, and every piece of an answer as it streamed in, scrolled the
  chat to the bottom: ask a new question while finishing the last answer
  and you were pulled away, and you could not scroll back up until the
  answer was done. The chat now follows new messages only while you are
  already at the bottom. Scroll up and it stays where you are; a
  **Back to newest** button above the message box takes you down, and
  turns to the accent colour when something new has arrived below.

## 1.0.28 — 2026-11-16

Two fixes: deleting several pages at once cleans up once instead of
reporting "Prune failed", and the [Test] commands no longer run on top of
another job.

- **Deleting several pages at once no longer reports "Prune failed".**
  Each deleted page started its own clean-up of `index.md` and the related
  links while the other pages were still being removed, and the clean-up
  failed on the first page that vanished under it. The deletes now settle
  first and one clean-up runs for the batch; a page that is already gone is
  skipped. Nothing was lost before either: the next ingest finished the job.
- **The [Test] commands wait their turn.** They report through their own
  notice, so the plugin did not count them as running: a second benchmark
  could start on top of the first, and so could an ingest. Loading the
  runtime, the grammar fix, the benchmark and the JSON test now refuse while
  something else runs, and everything else refuses while they do.

## 1.0.27 — 2026-11-02

The whole interface speaks Japanese and Simplified Chinese, the model runs
on LiteRT-LM 0.18 and writes about a third faster, and ingest writes cards
in the note's own language with tags it has checked.

- **The whole interface speaks Japanese and Simplified Chinese** (#166).
  After the chat panel in 1.0.26, the rest follows the **Interface
  language** setting: the settings page, every notice, the status bar,
  the review and confirmation dialogs (ingest preview, scan, Tidy, the
  review board, the spot-check and contradiction reports, the setup card)
  and the command names. Changing the language redraws the settings page
  and the chat panel at once; command names switch after the plugin
  reloads. Warnings and failures still go to `log.md` in English, so the
  log reads the same whatever the interface says. The [Test] developer
  commands and the Check setup report stay English: their output is for
  pasting into an issue.
- **The LiteRT-LM runtime moves from 0.15.0 to 0.18.0** (#167). The
  calls this plugin makes, the runtime's file names and the GPU it asks
  for (`high-performance`) are the same in both. 0.18.1 is skipped: npm
  marks it deprecated because its WebAssembly does not match its JS, and
  the dependency is pinned exactly so it cannot be pulled in. On an
  Apple-silicon Mac the model writes about a third faster: 39 tokens a
  second against 29.
- **An update to a new runtime downloads it once, by itself.** The runtime
  now lives in `wasm/<version>/` inside the plugin folder. The file names
  are the same in every release, so the flat `wasm/` used until now would
  have served the new plugin the old runtime. On the first start after
  updating, the 0.15 files are deleted and the 0.18 ones are fetched the
  first time you ask something, about 20-31 MB, as on a fresh install.
- **Cards follow the note: its language, its length, its subject.**
  A card for a note in Chinese, Japanese or Korean is written in that
  language; it used to come out in English. Tags stay English, so notes in
  different languages still meet under one tag. A card now has one key
  point per section of the note, between 3 and 12, instead of 3 to 5 for
  every note, and each point is asked to be a specific fact; sections of
  pitfalls or exam points are asked for by name.
- **Tags from the wiki's list are checked before they stay.** Ingest took
  tags from the front of the wiki's tag list: a note on JavaScript's data
  types was tagged data-science, and a note on compound interest
  programming. The list is now split into tags the note names and the
  rest, and a reused tag the note does not name is put to the model as a
  yes-or-no against the card. In a test over 24 notes from other fields
  (cooking, law, medicine, finance, maths, physics, philosophy, in four
  languages) wrong tags went from 4 to 0 and every card came out in its
  note's language, in about the same time. It is not airtight yet: on
  project notes a broad tag such as software-architecture can still pass
  the check.
- **A formula can no longer fail a card.** A backslash in model output
  that starts no valid JSON escape, as LaTeX does, is repaired before the
  reply is given up on.

## 1.0.26 — 2026-10-24

The chat panel speaks Japanese and Simplified Chinese, the spot-check says
which pages it read, and a stray click no longer loses a draft or hides a
running task.

- **The chat panel speaks Japanese and Simplified Chinese** (#166). It
  follows Obsidian's language; **Interface language** under Chat in
  settings picks one instead. Everything the panel shows is translated:
  the three modes and their menu, the chips, placeholders, the context
  chip, buttons and tooltips, the history list and the messages in the
  thread. The questions the chips send stay in English for now, because a
  translated question is classified differently by search: the Japanese
  and Chinese "draft an outline" were read as questions about the whole
  collection. Prompts to the model and what is written into the vault
  stay in English. Settings, notices, the other dialogs and command names
  follow in later changes.
- **Adding a language is one file.** The text lives in `src/texts/`, one
  file per language, keyed, with English as the fallback for any key a
  language lacks. A test holds every file to the keys and placeholders of
  `en.ts`, so a new language is checked without a new test.
- **The spot-check report lists the pages it read.** Under the summary,
  *Pages read this run* folds out to each page, linked, and why it was
  read: least borne out by its note, or drawn at random. A clean report
  could not be told apart from one that read the same pages as last time.
- **A stray click no longer throws away a draft.** Review dialogs (the
  ingest preview, scan review, tidy, related links, tags and links) stayed
  open only until the first click on the dimmed background, which closed
  them and discarded output the model had just spent tens of seconds on.
  They now close only from Cancel, the close button or Escape. Closing the
  ingest preview also says that nothing was written, instead of ending in
  silence that looked like a failed ingest.
- **A running task's notice stays until the task ends.** Clicking the
  progress notice in the top-right corner closed it, and with it the only
  sign that an ingest, a scan or a test command was still running. It now
  ignores clicks while the task runs; the notice with the result still
  closes on a click.

## 1.0.25 — 2026-10-18

The chat panel says where answers come from and keeps the chats you move on
from, and Korean questions find the notes about their subject.

- **The chat panel has one button for where answers come from.** The three
  mode pills under the box become **This note ▾**, which opens a menu of the
  three modes with what each one reads. An empty panel lists them under
  *Answer from*, so switching before the first question is one click, and
  a hint points at the button once, until you press *Got it* or open it.
- **＋ starts a new chat, and 🕘 brings an old one back.** ＋ moves the chat
  on screen into a history list instead of deleting it; 🕘 opens the list,
  searchable by any question asked, with a bin on each row. The last 30
  chats are kept in the plugin's own folder, not in your vault.
- **A refusal in This note offers the wiki and the vault more often.** An
  answer such as "I cannot teach you Korean. It does not contain any
  information about…" was not recognised as a refusal, so it came with no
  way to ask somewhere that could answer.
- **The panel's colours are its own.** Send, the mode button and the
  *Ask the wiki* / *Ask across your vault* buttons are violet in every
  theme, where Send was black, or took the theme's accent and turned pink.
  The route buttons were grey and looked like one more source tag.
- **Send sits at the right edge of the box.** The Stop button before it,
  hidden while nothing runs, took away the space that was meant to push it
  there; on a wide panel Send floated in the middle of the row.
- **Every page is reached by the provenance spot-check.** Once card scores
  stopped tying, ranking alone read the same eight pages on every run and
  never reached the lowest-scoring ones. Three of the eight places now go to
  pages drawn at random from the rest, so a page anywhere in the order is
  read within a few runs (#168).
- **A reworded key point is no longer ranked as suspect.** The score counted
  words such as "must", "occur" and "within" as claims and dropped "read" and
  "write" as instruction words, so a faithful paraphrase scored as the most
  suspect point in the wiki.
- **Korean questions find the notes about their subject.** Particles stay on
  the noun in Korean, so 로스팅에 in a question never matched 로스팅을 in a
  note, and the words of the question's grammar outweighed its subject. Terms
  are now matched on the stem, Korean question scaffolding is ignored, and a
  Korean list, recent, collection or own-notes question is recognised, as is
  a Korean refusal (#169).

## 1.0.24 — 2026-10-06

The checks that keep the wiki honest look in the right places.

- **The provenance spot-check reads the pages most likely to be wrong.** It
  used to read the first eight pages in file order, every run, so a page past
  the eighth was never checked. Every card is now matched against its source
  note without the model, and the eight least borne out go to the model;
  pages that tie take turns.
- **A mention the note never uses is reported.** It is listed in the
  provenance report, and it is a reason on the review board when the note
  has not changed since ingest.
- **Tidy lists the subjects that are ready for a concept page.** A tag or
  mention shared by enough pages, with no page written above them yet, now
  shows in the check with its page count.
- **A long answer no longer costs the follow-up its history.** At a small
  context window an answer longer than the history allowance was dropped
  whole, and the next question arrived alone. The most recent answer is now
  shortened to fit instead.
- **The Developer commands setting describes all the `[Test]` commands.** It
  said four and there are seven.
- **The licence is GPL-3.0.** You may still use, study, change and share
  the plugin; something built on it and distributed has to be offered under
  the same licence, with its source. Versions up to 1.0.23 remain MIT.

## 1.0.23 — 2026-10-06

A follow-up is answered as a follow-up, and Wiki mode knows what day it is.

- **A follow-up with the search box unticked reaches the model with the
  conversation before it.** In Vault mode with *Notes first* unticked and
  nothing attached, each turn was filed under one thread and the next
  question read the history of another, so every follow-up to a general
  question arrived alone. One function now decides the thread for both.
- **A short follow-up is searched with the question it continues.** Search
  used only the words of the current question, so *in an interview* after
  a question about `toString` found interview notes, or nothing. A question
  of at most three terms is now searched together with the one before it,
  in Vault and in Wiki. A short question on a new subject can pull in one
  note from the previous one; that is the price, and it is the cheaper
  mistake.
- **Wiki mode has two chips: Scan a folder and Find connections.** The
  third, *Added this week?*, goes. Its answer was `index.md` with dates on
  it, and it had been answering from a prompt — so the model was given a
  dozen log lines and no idea what day it was, and named pages that had not
  been added in a week that was not this one.
- **The wiki prompt carries today's date.** A date question typed into the
  box — *what did I add this week?* — is no longer answered blind.
- **The README opens with how to start.** Quick start, who it is not for
  and what it needs now come before the feature list, and there is an FAQ.
  The long form of every feature moved to `docs/features.md`. The Japanese
  README has the same quick start and FAQ.

## 1.0.22 — 2026-09-25

The row under the chat box fits, whatever width the sidebar is.

- **It wraps instead of clipping.** Three pills, the box in Vault mode, four
  icon buttons and Send did not fit a sidebar narrower than about 480px, and
  because the row could not wrap, whatever was on the right was pushed out of
  view — Send first. Measured in a replica with the real stylesheet: up to
  five controls clipped before, none now at any width from 300px up. At usual
  widths it is still one line.
- **The box beside the pills says "Notes first."** The full sentence was the
  widest thing in the row, and is now its tooltip.
- **The mode pills are one size in every state.** The selected pill could be
  drawn taller than the other two by a theme's styling of a focused or filled
  button; every state now locks the box, and a pill blurs after a click so no
  focus ring lingers. Keyboard focus is untouched.
- **Their labels sit centred.** With a line height of 1, interface fonts with
  tall ascenders set the glyphs about a pixel low; measured under the Things
  theme with Apple SD Gothic Neo, they now sit within a fifth of a pixel of
  centre.
- **Wiki mode is back to three chips.** There were four, so the row wrapped.
  *What's still open?* goes: the skills menu already asks it of whatever the
  chat is grounded in, and the wiki-wide version is a sentence in the box.

## 1.0.21 — 2026-09-23

- **The debug log uses `console.debug`.** The one console call the
  directory's review flagged was debug output behind the Developer toggle;
  `debug` is the method the plugin guidelines allow for exactly that. No
  behaviour change.

## 1.0.20 — 2026-09-20

The settings page on Obsidian 1.13 and later shows everything again.

- **Ten rows were invisible on Obsidian 1.13+.** On 1.13 Obsidian renders a
  settings tab from its declarative definitions and never calls the older
  `display()` once those exist — and this tab kept its model download,
  *Check setup*, the knowledge-folder rename, the folder map and its repair
  button, the setup card, *Organize tags*, *Open skills folder*, the scan
  guidance and the *Save answers into* setting only in `display()`. Every
  user on 1.13 had been without all of them, including the button the last
  two releases pointed at. Each row is now shared by both pages and drawn
  in place on the declarative one; before 1.13 nothing changes. *Save
  answers into* is a declared control now, so it also turns up in settings
  search.

## 1.0.19 — 2026-09-20

When the notes have nothing, Vault says so and stops. And the seconds
between pressing Enter and the first token are no longer a blind spot.

- **Nothing found means nothing answered.** A Vault search that finds no
  note about the subject renders one sentence, the notes that name it in
  passing as links, and *Ask Gemma 4 E4B anyway* — and stops, before the
  engine is even loaded, so it is instant. Answering regardless put a
  paragraph the model invented under a line reporting your notes had
  nothing, with only a warning label between them. The unticked box is
  unchanged: there you asked for the model, so the model answers.
- **Busy from the moment a question is sent.** The busy flag used to go up
  only after the context was built — in Vault mode a model call and a read
  of every note body — and for those seconds every guard in the plugin read
  idle: a second Enter started a concurrent generation on one engine, and
  Ingest or Improve could start a second GPU operation. The flags go up
  first now, and one place puts them down on every way out.
- **A deleted attachment is an error you can see.** A note attached with
  **+** and then deleted made the next question fail silently — the
  question on screen, nothing under it, and the dead pill still there to
  do it again every time. The pill now disappears when its note does, and
  a failure while preparing the answer is shown in the thread.
- **A leak, closed.** Each two-part Vault answer left its first
  conversation unreleased for as long as the panel was open.
- **Check setup names the GPU.** The plugin's own GPU probe asked for an
  adapter with no preference, so on a laptop with two GPUs it could report
  one card while the model ran on another. It now makes the same request
  the runtime does, the check names the adapter, and on Windows an Intel
  or AMD integrated GPU is a note that gives the Graphics setting to switch
  Obsidian to the dedicated card. Issue #149.

## 1.0.18 — 2026-09-14

Vault reads more of what it finds, finds what it used to miss, and can be
told not to look. And a stuck install can now say what is wrong with it.

- **Check setup (diagnostics).** Five checks — desktop, WebGPU, free disk
  space, the runtime, the model — each with a sentence saying what to do,
  and a report to paste into a bug report that carries versions, hardware
  and file sizes and nothing from your vault. In the command palette, under
  the model row in settings, and named by every failure toast, which used
  to send you to the developer console. A fresh install reports two notes
  and no failures: not downloaded yet is not broken.
- **Folders are evidence.** A note's folder now ranks it, weighted by how
  much of the vault that folder covers: a folder over one note in twenty
  is worth close to a title hit, one over a quarter of the vault is worth
  almost nothing, and a flat vault is unaffected. Nine notes in a
  TouchDesigner folder named the subject nowhere else; on a vault past
  four hundred notes they were unreachable, and now they are not.
- **The budget is filled, not divided.** The material cap was split four
  ways whatever the notes' length, so four short matches left most of it
  unspent and the fifth match unread. Notes are taken best-first until the
  budget is gone, each capped as before. On a real vault: four notes read
  became six to eleven, with prefill unchanged because the cap is.
- **A list is the whole answer.** Asked which notes are about something,
  you get the notes: the ones about the subject described one line each,
  the ones that merely mention it as links, and no paragraph on what the
  subject is underneath. That paragraph still follows a subject question.
  The list prompt asks for the exact number of lines, in the model's own
  words, so it no longer pastes one boilerplate sentence for every note or
  stops after two.
- **Two phrasings, one answer.** The Chinese verb for "talk about" was not
  a stopword and matched lecture scripts and explainers; a particle pair
  the segmenter returns as one piece was scored as a word. Both are
  stopwords now, and the same question in Chinese and English returns the
  same notes.
- **Search my notes first.** A box beside the mode pills, Vault only,
  ticked by default. Untick it and the question goes straight to Gemma 4
  E4B: no search, the chip reads *Gemma 4 E4B only · notes not searched*,
  the placeholder and the box itself say so, the answer carries the usual
  warning and cannot be filed, and a line above it offers to search and
  ask again. Notes attached with **+** are still used. The box ticks itself
  again whenever you return to Vault, so it cannot be left off by accident.
- **Small.** The *Searching N notes* line counts the notes it searches,
  not the wiki folder too. The third-mode poster shows Vault as shipped.

## 1.0.17 — 2026-09-10

A clean review. No behaviour changes.

- **The filesystem guard speaks through the typed boundary.** The
  confinement added in 1.0.16 called the raw Node modules directly, which
  the community directory's checker — running without Node's type
  definitions — reads as untyped, and reported eleven times. It now goes
  through the same typed wrappers as every other call, so the untyped
  modules are touched only on the four lines that cast them.
- **The settings tab no longer calls a deprecated method on itself.** It
  rebuilt the pane after a change by calling its own `display()`, which
  Obsidian 1.13 deprecates. The body is `redraw()`; `display()` delegates
  to it and is written once, where the app requires it. The 1.11.4 floor
  is unchanged.
- **The mode word on the empty screen is underlined with a border.** The
  underline properties that place and weight the line are only partially
  supported on 1.11.4. A one-pixel border is the construct the folder-path
  link has carried since 1.0.13.

## 1.0.16 — 2026-09-10

Vault mode, corrected. 1.0.15 made it the plugin's headline and its
default; this is what a first session in it actually runs into.

- **The question is understood before the vault is searched.** Lexical
  search finds the word it is given: *js* found `main.js` and missed the
  note on closures that never spells out JavaScript. The subject now goes
  to the model first, in one short cached call, which answers what it is
  and what it covers — javascript, ecmascript, closures, and the Chinese
  and Japanese names. The search runs on your words plus those, yours
  weighing more, and the line under the question says what it is looking
  for. An expansion term matches as a whole word, so *web* is not
  *WebView*, and a word the vault uses everywhere cannot promote a note on
  its own.
- **The Sources row is the notes this answer used.** A two-part answer fed
  its own second half back as history, so *Gemma 4 E4B adds* appeared
  twice — once written by the model above the Sources row and once by the
  plugin below it — and notes named in an earlier list resurfaced as
  material for a later question they had nothing to do with. A turn now
  carries what it feeds back separately from what it shows.
- **The excerpt is the text around the words that got the note ranked.**
  Ranking weighted terms by rarity and excerpting did not, so a connective
  piece on line one spent the whole budget before the one mention of the
  subject on line ninety, and a note ranked up for *coffee* reached the
  model without the word in it — which the model then reported, truthfully,
  as not mentioning coffee. One weighting serves both now.
- **Notes first, then Gemma 4 E4B, always.** A list of matching notes ended
  at the list; it now carries the model's own answer about the subject
  under it, as the two-part answer does. Asked what you wrote about
  something no note is about, the answer is where it comes up in the ones
  that mention it, then the model's own answer — not a plea that it cannot
  see your files, which is what a 4B model says when handed the question as
  typed.
- **A question about the collection gets the collection.** Asked what
  connects your notes, Vault used to retrieve the notes containing the word
  *connects*. It now answers from the folder layout and recent titles,
  labelled as that, and points at Wiki, where the cards can hold enough to
  answer properly. Hits are deduplicated by note name, so a vault that
  keeps the same note in two folders shows it once.
- **Search that reads words, not fragments.** Sliding two-character pieces
  of a Chinese question produced non-words that occurred in one note by
  accident and, under rarity weighting, became the heaviest term in the
  question. Words now come from `Intl.Segmenter`, with stoplists in
  English, French, German, Spanish, Chinese and Japanese, an instruction
  stoplist in the same six, elisions split, and lone Chinese characters
  rejoined. A chip-filled question retrieves by what follows its colon. The
  rarity decay is smooth, so a term in half the vault is worth a little
  rather than nothing.
- **A phrase is looked for whole.** A two- or three-word subject —
  *system design*, *React Native* — is one term. Its words apart rank a
  note but never make it *about* the subject, so a résumé with "system" in
  one line and "design" in another stays a mention. The model's expansions
  are kept whole too: a one-word Chinese or Japanese name is one term, a
  multi-word English one is a phrase.
- **About means the title or a tag, exactly.** Each hit is labelled *about*
  or *mentions*, and only the *about* notes are read into the answer. A tag
  `react-native` is no longer the word *react*; a heading ranks a note but
  is one section of a note about something else. Body scores are divided by
  the square root of the note's length, so the two longest work logs in a
  vault stop leading every list.
- **French, German and Spanish.** List questions (*quelles notes*, *welche
  Notizen*, *qué notas*) are drawn as links like the English and Japanese
  ones, and *mes notes* / *meine Notizen* / *mis notas* are read as being
  about your vault.
- **The panel opens on This note.** The note already in front of you is a
  lighter first move than a search across everything, and it is the one
  answer you can check at a glance. Vault and Wiki are one pill away. A
  saved default of *vault* goes back to *note*, because 1.0.15 wrote that
  value into every install that had said *direct*: it was this plugin's
  choice, not a person's. A saved *note* or *wiki* is untouched.
- **Every filesystem call is confined to the plugin's own folder.** The
  model and the runtime are written with Node's `fs`, because
  `vault.adapter` buffers a whole file into memory and cannot resume a
  dropped download from a byte offset — which the community directory's
  scanner reports, correctly, as "can read and write any file on the
  system". Every call now resolves its path and is refused unless it lands
  inside `.obsidian/plugins/<this plugin>/`. The root is set once at load
  and cannot be widened. Both ends of a rename are checked, `..` is spent
  before the comparison, and a sibling folder whose name merely starts with
  the same characters is refused.
- **Every screen names the wiki folder and calls each mode one thing.**
  Wiki mode's own screen says it reads the cards in `gemma-wiki/` — in its
  title, in what it is good for, and in the input placeholder. Wiki mode
  used to describe Vault as "a note as you wrote it, filed or not" while
  This note called it "any note in your vault"; there is one sentence per
  mode now, wherever it is pointed at from. The mode name in those
  sentences is an underlined word in the accent colour instead of a third
  pill on a screen that already carries two rows of buttons.

## 1.0.15 — 2026-09-09

Chat can finally read your vault. Direct becomes Vault, and it is the
default.

- **Vault mode.** Every question searches every note in your vault as
  written — titles, tags, headings, then the bodies of the likely ones —
  and the answer's shape follows from what was found. Notes matched: what
  they say first, under *From your notes* with a Sources row, then the
  model's own answer under *Gemma 4 E4B adds* with the usual warning, each
  from its own conversation so the two never bleed. Nothing matched: one
  line says so, and the model answers alone. Asked *which* notes cover
  something, it lists them as links before the model speaks; asked what you
  edited recently, it answers from file dates; asked what the vault is, with
  nothing to match, it answers from the folder layout. The wiki folder is
  excluded — that layer has its own mode.
- **Search that survives a real vault.** Terms are weighted by how rare they
  are in your notes, so the connective pieces a question splits into — most
  of every note in a language without word spaces — count for nothing and
  the longest note no longer wins every query. Two-letter tokens like `js`
  match as whole words. Identical files in two folders count once. Each
  note contributes the text around the question's words, capped, so five
  long notes no longer mean a minute of prefill during which the panel
  showed nothing.
- **Three modes that look like three things.** The chip under the title
  says what each reads and how much of it there is — *Your notes · 379
  files*, *gemma-wiki/ · 12 cards, 2 concept pages*, or *empty*. The chip
  rows differ in shape; Wiki gains *Added this week?*. The Sources row is
  labelled *Notes* or *Cards*. The empty panel says what the mode reads,
  what it is good for, and which question belongs in the other two. A
  collection-shaped question asked in Vault — what connects, what is
  missing — gets its answer and a line pointing at Wiki, or at Scan a
  folder when nothing is filed yet.
- **A question in the wrong mode is routed, not refused.** Under an answer
  that retrieval could not ground or the model declined, buttons re-ask it
  in the modes that can answer, without retyping.
- **Standing instructions and the README** from 1.0.14 are unchanged. A
  saved default of *direct* becomes *vault*. The pills read This note ·
  Vault · Wiki.

## 1.0.14 — 2026-09-09

One setting that reaches every answer, and a README that says who this is
not for.

- **Standing instructions.** A textarea under Settings → Chat whose text is
  added to every answer in every mode — a language, a length, a tone, a
  format — so the things you used to retype each time are said once. It is
  appended after the mode's own rules and says so: an instruction shapes how
  an answer is written, and where it pulls against what a grounded answer may
  draw on, the grounding rules win. Empty text leaves the prompt untouched;
  text over 2,000 characters is cut and the cut is marked.
- **The README says who this is not for.** A short section before the
  requirements — phone, no WebGPU, no 3 GB to spare, needs frontier-model
  knowledge, sources that are not Markdown — so a reader who is not the
  audience finds out in ten seconds instead of after a download. The
  comparison table gains the two rows it was missing (no index on disk, no
  paid tier), the scan habit names the Web Clipper folder, and the status line
  and test badge finally agree with the build.
- **Repository upkeep.** Dependabot leaves TypeScript majors to a person after
  a grouped bump pulled one in ahead of the linter's peer range; the workflow
  actions took their weekly pins.

## 1.0.13 — 2026-09-08

Relink gets faster, and the listing catches up with 1.0.12.

- **Relink places pages from their metadata before it asks the model.** An
  empty Related section used to cost one model call per page, about twenty
  seconds each. Two pages that share a tag, or whose summaries share enough
  terms, are now linked without a call — deterministically, so the same wiki
  gives the same suggestions every time. Only a page the metadata cannot place
  goes to the model, exactly as before. The status line says how many were
  placed without it.
- **The README says you can also just ask it things.** Direct mode shipped in
  1.0.12; the copy describing it did not. It does now, in both languages, with
  the limitation in the same sentence: a 4B model is weaker at general
  knowledge than anything behind an API.
- **Two developer commands for measuring rather than guessing.** Where the time
  goes reports how long each pipeline step spent inside the model, from the
  work you actually did; Benchmark this machine runs five fixed notes so a
  number from your GPU is comparable with one from someone else's. Both sit
  behind the Developer commands toggle and neither sends anything anywhere.

## 1.0.12 — 2026-09-07

Chat gains a third mode and stops getting in the way of ordinary things.

- **Direct: ask the model on its own.** Gemma 4 E4B is a general model, and
  until now the only way to use it as one was to ask a grounded question that
  failed and press the hatch that appeared underneath. Direct sits third,
  after This note and Wiki — the order is how much of your own material stands
  behind the answer. Grounded stays the default, there is no Sources row, and
  a Direct answer still cannot be filed into the wiki: the wiki only ever
  holds what came from something you wrote.
- **The transcript can be selected and copied.** Obsidian's side panels do not
  select by default because they are chrome, and a transcript is not chrome.
  Questions, answers and notices are all selectable now; buttons are not.
- **A question you already asked can be edited.** Hover it, press Edit, change
  the wording, Enter to ask again. Everything from that question onward is
  dropped — from the thread and from the model's history together — because
  the answers below were to the old wording.
- **A skill that reads your vault's shape.** Folder structure, in Direct mode,
  hands the model your folder tree — names and note counts, nothing read from
  inside any file, the wiki folder excluded — and asks how to organise it. No
  grounded mode could see the vault's shape: This note sees one file, Wiki
  sees ingested pages.
- **An empty note offers the same way out the wiki does.** Asking something
  general with a new note open ended at "I did not follow your request" and
  nothing followed, while the identical question in Wiki mode offered to ask
  Gemma directly. The hatch was wired to a signal only Wiki mode ever set.
- **Settings survive being renamed.** Saved settings now pass through a
  versioned migration table before they are trusted. The bare spread could not
  tell a key you never set from one saved under an old name, and a key stored
  with the wrong type went through the type assertion untouched.
- **A closed JSON object is no longer reported as a truncated sentence.** The
  first real calibration sample flagged every valid reply mid-sentence,
  because JSON ends in a brace rather than a full stop.

## 1.0.11 — 2026-09-06

Fixes a fresh install failing before the model prompt ever appears (#123).

- **The runtime's glue script is downloaded before it is required.** 1.0.7
  switched the runtime from a `<script>` tag to `require()` so the plugin
  could be listed, but only the `.wasm` half of the runtime reached disk
  through the loopback server that downloads on a miss — the `.js` glue was
  required straight off disk, and on a machine that had never run an earlier
  version nothing had ever put it there. The result was
  `Cannot find module …/wasm/litertlm_wasm_internal.js` and no model prompt.
  The resolver now goes through the same downloader the server uses, and the
  status bar shows the fetch while it runs.

## 1.0.10 — 2026-09-06

Documentation only, for the same reason 1.0.9 was: the directory snapshots the
README when a version is released, and the whole opening was rewritten after
1.0.9 shipped.

- **The README opens on the reader's problem rather than on the runtime.** The
  first line named Gemma 4 E4B, LiteRT-LM and WebGPU — the right answer for
  someone already comparing local-AI plugins, and the wrong one for everyone
  else. It now opens on the vault full of things you clipped and never
  reopened, and the architecture closes the section instead of starting it.
- **What it does is six scannable lines instead of two paragraphs.** The store
  truncates the Overview behind "Show more", so the first screen is most of
  what a visitor reads. Every claim survived the move, including the two that
  matter most: sources are listed by the plugin rather than generated by the
  model, and tags come from one shared vocabulary rather than whatever each
  note invented.
- **The head is the logo, the title, and the sentence.** The poster above the
  title was the same image the store already shows in its gallery, so the
  listing page opened with it twice; it is gone, and the logo is back at 96px.
- **One sentence across the store, the README and the manifest.** The centred
  tagline still opened on the runtime, three lines above a section that opens
  on the backlog. Both now say what the store listing says.
- **The Japanese README says the same things in the same order**, and no longer
  claims the plugin is awaiting review — it has been in the store since 1.0.8.

## 1.0.9 — 2026-09-05

Documentation only. It exists because the directory snapshots the README when
a version is released, so three fixes made after 1.0.8 were sitting in the
repository while the store page still showed the text they corrected.

- **The Benchmarks takeaway is no longer half crossed out.** GFM strikes
  through text between *single* tildes, not only double ones, and the
  paragraph used `~` twice for "approximately" — `~28 s` in one clause and
  `~29 tok/s` two sentences later. The two paired up and struck out
  everything between, including the entire explanation of why the cold start
  is a one-time cost rather than a per-call tax. Invisible in the source.
  `check:release` now fails on two tildes in one line.
- **The tagline says the model's name once.** "Gemma 4 E4B runs inside
  Obsidian's own process. Build Andrej Karpathy's living LLM wiki with Gemma
  4 E4B." was one claim written as two sentences, each naming the model,
  under a kicker that already said it. Now one sentence, in all three places
  it appears.
- **The masthead is the name people arrived by.** Both READMEs opened with
  "Gemma Wiki" while the listing they were clicked from says "Gemma 4 E4B LLM
  Wiki". The short form stays everywhere else — it is the vault folder, the
  demo host, the settings pane — but the long one introduces it.

## 1.0.8 — 2026-09-05

### Fixed

- **Improve no longer truncates the rewrite at 2,048 tokens.** The output cap
  read `Math.min(2048, estimate + 300)` under a comment saying it was not a
  flat ceiling. It fired on the default setting: with a 64,000-token context
  the chunker is handed 24,000 tokens, so an ordinary long note is **one**
  chunk — not even the multi-pass warning appeared — and its rewrite stopped
  a fifth of the way through. A 40 KB English note estimates at 10,002 tokens
  and was given 2,048. CJK was hit hardest, at 1.5 tokens per character
  against 0.25 for Latin. The budget now follows the input, and the invariant
  — never below what the input estimates at — is held by three tests instead
  of by a comment.
- **A failed model call no longer reads as an empty result.** Provenance
  returned `[]` on a bad parse, a failed generation *and* a thrown error —
  the same value it returns when every key point traced cleanly, so a run
  that never finished reported the page as verified. The report now
  distinguishes the two: "6 checked, 0 flagged, 2 could not be checked".
- **One JSON extractor for all eight model calls.** Two strategies were in
  use side by side: a regex from the first brace to the *last* one anywhere
  in the reply, and fence-stripping that did nothing when the model put a
  sentence before the fence. Braces are counted now, skipping string literals
  and escapes, and the failure is named — `no-json`, `cut-off`,
  `invalid-json` — so a reply that ran out of room is distinguishable from
  one that returned prose.
- **Repetition loops are caught.** A loop lands inside a valid JSON string,
  so `summary` is a string and `tags` has three entries whether the summary
  says something or says one phrase forty times. Ingest now spends its retry
  on it, and Improve keeps the author's text. Thresholds are deliberately
  conservative and not yet calibrated; `[Test] JSON reliability test` prints
  the two measurements on every run so they can be.

### Added

- **Tidy notices pages about the same subject.** A fifth repair, model-free
  like the rest of the check: same canonical title, one page's title named in
  another's `mentions:`, or two identifying mentions in common — with a
  mention carried by a quarter of the wiki treated as a topic rather than an
  identity, so a vault with a strong central theme does not pair everything
  with everything. It **links** each pair and stops. Nothing is merged,
  nothing is deleted, and there is no setting that turns merging on: two
  notes about one subject are two pieces of writing, and which to keep is
  yours.
- **`schema.md` gains an `## Aliases` section.** Approving a retag already
  decides that `llm-eval` means `evals`; that decision is now written down
  instead of thrown away, which is what lets a page still carrying the old
  tag be recognised as the same subject. Hand-editable like the other five
  sections, and an alias onto a rejected tag is ignored.

### Docs

- The comparison table makes the claim that is actually ours: **every other
  implementation of this pattern needs a second thing installed and running**
  — true even of the ones offering a fully-local mode, because local there
  means a daemon you keep alive. The other eight rows are the price, stated
  plainly: one model and no bringing your own, no mobile and structurally so,
  markdown only, English interface.
- The store, README and tour now open in the same order: Gemma 4 E4B running
  locally and free, then Karpathy's LLM wiki, then chat.

### Internal

- **The Node surface is declared rather than inferred.** The directory's
  review reported ~150 `no-unsafe-*` findings, none of them about this code:
  its scanner type-checks without our dependencies installed, so `node:fs`,
  `node:path` and `node:http` resolved to `any`. One file now names the 14
  `fs`, 4 `path` and 1 `http` functions this plugin calls and crosses the
  boundary once. Measured under the scanner's condition: **200 findings
  before, 0 after.** `lib` also moves to ES2022, because `Array.prototype.at`
  was resolving only by accident through a dependency's lib reference.
- **169 tests**, up from 101.

## 1.0.7 — 2026-09-05

The release that makes the plugin installable from inside Obsidian.

### Fixed

- **No `<script>` element is created any more.** The vendor's WASM loader
  injected one to load the Emscripten glue, and the community directory
  reports that as an Error — which blocks installation, not just the badge.
  The glue is a UMD bundle, and this plugin runs in a Node-integrated
  renderer, so it is now `require()`d off disk instead: a pinned local path,
  nothing injected into the page, nothing that can be redirected. Strictly
  more auditable than the script tag it replaces.
- A model-file write that fails now rejects with an `Error` whatever the
  platform types resolve to.

### Changed

- **Renamed to Gemma 4 E4B LLM Wiki.** "LiteRT" is the runtime — our detail,
  not the reader's vocabulary — and it was carrying a third of the name.
  Checked against all 7,313 listed plugins: no other name contains "gemma".
  The id is unchanged, so existing installs are unaffected.
- The description leads with what runs it, what it builds, and what you do
  with it: Gemma 4 E4B, Karpathy's LLM wiki, chat.

### Internal

- **101 tests** over a module that imports nothing, run by `node:test` with
  zero new dependencies. Every incident of the last week — a manifest patched
  into invalid JSON twice, a tagline committed cut off mid-sentence, vault
  docs naming commands that had been merged away — is a class these cover.
- `check:release` now asserts the bundle contains no script injection, so a
  build that loses the substitution fails here rather than in a review.

## 1.0.6 — 2026-09-05

### Added

- **Settings appear in Obsidian's settings search** (1.13+). Eight settings are
  declared through `getSettingDefinitions()` with descriptions and aliases, so
  typing "tokens", "badge" or "ignore" finds the right one. `display()` stays
  for the 1.11.4 floor and for the parts of the pane that are not settings —
  the model download with live progress, the folder-state table, the buttons
  that open a file.

### Fixed

- A failed model-file write now rejects with an `Error` whatever the platform
  types resolve to. Everything downstream — the `instanceof Error` checks, the
  status toast printing `.message` — already assumed one.
- The context-window dropdown would have opened with nothing selected under
  the declarative API: its options are keyed by string while the setting is
  stored as a number. Caught by the behavioural test, not by review.

## 1.0.5 — 2026-09-05

One sentence, everywhere. The store description, the README opening and the
demo tour now carry the same finalized pitch — "Gemma 4 runs inside Obsidian's
own process through LiteRT-LM and WebGPU, bringing free local AI directly to
your vault" — with the store copy adapted to the directory's rules
("in-process", no product name, 246 characters). The logo now renders on the
store page too: the Overview renderer rewrites relative `<img src>` but not
`srcset` inside `<source>`, so the dark-mode logo 404'd exactly where dark
mode is the default. This release exists to hand the directory the new
description, which it only reads from a release.

## 1.0.4 — 2026-09-05

### Fixed

- The clickable paths in the settings folder map are underlined with a border
  instead of `text-decoration-color` + `text-underline-offset`, which Obsidian
  only partially supports at the 1.11.4 floor this plugin declares. On an older
  Electron the rule degraded to a full-colour underline at the default offset,
  and the hover state had nothing left to change.

### Docs

- The README makes its case once. The opening pitch, two full-width images and
  then a second longer telling of the same pitch had pushed the table of
  contents below the fold; every claim in the repeated paragraphs is made with
  more detail in the section directly beneath them. The three-layer diagram
  moved down to where the three layers are explained.
- Every mention that makes a claim about the model now says **Gemma 4 E4B** —
  the variant that actually ships — rather than "Gemma 4", the family. The
  plugin's registered name is unchanged.
- The status note was still announcing 1.0.0.

## 1.0.3 — 2026-09-05

Everything the community directory's automated review found, fixed or answered.

### The two errors that were ours

- The description no longer says "Obsidian" — the directory rejects the word
  as redundant, and now our own release check does too.
- The chat input's auto-grow sets its height through `setCssStyles` instead of
  assigning `el.style` directly.

### The error that is not ours, explained where reviewers read

The one dynamic `<script>` creation lives in `@litertjs/wasm-utils` — it is
how LiteRT-LM loads its Emscripten glue outside a worker, and it loads a file
from your own disk over the plugin's loopback server, never from the network.
The Privacy section now documents exactly this, with the allowlist and the
build-time version pin.

### Build verification

- `npm run build` now produces the byte-identical `main.js` the release
  carries: the build stamp defaults to the manifest version instead of the
  wall clock, which is what made the store's rebuild-and-diff check fail for a
  reason unrelated to the code.
- Release assets carry GitHub artifact attestations
  (`gh attestation verify main.js -R itsyuimorii/obsidian-gemma4-litert-wiki`).

### Cleanups from the same report

- A stray merge-conflict marker line in `styles.css` — shipped in 1.0.2,
  harmless to rendering, embarrassing anyway. Gone, along with duplicate
  properties and the one `!important`.
- `window.setTimeout`/`clearTimeout` for popout-window compatibility;
  `createDiv` where `createEl('div')` was; `messageEl` for the deprecated
  `noticeEl`; `revealLeaf` awaited; deprecated `setDynamicTooltip` dropped;
  every unused import removed and `noUnusedLocals` turned on so the next one
  cannot land.

### Left as-is, with reasons in the code

`fetch` stays for the model and runtime downloads — `requestUrl` buffers the
whole body, and one of these bodies is ~3 GB; streaming is what makes the
progress bar, the resume-from-byte-offset, and the stall timeout possible. The
control-character class in `safeFileName` is deliberate filename hygiene.

## 1.0.2 — 2026-09-05

- **Plugin ID is now `gemma-litert-wiki`** (was `gemma4-litert-wiki`). The
  community directory allows only lowercase letters and hyphens in an ID — no
  digits — and rejected the submission. If you installed manually under the
  old folder name, rename the folder to `gemma-litert-wiki`; your settings
  travel with it, since Obsidian keys them to the folder.
- The chat panel's view type follows the ID, so the panel re-docks once on
  first launch after this update.

## 1.0.1 — 2026-09-05

The chat panel becomes a conversation, keeps its thread, and can save it.

### Chat

- **Follow-ups work.** Prior turns now enter the model's context, so "why?"
  after an answer means why. History is scoped to what the current answer is
  grounded in — switch note or mode and the other thread's context never
  leaks — and it yields budget to the retrieved material rather than
  overflowing small context windows.
- **A closed panel keeps the thread.** The last conversation survives closing
  the tab, restarting Obsidian, and plugin updates, restored with its Sources
  rows and actions intact. If it was about a different note than the one now
  open, a line says so instead of silently re-grounding. Clear chat clears the
  saved copy too.
- **Save the whole conversation** — the 💾 button beside the bin returns.
  Threads land in `gemma-wiki/chats/`, one file each, named after the first
  question, with per-answer Sources. The folder has its own `index.md` listing
  every saved thread, newest first. **Nothing in `chats/` is ever retrieved,
  indexed, linted, or scanned** — a chat in the wiki index would be
  indistinguishable from a page, and answers are output, never input.

### Fixed

- Every "approve and write" path now reports failure; eleven of thirteen were
  silent, so deleting a note while its preview was open and then approving
  produced no error and no write — which read as success.
- Improve no longer overwrites edits made while it was running: it compares
  against its snapshot and refuses, saying your edit is intact. For a
  selection the check is positional, so typing above it can no longer shift
  the rewrite onto the wrong lines.
- The engine is released when the plugin unloads, so disabling or updating no
  longer keeps gigabytes of model resident until Obsidian restarts.
- The runtime download can no longer hang forever on a silent connection: a
  stall timer, re-armed by each arriving chunk, aborts with a message instead
  of leaving the plugin busy until restart.
- A renamed wiki folder now gets folder documentation naming the new folder;
  it was frozen at the default.

### Docs

- The README opens with a features table and a **What to run when** routine;
  after a scan that coined new tags, the completion notice now names Tidy as
  the next step.
- The demo deck gains an Improve scene — the one command that rewrites a note
  you wrote had no demo — and covers `chats/`.

## 1.0.0 — 2026-09-04

First public release. [Andrej Karpathy's LLM-wiki pattern](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f),
run by Gemma 4 E4B inside Obsidian's own process via LiteRT-LM and WebGPU — no
Ollama, no LM Studio, no API key, no account.

### The wiki layer

- **Ingest** a note into a `gemma-wiki/` card: one strict JSON extraction
  (summary, tags, key points, salient mentions, self-rated confidence) plus a
  validated pick of related pages from the index. Nothing is written without
  approval — every page is rendered in full in a review modal first.
- **Scan** whole folders for new or changed notes and review the drafts in one
  list, lowest confidence first. Opt-in by scope: with no folders named, it
  refuses to run rather than sweeping the vault.
- **`index.md` and `log.md`** — a one-line-per-page catalog that the query path
  reads before anything else, and an append-only, grep-friendly activity log.
- **Concept pages** built across every card sharing a tag or a mention, linking
  down into each; ingest ripples into them and member lists self-heal.

### Chat

- **Two modes**: grounded in the open note, or in the whole wiki via index-first
  retrieval. Sources are listed by the plugin, never cited by the model.
- Both modes separate a question of fact about your material (answered only from
  it, refused honestly otherwise) from a request to explain a term the material
  uses (explained, keeping what your notes say apart from what the term means).
- **⚡ skills** — Quiz, Flashcards and Find gaps ship built in; any markdown file
  dropped in `gemma-wiki/skills/` adds one of your own.
- Answers can be saved into your own notes, with the model and sources recorded
  in frontmatter.

### Keeping it honest

- **Saved answers are never retrieved.** Everything the wiki retrieves derives
  from a note you wrote — enforced structurally, not by convention: only
  `cards/` and `concepts/` are in the retrieval set.
- **Review board** for the three ways a page goes bad: low confidence, source
  drift caught by `source_hash`, and staleness.
- **Provenance spot-check** traces each key point back to a sentence in the raw
  note and flags what cannot be traced.
- **Contradiction sweep** flags pages that disagree, with the reason quoted, and
  never edits.
- **Tidy the wiki** — a model-free check (orphans, dead index entries, unindexed
  pages, tag drift) followed by four repairs you tick individually, each behind
  its own preview.

### Your notes

- **Improve formatting** rewrites long notes in passes, preserving wording and
  voice; fenced code blocks are never reflowed.
- **Suggest tags & links** proposes frontmatter tags and wiki links. These two
  are the only features that touch a raw note, and both always preview.

### Configuration as notes

`schema.md` holds your tag vocabulary, naming rules and a rejected list that
outranks the model. Everything the plugin writes is plain markdown in your
vault — no database, no other plugin needed to read it back.

### Privacy

Two one-time downloads, both cached on disk: the model from `huggingface.co`
and the LiteRT-LM WebAssembly runtime from `cdn.jsdelivr.net`, pinned at build
time to the version this bundle was compiled against. Nothing else leaves the
machine — no telemetry, no analytics, no server.
