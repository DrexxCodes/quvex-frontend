/**
 * Product descriptions are stored as a small, safe markup: paragraphs, "- " bullets, "1. " numbered lists,
 * **bold** and _italic_. It is parsed into plain data and rendered as React elements, never as HTML, so a
 * description can never inject markup or script.
 */
export type Inline = { type: 'text' | 'bold' | 'italic'; text: string };
export type Block = { type: 'p'; inline: Inline[] } | { type: 'ul' | 'ol'; items: Inline[][] };

const INLINE_RE = /(\*\*[^*\n]+\*\*|_[^_\n]+_)/g;

export function parseInline(text: string): Inline[] {
  return text
    .split(INLINE_RE)
    .filter(Boolean)
    .map((part): Inline => {
      if (part.length > 4 && part.startsWith('**') && part.endsWith('**')) return { type: 'bold', text: part.slice(2, -2) };
      if (part.length > 2 && part.startsWith('_') && part.endsWith('_')) return { type: 'italic', text: part.slice(1, -1) };
      return { type: 'text', text: part };
    });
}

export function parseRichText(source: string): Block[] {
  const blocks: Block[] = [];
  let para: string[] = [];
  let list: { type: 'ul' | 'ol'; items: Inline[][] } | null = null;

  const flushPara = () => {
    if (para.length) blocks.push({ type: 'p', inline: parseInline(para.join('\n')) });
    para = [];
  };
  const flushList = () => {
    if (list) blocks.push(list);
    list = null;
  };

  for (const raw of source.replace(/\r\n?/g, '\n').split('\n')) {
    const line = raw.trimEnd();
    const bullet = /^\s*[-*]\s+(.+)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.+)$/.exec(line);
    if (bullet || numbered) {
      flushPara();
      const type = bullet ? 'ul' : 'ol';
      if (list && list.type !== type) flushList();
      list ??= { type, items: [] };
      list.items.push(parseInline((bullet ?? numbered)![1]!));
    } else if (line.trim() === '') {
      flushPara();
      flushList();
    } else {
      flushList();
      para.push(line);
    }
  }
  flushPara();
  flushList();
  return blocks;
}

/** Plain text, for search snippets and lengths. */
export function richTextToPlain(source: string): string {
  return parseRichText(source)
    .map((b) => (b.type === 'p' ? b.inline.map((i) => i.text).join('') : b.items.map((it) => it.map((i) => i.text).join('')).join('\n')))
    .join('\n');
}
