export interface LoginSession {
  id: string;
  userAgent: string | null;
  ip: string | null;
  createdAt: string;
  lastActiveAt: string;
  /** The device you are using now. */
  current: boolean;
}

export interface NotificationDevice {
  /** sha256 of the push token. */
  id: string;
  platform: string;
  userAgent: string | null;
  lastSeenAt: string | null;
  tokenTail: string;
  /** Registered from the login session of this request. */
  thisSession: boolean;
}

export interface DevicesData {
  sessions: LoginSession[];
  pushDevices: NotificationDevice[];
  pushAvailable: boolean;
}
