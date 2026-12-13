# chat

Messages: one-to-one chats, group rooms (max 10), shared items, reports.

- **Shell**: `components/ChatShell.tsx` is mounted by `app/(chat)/chat/(app)/layout.tsx`, so the list, the open thread and the realtime connection survive moving between `/chat` and `/chat/:id`. The pages only pick the open chat.
- **Live**: `hooks/chat-context.tsx` subscribes to Supabase Realtime (`chat_messages` inserts, `chat_members` for me). If realtime is not connected, the list refreshes every 30 s and the open thread polls every 8 s.
- **Local cache**: `lib/cache.ts` keeps the chat list and up to 300 messages per chat in IndexedDB (per person, cleared on sign-out). A thread opens from it, loads the newest page, joins the two only when there is no hole, and merges by server timestamp (`lib/messages.ts`). Catch-up asks for everything since the newest saved message minus 2 minutes.
- **Sending**: optimistic, matched to the server copy by `clientId`, retry on failure.
- **Entry points**: `StartChatButton` (product, store, lodge, roommate post). `ChatBell` in the headers.
- **Push**: the service worker (`public/firebase-messaging-sw.js`) skips the banner when that chat is already open and visible.
