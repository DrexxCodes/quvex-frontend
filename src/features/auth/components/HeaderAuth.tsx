'use client';

import Link from 'next/link';
import { Avatar } from '@/components/avatars';
import { useSession } from '../hooks/use-session';

/** Client-side so public pages stay statically cacheable. Shows the avatar once the session is known. */
export function HeaderAuth() {
  const { session, ready } = useSession();
  const email = session?.user.email;

  if (!ready) return <span aria-hidden="true" className="size-11" />;
  if (!email) {
    return (
      <Link href="/login" className="tap hidden items-center rounded-full bg-primary px-5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover md:inline-flex">
        Sign in
      </Link>
    );
  }
  return (
    <Link href="/account" aria-label="Your account" className="tap inline-flex items-center justify-center rounded-full">
      <Avatar seed={email} size={36} />
    </Link>
  );
}
