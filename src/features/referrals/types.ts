export interface DayCount {
  /** Africa/Lagos calendar day, YYYY-MM-DD. */
  day: string;
  signups: number;
}

export interface MyReferrals {
  code: string | null;
  total: number;
  last7: DayCount[];
}

export interface CodeOwner {
  id: string;
  fullName: string | null;
  email: string;
}

export interface AdminCode {
  id: string;
  code: string;
  uses: number;
  createdAt: string;
  owner: CodeOwner;
}

export interface AdminCodeDetail extends AdminCode {
  allTime: number;
  last7: DayCount[];
}

export interface AdminSignup {
  id: string;
  fullName: string | null;
  email: string;
  /** counted = email confirmed and in the numbers; pending = waiting for the email to be confirmed. */
  status: 'counted' | 'pending';
  joinedAt: string;
}

export interface Page<T> {
  items: T[];
  nextCursor: string | null;
}
