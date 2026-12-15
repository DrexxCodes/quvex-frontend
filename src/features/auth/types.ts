export type Role = 'user' | 'seller' | 'admin';
export type BusinessStatus = 'pending' | 'active' | 'suspended' | 'banned';
export type BusinessKind = 'merchant' | 'lodge_agent' | 'student';

export interface Profile {
  id: string;
  email: string;
  fullName: string | null;
  phone: string | null;
  role: Role;
}

export interface Business {
  id: string;
  ownerId: string;
  storeName: string;
  username: string;
  kind: BusinessKind;
  status: BusinessStatus;
  statusReason: string | null;
  /** When a timed suspension ends by itself, or null. */
  suspendedUntil: string | null;
  blockPublishing: boolean;
  logoUrl: string | null;
  bannerUrl: string | null;
  bio: string | null;
  contactPhone: string;
  contactEmail: string | null;
  whatsapp: string | null;
  /** Where buyers collect their orders. Null = this store does not offer pickup. */
  pickupAddress: string | null;
  createdAt: string;
}

export interface Me {
  user: Profile;
  business: Business | null;
}
