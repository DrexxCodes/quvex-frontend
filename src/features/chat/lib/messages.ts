import type { Conversation, Message } from '../types';

const byTime = (a: Message, b: Message) => (a.createdAt < b.createdAt ? -1 : a.createdAt > b.createdAt ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : 0);

/**
 * Puts new messages into a conversation: the same message (by id) is kept once, a message I sent (matched by clientId) replaces its
 * "sending" copy, and the result is sorted by the server timestamp. Pure, so the cache, the live feed and a catch-up can all use it.
 */
export function mergeMessages(existing: Message[], incoming: Message[]): Message[] {
  const byId = new Map<string, Message>();
  const byClient = new Map<string, string>();
  const put = (m: Message) => {
    if (m.clientId) {
      const prior = byClient.get(m.clientId);
      if (prior && prior !== m.id) byId.delete(prior);
      byClient.set(m.clientId, m.id);
    }
    const had = byId.get(m.id);
    // a real (server) copy always beats a local one
    byId.set(m.id, had && !had.state && m.state ? had : m);
  };
  existing.forEach(put);
  incoming.forEach(put);
  return [...byId.values()].sort(byTime);
}

/** The newest server-confirmed message time, for catching up. */
export function newestConfirmed(messages: Message[]): string | null {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m && !m.state) return m.createdAt;
  }
  return null;
}

/** Where "since" should start: a little before the newest saved message, so one that landed late is not missed. */
export function syncFrom(newest: string, overlapMs: number): string {
  return new Date(new Date(newest).getTime() - overlapMs).toISOString();
}

/** Whether a saved history can be joined to a fresh page without a hole between them. */
export function isContiguous(cached: Message[], fresh: Message[]): boolean {
  const newestCached = newestConfirmed(cached);
  const oldestFresh = fresh[0]?.createdAt;
  return !newestCached || !oldestFresh || newestCached >= oldestFresh;
}

export interface DayGroup {
  key: string;
  label: string;
  items: Message[];
}

const lagosDay = (iso: string) => new Intl.DateTimeFormat('en-CA', { timeZone: 'Africa/Lagos' }).format(new Date(iso));

export function dayLabel(iso: string, now = new Date()): string {
  const day = lagosDay(iso);
  if (day === lagosDay(now.toISOString())) return 'Today';
  if (day === lagosDay(new Date(now.getTime() - 86_400_000).toISOString())) return 'Yesterday';
  return new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso));
}

export function groupByDay(messages: Message[], now = new Date()): DayGroup[] {
  const out: DayGroup[] = [];
  for (const m of messages) {
    const key = lagosDay(m.createdAt);
    const last = out.at(-1);
    if (last && last.key === key) last.items.push(m);
    else out.push({ key, label: dayLabel(m.createdAt, now), items: [m] });
  }
  return out;
}

export const clockTime = (iso: string) => new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', hour: 'numeric', minute: '2-digit' }).format(new Date(iso));

/** "10:42" today, "Yesterday", or a short date: the right-hand time in the chat list. */
export function listTime(iso: string, now = new Date()): string {
  const label = dayLabel(iso, now);
  if (label === 'Today') return clockTime(iso);
  if (label === 'Yesterday') return label;
  return new Intl.DateTimeFormat('en-NG', { timeZone: 'Africa/Lagos', day: 'numeric', month: 'short' }).format(new Date(iso));
}

/** Newest activity first. */
export const sortConversations = (list: Conversation[]): Conversation[] => [...list].sort((a, b) => (a.activityAt < b.activityAt ? 1 : a.activityAt > b.activityAt ? -1 : 0));

/** Rooms have a details pane, and so do chats with a seller or agent. A chat with a plain buyer has nothing to show. */
export const hasDetails = (c: Conversation): boolean => c.kind === 'group' || c.peer?.avatarKind === 'seller';

/** Display name of a chat: the room name, or the other person. */
export const chatTitle = (c: Conversation): string => (c.kind === 'group' ? (c.name ?? 'Room') : (c.peer?.name ?? 'Chat'));

/** The row Supabase realtime sends (snake_case) as a Message. */
export interface MessageRow {
  id: string;
  client_id: string | null;
  conversation_id: string;
  sender_member_id: string | null;
  kind: 'text' | 'attachment' | 'system';
  body: string;
  attachment: Message['attachment'];
  created_at: string;
}
export const fromRow = (r: MessageRow): Message => ({
  id: r.id,
  clientId: r.client_id,
  conversationId: r.conversation_id,
  senderMemberId: r.sender_member_id,
  kind: r.kind,
  body: r.body,
  attachment: r.attachment,
  createdAt: r.created_at,
});

/** Last-message preview the same way the server words it. */
export function previewOf(m: Message): string {
  if (m.kind === 'attachment' && !m.body.trim()) return `Shared ${m.attachment?.title ?? 'an item'}`;
  return m.body.replace(/\s+/g, ' ').trim().slice(0, 140) || 'New message';
}
