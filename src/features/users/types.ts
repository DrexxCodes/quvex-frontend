export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: 'user' | 'seller' | 'admin';
  badge: 'student' | 'merchant' | 'lodge_agent' | 'alumni' | null;
  location: string | null;
  joinedAt: string;
  emailConfirmedAt: string | null;
  lastSignInAt: string | null;
  signInMethods: string[];
  ordersPlaced: number;
  disabledAt: string | null;
  disabledReason: string | null;
  admin: { isSuper: boolean; active: boolean; scopes: number } | null;
}

export interface UserReferral {
  code: string | null;
  codeUses: number;
  allTime: number;
  referredBy: { email: string; counted: boolean } | null;
}

export interface UserStore {
  id: string;
  storeName: string;
  username: string;
  kind: string;
  status: string;
  statusReason: string | null;
  suspendedUntil: string | null;
  contactPhone: string;
  createdAt: string;
  products: number;
  ordersReceived: number;
  withdrawals: number;
  paidOutKobo: number;
}

export interface Withdrawal {
  id: string;
  saleDay: string;
  amountKobo: number;
  feeKobo: number;
  payoutKobo: number;
  status: string;
  bankName: string;
  accountLast4: string;
  failureReason: string | null;
  createdAt: string;
  completedAt: string | null;
}

export interface WithdrawalPage {
  items: Withdrawal[];
  nextCursor: string | null;
}

export interface UserDevice {
  id: string;
  platform: string;
  userAgent: string | null;
  role: string;
  isStaff: boolean;
  lastSeenAt: string | null;
  tokenTail: string;
}

export interface UserDetail {
  profile: UserProfile;
  referral: UserReferral;
  store: UserStore | null;
  withdrawals: WithdrawalPage;
  /** null = push is not set up on the server. */
  devices: UserDevice[] | null;
}

export interface AccountChange {
  ok: true;
  disabledAt: string | null;
  signInBlocked: boolean;
}
