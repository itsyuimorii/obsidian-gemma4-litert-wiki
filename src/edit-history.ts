import { App, MarkdownView, Modal, normalizePath, TFile } from 'obsidian';
import { t } from './i18n';
import { notify } from './notify';
import { appendLog } from './wiki-store';
import { contentHash, diffLines, pruneAiEdits, type AiEdit } from './pure';

// Improve and Suggest tags & links are the two commands that write into a note
// you wrote. Both show a preview first, but a preview is read before the write
// and regretted after it. So the text from before each write is kept here, and
// can be put back.
//
// It lives in the plugin's own folder, not the vault: a copy of a note inside
// the vault would be synced, searched, and picked up by a scan as a note of
// its own.

const FILE = 'ai-edits.json';

function storePath(app: App, dir: string | undefined, id: string): string {
  return normalizePath(`${dir ?? `${app.vault.configDir}/plugins/${id}`}/${FILE}`);
}

export class AiEditHistory {
  constructor(
    private app: App,
    private dir: string | undefined,
    private pluginId: string
  ) {}

  private get path(): string {
    return storePath(this.app, this.dir, this.pluginId);
  }

  async list(): Promise<AiEdit[]> {
    const adapter = this.app.vault.adapter;
    try {
      if (!(await adapter.exists(this.path))) return [];
      const parsed: unknown = JSON.parse(await adapter.read(this.path));
      return Array.isArray(parsed) ? pruneAiEdits(parsed as AiEdit[], Date.now()) : [];
    } catch {
      // A damaged history file loses the history, never the note.
      return [];
    }
  }

  private async save(edits: AiEdit[]): Promise<void> {
    await this.app.vault.adapter.write(this.path, JSON.stringify(pruneAiEdits(edits, Date.now())));
  }

  /** Records a write the plugin just made. `after` is the note's text right after it. */
  async record(path: string, op: AiEdit['op'], before: string, after: string): Promise<AiEdit | null> {
    if (before === after) return null;
    const at = Date.now();
    const entry: AiEdit = { id: `${at}-${contentHash(path)}`, path, op, at, before, afterHash: contentHash(after) };
    await this.save([entry, ...(await this.list())]);
    return entry;
  }

  /**
   * The note as it stands now. An open editor can hold text the file on disk
   * does not have yet — a selection Improve just replaced is saved a moment
   * later — and that text is what the reader is looking at.
   */
  async currentText(file: TFile): Promise<string> {
    for (const leaf of this.app.workspace.getLeavesOfType('markdown')) {
      const view = leaf.view;
      if (view instanceof MarkdownView && view.file?.path === file.path) return view.editor.getValue();
    }
    return this.app.vault.read(file);
  }

  /** Whether the note was changed after the plugin wrote into it. */
  async changedSince(edit: AiEdit): Promise<boolean | null> {
    const file = this.app.vault.getAbstractFileByPath(edit.path);
    if (!(file instanceof TFile)) return null;
    return contentHash(await this.currentText(file)) !== edit.afterHash;
  }

  /**
   * Puts the text from before `edit` back. The restore is itself recorded, so
   * a restore that was a mistake can be put back too.
   */
  async restore(edit: AiEdit): Promise<boolean> {
    const file = this.app.vault.getAbstractFileByPath(edit.path);
    if (!(file instanceof TFile)) {
      notify('warn', t('notice.aiEdit.missing', { path: edit.path }));
      return false;
    }
    const current = await this.currentText(file);
    await this.app.vault.modify(file, edit.before);
    await this.record(file.path, 'restore', current, edit.before);
    await appendLog(this.app.vault, 'restore', file.basename);
    notify('done', t('notice.aiEdit.restored', { name: file.basename }));
    return true;
  }

  /**
   * The undo offered right after a write. Straight back when nothing changed
   * since; otherwise the history window opens on this edit, because putting it
   * back would also remove what was typed after it.
   */
  async undo(edit: AiEdit): Promise<void> {
    const changed = await this.changedSince(edit);
    if (changed === false) {
      await this.restore(edit);
      return;
    }
    new AiEditHistoryModal(this.app, this, edit.id).open();
  }
}

/** Every write the plugin made into your notes, each with a diff and a way back. */
export class AiEditHistoryModal extends Modal {
  private edits: AiEdit[] = [];
  private selected: string | null;
  private listEl!: HTMLElement;
  private detailEl!: HTMLElement;

  constructor(
    app: App,
    private history: AiEditHistory,
    selected: string | null = null
  ) {
    super(app);
    this.selected = selected;
  }

  async onOpen() {
    const { contentEl } = this;
    contentEl.addClass('gemma4-edits-modal');
    contentEl.createEl('h3', { text: t('modal.aiEdit.title') });
    contentEl.createDiv({ cls: 'gemma4-edits-intro', text: t('modal.aiEdit.intro') });
    this.edits = await this.history.list();
    if (!this.edits.length) {
      contentEl.createDiv({ cls: 'gemma4-edits-empty', text: t('modal.aiEdit.empty') });
      return;
    }
    const body = contentEl.createDiv({ cls: 'gemma4-edits-body' });
    this.listEl = body.createDiv({ cls: 'gemma4-edits-list' });
    this.detailEl = body.createDiv({ cls: 'gemma4-edits-detail' });
    if (!this.selected || !this.edits.some((e) => e.id === this.selected)) this.selected = this.edits[0].id;
    this.renderList();
    await this.renderDetail();
  }

  private renderList() {
    this.listEl.empty();
    for (const e of this.edits) {
      const row = this.listEl.createDiv({ cls: `gemma4-edits-row${e.id === this.selected ? ' is-selected' : ''}` });
      row.createDiv({ cls: 'gemma4-edits-row-name', text: e.path.split('/').pop()?.replace(/\.md$/, '') ?? e.path });
      row.createDiv({
        cls: 'gemma4-edits-row-meta',
        text: `${t(`modal.aiEdit.op.${e.op}`)} · ${new Date(e.at).toLocaleString()}`,
      });
      row.addEventListener('click', () => {
        this.selected = e.id;
        this.renderList();
        void this.renderDetail();
      });
    }
  }

  private async renderDetail() {
    const edit = this.edits.find((e) => e.id === this.selected);
    this.detailEl.empty();
    if (!edit) return;
    const file = this.app.vault.getAbstractFileByPath(edit.path);
    if (!(file instanceof TFile)) {
      this.detailEl.createDiv({ cls: 'gemma4-edits-warn', text: t('notice.aiEdit.missing', { path: edit.path }) });
      return;
    }
    const current = await this.history.currentText(file);
    const changed = contentHash(current) !== edit.afterHash;
    this.detailEl.createDiv({ cls: 'gemma4-edits-path', text: edit.path });
    if (changed) this.detailEl.createDiv({ cls: 'gemma4-edits-warn', text: t('modal.aiEdit.changedSince') });
    this.detailEl.createDiv({ cls: 'gemma4-edits-legend', text: t('modal.aiEdit.legend') });

    // Now on one side, what a restore would leave on the other: the one
    // comparison that answers "what happens if I press this".
    const diff = this.detailEl.createDiv({ cls: 'gemma4-edits-diff' });
    for (const line of diffLines(current, edit.before)) {
      if (line.kind === 'same') continue;
      diff.createDiv({
        cls: `gemma4-edits-line is-${line.kind}`,
        text: `${line.kind === 'add' ? '+' : '−'} ${line.text}`,
      });
    }
    if (!diff.childElementCount) diff.createDiv({ cls: 'gemma4-edits-same', text: t('modal.aiEdit.noDifference') });

    const bar = this.detailEl.createDiv({ cls: 'gemma4-edits-actions' });
    const btn = bar.createEl('button', {
      cls: changed ? 'mod-warning' : 'mod-cta',
      text: changed ? t('modal.aiEdit.restoreAnyway') : t('modal.aiEdit.restore'),
    });
    btn.disabled = !diff.querySelector('.gemma4-edits-line');
    btn.addEventListener('click', () => {
      btn.disabled = true;
      void this.history.restore(edit).then((ok) => {
        if (ok) this.close();
        else btn.disabled = false;
      });
    });
    const open = bar.createEl('button', { text: t('modal.aiEdit.openNote') });
    open.addEventListener('click', () => {
      void this.app.workspace.getLeaf(false).openFile(file);
      this.close();
    });
  }

  onClose() {
    this.contentEl.empty();
  }
}
