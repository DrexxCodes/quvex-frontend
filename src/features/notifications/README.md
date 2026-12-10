# notifications

Stage 10. The bell with a live unread count, the `/notifications` page and web push (Firebase). Data comes from `GET /notifications` and friends; the unread count and the list update live through Supabase realtime. Push needs the `NEXT_PUBLIC_FIREBASE_*` values; without them the switch is hidden. Import across features only through `index.ts`.
