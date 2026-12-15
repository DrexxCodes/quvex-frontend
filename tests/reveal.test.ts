import { afterEach, describe, expect, it, vi } from 'vitest';
import { revealForAttention } from '../src/lib/reveal';

const stub = () => ({ scrollIntoView: vi.fn(), focus: vi.fn() });
const setMotion = (reduce: boolean) => vi.stubGlobal('window', { matchMedia: () => ({ matches: reduce }) });

afterEach(() => vi.unstubAllGlobals());

describe('revealForAttention', () => {
  it('scrolls to the middle, smoothly, then focuses without a second scroll', () => {
    setMotion(false);
    const el = stub();
    revealForAttention(el);
    expect(el.scrollIntoView).toHaveBeenCalledWith({ block: 'center', inline: 'nearest', behavior: 'smooth' });
    expect(el.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
  it('jumps instantly for people who asked for reduced motion', () => {
    setMotion(true);
    const el = stub();
    revealForAttention(el);
    expect(el.scrollIntoView).toHaveBeenCalledWith(expect.objectContaining({ behavior: 'auto' }));
  });
  it('can scroll to a group but focus a control inside it', () => {
    setMotion(false);
    const group = stub();
    const chip = stub();
    revealForAttention(group, chip);
    expect(group.scrollIntoView).toHaveBeenCalledTimes(1);
    expect(group.focus).not.toHaveBeenCalled();
    expect(chip.focus).toHaveBeenCalledWith({ preventScroll: true });
  });
  it('does nothing when there is nothing to show', () => {
    expect(() => revealForAttention(null)).not.toThrow();
    expect(() => revealForAttention(undefined)).not.toThrow();
  });
});
