'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import { SYNC_OVERLAP_MS } from '../constants';
import { readMessages, writeMessages } from '../lib/cache';
import { isContiguous, mergeMessages, newestConfirmed, previewOf, syncFrom } from '../lib/messages';
import type { Conversation, ItemType, Message } from '../types';
import { useChat } from './chat-context';

/**
 * One conversation's messages. Opens from the copy on this device (sorted by server time), loads the newest page, joins the two
 * when there is no hole between them, and then stays current from the live feed. Sending is optimistic: the line shows at once as
 * "sending", is matched to the server copy by its clientId, and can be retried if it fails.
 */
export function useThread(conversation: Conversation) {
  const { run, userId, signedIn } = useAuthedApi();
  const chat = useChat();
  const { patch, subscribe, live } = chat;
  const id = conversation.id;
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cursor, setCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const ref = useRef<Message[]>([]);
  const uid = useRef(userId);
  useEffect(() => {
    uid.current = userId;
  });

  const apply = useCallback((next: Message[]) => {
    ref.current = next;
    setMessages(next);
  }, []);
  const add = useCallback((incoming: Message[]) => apply(mergeMessages(ref.current, incoming)), [apply]);

  // keep the device copy in step
  useEffect(() => {
    const u = uid.current;
    if (!u || loading) return;
    const t = setTimeout(() => void writeMessages(u, id, messages), 500);
    return () => clearTimeout(t);
  }, [id, messages, loading]);

  // open (waits for the session: the token is not there for the first instant)
  useEffect(() => {
    if (!signedIn) return;
    let alive = true;
    // the thread component is keyed by conversation, so every state here starts fresh for each chat
    void (async () => {
      const saved = userId ? await readMessages(userId, id) : [];
      if (!alive) return;
      if (saved.length) {
        apply(saved);
        setLoading(false);
      }
      try {
        const page = await run((t) => chatApi.messages(t, id, null));
        if (!alive) return;
        const base = isContiguous(saved, page.items) ? saved : [];
        apply(mergeMessages(base, page.items));
        // older pages are reached by the cursor of the page just loaded; messages already saved on this device are simply seen twice and kept once
        setCursor(page.nextCursor);
        setHasMore(page.hasMore);
        setError(null);
      } catch (e) {
        if (alive) setError(errorText(e));
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [id, userId, signedIn, run, apply]);

  const catchUp = useCallback(async () => {
    if (!signedIn) return;
    const newest = newestConfirmed(ref.current);
    try {
      const page = newest
        ? await run((t) => chatApi.since(t, id, syncFrom(newest, SYNC_OVERLAP_MS)))
        : await run((t) => chatApi.messages(t, id, null));
      add(page.items);
    } catch {
      /* the next attempt will do */
    }
  }, [run, id, add, signedIn]);

  // live feed, then a catch-up when the tab wakes; a poll while realtime is down
  useEffect(() => {
    const off = subscribe(id, (m) => add([m]));
    const wake = () => document.visibilityState === 'visible' && void catchUp();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    const timer = live ? null : setInterval(wake, 8_000);
    return () => {
      off();
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      if (timer) clearInterval(timer);
    };
  }, [id, subscribe, add, catchUp, live]);

  // realtime (re)connected: close any gap
  useEffect(() => {
    if (live) void catchUp();
  }, [live, catchUp]);

  const loadOlder = useCallback(async () => {
    if (loadingOlder || !hasMore || !cursor) return;
    setLoadingOlder(true);
    try {
      const page = await run((t) => chatApi.messages(t, id, cursor));
      add(page.items);
      setCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoadingOlder(false);
    }
  }, [loadingOlder, hasMore, cursor, run, id, add]);

  const deliver = useCallback(async (local: Message, attachment?: { type: ItemType; id: string }) => {
    try {
      const out = await run((t) => chatApi.send(t, id, { clientId: local.clientId!, body: local.body, ...(attachment ? { attachment } : {}) }));
      add([out.message]);
      patch(id, { activityAt: out.message.createdAt, lastMessage: { preview: previewOf(out.message), at: out.message.createdAt, mine: true } });
    } catch (e) {
      setError(errorText(e));
      apply(ref.current.map((m) => (m.id === local.id ? { ...m, state: 'failed' as const } : m)));
    }
  }, [run, id, add, apply, patch]);

  const send = useCallback((body: string, attachment?: Attachment0) => {
    const clientId = crypto.randomUUID();
    const local: Message = {
      id: `local-${clientId}`,
      clientId,
      conversationId: id,
      senderMemberId: conversation.myMemberId,
      kind: attachment ? 'attachment' : 'text',
      body,
      attachment: attachment ?? null,
      createdAt: new Date().toISOString(),
      state: 'sending',
    };
    setError(null);
    add([local]);
    return deliver(local, attachment ? { type: attachment.type, id: attachment.id } : undefined);
  }, [id, conversation.myMemberId, add, deliver]);

  const retry = useCallback((m: Message) => {
    apply(ref.current.map((x) => (x.id === m.id ? { ...x, state: 'sending' as const } : x)));
    return deliver(m, m.attachment ? { type: m.attachment.type, id: m.attachment.id } : undefined);
  }, [apply, deliver]);

  const dismiss = useCallback((m: Message) => apply(ref.current.filter((x) => x.id !== m.id)), [apply]);

  return { messages, loading, error, hasMore, loadingOlder, loadOlder, send, retry, dismiss, setError };
}

type Attachment0 = NonNullable<Message['attachment']>;
