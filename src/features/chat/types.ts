export type ChatKind = 'direct' | 'group';
export type MemberRole = 'admin' | 'member';
export type BadgeKind = 'student' | 'merchant' | 'lodge_agent' | 'alumni';
export type ItemType = 'product' | 'lodge' | 'roommate_post';
export type TargetType = ItemType | 'seller';

export interface Person {
  memberId: string;
  name: string;
  avatarSeed: string;
  avatarKind: 'buyer' | 'seller';
  logoUrl: string | null;
  badge: BadgeKind | null;
  username: string | null;
  role: MemberRole;
}

export interface ChatContext {
  type: TargetType;
  id: string;
  title: string;
  imageUrl: string | null;
  href: string;
}

export interface Attachment {
  type: ItemType;
  id: string;
  title: string;
  subtitle: string | null;
  priceKobo: number | null;
  priceNote: string | null;
  imageUrl: string | null;
  href: string;
}

export interface Conversation {
  id: string;
  kind: ChatKind;
  name: string | null;
  status: 'open' | 'closed';
  myMemberId: string;
  myRole: MemberRole;
  muted: boolean;
  unread: number;
  memberCount: number;
  peer: Person | null;
  previews: Array<{ seed: string; kind: 'buyer' | 'seller'; logoUrl: string | null }>;
  lastMessage: { preview: string; at: string; mine: boolean } | null;
  context: ChatContext | null;
  activityAt: string;
  createdAt: string;
}

export interface Message {
  id: string;
  clientId: string | null;
  conversationId: string;
  senderMemberId: string | null;
  kind: 'text' | 'attachment' | 'system';
  body: string;
  attachment: Attachment | null;
  createdAt: string;
  /** Local only: a message still on its way, or one that did not go. */
  state?: 'sending' | 'failed';
}

export interface ConversationPage {
  items: Conversation[];
  nextCursor: string | null;
  unread: number;
  canAttach: boolean;
}

export interface MessagePage {
  items: Message[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface ConversationDetail {
  conversation: Conversation;
  members: Person[];
  inviteCode: string | null;
}

export interface AttachmentDetail extends Attachment {
  description: string;
  photos: string[];
  facts: Array<{ label: string; value: string }>;
  available: boolean;
  ownerName: string | null;
}

export interface PeerProfile {
  person: Person;
  bio: string | null;
  coverUrl: string | null;
  kind: 'merchant' | 'lodge_agent' | 'student' | null;
  joinedAt: string | null;
  store: { username: string; storeName: string } | null;
  recent: Attachment[];
}

export interface Catalog {
  items: Attachment[];
  counts: Record<ItemType, number>;
}

export type ReportReason = 'off_platform' | 'scam' | 'abuse' | 'spam' | 'unsafe' | 'other';
export type ReportTarget = { type: 'user'; memberId: string } | { type: 'room' };

export interface Evidence {
  conversationKind: ChatKind;
  conversationName: string | null;
  members: Array<{ memberId: string; name: string; email: string | null }>;
  messages: Array<{ at: string; from: string; memberId: string | null; kind: string; body: string; attachment: string | null }>;
  createdAt: string;
}
