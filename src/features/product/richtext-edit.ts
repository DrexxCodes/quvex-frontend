/**
 * Pure editing helpers for the description textarea (see `RichTextEditor`). Each takes the current text and
 * selection and returns the next text and selection, or `null` when the browser's default should run.
 */
export interface EditResult { text: string; start: number; end: number }

const ITEM_RE = /^(\s*)(?:([-*])|(\d+)[.)])\s+(.*)$/;
const NUMBERED_RE = /^(\s*)(\d+)[.)]\s+/;

function lineBounds(text: string, pos: number) {
  const from = text.lastIndexOf('\n', pos - 1) + 1;
  const nl = text.indexOf('\n', pos);
  return { from, to: nl === -1 ? text.length : nl };
}

/** Renumbers the run of numbered lines that starts at `fromLine` (same indent), counting from `startAt`. */
function renumberFrom(text: string, fromLine: number, indent: string, startAt: number): string {
  const lines = text.split('\n');
  let n = startAt;
  for (let i = fromLine; i < lines.length; i++) {
    const m = NUMBERED_RE.exec(lines[i]!);
    if (!m || m[1] !== indent) break;
    lines[i] = lines[i]!.replace(NUMBERED_RE, `${indent}${n++}. `);
  }
  return lines.join('\n');
}

/** Enter inside a list item: continue the list (next number or bullet), or leave the list if the item is empty. */
export function continueList(text: string, start: number, end: number): EditResult | null {
  if (start !== end) return null;
  const { from, to } = lineBounds(text, start);
  const m = ITEM_RE.exec(text.slice(from, to));
  if (!m) return null;
  const [whole, indent = '', bullet, num, body = ''] = m;
  const markerLen = whole.length - body.length;
  if (start - from < markerLen) return null; // caret is in the marker or indent: default Enter

  if (body.trim() === '') {
    // Empty item + Enter ends the list.
    return { text: text.slice(0, from) + text.slice(to), start: from, end: from };
  }

  const nextNum = num ? Number(num) + 1 : 0;
  const marker = `${indent}${bullet ? '- ' : `${nextNum}. `}`;
  let next = `${text.slice(0, start)}\n${marker}${text.slice(start)}`;
  const caret = start + 1 + marker.length;
  if (num) {
    const lineIdx = next.slice(0, caret).split('\n').length; // zero-based index of the line after the new one
    next = renumberFrom(next, lineIdx, indent, nextNum + 1);
  }
  return { text: next, start: caret, end: caret };
}

/** Backspace right after an empty marker ("- " or "3. ") removes the marker. */
export function removeEmptyMarker(text: string, start: number, end: number): EditResult | null {
  if (start !== end) return null;
  const { from, to } = lineBounds(text, start);
  const m = ITEM_RE.exec(text.slice(from, to));
  if (!m || (m[4] ?? '').trim() !== '' || start !== to) return null;
  return { text: text.slice(0, from) + text.slice(to), start: from, end: from };
}

/** Toolbar list button: turns the selected lines into a list, or back into plain lines if they already are one. */
export function toggleList(text: string, start: number, end: number, kind: 'ul' | 'ol'): EditResult {
  const from = text.lastIndexOf('\n', start - 1) + 1;
  const nl = text.indexOf('\n', end);
  const to = nl === -1 ? text.length : nl;
  const lines = text.slice(from, to).split('\n');
  const isKind = (l: string) => {
    const m = ITEM_RE.exec(l);
    return !!m && (kind === 'ul' ? !!m[2] : !!m[3]);
  };
  const strip = (l: string) => l.replace(/^\s*([-*]|\d+[.)])\s+/, '');
  const nonEmpty = lines.filter((l) => l.trim() !== '');
  const allAlready = nonEmpty.length > 0 && nonEmpty.every(isKind);
  let n = 0;
  const block = lines
    .map((l) => {
      if (allAlready) return strip(l);
      if (l.trim() === '' && lines.length > 1) return l;
      return `${kind === 'ol' ? `${++n}. ` : '- '}${strip(l)}`;
    })
    .join('\n');
  const caret = from + block.length;
  // A single blank line becomes "- " / "1. " with the caret ready to type after the marker.
  return { text: text.slice(0, from) + block + text.slice(to), start: lines.length === 1 ? caret : from, end: caret };
}
