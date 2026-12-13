import { TopBar } from '@/components/layout/TopBar';
import { ChatShell } from '@/features/chat';

/** Messages. The shell (list, thread, details) sits here so it keeps its state while you move between chats; the pages below only pick which chat is open. */
export default function ChatLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <TopBar />
      <ChatShell />
      {children}
    </>
  );
}
