import type { IdType, VerificationKind } from './types';

export const KYC_BUCKET = 'kyc-docs';

export const KIND_TITLE: Record<VerificationKind, string> = { student: 'Verified Student', merchant: 'Verified Merchant', lodge_agent: 'Verified Lodge Agent' };

export const KIND_PITCH: Record<VerificationKind, string> = {
  student: 'Post roommate requests and show students you are real.',
  merchant: 'A green badge on your store and products. Shoppers trust verified stores more.',
  lodge_agent: 'A purple badge on every lodge. Students book verified agents first.',
};

export const ID_LABEL: Record<IdType, string> = {
  student_id: 'Student ID card', smart_card: 'School smart card', fees_receipt: 'School fees receipt',
  nin: 'NIN slip or card', drivers_license: "Driver's licence", voters_card: "Voter's card", passport: 'International passport',
};

export const ID_TYPES: Record<VerificationKind, IdType[]> = {
  student: ['student_id', 'smart_card', 'fees_receipt'],
  merchant: ['nin', 'drivers_license', 'voters_card', 'passport'],
  lodge_agent: ['nin', 'drivers_license', 'voters_card', 'passport'],
};

export const DETAILS_COPY: Record<Exclude<VerificationKind, 'student'>, { label: string; hint: string; placeholder: string; required: boolean }> = {
  merchant: { label: 'Shop address', hint: 'Or upload your CAC certificate below. One of the two is needed.', placeholder: 'Shop 4, Ifite Road, Awka', required: false },
  lodge_agent: { label: 'Office or caretaker details', hint: 'Where you work from, or who looks after the lodges you list.', placeholder: 'Office at 12 Zik Avenue, Awka. Caretaker: Mr Obi, 0801...', required: true },
};

/** What the person is told before any photo leaves their phone. */
export const privacyPoints = (purgeDays: number): string[] => [
  'We use your ID photo and live selfie only to check it is really you.',
  'Only Quvex admins can see them. They are never shown on your profile.',
  `Once we decide, you can delete them in one tap. If you do nothing, they are deleted automatically ${purgeDays} days after the decision.`,
  'We keep only the decision, your badge and the dates.',
];
