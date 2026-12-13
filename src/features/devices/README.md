# devices

Settings card ("Devices") for every signed-in role: where the account is logged in, and which devices receive its notifications.

- `GET /account/devices`, `DELETE /account/sessions/:id`, `POST /account/sessions/revoke-others`, `DELETE /account/push-devices/:id` (see `quvex-backend/src/modules/devices`).
- Your own login cannot be revoked here (sign out is its own button). It is shown as "This device".
- This browser's notification device is found by hashing its push token with SHA-256 and matching the id the server uses. The token itself is never sent.
- Signing a device out also removes the notification devices that registered from it. Removing only a notification device leaves its login alone, and the card says so.
- Files: `api.ts`, `hooks/use-devices.ts`, `lib/describe-device.ts` (user agent to "Chrome on Windows"), `lib/sha256.ts`, `components/DevicesCard.tsx`, `components/DeviceRow.tsx`.
