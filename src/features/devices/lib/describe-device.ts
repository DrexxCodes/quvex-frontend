export type DeviceKind = 'phone' | 'tablet' | 'computer';

export interface DeviceLabel {
  /** "Chrome on Windows" */
  title: string;
  kind: DeviceKind;
}

/** A readable name from a user agent. Not a parser for every browser: just enough for a person to recognise their own devices. */
export function describeDevice(userAgent: string | null | undefined): DeviceLabel {
  const ua = userAgent ?? '';
  if (!ua) return { title: 'Unknown device', kind: 'computer' };

  const browser = /Edg\//.test(ua) ? 'Edge' : /OPR\/|Opera/.test(ua) ? 'Opera' : /SamsungBrowser/.test(ua) ? 'Samsung Internet' : /Firefox\/|FxiOS/.test(ua) ? 'Firefox' : /Chrome\/|CriOS/.test(ua) ? 'Chrome' : /Safari\//.test(ua) ? 'Safari' : 'Browser';
  const os = /Windows/.test(ua) ? 'Windows' : /Android/.test(ua) ? 'Android' : /iPhone|iPad|iPod/.test(ua) ? 'iOS' : /Mac OS X|Macintosh/.test(ua) ? 'macOS' : /CrOS/.test(ua) ? 'ChromeOS' : /Linux/.test(ua) ? 'Linux' : null;
  const kind: DeviceKind = /iPad|Tablet/.test(ua) || (/Android/.test(ua) && !/Mobile/.test(ua)) ? 'tablet' : /iPhone|iPod|Android.*Mobile|Mobile/.test(ua) ? 'phone' : 'computer';
  return { title: os ? `${browser} on ${os}` : browser, kind };
}

/** "just now", "5 minutes ago", "3 days ago", then the date. */
export function lastActive(iso: string | null, now = Date.now()): string {
  if (!iso) return 'unknown';
  const mins = Math.floor((now - new Date(iso).getTime()) / 60_000);
  if (mins < 2) return 'just now';
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return `${hours} ${hours === 1 ? 'hour' : 'hours'} ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days} ${days === 1 ? 'day' : 'days'} ago`;
  return new Date(iso).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
}
