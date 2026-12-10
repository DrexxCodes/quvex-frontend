import { api } from '@/lib/api';
import type { AdminBusiness, AuditEntry, BusinessStatus, Page, ReportRow, SuspendInput, TargetType } from './types';

const qs = (o: Record<string, string | number | null | undefined>) => {
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries(o)) if (v !== undefined && v !== null && v !== '') p.set(k, String(v));
  return p.toString();
};

export const moderationApi = {
  businesses: (token: string, f: { status?: BusinessStatus | ''; q?: string; cursor: string | null }) => api<Page<AdminBusiness>>(`/admin/businesses?${qs({ limit: 20, status: f.status, q: f.q?.trim(), cursor: f.cursor })}`, { token }),
  business: (token: string, id: string) => api<{ business: AdminBusiness; history: AuditEntry[] }>(`/admin/businesses/${id}`, { token }),
  approve: (token: string, id: string) => api<{ business: AdminBusiness }>(`/admin/businesses/${id}/approve`, { method: 'POST', token }),
  suspend: (token: string, id: string, body: SuspendInput) => api<{ business: AdminBusiness }>(`/admin/businesses/${id}/suspend`, { method: 'POST', token, body }),
  ban: (token: string, id: string, reason: string) => api<{ business: AdminBusiness }>(`/admin/businesses/${id}/ban`, { method: 'POST', token, body: { reason } }),
  restore: (token: string, id: string) => api<{ business: AdminBusiness }>(`/admin/businesses/${id}/restore`, { method: 'POST', token }),

  reports: (token: string, f: { status: 'open' | 'dismissed' | 'actioned' | 'all'; targetType?: TargetType | ''; cursor: string | null }) => api<Page<ReportRow>>(`/admin/reports?${qs({ limit: 20, status: f.status, targetType: f.targetType, cursor: f.cursor })}`, { token }),
  handleReport: (token: string, id: string, body: { action: 'dismiss' | 'takedown'; note?: string }) => api<{ ok: true; closed: number; tookDown: boolean }>(`/admin/reports/${id}`, { method: 'POST', token, body }),

  audit: (token: string, f: { area?: string; q?: string; actor?: string; from?: string; to?: string; cursor: string | null }) =>
    api<Page<AuditEntry> & { areas: string[] }>(`/admin/audit?${qs({ limit: 30, area: f.area, q: f.q?.trim(), actor: f.actor?.trim(), from: f.from, to: f.to, cursor: f.cursor })}`, { token }),
};
