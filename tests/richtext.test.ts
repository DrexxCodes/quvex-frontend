import { describe, expect, it } from 'vitest';
import { parseInline, parseRichText, richTextToPlain } from '@/features/product/richtext';

describe('rich text', () => {
  it('parses bold and italic', () => {
    expect(parseInline('a **b** _c_ d')).toEqual([
      { type: 'text', text: 'a ' }, { type: 'bold', text: 'b' }, { type: 'text', text: ' ' }, { type: 'italic', text: 'c' }, { type: 'text', text: ' d' },
    ]);
  });
  it('groups paragraphs and lists', () => {
    const b = parseRichText('Intro\n\n- one\n- two\n\n1. a\n2. b');
    expect(b.map((x) => x.type)).toEqual(['p', 'ul', 'ol']);
    expect(b[1]).toMatchObject({ items: [expect.any(Array), expect.any(Array)] });
  });
  it('keeps markup as text, never HTML', () => {
    const b = parseRichText('<script>alert(1)</script> **x**');
    expect(JSON.stringify(b)).toContain('<script>');
    expect(b[0]?.type).toBe('p');
  });
  it('plain text for snippets', () => expect(richTextToPlain('**Hi** there\n- a\n- b')).toBe('Hi there\na\nb'));
  it('handles empty and windows newlines', () => {
    expect(parseRichText('')).toEqual([]);
    expect(parseRichText('- a\r\n- b').map((x) => x.type)).toEqual(['ul']);
  });
});
