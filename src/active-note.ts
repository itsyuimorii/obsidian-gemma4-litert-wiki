/**
 * The open file, if it is a note.
 *
 * Obsidian's active file is whatever is open: a PDF, an image or a canvas as
 * readily as a note. Reading one of those as text gives the model noise, and
 * Improve or Suggest approved on one would write text into it and break it.
 */
export function noteOnly<T extends { extension: string }>(file: T | null): T | null {
  return file?.extension.toLowerCase() === 'md' ? file : null;
}
