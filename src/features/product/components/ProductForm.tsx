'use client';

import { ArrowLeft, Check, Eye, Save } from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { Field, Input, Textarea } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { ApiError } from '@/lib/api';
import { productApi } from '../api';
import { usePublicSettings } from '@/features/settings';
import { formatNaira } from '@/lib/format';
import { STATUS_LABEL, STATUS_TONE } from '../constants';
import { emptyForm, formErrors, formIssues, toForm, toPayload } from '../form';
import type { FormValue } from '../form';
import { useCategories } from '../hooks/use-categories';
import { errorText, useSellerApi } from '../hooks/use-seller-api';
import type { SellerProduct } from '../types';
import { BuyerPreviewSheet } from './BuyerPreviewSheet';
import { MediaUploader } from './MediaUploader';
import { PublishChecklist } from './PublishChecklist';
import { UploadFeeSheet } from './UploadFeeSheet';
import { RichTextEditor } from './RichTextEditor';
import { VariationsEditor } from './VariationsEditor';

const selectClass =
  'h-12 w-full rounded-2xl border border-transparent bg-input px-4 text-base focus:border-ring focus:bg-card focus:outline-none focus:ring-2 focus:ring-ring/30 disabled:opacity-60';

const CONDITIONS = [
  { value: 'new', label: 'New' },
  { value: 'used', label: 'Used' },
  { value: 'refurbished', label: 'Refurbished' },
] as const;

/** Why Publish is off, or null when the store may publish. The server checks again. */
export function publishBlock(storeStatus: string | null, blockPublishing = false): string | null {
  if (storeStatus === 'pending') return 'Your store is waiting for approval. You can save drafts now and publish once it is approved.';
  if (storeStatus === 'banned' || (storeStatus === 'suspended' && blockPublishing)) return 'Publishing is paused for your store.';
  return null;
}

export function ProductForm({ initial, storeStatus, blockPublishing = false, returnReference = null }: { initial?: SellerProduct; storeStatus: string | null; blockPublishing?: boolean; returnReference?: string | null }) {
  const router = useRouter();
  const { run, userId, signedIn } = useSellerApi();
  const checkedReturn = useRef(false);
  const { categories, failed } = useCategories();

  const [product, setProduct] = useState<SellerProduct | undefined>(initial);
  const [form, setForm] = useState<FormValue>(() => (initial ? toForm(initial) : emptyForm()));
  const [savedJson, setSavedJson] = useState(() => JSON.stringify(form));
  const [busy, setBusy] = useState<'draft' | 'publish' | null>(null);
  const [notice, setNotice] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);
  const [showErrors, setShowErrors] = useState(false);
  const [preview, setPreview] = useState(false);
  const [fee, setFee] = useState<{ amountKobo: number } | null>(null);
  const { settings: platform } = usePublicSettings();

  const set = <K extends keyof FormValue>(k: K, v: FormValue[K]) => setForm((f) => ({ ...f, [k]: v }));
  const errors = useMemo(() => formErrors(form), [form]);
  const issues = useMemo(() => formIssues(form), [form]);
  const dirty = JSON.stringify(form) !== savedJson;
  const block = publishBlock(storeStatus, blockPublishing);
  const status = product?.status ?? 'draft';
  const live = status === 'active' || status === 'sold_out' || status === 'paused';
  const category = categories?.find((c) => c.id === form.categoryId);
  const [tagText, setTagText] = useState('');

  useEffect(() => {
    if (!dirty) return;
    const h = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty]);

  function addTag(raw: string) {
    const t = raw.trim().toLowerCase().replace(/^#/, '').slice(0, 30);
    if (t && !form.tags.includes(t) && form.tags.length < 20) set('tags', [...form.tags, t]);
    setTagText('');
  }

  /** Saves the whole form. Returns the saved product, or null when it failed (the notice says why). */
  async function save(): Promise<SellerProduct | null> {
    setShowErrors(true);
    if (Object.keys(errors).length) {
      setNotice({ tone: 'error', text: 'Fix the highlighted fields first.' });
      return null;
    }
    try {
      const body = toPayload(form);
      const next = await run((t) => (product ? productApi.update(t, product.id, body) : productApi.create(t, body)));
      const fresh = toForm(next);
      setProduct(next);
      setForm(fresh);
      setSavedJson(JSON.stringify(fresh));
      if (!product) window.history.replaceState(null, '', `/dashboard/products/${next.id}/edit`);
      return next;
    } catch (e) {
      setNotice({ tone: 'error', text: errorText(e) });
      return null;
    }
  }

  async function saveDraft() {
    setBusy('draft');
    setNotice(null);
    let p: SellerProduct | null = null;
    try {
      p = await save();
    } finally {
      setBusy(null);
    }
    if (p) setNotice({ tone: 'ok', text: live ? 'Changes saved.' : 'Draft saved.' });
  }

  /** Sends a saved product to the server's publish rules: live, in review, or "pay the fee first". */
  async function submit(p: SellerProduct): Promise<boolean> {
    try {
      const done = await run((t) => productApi.status(t, p.id, 'publish'));
      setSavedJson(JSON.stringify(toForm(p)));
      router.push(done.status === 'pending_review' ? '/dashboard/products?submitted=1' : '/dashboard/products?published=1');
      router.refresh();
      return true;
    } catch (e) {
      if (e instanceof ApiError && e.code === 'PAYMENT_REQUIRED') {
        const amount = (e.details as { amountKobo?: number } | undefined)?.amountKobo;
        setFee({ amountKobo: typeof amount === 'number' ? amount : (platform?.uploadPaymentAmountKobo ?? 0) });
        setNotice({ tone: 'ok', text: 'Saved as a draft. Pay the upload fee to publish.' });
        return false;
      }
      const missing = e instanceof ApiError && e.code === 'PUBLISH_INCOMPLETE';
      setNotice({ tone: 'error', text: missing ? 'Saved as a draft, but it is not ready to publish yet. See the checklist.' : `Saved as a draft. ${errorText(e)}` });
      return false;
    }
  }

  async function publish() {
    setBusy('publish');
    setNotice(null);
    const p = await save();
    if (p && (await submit(p))) return;
    setBusy(null);
  }

  /** Back from Paystack: confirm the payment with the server, then finish publishing if it went through. */
  useEffect(() => {
    if (!returnReference || !product || !signedIn || checkedReturn.current) return;
    checkedReturn.current = true;
    setBusy('publish');
    run((t) => productApi.verifyUploadPayment(t, product.id, returnReference))
      .then(async (r) => {
        if (r.status === 'paid') {
          setNotice({ tone: 'ok', text: `Payment of ${formatNaira(r.amountKobo)} received. Publishing...` });
          if (await submit(product)) return;
        } else if (r.status === 'pending') {
          setNotice({ tone: 'error', text: 'Your payment is still being confirmed. Wait a moment, then press Publish again.' });
        } else {
          setNotice({ tone: 'error', text: 'The payment did not go through. You were not charged. Press Publish to try again.' });
        }
        setBusy(null);
      })
      .catch((e) => {
        setNotice({ tone: 'error', text: errorText(e) });
        setBusy(null);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- runs once per return from Paystack
  }, [returnReference, product, signedIn]);

  const needsFee = Boolean(platform?.uploadPaymentEnabled) && !product?.uploadPaid;
  const publishLabel = platform?.approvalRequiredProducts ? 'Submit for review' : 'Publish';

  async function payFee(): Promise<string> {
    if (!product) throw new Error('Save the product first.');
    const c = await run((t) => productApi.startUploadPayment(t, product.id));
    return c.authorizationUrl;
  }

  const ro = busy !== null;
  const err = (k: string) => (showErrors || form[k as keyof FormValue] !== '' ? errors[k] : undefined);

  const actions = (
    <>
      <Button variant="outline" onClick={saveDraft} loading={busy === 'draft'} disabled={ro}>
        <Save className="size-4" aria-hidden="true" />
        {live ? 'Save changes' : 'Save draft'}
      </Button>
      {!live ? (
        <Button onClick={publish} loading={busy === 'publish'} disabled={ro || block !== null || issues.length > 0} title={block ?? (issues[0]?.message || undefined)}>
          <Check className="size-4" aria-hidden="true" />
          {publishLabel}
        </Button>
      ) : null}
    </>
  );

  return (
    <div className="mx-auto max-w-6xl space-y-5 pb-28 lg:pb-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/dashboard/products" aria-label="Back to products" className="tap grid place-items-center rounded-full bg-card shadow-card">
            <ArrowLeft className="size-5" aria-hidden="true" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{product ? 'Edit product' : 'Add product'}</h1>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge tone={STATUS_TONE[status]}>{STATUS_LABEL[status]}</Badge>
              {dirty ? 'Unsaved changes' : product ? 'All changes saved' : null}
            </p>
          </div>
        </div>
        <div className="hidden items-center gap-2 lg:flex">
          <Button variant="ghost" onClick={() => setPreview(true)}>
            <Eye className="size-4" aria-hidden="true" /> Preview
          </Button>
          {actions}
        </div>
      </div>

      {block ? <p className="rounded-card bg-warning-soft px-4 py-3 text-sm text-warning">{block}</p> : null}
      {status === 'pending_review' ? <p role="status" className="rounded-card bg-info-soft px-4 py-3 text-sm text-info">This product is waiting for admin review. You can still edit it, but it stays hidden until it is approved.</p> : null}
      {!live && status !== 'pending_review' && (needsFee || platform?.approvalRequiredProducts) ? (
        <p role="status" className="rounded-card bg-muted px-4 py-3 text-sm text-muted-foreground">
          {[needsFee ? `Listing costs a one-time ${formatNaira(platform?.uploadPaymentAmountKobo ?? 0)} upload fee.` : null, platform?.approvalRequiredProducts ? 'An admin reviews each product before it goes live.' : null].filter(Boolean).join(' ')}
        </p>
      ) : null}
      {product?.status === 'rejected' && product.rejectionReason ? <p className="rounded-card bg-danger-soft px-4 py-3 text-sm text-danger">Not approved: {product.rejectionReason}</p> : null}
      {notice ? (
        <p role={notice.tone === 'error' ? 'alert' : 'status'} className={`rounded-card px-4 py-3 text-sm ${notice.tone === 'error' ? 'bg-danger-soft text-danger' : 'bg-success-soft text-success'}`}>
          {notice.text}
        </p>
      ) : null}

      <div className="grid gap-5 lg:grid-cols-[1fr_22rem]">
        <div className="space-y-5">
          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">General information</h2>
            <Field label="Product name" error={err('title')}>
              {({ id, describedBy, invalid }) => <Input id={id} value={form.title} maxLength={140} placeholder="e.g. Ankara print shirt" aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('title', e.target.value)} />}
            </Field>
            <Field label="Description" hint="Use the toolbar for bold, italic and lists." error={err('description')}>
              {({ id, describedBy, invalid }) => <RichTextEditor id={id} value={form.description} invalid={invalid} describedBy={describedBy} placeholder="What is it, what is it made of, what should buyers know?" onChange={(v) => set('description', v)} />}
            </Field>
            <div className="space-y-1.5">
              <p className="text-sm font-medium">Condition</p>
              <div className="flex flex-wrap gap-2" role="group" aria-label="Condition">
                {CONDITIONS.map((c) => (
                  <Chip key={c.value} selected={form.condition === c.value} onClick={() => set('condition', c.value)}>
                    {c.label}
                  </Chip>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              <Field label="Tags" hint="Press Enter or comma after each tag. Up to 20.">
                {({ id, describedBy }) => (
                  <Input
                    id={id}
                    value={tagText}
                    maxLength={30}
                    aria-describedby={describedBy}
                    placeholder="e.g. ankara"
                    onChange={(e) => (e.target.value.endsWith(',') ? addTag(e.target.value.slice(0, -1)) : setTagText(e.target.value))}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addTag(tagText);
                      }
                    }}
                    onBlur={() => addTag(tagText)}
                  />
                )}
              </Field>
              {form.tags.length ? (
                <ul className="flex flex-wrap gap-2">
                  {form.tags.map((t) => (
                    <li key={t}>
                      <button type="button" aria-label={`Remove tag ${t}`} onClick={() => set('tags', form.tags.filter((x) => x !== t))} className="rounded-full bg-primary-soft px-3 py-1.5 text-sm text-primary-soft-foreground">
                        {t} ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="SKU (optional)">{({ id }) => <Input id={id} value={form.sku} maxLength={64} onChange={(e) => set('sku', e.target.value)} />}</Field>
              <Field label="Delivery note (optional)" hint="e.g. Ships in 2 days">
                {({ id, describedBy }) => <Textarea id={id} rows={1} className="min-h-12" value={form.fulfilmentNote} maxLength={500} aria-describedby={describedBy} onChange={(e) => set('fulfilmentNote', e.target.value)} />}
              </Field>
            </div>
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-semibold">Variations</h2>
            <VariationsEditor groups={form.groups} onChange={(g) => set('groups', g)} basePrice={form.price} trackQuantity={form.trackQuantity} errors={errors} />
          </Card>

          <Card className="space-y-5">
            <h2 className="text-lg font-semibold">Pricing and stock</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Price (₦)" error={err('price')}>
                {({ id, describedBy, invalid }) => <Input id={id} inputMode="decimal" value={form.price} placeholder="5000" aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('price', e.target.value)} />}
              </Field>
              <Field label="Compare-at price (₦, optional)" hint="Shown struck through" error={err('compareAt')}>
                {({ id, describedBy, invalid }) => <Input id={id} inputMode="decimal" value={form.compareAt} placeholder="7500" aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('compareAt', e.target.value)} />}
              </Field>
            </div>
            <div className="flex items-center justify-between gap-4 rounded-card bg-muted px-4 py-2">
              <span id="track" className="text-sm">
                <span className="block font-medium">Track quantity</span>
                <span className="block text-muted-foreground">Mark it sold out automatically at zero.</span>
              </span>
              <Switch checked={form.trackQuantity} onCheckedChange={(c) => set('trackQuantity', c)} aria-labelledby="track" />
            </div>
            {form.trackQuantity ? (
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="In stock" error={err('stock')}>
                  {({ id, describedBy, invalid }) => <Input id={id} inputMode="numeric" value={form.stock} aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('stock', e.target.value)} />}
                </Field>
                <Field label="Low stock alert at" hint="You are warned at or below this" error={err('lowStock')}>
                  {({ id, describedBy, invalid }) => <Input id={id} inputMode="numeric" value={form.lowStock} aria-describedby={describedBy} aria-invalid={invalid || undefined} onChange={(e) => set('lowStock', e.target.value)} />}
                </Field>
              </div>
            ) : null}
          </Card>
        </div>

        <div className="space-y-5">
          <Card className="space-y-3">
            <h2 className="text-lg font-semibold">Upload photos</h2>
            <MediaUploader userId={userId} media={form.media} onChange={(m) => set('media', m)} />
          </Card>

          <Card className="space-y-4">
            <h2 className="text-lg font-semibold">Category</h2>
            {failed ? <p className="text-sm text-danger">Could not load categories. Refresh to try again.</p> : null}
            <Field label="Category">
              {({ id }) => (
                <select id={id} className={selectClass} value={form.categoryId} disabled={!categories} onChange={(e) => setForm((f) => ({ ...f, categoryId: e.target.value, subCategoryId: '' }))}>
                  <option value="">{categories ? 'Choose a category' : 'Loading…'}</option>
                  {categories?.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              )}
            </Field>
            {category && category.subCategories.length ? (
              <Field label="Sub category (optional)">
                {({ id }) => (
                  <select id={id} className={selectClass} value={form.subCategoryId} onChange={(e) => set('subCategoryId', e.target.value)}>
                    <option value="">None</option>
                    {category.subCategories.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                )}
              </Field>
            ) : null}
          </Card>

          <Card>
            <PublishChecklist issues={issues} />
          </Card>
        </div>
      </div>

      <div className="glass fixed inset-x-0 bottom-0 z-30 flex items-center gap-2 border-t border-border/60 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <Button variant="ghost" size="icon" aria-label="Preview" onClick={() => setPreview(true)}>
          <Eye className="size-5" aria-hidden="true" />
        </Button>
        <div className="flex grow justify-end gap-2">{actions}</div>
      </div>

      <BuyerPreviewSheet open={preview} onClose={() => setPreview(false)} form={form} />
      <UploadFeeSheet open={fee !== null} onOpenChange={(o) => !o && setFee(null)} amountKobo={fee?.amountKobo ?? 0} onPay={payFee} />
    </div>
  );
}
