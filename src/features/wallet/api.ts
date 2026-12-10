import { api } from '@/lib/api';
import type {
  AdminQuestion, AdminSeller, AdminWithdrawal, Bank, BankAccount, Calendar, DayDetail, FeeMode, FeePreview, FeeTable, Freeze, LedgerEntry, MoneySummary, NewFreeze, Question, Resolved, WalletSummary, Withdrawal,
} from './types';

interface Paged<T> {
  items: T[];
  nextCursor: string | null;
}
const qs = (o: Record<string, string | number | null | undefined>) => {
  const s = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') s.set(k, String(v));
  const text = s.toString();
  return text ? `?${text}` : '';
};
const post = <T,>(token: string, path: string, body: unknown = {}) => api<T>(path, { method: 'POST', token, body });

export const walletApi = {
  summary: (token: string) => api<WalletSummary>('/wallet/summary', { token }),
  calendar: (token: string, month: string) => api<Calendar>(`/wallet/calendar${qs({ month })}`, { token }),
  day: (token: string, day: string) => api<DayDetail>(`/wallet/days/${day}`, { token }),
  history: (token: string, cursor?: string | null) => api<Paged<Withdrawal>>(`/wallet/withdrawals${qs({ limit: 20, cursor })}`, { token }),
  banks: (token: string) => api<{ banks: Bank[] }>('/wallet/banks', { token }).then((r) => r.banks),
  accounts: (token: string) => api<{ accounts: BankAccount[] }>('/wallet/accounts', { token }).then((r) => r.accounts),
  removeAccount: (token: string, id: string) => api<{ ok: true }>(`/wallet/accounts/${id}`, { method: 'DELETE', token }),
  resolve: (token: string, bankCode: string, accountNumber: string) => post<Resolved>(token, '/wallet/accounts/resolve', { bankCode, accountNumber }),
  questions: (token: string) => api<{ questions: Question[] }>('/wallet/security/questions', { token }).then((r) => r.questions),
  setup: (token: string, pin: string, questions: Array<{ questionId: string; answer: string }>) => post<{ ok: true }>(token, '/wallet/security/setup', { pin, questions }),
  changePin: (token: string, oldPin: string, newPin: string) => post<{ ok: true }>(token, '/wallet/security/pin/change', { oldPin, newPin }),
  requestReset: (token: string, answers: Array<{ questionId: string; answer: string }>) => post<{ ok: true }>(token, '/wallet/security/reset/request', { answers }),
  confirmReset: (token: string, resetToken: string, newPin: string) => post<{ ok: true }>(token, '/wallet/security/reset/confirm', { token: resetToken, newPin }),
  pinCheck: (token: string, b: { pin: string; day: string; idempotencyKey: string }) => post<{ confirmToken: string; expiresInSeconds: number }>(token, '/wallet/withdrawals/pin-check', b),
  withdraw: (token: string, b: { day: string; expectedKobo: number; idempotencyKey: string; validationToken: string; confirmToken: string; saveAccount: boolean }) =>
    post<{ withdrawal: Withdrawal; replay: boolean }>(token, '/wallet/withdrawals', b),
  feePreview: (token: string, priceKobo: number) => api<FeePreview>(`/wallet/fee-preview${qs({ priceKobo })}`, { token }),
  setFeeMode: (token: string, feeMode: FeeMode) => api<{ feeMode: FeeMode }>('/wallet/fee-mode', { method: 'PATCH', token, body: { feeMode } }),
};

export const walletAdminApi = {
  summary: (token: string) => api<MoneySummary>('/admin/money/summary', { token }),
  withdrawals: (token: string, status: string, cursor?: string | null) => api<Paged<AdminWithdrawal>>(`/admin/money/withdrawals${qs({ status, limit: 20, cursor })}`, { token }),
  approve: (token: string, id: string) => post<{ withdrawal: AdminWithdrawal }>(token, `/admin/money/withdrawals/${id}/approve`).then((r) => r.withdrawal),
  reject: (token: string, id: string, reason: string) => post<{ withdrawal: AdminWithdrawal }>(token, `/admin/money/withdrawals/${id}/reject`, { reason }).then((r) => r.withdrawal),
  ledger: (token: string, p: { kind?: string; cursor?: string | null }) => api<Paged<LedgerEntry>>(`/admin/money/ledger${qs({ kind: p.kind, limit: 30, cursor: p.cursor })}`, { token }),
  freezes: (token: string, state: 'active' | 'lifted' | 'all') => api<{ items: Freeze[] }>(`/admin/payouts/freezes${qs({ state })}`, { token }).then((r) => r.items),
  freeze: (token: string, f: NewFreeze) => post<Freeze>(token, '/admin/payouts/freezes', f),
  lift: (token: string, id: string, reason?: string) => post<Freeze>(token, `/admin/payouts/freezes/${id}/lift`, reason ? { reason } : {}),
  fees: (token: string) => api<FeeTable>('/admin/payouts/fees', { token }),
  saveFees: (token: string, t: FeeTable) => api<FeeTable>('/admin/payouts/fees', { method: 'PUT', token, body: t }),
  questions: (token: string) => api<{ questions: AdminQuestion[] }>('/admin/payouts/questions', { token }).then((r) => r.questions),
  addQuestion: (token: string, question: string) => post<{ questions: AdminQuestion[] }>(token, '/admin/payouts/questions', { question }).then((r) => r.questions),
  patchQuestion: (token: string, id: string, patch: { question?: string; active?: boolean; sortOrder?: number }) =>
    api<{ questions: AdminQuestion[] }>(`/admin/payouts/questions/${id}`, { method: 'PATCH', token, body: patch }).then((r) => r.questions),
  sellers: (token: string, q: string) => api<{ items: AdminSeller[] }>(`/admin/payouts/sellers${qs({ q })}`, { token }).then((r) => r.items),
  unlockPin: (token: string, id: string, reason: string) => post<{ ok: true }>(token, `/admin/payouts/sellers/${id}/unlock-pin`, { reason }),
};
