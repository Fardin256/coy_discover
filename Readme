# Coy Discover

A swipe-based profile discovery app in the spirit of Bumble and Tinder. Swipe right to like, left to pass. When two people like each other, a match is created and the match modal opens.

Built as a full-stack Next.js project (App Router) with a typed API layer, a relational SQLite model, and a privacy rule at its core: **who has liked you stays hidden until a mutual match exists.**

## Key features

- **Swipe deck with real gesture physics.** Horizontal drag with rotation, LIKE and PASS stamps that fade in with the drag, velocity-based flings, and a spring-back for cancelled drags. The card underneath scales up as the top card moves. The same exit animation plays for drag and button input.
- **Like and Pass buttons and keyboard shortcuts.** Left and right arrow keys, disabled while a swipe is in flight.
- **Atomic mutual matching.** Saving a swipe, checking for a reciprocal like and creating the match all happen in one `prisma.$transaction`. Match pairs are stored in canonical order, so a pair can never exist twice.
- **Privacy by construction.** The feed query never selects swipe data, and a swipe that does not produce a match returns the same body no matter what the other person did.
- **Persistent swipes.** Swipes live in SQLite. Reloading `/discover` never brings back a profile you already swiped on.
- **Matches page** with a responsive grid, staggered entrance, loading skeletons, empty and error states, and an Unmatch action with confirmation.
- **Resilient UI.** A swipe that fails to save returns the card to the deck with an error banner. Broken photo URLs fall back to a gradient with initials. `prefers-reduced-motion` is respected.
- **Typed end to end.** TypeScript `strict` and `noUncheckedIndexedAccess`, Zod request validation, and runtime type guards on API responses in the client.

## Tech stack

| Area | Tools |
|---|---|
| Frontend | Next.js (App Router), React, TypeScript (strict) |
| Styling and motion | Tailwind CSS v4, Motion (`motion/react`), Lucide React |
| Backend and validation | Next.js Route Handlers, Zod |
| ORM and database | Prisma ORM 7, SQLite via the `better-sqlite3` driver adapter |

## Architecture

```
coy-discover/
├─ prisma/
│  ├─ schema.prisma          Profile, Swipe, Match models
│  ├─ migrations/
│  ├─ seed.ts                idempotent seed (upserts)
│  └─ data/profiles.ts       demo user + 32 candidate profiles
├─ prisma7.config.ts         Prisma CLI config (datasource URL, seed command)
├─ docs/screenshots/         README images
└─ src/
   ├─ app/
   │  ├─ layout.tsx, globals.css, page.tsx   shell and Home
   │  ├─ discover/page.tsx, matches/page.tsx thin server pages
   │  └─ api/
   │     ├─ feed/route.ts
   │     ├─ swipe/route.ts
   │     └─ matches/route.ts
   ├─ components/
   │  ├─ layout/             app shell, top and bottom navigation
   │  ├─ discover/           ProfileCard, SwipeCardStack, SwipeControls, MatchModal, DiscoverPage
   │  ├─ matches/            MatchCard, MatchesPage
   │  └─ ui/                 Loading, EmptyState
   ├─ hooks/                 useDiscoveryFeed, useMatches
   ├─ lib/
   │  ├─ api/                typed fetch client and endpoint functions
   │  ├─ serializers/        database row to DTO mappers
   │  ├─ validations/        Zod schemas
   │  └─ prisma.ts, match-utils.ts, api-response.ts, ...
   ├─ constants/             demo user, navigation, swipe and feed tuning
   └─ types/                 shared types and API contracts
```

### Layers

- **Pure UI components** (`components/`) only render props. `ProfileCard`, `MatchCard`, `Loading` and `EmptyState` contain no fetching or state logic. `SwipeCardStack` owns gesture physics only, and the parent owns the deck.
- **Domain hooks** (`hooks/`) own state and workflows: the feed queue, the in-flight swipe lock, error recovery and match state.
- **API client** (`lib/api/`) is the only place that calls `fetch`. It parses the error envelope and validates response shapes at runtime.
- **Route Handlers** (`app/api/`) validate input, talk to Prisma, and return typed JSON envelopes.

### Data model

- **Profile** is any person, including the demo user (`isDemoUser`). Interests are stored as a JSON string (`interestsJson`) and mapped to `string[]` by `lib/profile-mapper.ts`, because SQLite has no scalar lists.
- **Swipe** (`fromId`, `toId`, `direction` LIKE or PASS) has a unique constraint on `(fromId, toId)`, so a pair can only be swiped once. It is indexed on `(toId, direction)` for the reciprocal-like lookup.
- **Match** (`userAId`, `userBId`) has a unique constraint on the pair. `canonicalizeUserPair` in `lib/match-utils.ts` always sorts the two ids lexicographically before writing, so `(A, B)` and `(B, A)` cannot both exist.
- All relations use `onDelete: Cascade`.

### Atomicity

`POST /api/swipe` runs inside one `prisma.$transaction`: duplicate check, swipe insert, reciprocal-like lookup (LIKE only) and an upsert of the canonical match. Concurrent identical requests are resolved by the unique constraint: one succeeds with `201` and the rest receive `409`.

### Privacy enforcement

- `GET /api/feed` uses an explicit `select` that excludes swipe relations and flags. Results are ordered by `id`, which doesn't depend on who liked whom.
- `POST /api/swipe` returns exactly `{ "success": true, "isMatch": false }` for every non-match, including a pass on someone who already liked you.
- `GET /api/matches` reads only the `Match` table. Pending likes and unmatched users cannot appear.

## Local setup

Requires Node.js 22 or newer and npm.

```bash
git clone https://github.com/Fardin256/coy-discover.git
cd coy-discover
cp .env.example .env        # Windows cmd: copy .env.example .env
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Open http://localhost:3000.

Notes:

- Create `.env` **before** `npm install`. The install runs `prisma generate`, which reads `DATABASE_URL`.
- `migrate dev` creates `dev.db`. Prisma 7 does not seed automatically, so run `npx prisma db seed` yourself. The seed is idempotent and safe to repeat.
- Newer npm versions block dependency install scripts by default. `better-sqlite3` needs its script to download a native binary, and the approval is already recorded in `package.json` (`allowScripts`). If you see "Could not locate the bindings file", run `npm install-scripts approve better-sqlite3` followed by `npm rebuild better-sqlite3`.
- Profile photos load from `i.pravatar.cc`, so the demo needs an internet connection.
- To restore the exact seed state at any time: `npx prisma migrate reset --force` then `npx prisma db seed`.

### Try the match flow

The demo user is `user_demo_00` (there is no login). About 40% of the seeded profiles (13 of 32) already like the demo user. Swiping right on Maya Chen, the first card, opens the match modal immediately.

## API reference

All responses are JSON and send `Cache-Control: no-store`. Errors share one envelope:

```json
{ "success": false, "error": { "code": "TARGET_NOT_FOUND", "message": "Profile not found." } }
```

In development an extra `details` string may be included on server errors. It is never sent in production.

### `GET /api/feed`

Profiles the demo user has not swiped on yet, ordered by id.

| Query | Type | Notes |
|---|---|---|
| `limit` | integer, optional | Default 10, clamped to the range in `src/constants/feed.ts` |

`200 OK`:

```json
{
  "success": true,
  "data": {
    "profiles": [
      {
        "id": "profile_01",
        "name": "Maya Chen",
        "age": 26,
        "photoUrl": "https://i.pravatar.cc/800?img=5",
        "bio": "Pastry chef by day, terrible at parallel parking by night.",
        "city": "Toronto",
        "college": "University of Toronto",
        "interests": ["Baking", "Bouldering", "Indie Cinema", "Farmers Markets"]
      }
    ],
    "count": 1
  }
}
```

Errors: `400 INVALID_QUERY`, `404 DEMO_USER_NOT_FOUND` (database not seeded), `503 DATABASE_UNAVAILABLE`, `500 DATABASE_ERROR` or `INTERNAL_ERROR`.

### `POST /api/swipe`

Request body:

```json
{ "targetUserId": "profile_01", "action": "LIKE" }
```

`action` is `"LIKE"` or `"PASS"`. The swiper is always the demo user.

`201 Created`, mutual match:

```json
{ "success": true, "isMatch": true, "match": { "id": "cmx2orvin0001ssu386qycv2e", "createdAt": "2026-11-30T03:06:10.895Z" } }
```

`201 Created`, no match (identical for every non-match):

```json
{ "success": true, "isMatch": false }
```

Errors: `400 INVALID_JSON`, `400 INVALID_BODY`, `400 SELF_SWIPE_NOT_ALLOWED`, `404 DEMO_USER_NOT_FOUND`, `404 TARGET_NOT_FOUND`, `409 DUPLICATE_SWIPE`, `503 DATABASE_UNAVAILABLE`, `500 DATABASE_ERROR` or `INTERNAL_ERROR`.

### `GET /api/matches`

Confirmed mutual matches, newest first.

`200 OK`:

```json
{
  "success": true,
  "data": {
    "matches": [
      {
        "matchId": "cmx2orvin0001ssu386qycv2e",
        "matchedAt": "2026-11-30T03:06:10.895Z",
        "user": {
          "id": "profile_03",
          "name": "Sofia Marquez",
          "age": 24,
          "photoUrl": "https://i.pravatar.cc/800?img=9",
          "bio": "Grad student surviving on cold brew and spite.",
          "affiliation": "University of Texas at Austin",
          "interests": ["Specialty Coffee", "Houseplants", "Live Music"]
        }
      }
    ],
    "count": 1
  }
}
```

Errors: `404 DEMO_USER_NOT_FOUND`, `503 DATABASE_UNAVAILABLE`, `500 DATABASE_ERROR` or `INTERNAL_ERROR`.

### `DELETE /api/matches?matchId=<id>`

Removes a match. The swipes are kept, so the person does not return to the deck.

`200 OK`: `{ "success": true, "data": { "matchId": "<id>" } }`

Errors: `400 INVALID_QUERY` (missing `matchId`), `404 MATCH_NOT_FOUND`, `500 DATABASE_ERROR` or `INTERNAL_ERROR`.

## Quality checks

```bash
npx prisma validate
npx tsc --noEmit
npm run lint
npm run build
```

## Screenshots

![Discover, desktop](docs/screenshots/discover-desktop.png)
*The swipe deck on a desktop viewport with the Like and Pass buttons.*

![Match modal](docs/screenshots/match-modal.png)
*The match modal after a mutual like.*

![Matches grid](docs/screenshots/matches-grid.png)
*The matches page with the responsive grid.*

![Discover, mobile](docs/screenshots/discover-mobile.png)
*The swipe deck on a 390 by 844 mobile viewport.*

## Scope and future improvements

This is an assignment build, and its boundaries are deliberate:

- **Single demo user.** There is no authentication. All actions belong to `user_demo_00`.
- **No messaging.** Matches are listed, but there are no chat threads and no real-time updates.
- **Not deployed.** SQLite is a local file and needs persistent storage. A hosted version would need a persistent disk or a move to Postgres.
- **No automated test suite yet.** The app has been verified manually and through the static checks above. API integration tests and browser end-to-end tests are a natural next step.
- **Feed pagination is basic.** One request returns up to the configured maximum, enough for the seeded dataset. A larger dataset would need automatic refill as the deck runs low.
- **Third-party photos.** Seed images come from `i.pravatar.cc`.
- **Interests are stored as JSON.** A normalized interest table would be the next step if interest-based filtering were added.

Possible next steps: real authentication and multiple users, chat on matches, cursor-based feed pagination, automated tests, and a hosted deployment on Postgres.
