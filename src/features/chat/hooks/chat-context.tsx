'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { useSupabase } from '@/features/auth';
import { errorText, useAuthedApi } from '@/features/orders/hooks/use-api';
import { chatApi } from '../api';
import { readConversations, writeConversations } from '../lib/cache';
import { fromRow, previewOf, sortConversations } from '../lib/messages';
import type { MessageRow } from '../lib/messages';
import type { Conversation, Message } from '../types';

interface ChatContextValue {
  userId: string | null;
  conversations: Conversation[];
  loading: boolean;
  error: string | null;
  canAttach: boolean;
  /** false while realtime is not connected: threads then poll. */
  live: boolean;
  unread: number;
  reload: () => Promise<void>;
  /** Add or replace one conversation (after starting a chat or making a room). */
  upsert: (c: Conversation) => void;
  remove: (id: string) => void;
  patch: (id: string, change: Partial<Conversation>) => void;
  /** Hear every new message of one conversation (live feed). */
  subscribe: (conversationId: string, fn: (m: Message) => void) => () => void;
}

const Ctx = createContext<ChatContextValue | null>(null);

export function useChat(): ChatContextValue {
  const v = useContext(Ctx);
  if (!v) throw new Error('useChat needs <ChatProvider>');
  return v;
}

/** The chat list, kept live. Everything on the chat pages shares this one list and one realtime connection. */
export function ChatProvider({ activeId, children }: { activeId: string | null; children: ReactNode }) {
  const supabase = useSupabase();
  const { run, signedIn, userId } = useAuthedApi();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [canAttach, setCanAttach] = useState(false);
  const [live, setLive] = useState(false);
  const listeners = useRef(new Map<string, Set<(m: Message) => void>>());
  const activeRef = useRef(activeId);
  const reloadTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => {
    activeRef.current = activeId;
  });

  const reload = useCallback(async () => {
    try {
      const page = await run((t) => chatApi.list(t, null));
      setConversations(sortConversations(page.items));
      setCanAttach(page.canAttach);
      setError(null);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setLoading(false);
    }
  }, [run]);

  const reloadSoon = useCallback(() => {
    if (reloadTimer.current) clearTimeout(reloadTimer.current);
    reloadTimer.current = setTimeout(() => void reload(), 400);
  }, [reload]);

  // first paint from this device, then the server
  useEffect(() => {
    if (!signedIn || !userId) return;
    let alive = true;
    void readConversations(userId).then((saved) => {
      if (alive && saved?.length) {
        setConversations((cur) => (cur.length ? cur : sortConversations(saved)));
        setLoading(false);
      }
    });
    const first = setTimeout(() => void reload(), 0);
    return () => {
      alive = false;
      clearTimeout(first);
    };
  }, [signedIn, userId, reload]);

  // keep the saved list in step (a short delay so a burst is one write)
  useEffect(() => {
    if (!userId || loading) return;
    const t = setTimeout(() => void writeConversations(userId, conversations), 600);
    return () => clearTimeout(t);
  }, [userId, conversations, loading]);

  // live feed
  useEffect(() => {
    if (!supabase || !userId) return;
    const channel = supabase
      .channel(`chat:${userId}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages' }, (payload) => {
        const m = fromRow(payload.new as MessageRow);
        listeners.current.get(m.conversationId)?.forEach((fn) => fn(m));
        let known = true;
        setConversations((prev) => {
          const c = prev.find((x) => x.id === m.conversationId);
          if (!c) {
            known = false;
            return prev;
          }
          const mine = m.senderMemberId === c.myMemberId;
          const viewing = activeRef.current === c.id && document.visibilityState === 'visible';
          const next: Conversation = {
            ...c,
            activityAt: m.createdAt,
            lastMessage: { preview: previewOf(m), at: m.createdAt, mine },
            unread: mine || viewing || m.kind === 'system' ? c.unread : c.unread + 1,
          };
          return sortConversations(prev.map((x) => (x.id === c.id ? next : x)));
        });
        if (!known) reloadSoon();
      })
      .on('postgres_changes', { event: '*', schema: 'public', table: 'chat_members', filter: `user_id=eq.${userId}` }, () => reloadSoon())
      .subscribe((status) => setLive(status === 'SUBSCRIBED'));
    return () => {
      setLive(false);
      void supabase.removeChannel(channel);
    };
  }, [supabase, userId, reloadSoon]);

  // back to the tab, or back online: catch up. Without realtime the list also refreshes on a timer.
  useEffect(() => {
    if (!signedIn) return;
    const wake = () => document.visibilityState === 'visible' && void reload();
    document.addEventListener('visibilitychange', wake);
    window.addEventListener('online', wake);
    const timer = live ? null : setInterval(wake, 30_000);
    return () => {
      document.removeEventListener('visibilitychange', wake);
      window.removeEventListener('online', wake);
      if (timer) clearInterval(timer);
    };
  }, [signedIn, live, reload]);

  useEffect(() => () => {
    if (reloadTimer.current) clearTimeout(reloadTimer.current);
  }, []);

  const upsert = useCallback((c: Conversation) => setConversations((prev) => sortConversations([c, ...prev.filter((x) => x.id !== c.id)])), []);
  const remove = useCallback((id: string) => setConversations((prev) => prev.filter((x) => x.id !== id)), []);
  const patch = useCallback((id: string, change: Partial<Conversation>) => setConversations((prev) => prev.map((x) => (x.id === id ? { ...x, ...change } : x))), []);
  const subscribe = useCallback((id: string, fn: (m: Message) => void) => {
    const set = listeners.current.get(id) ?? new Set();
    set.add(fn);
    listeners.current.set(id, set);
    return () => {
      set.delete(fn);
      if (!set.size) listeners.current.delete(id);
    };
  }, []);

  const unread = useMemo(() => conversations.filter((c) => c.unread > 0 && !c.muted).length, [conversations]);
  const value = useMemo<ChatContextValue>(
    () => ({ userId, conversations, loading, error, canAttach, live, unread, reload, upsert, remove, patch, subscribe }),
    [userId, conversations, loading, error, canAttach, live, unread, reload, upsert, remove, patch, subscribe],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
