# tour

A guided tour with no extra packages: the page is dimmed, a hole is cut around the element being explained, and a card beside it says what it is for.

- **Account tour** (`account`): for fresh signups (account made in the last 14 days, see `fresh.ts`). Starts by itself the first time they open `/account`. A plain signup lands there (`/signup` with no `?next=` goes to `/account`). Not started for admins.
- **Store tour** (`store`): starts on `/dashboard` right after a store is created. `OnboardingForm` calls `queueTour(userId, 'store')` when the store is saved, and `AutoTour auto="queued"` on the dashboard picks it up. Wide screens walk the sidebar; phones point at the menu button.
- **Finished or skipped** is remembered in this browser, per account: `localStorage` key `quvex.tour.v1.<userId>` (`storage.ts`). Either outcome stops it starting by itself.
- **Replay**: `TourButton` ("Take the tour" on the account page, a compass icon in the seller header). It works whatever the history says. From another page it goes to the tour's page with `?tour=<id>`; `AutoTour` starts it and removes the parameter.

## Pieces

- `TourProvider` (in the root layout): one tour at a time, drawn above everything; saves the outcome. `useTour().start(id, steps)` returns false when nothing could be shown.
- `TourOverlay`: the spotlight and card. Follows the element while the page scrolls or moves (so no stale highlight), skips a step whose element is gone, pins the card to the bottom on phones, and supports the keyboard (Right/Left, Escape skips, Tab stays in the card). Respects reduced motion.
- `steps.ts`: the words. `when: 'wide' | 'narrow'` limits a step to one screen size.
- `place.ts`: where the card goes (pure, tested).

## Adding or changing a step

Put `data-tour="some-name"` on the element and add `{ target: 'some-name', title, body }` to `steps.ts`. `tests/tour.test.ts` fails if a step points at a name that no page has. Sidebar items are named `nav-<path after /dashboard>` (`nav-products`, `nav-lodge-bookings`; the first is `nav-overview`).
