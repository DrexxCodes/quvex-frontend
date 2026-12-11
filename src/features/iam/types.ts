export interface CatalogItem {
  scope: string;
  /** The admin page the scope belongs to. */
  group: string;
  label: string;
  description: string;
  /** Another scope this one cannot work without (Approve needs View). */
  requires: string | null;
}

/** What `/iam/me` says about the signed-in admin. Super admins list every scope. */
export interface Iam {
  userId: string;
  email: string;
  isSuper: boolean;
  /** false = switched off by a teammate: the account stays, the admin area is locked. */
  active: boolean;
  scopes: string[];
  catalog: CatalogItem[];
}

export interface TeamMember {
  userId: string;
  email: string;
  fullName: string | null;
  isSuper: boolean;
  active: boolean;
  scopes: string[];
  addedByEmail: string | null;
  createdAt: string;
}

export interface MemberPatch {
  scopes?: string[];
  active?: boolean;
}
