'use client';

import { useEffect, useState } from 'react';
import { Sheet } from '@/components/sheet';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { Field, Input } from '@/components/ui/Input';
import { errorText, useAuthedApi } from '@/features/orders';
import { walletApi } from '../api';
import type { Question, SecurityState } from '../types';
import { PinPad } from './PinPad';

const WEAK = /^(0000|1111|2222|3333|4444|5555|6666|7777|8888|9999|1234|4321|123456|654321|000000|111111)$/;
const Err = ({ text }: { text: string | null }) => (text ? <p role="alert" className="rounded-card bg-danger-soft px-3 py-2 text-sm text-danger">{text}</p> : null);

/** PIN entered twice. Returns the confirmed PIN through `onDone`. */
function NewPin({ length, onLength, onDone, busy, cta }: { length: 4 | 6; onLength?: (l: 4 | 6) => void; onDone: (pin: string) => void; busy?: boolean; cta: string }) {
  const [first, setFirst] = useState('');
  const [again, setAgain] = useState('');
  const [step, setStep] = useState<1 | 2>(1);
  const [error, setError] = useState<string | null>(null);

  function next(pin: string) {
    if (WEAK.test(pin)) {
      setError('That PIN is too easy to guess. Avoid repeated or running digits.');
      setFirst('');
      return;
    }
    setError(null);
    setStep(2);
  }
  function confirm(pin: string) {
    if (pin !== first) {
      setError('The two PINs did not match. Start again.');
      setFirst(''); setAgain(''); setStep(1);
      return;
    }
    setError(null);
    onDone(pin);
  }
  return (
    <div className="space-y-4">
      {onLength ? (
        <div className="flex items-center justify-center gap-2" role="group" aria-label="PIN length">
          {([4, 6] as const).map((l) => (
            <Chip key={l} selected={length === l} disabled={step === 2} onClick={() => { onLength(l); setFirst(''); setAgain(''); }}>{l} digits</Chip>
          ))}
        </div>
      ) : null}
      <p className="text-center text-sm text-muted-foreground">{step === 1 ? 'Choose a PIN' : 'Enter it again to confirm'}</p>
      {step === 1 ? <PinPad label="New PIN" length={length} value={first} onChange={setFirst} onComplete={next} /> : <PinPad label="Confirm PIN" length={length} value={again} onChange={setAgain} onComplete={confirm} disabled={busy} />}
      <Err text={error} />
      {step === 2 ? <p className="text-center text-xs text-muted-foreground">{busy ? 'Saving…' : cta}</p> : null}
    </div>
  );
}

function QuestionPicker({ questions, picks, onPick }: { questions: Question[]; picks: Array<{ questionId: string; answer: string }>; onPick: (i: number, p: { questionId: string; answer: string }) => void }) {
  return (
    <div className="space-y-4">
      {picks.map((p, i) => {
        const taken = new Set(picks.filter((_, j) => j !== i).map((x) => x.questionId));
        return (
          <div key={i} className="space-y-2 rounded-card bg-soft p-3">
            <label className="text-sm font-medium" htmlFor={`q-${i}`}>Question {i + 1}</label>
            <select id={`q-${i}`} value={p.questionId} onChange={(e) => onPick(i, { ...p, questionId: e.target.value })} className="h-11 w-full rounded-2xl bg-input px-3 text-sm outline-none focus:ring-2 focus:ring-ring/30">
              <option value="">Choose a question</option>
              {questions.filter((q) => !taken.has(q.id)).map((q) => <option key={q.id} value={q.id}>{q.question}</option>)}
            </select>
            <Field label="Your answer" hint="Not case sensitive. You will need the same answer later.">
              {(a) => <Input id={a.id} aria-describedby={a.describedBy} autoComplete="off" maxLength={100} value={p.answer} onChange={(e) => onPick(i, { ...p, answer: e.target.value })} />}
            </Field>
          </div>
        );
      })}
    </div>
  );
}

/** First time: PIN, then 3 security questions. Required before the first withdrawal. */
export function SetupSheet({ open, onClose, onDone }: { open: boolean; onClose: () => void; onDone: () => Promise<void> }) {
  const { run } = useAuthedApi();
  const [questions, setQuestions] = useState<Question[]>([]);
  const [length, setLength] = useState<4 | 6>(4);
  const [pin, setPin] = useState<string | null>(null);
  const [picks, setPicks] = useState(() => Array.from({ length: 3 }, () => ({ questionId: '', answer: '' })));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!open || questions.length) return;
    void run((t) => walletApi.questions(t)).then(setQuestions).catch((e) => setError(errorText(e)));
  }, [open, questions.length, run]);

  const ready = pin !== null && picks.every((p) => p.questionId && p.answer.trim().length >= 2);
  async function save() {
    if (!ready || !pin) return;
    setBusy(true); setError(null);
    try {
      await run((t) => walletApi.setup(t, pin, picks.map((p) => ({ questionId: p.questionId, answer: p.answer.trim() }))));
      setPin(null);
      await onDone();
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet open={open} onOpenChange={(o) => !o && !busy && onClose()} title="Set up your withdrawal PIN" description="You need this once, before your first withdrawal." size="sm"
      footer={pin !== null ? <Button className="w-full" disabled={!ready} loading={busy} onClick={() => void save()}>Save PIN and questions</Button> : undefined}>
      <div className="space-y-5 pb-2">
        {pin === null ? <NewPin length={length} onLength={setLength} onDone={setPin} cta="" /> : (
          <>
            <p className="rounded-card bg-success-soft px-3 py-2 text-sm text-success">PIN chosen. Now pick 3 security questions. They let you reset a forgotten PIN.</p>
            <QuestionPicker questions={questions} picks={picks} onPick={(i, p) => setPicks((all) => all.map((x, j) => (j === i ? p : x)))} />
            <button type="button" className="text-sm text-muted-foreground underline-offset-2 hover:underline" onClick={() => setPin(null)}>Choose a different PIN</button>
          </>
        )}
        <Err text={error} />
      </div>
    </Sheet>
  );
}

export function ChangePinSheet({ open, length, onClose, onDone }: { open: boolean; length: 4 | 6; onClose: () => void; onDone: (msg: string) => Promise<void> }) {
  const { run } = useAuthedApi();
  const [old, setOld] = useState('');
  const [newLen, setNewLen] = useState<4 | 6>(length);
  const [oldOk, setOldOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(pin: string) {
    setBusy(true); setError(null);
    try {
      await run((t) => walletApi.changePin(t, old, pin));
      setOld(''); setOldOk(false);
      await onDone('Your PIN has been changed.');
    } catch (e) {
      setError(errorText(e));
      setOld(''); setOldOk(false);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet open={open} onOpenChange={(o) => !o && !busy && onClose()} title="Change your PIN" size="sm">
      <div className="space-y-4 pb-2">
        {!oldOk ? (
          <>
            <p className="text-center text-sm text-muted-foreground">Enter your current PIN</p>
            <PinPad label="Current PIN" length={length} value={old} onChange={setOld} onComplete={() => setOldOk(true)} />
          </>
        ) : <NewPin length={newLen} onLength={setNewLen} onDone={(p) => void save(p)} busy={busy} cta="Changing PIN…" />}
        <Err text={error} />
      </div>
    </Sheet>
  );
}

/** Forgot PIN: answer the 3 questions and a reset link arrives as a notification. Wrong answers count toward a lockout. */
export function ForgotPinSheet({ open, security, onClose, onDone }: { open: boolean; security: SecurityState; onClose: () => void; onDone: (msg: string) => Promise<void> }) {
  const { run } = useAuthedApi();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const ready = security.myQuestions.length === 3 && security.myQuestions.every((q) => (answers[q.id] ?? '').trim().length >= 2);

  async function send() {
    setBusy(true); setError(null);
    try {
      await run((t) => walletApi.requestReset(t, security.myQuestions.map((q) => ({ questionId: q.id, answer: (answers[q.id] ?? '').trim() }))));
      setAnswers({});
      await onDone('We sent the reset link to your notifications. Open it within 30 minutes. It works once.');
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  return (
    <Sheet open={open} onOpenChange={(o) => !o && !busy && onClose()} title="Forgot your PIN?" description="Answer your 3 security questions and we send the reset link to your notifications." size="sm"
      footer={<Button className="w-full" disabled={!ready} loading={busy} onClick={() => void send()}>Send me a reset link</Button>}>
      <div className="space-y-4 pb-2">
        {security.resetLockedUntil ? <p role="alert" className="rounded-card bg-warning-soft px-3 py-2 text-sm text-warning">Too many wrong answers. Try again after {new Date(security.resetLockedUntil).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' })}, or ask support to unlock you.</p> : null}
        {security.myQuestions.map((q) => (
          <Field key={q.id} label={q.question}>{(a) => <Input id={a.id} autoComplete="off" maxLength={100} value={answers[q.id] ?? ''} onChange={(e) => setAnswers((s) => ({ ...s, [q.id]: e.target.value }))} />}</Field>
        ))}
        <Err text={error} />
      </div>
    </Sheet>
  );
}

/** The page the notification link opens: choose the new PIN. */
export function ResetPinForm({ token }: { token: string }) {
  const { run, signedIn } = useAuthedApi();
  const [length, setLength] = useState<4 | 6>(4);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function save(pin: string) {
    setBusy(true); setError(null);
    try {
      await run((t) => walletApi.confirmReset(t, token, pin));
      setDone(true);
    } catch (e) {
      setError(errorText(e));
    } finally {
      setBusy(false);
    }
  }
  if (done) return <p className="rounded-card bg-success-soft px-4 py-3 text-success">Your PIN is changed. You can withdraw again.</p>;
  if (!token) return <Err text="This reset link is missing its code. Open the link from your notifications again." />;
  return (
    <div className="space-y-4">
      {!signedIn ? <Err text="Sign in with the same account first, then open the link again." /> : null}
      <NewPin length={length} onLength={setLength} onDone={(p) => void save(p)} busy={busy} cta="Saving…" />
      <Err text={error} />
    </div>
  );
}
