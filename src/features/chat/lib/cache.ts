import type { Conversation, Message } from '../types';

/**
 * Chats are kept on this device, per person, so a thread opens at once and is then brought up to date.
 * Messages go in IndexedDB keyed by id and are read back by conversation and server timestamp; the chat list is one small record.
 * At most KEEP messages are kept per conversation (the newest). Everything is removed on sign-out.
 * Storage can be missing, full or blocked (private windows): every call is safe and just does nothing then.
 */
const KEEP = 300;
const VERSION = 1;
const dbName = (userId: string) => `qvx-chat-${userId}`;

function open(userId: string): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(dbName(userId), VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        const messages = db.createObjectStore('messages', { keyPath: 'id' });
        messages.createIndex('byConversation', ['conversationId', 'createdAt']);
        db.createObjectStore('meta', { keyPath: 'key' });
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
      req.onblocked = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

const done = (tx: IDBTransaction) => new Promise<void>((resolve) => {
  tx.oncomplete = () => resolve();
  tx.onerror = () => resolve();
  tx.onabort = () => resolve();
});

const isLocal = (m: Message) => Boolean(m.state);

/** Oldest first. */
export async function readMessages(userId: string, conversationId: string): Promise<Message[]> {
  const db = await open(userId);
  if (!db) return [];
  try {
    const rows = await new Promise<Message[]>((resolve) => {
      const range = IDBKeyRange.bound([conversationId, ''], [conversationId, '￿']);
      const req = db.transaction('messages').objectStore('messages').index('byConversation').getAll(range);
      req.onsuccess = () => resolve(req.result as Message[]);
      req.onerror = () => resolve([]);
    });
    return rows;
  } catch {
    return [];
  } finally {
    db.close();
  }
}

export async function writeMessages(userId: string, conversationId: string, messages: Message[]): Promise<void> {
  const keep = messages.filter((m) => !isLocal(m)).slice(-KEEP);
  const db = await open(userId);
  if (!db) return;
  try {
    const tx = db.transaction('messages', 'readwrite');
    const store = tx.objectStore('messages');
    // replace this conversation's saved messages with the kept window
    const range = IDBKeyRange.bound([conversationId, ''], [conversationId, '￿']);
    const keys = store.index('byConversation').getAllKeys(range);
    keys.onsuccess = () => {
      const keepIds = new Set(keep.map((m) => m.id));
      for (const k of keys.result) if (!keepIds.has(String(k))) store.delete(k);
      for (const m of keep) store.put(m);
    };
    await done(tx);
  } catch {
    /* storage full or blocked: skip */
  } finally {
    db.close();
  }
}

export async function removeConversation(userId: string, conversationId: string): Promise<void> {
  await writeMessages(userId, conversationId, []);
}

export async function readConversations(userId: string): Promise<Conversation[] | null> {
  const db = await open(userId);
  if (!db) return null;
  try {
    return await new Promise<Conversation[] | null>((resolve) => {
      const req = db.transaction('meta').objectStore('meta').get('conversations');
      req.onsuccess = () => resolve((req.result as { items?: Conversation[] } | undefined)?.items ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  } finally {
    db.close();
  }
}

export async function writeConversations(userId: string, items: Conversation[]): Promise<void> {
  const db = await open(userId);
  if (!db) return;
  try {
    const tx = db.transaction('meta', 'readwrite');
    tx.objectStore('meta').put({ key: 'conversations', items: items.slice(0, 100), at: Date.now() });
    await done(tx);
  } catch {
    /* skip */
  } finally {
    db.close();
  }
}

/** Sign-out: forget this person's chats on this device. Without an id it forgets every person's. */
export function clearChatCache(userId?: string): void {
  try {
    if (typeof indexedDB === 'undefined') return;
    if (userId) {
      indexedDB.deleteDatabase(dbName(userId));
      return;
    }
    const all = (indexedDB as IDBFactory & { databases?: () => Promise<Array<{ name?: string }>> }).databases?.();
    void all?.then((list) => list.forEach((d) => d.name?.startsWith('qvx-chat-') && indexedDB.deleteDatabase(d.name)));
  } catch {
    /* skip */
  }
}
