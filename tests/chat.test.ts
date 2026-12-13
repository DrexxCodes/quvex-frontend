import { describe, expect, it } from 'vitest';
import { groupByDay, isContiguous, listTime, mergeMessages, newestConfirmed, previewOf, sortConversations, syncFrom } from '../src/features/chat/lib/messages';
import type { Conversation, Message } from '../src/features/chat/types';

const msg = (id: string, at: string, over: Partial<Message> = {}): Message => ({ id, clientId: null, conversationId: 'c1', senderMemberId: 'm1', kind: 'text', body: id, attachment: null, createdAt: at, ...over });

describe('mergeMessages', () => {
  it('sorts by server time and keeps each message once', () => {
    const out = mergeMessages([msg('b', '2026-12-12T10:02:00Z'), msg('a', '2026-12-12T10:01:00Z')], [msg('b', '2026-12-12T10:02:00Z'), msg('c', '2026-12-12T10:03:00Z')]);
    expect(out.map((m) => m.id)).toEqual(['a', 'b', 'c']);
  });
  it('replaces the sending copy with the server copy by clientId', () => {
    const local = msg('local-x', '2026-12-12T10:00:00Z', { clientId: 'x', state: 'sending' });
    const out = mergeMessages([local], [msg('srv-1', '2026-12-12T10:00:01Z', { clientId: 'x' })]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ id: 'srv-1' });
    expect(out[0]?.state).toBeUndefined();
  });
  it('never lets a local copy overwrite a confirmed one', () => {
    const out = mergeMessages([msg('a', '2026-12-12T10:00:00Z')], [msg('a', '2026-12-12T10:00:00Z', { state: 'failed' })]);
    expect(out[0]?.state).toBeUndefined();
  });
  it('breaks equal times by id so the order is stable', () => {
    const out = mergeMessages([], [msg('b', '2026-12-12T10:00:00Z'), msg('a', '2026-12-12T10:00:00Z')]);
    expect(out.map((m) => m.id)).toEqual(['a', 'b']);
  });
});

describe('catching up', () => {
  it('finds the newest confirmed message and starts a little before it', () => {
    const list = [msg('a', '2026-12-12T10:00:00Z'), msg('l', '2026-12-12T10:05:00Z', { state: 'sending' })];
    expect(newestConfirmed(list)).toBe('2026-12-12T10:00:00Z');
    expect(syncFrom('2026-12-12T10:00:00.000Z', 120_000)).toBe('2026-12-12T09:58:00.000Z');
  });
  it('knows when saved history and a fresh page leave a hole', () => {
    const saved = [msg('a', '2026-12-12T08:00:00Z')];
    expect(isContiguous(saved, [msg('z', '2026-12-12T09:00:00Z')])).toBe(false);
    expect(isContiguous(saved, [msg('a', '2026-12-12T08:00:00Z'), msg('z', '2026-12-12T09:00:00Z')])).toBe(true);
    expect(isContiguous([], [msg('z', '2026-12-12T09:00:00Z')])).toBe(true);
  });
});

describe('display helpers', () => {
  const now = new Date('2026-12-12T12:00:00Z');
  it('groups by Lagos day with Today and Yesterday', () => {
    const g = groupByDay([msg('a', '2026-12-10T12:00:00Z'), msg('b', '2026-12-11T12:00:00Z'), msg('c', '2026-12-12T09:00:00Z'), msg('d', '2026-12-12T10:00:00Z')], now);
    expect(g.map((x) => x.label)).toEqual(['10 Dec 2026', 'Yesterday', 'Today']);
    expect(g[2]?.items).toHaveLength(2);
  });
  it('words the list time', () => {
    expect(listTime('2026-12-11T12:00:00Z', now)).toBe('Yesterday');
    expect(listTime('2026-12-01T12:00:00Z', now)).toMatch(/1 Dec/);
  });
  it('previews an attachment without text by its title', () => {
    expect(previewOf(msg('a', '2026-12-12T10:00:00Z', { kind: 'attachment', body: '', attachment: { type: 'product', id: 'p', title: 'Phone', subtitle: null, priceKobo: null, priceNote: null, imageUrl: null, href: '/p' } }))).toBe('Shared Phone');
  });
  it('sorts chats by latest activity', () => {
    const c = (id: string, activityAt: string) => ({ id, activityAt }) as Conversation;
    expect(sortConversations([c('a', '2026-12-12T10:00:00Z'), c('b', '2026-12-12T11:00:00Z')]).map((x) => x.id)).toEqual(['b', 'a']);
  });
});
