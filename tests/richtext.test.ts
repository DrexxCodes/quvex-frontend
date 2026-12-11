import { continueList, removeEmptyMarker, toggleList } from '@/features/product/richtext-edit';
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

describe('list editing', () => {
  it('continues numbered lists and renumbers what follows', () => {
    const r = continueList('1. a\n2. b', 4, 4)!;
    expect(r.text).toBe('1. a\n2. \n3. b');
    expect(r.start).toBe(8);
  });
  it('continues bullets', () => expect(continueList('- a', 3, 3)).toMatchObject({ text: '- a\n- ', start: 6 }));
  it('splits an item at the caret', () => expect(continueList('1. ab', 4, 4)!.text).toBe('1. a\n2. b'));
  it('ends the list on an empty item', () => expect(continueList('- a\n- ', 6, 6)).toMatchObject({ text: '- a\n', start: 4 }));
  it('ignores plain lines', () => expect(continueList('hello', 5, 5)).toBeNull());
  it('backspace removes an empty marker only', () => {
    expect(removeEmptyMarker('3. ', 3, 3)!.text).toBe('');
    expect(removeEmptyMarker('3. x', 4, 4)).toBeNull();
  });
  it('toggles lists on and off', () => {
    const on = toggleList('a\nb', 0, 3, 'ol');
    expect(on.text).toBe('1. a\n2. b');
    expect(toggleList(on.text, 0, on.text.length, 'ol').text).toBe('a\nb');
    expect(toggleList('1. a', 0, 4, 'ul').text).toBe('- a');
  });
});
