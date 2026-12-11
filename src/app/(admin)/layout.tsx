import { Ban, ServerCrash } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { Card } from '@/components/ui/Card';
import { SignOutButton } from '@/features/auth';
import { getSessionContext } from '@/features/auth/server';
import { ScopeGate, ScopeProvider } from '@/features/iam';
import { getIam } from '@/features/iam/server';

function Blocked({ icon, title, body }: { icon: React.ReactNode; title: string; body: string }) {
  return (
    <main className="grid min-h-dvh place-items-center bg-background p-4">
      <Card className="max-w-md space-y-4 text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-muted text-muted-foreground">{icon}</span>
        <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
        <p className="text-sm text-muted-foreground">{body}</p>
        <SignOutButton />
      </Card>
    </main>
  );
}

/** Asks the IAM endpoint what this admin may do, then builds the menu and gates the page from the answer. */
export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const [ctx, { iam, error }] = await Promise.all([getSessionContext(), getIam()]);
  if (!iam) {
    return error === 'unavailable'
      ? <Blocked icon={<ServerCrash className="size-6" aria-hidden="true" />} title="Could not load your permissions" body="The server did not answer. Refresh in a moment." />
      : <Blocked icon={<Ban className="size-6" aria-hidden="true" />} title="Sign in again" body="Your session has ended." />;
  }
  if (!iam.active) {
    return <Blocked icon={<Ban className="size-6" aria-hidden="true" />} title="Your admin access is switched off" body="Another admin turned it off. Ask a super admin to switch it back on." />;
  }
  return (
    <DashboardShell title="Admin" navKey="admin" scopes={iam.scopes} user={{ name: ctx?.user.fullName ?? 'Admin', email: ctx?.user.email ?? '' }}>
      <ScopeProvider iam={iam}>
        <ScopeGate>{children}</ScopeGate>
      </ScopeProvider>
    </DashboardShell>
  );
}
