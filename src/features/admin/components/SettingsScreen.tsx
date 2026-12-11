'use client';

import { BadgeDollarSign, ClipboardCheck, SlidersHorizontal } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Field, Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { Switch } from '@/components/ui/Switch';
import { koboToNairaText, nairaToKobo } from '@/lib/format';
import type { PlatformSettings } from '@/features/settings';
import { NUMBER_FIELDS, MIN_UPLOAD_FEE_KOBO, UNIT_SUFFIX, parseField, toText } from '../settings-fields';
import { errorText } from '../hooks/use-admin-api';
import { useSettings } from '../hooks/use-settings';
import { useCan } from '@/features/iam';
import { PaystackCard } from './PaystackCard';

type Notice = { tone: 'ok' | 'error'; text: string } | null;

function ToggleRow({ title, body, checked, disabled, onChange }: { title: string; body: string; checked: boolean; disabled?: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
      <Switch aria-label={title} checked={checked} disabled={disabled} onCheckedChange={onChange} />
    </div>
  );
}

function CardHead({ icon: Icon, title, body }: { icon: typeof ClipboardCheck; title: string; body: string }) {
  return (
    <div className="flex items-center gap-3">
      <span className="grid size-11 place-items-center rounded-2xl bg-primary-soft text-primary-soft-foreground"><Icon className="size-5" aria-hidden="true" /></span>
      <div>
        <h2 className="text-base font-semibold">{title}</h2>
        <p className="text-sm text-muted-foreground">{body}</p>
      </div>
    </div>
  );
}

/** Platform settings. Toggles save the moment they are flipped; sellers see the change on their next request. */
export function SettingsScreen() {
  const { settings, error, save } = useSettings();
  const canPaystack = useCan('paystack.view'); // the Paystack connection has its own scope
  const [pending, setPending] = useState<Partial<PlatformSettings>>({});
  const [notice, setNotice] = useState<Notice>(null);
  const [feeText, setFeeText] = useState<string | null>(null);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<'fee' | 'rules' | null>(null);

  const view = useMemo(() => (settings ? { ...settings, ...pending } : null), [settings, pending]);

  async function apply(patch: Partial<PlatformSettings>, success: string) {
    setNotice(null);
    setPending((p) => ({ ...p, ...patch }));
    try {
      await save(patch);
      setNotice({ tone: 'ok', text: success });
      return true;
    } catch (e) {
      setNotice({ tone: 'error', text: errorText(e) });
      return false;
    } finally {
      setPending((p) => {
        const next = { ...p };
        for (const k of Object.keys(patch)) delete next[k as keyof PlatformSettings];
        return next;
      });
    }
  }

  if (error) return <Card className="mx-auto max-w-md py-10 text-center"><p className="font-medium">Could not load settings</p><p className="mt-1 text-sm text-muted-foreground">{error}</p></Card>;
  if (!settings || !view) {
    return (
      <div className="mx-auto grid max-w-6xl gap-5 lg:grid-cols-2" aria-busy="true">
        <Skeleton className="h-72 rounded-panel" /><Skeleton className="h-72 rounded-panel" />
      </div>
    );
  }

  const feeValue = feeText ?? koboToNairaText(view.uploadPaymentAmountKobo);
  const feeKobo = nairaToKobo(feeValue);
  const feeError = feeKobo === null ? 'Enter an amount like 500 or 1,500' : view.uploadPaymentEnabled && feeKobo < MIN_UPLOAD_FEE_KOBO ? 'At least ₦100 while the fee is on' : undefined;
  const feeDirty = feeKobo !== null && feeKobo !== settings.uploadPaymentAmountKobo;

  const parsed = NUMBER_FIELDS.map((f) => ({ f, text: draft[f.key] ?? toText(f, settings), result: parseField(f, draft[f.key] ?? toText(f, settings)) }));
  const rulesPatch: Partial<PlatformSettings> = {};
  for (const { f, result } of parsed) if ('value' in result && result.value !== settings[f.key]) Object.assign(rulesPatch, { [f.key]: result.value });
  for (const k of ['payoutFeePayer', 'payoutApproval'] as const) if (pending[k] !== undefined && pending[k] !== settings[k]) Object.assign(rulesPatch, { [k]: pending[k] });
  const rulesDirty = Object.keys(rulesPatch).length > 0;
  const rulesInvalid = parsed.some((p) => 'error' in p.result);

  return (
    <div className="mx-auto max-w-6xl space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Platform settings</h1>
        <p className="text-sm text-muted-foreground">Changes apply to sellers straight away. No deploy needed.</p>
      </div>

      {notice ? <p role={notice.tone === 'error' ? 'alert' : 'status'} className={`rounded-card px-4 py-3 text-sm ${notice.tone === 'error' ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}>{notice.text}</p> : null}

      <div className="grid items-start gap-5 lg:grid-cols-2">
        <div className="space-y-5">
          <Card className="space-y-5">
            <CardHead icon={ClipboardCheck} title="Approvals" body="Hold new listings until an admin reviews them." />
            <ToggleRow title="Review products before they go live" body="Publishing sends a product to the Approvals queue instead of making it live." checked={view.approvalRequiredProducts} onChange={(v) => void apply({ approvalRequiredProducts: v }, v ? 'Products now need approval.' : 'Products now go live straight away.')} />
            <ToggleRow title="Review lodges before they go live" body="New lodge listings wait for an admin before students can see them." checked={view.approvalRequiredLodges} onChange={(v) => void apply({ approvalRequiredLodges: v }, v ? 'Lodges will need approval.' : 'Lodges will go live straight away.')} />
            <ToggleRow title="Review roommate posts before they go live" body="New roommate posts wait for an admin to check the apartment is paid." checked={view.approvalRequiredRoommates} onChange={(v) => void apply({ approvalRequiredRoommates: v }, v ? 'Roommate posts will need approval.' : 'Roommate posts will go live straight away.')} />
            <ToggleRow title="Require ID verification for new stores" body="New stores wait for an admin to approve their ID before they can publish. Turn off to let stores publish at once." checked={view.kycRequiredSellers} onChange={(v) => void apply({ kycRequiredSellers: v }, v ? 'New stores now need ID verification.' : 'New stores can publish at once.')} />
          </Card>

          <Card className="space-y-5">
            <CardHead icon={BadgeDollarSign} title="Upload fee" body="A one-time charge per listing, paid on Paystack." />
            <ToggleRow
              title="Charge sellers to publish"
              body={settings.uploadPaymentEnabled ? 'Sellers are asked to pay before a new listing can go live.' : 'Needs Paystack keys saved on this page.'}
              checked={view.uploadPaymentEnabled}
              onChange={(v) => void apply({ uploadPaymentEnabled: v, ...(v && feeKobo !== null && feeKobo !== settings.uploadPaymentAmountKobo ? { uploadPaymentAmountKobo: feeKobo } : {}) }, v ? 'Upload fee is on.' : 'Upload fee is off.')}
            />
            <Field label="Fee per listing (₦)" error={feeError} hint="Charged once per listing, however many times it is edited or resubmitted.">
              {({ id, describedBy, invalid }) => (
                <div className="flex gap-3">
                  <Input id={id} inputMode="decimal" aria-describedby={describedBy} aria-invalid={invalid} value={feeValue} onChange={(e) => setFeeText(e.target.value)} />
                  <Button
                    variant="outline"
                    loading={saving === 'fee'}
                    disabled={!feeDirty || Boolean(feeError)}
                    onClick={async () => {
                      setSaving('fee');
                      if (feeKobo !== null && (await apply({ uploadPaymentAmountKobo: feeKobo }, 'Upload fee updated.'))) setFeeText(null);
                      setSaving(null);
                    }}
                  >
                    Save
                  </Button>
                </div>
              )}
            </Field>
          </Card>
        </div>

        <div className="space-y-5">
          {canPaystack ? <PaystackCard /> : null}
        </div>
      </div>

      <Card className="space-y-5">
        <CardHead icon={SlidersHorizontal} title="Money and timing" body="Rules for fees, payouts, stock and listings. Most start applying in later stages." />
        <div className="grid gap-4 sm:grid-cols-2">
          {parsed.map(({ f, text, result }) => (
            <Field key={f.key} label={`${f.label} (${UNIT_SUFFIX[f.unit]})`} hint={f.hint} error={'error' in result && draft[f.key] !== undefined ? result.error : undefined}>
              {({ id, describedBy, invalid }) => <Input id={id} inputMode="decimal" aria-describedby={describedBy} aria-invalid={invalid} value={text} onChange={(e) => setDraft((d) => ({ ...d, [f.key]: e.target.value }))} />}
            </Field>
          ))}
          <Field label="Who pays the payout fee">
            {({ id }) => (
              <select id={id} className="h-12 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" value={view.payoutFeePayer} onChange={(e) => setPending((p) => ({ ...p, payoutFeePayer: e.target.value as PlatformSettings['payoutFeePayer'] }))}>
                <option value="seller">Seller</option>
                <option value="platform">Platform</option>
              </select>
            )}
          </Field>
          <Field label="Payout approval">
            {({ id }) => (
              <select id={id} className="h-12 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:outline-none focus:ring-2 focus:ring-ring/30" value={view.payoutApproval} onChange={(e) => setPending((p) => ({ ...p, payoutApproval: e.target.value as PlatformSettings['payoutApproval'] }))}>
                <option value="manual">Manual (admin approves each)</option>
                <option value="automatic">Automatic</option>
              </select>
            )}
          </Field>
        </div>
        <div className="flex justify-end">
          <Button
            loading={saving === 'rules'}
            disabled={!rulesDirty || rulesInvalid}
            onClick={async () => {
              setSaving('rules');
              const ok = await apply(rulesPatch, 'Settings saved.');
              if (ok) setDraft({});
              setSaving(null);
            }}
          >
            Save changes
          </Button>
        </div>
      </Card>
    </div>
  );
}
