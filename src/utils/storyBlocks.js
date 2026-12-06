/**
 * Editor blocks to start a story lesson with (write.startFrom), built from the learner's story pieces
 * as GET /api/story/:courseId returns them. Plain data, so it can be tested without React.
 */

/** Headings for each piece in the "pieces" start: plan first (to delete when used), the sketch last (notes). */
export const PIECE_HEADINGS = {
  plan: 'My plan (delete it when you have used it)',
  opening: 'Opening',
  setting: 'Setting',
  dialogue: 'Dialogue',
  character: 'Character notes (turn into action or cut)',
};
const PIECES_ORDER = ['plan', 'opening', 'setting', 'dialogue', 'character'];

let counter = 0;
const block = (type, text) => ({ id: `story-${(counter += 1)}-${Date.now().toString(36)}`, type, text });

/** One paragraph block per non-empty line. */
export function textToBlocks(text) {
  return String(text || '')
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => block('paragraph', line));
}

/** A piece's own blocks when it has them (keeps headings and lists), with fresh ids; else its text. */
function pieceBlocks(p) {
  if (Array.isArray(p.blocks) && p.blocks.some((b) => b && typeof b.text === 'string' && b.text.trim())) {
    return p.blocks.filter((b) => b && typeof b.text === 'string').map((b) => block(b.type || 'paragraph', b.text));
  }
  return textToBlocks(p.text);
}

/**
 * 'pieces': the plan, opening, setting, dialogue and character sketch, each under a heading.
 * 'draft':  the most recent full version: the revised story (final) or, before that, the draft.
 * Returns [] when there is nothing to start from.
 */
export function storyStartBlocks(startFrom, pieces) {
  const by = Object.fromEntries((pieces || []).filter((p) => p?.text).map((p) => [p.piece, p]));
  if (startFrom === 'draft') {
    const latest = [by.final, by.draft].filter(Boolean).sort((a, b) => String(b.createdAt).localeCompare(String(a.createdAt)))[0];
    return latest ? pieceBlocks(latest) : [];
  }
  if (startFrom === 'pieces') {
    return PIECES_ORDER.flatMap((k) => (by[k] ? [block('h2', PIECE_HEADINGS[k]), ...pieceBlocks(by[k])] : []));
  }
  return [];
}

/** Which earlier lessons a start needs, for the "write these first" note. */
export const STARTS_NEED = { pieces: ['opening', 'setting', 'dialogue'], draft: ['draft'] };
