# referrals

Stage 11. `/account/referrals` (generate the code once, copy or share `/signup?ref=qvx-xxxxxx`, all-time total and a last-7-days graph) and `/admin/referrals` (scope `referrals.view`: 20 newest codes, more on scroll; a drawer with the numbers, the graph and the people behind the code, 20 at a time).

- Signup reads `?ref=`, pre-fills an editable "Referral code" field and sends it in the signup metadata. For Google sign-in the code rides in a one-day cookie (`qvx_ref`); `/auth/callback` claims it once the session exists.
- `lib/ref.ts` has the code format, the link builder and the cookie helpers. The server decides what counts (see the backend README).
