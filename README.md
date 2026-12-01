# Sports Tournament Manager

Client-server system for running single-elimination sports tournaments.
It is made of a Web app, a Mobile app, a REST API backend and a single MySQL database.

Coursework "Internet Project", topic 29: SPORTS TOURNAMENT MANAGER.

## What It Does

- Organizers create single-elimination tournaments for any sport and move them through a status workflow
- Users create teams and register them in tournaments
- The backend generates the bracket automatically from the registered teams (BYEs are added when the team count is not a power of 2)
- Organizers enter match results; the winner automatically moves to the next match
- Changing an earlier result recalculates the bracket: results that depend on it are cleared
- Teams check in for their matches (Mobile and Web)
- Web and Mobile work with the same backend and the same data

## Roles

| Role | What it can do |
|---|---|
| USER (team / participant) | Create, rename and delete own teams; register own teams in tournaments with open registration; view brackets, own matches and results; check in own team for a match |
| ORGANIZER | Create, edit and delete own tournaments; open/close registration; generate the bracket; enter and change match results of own tournaments |

New accounts are always created with the `USER` role. There is no endpoint or screen for assigning roles: an organizer has to be promoted in the database:

```sql
UPDATE users SET role = 'ORGANIZER' WHERE email = 'someone@example.com';
```

## Technologies

| Layer | Stack |
|---|---|
| Web frontend | React 19, Vite 8, React Router 7, Axios, Tailwind CSS 4 (runs in Figma Make or locally) |
| Backend | Node.js, Express 4, mysql2 (no ORM, parameterized SQL), JWT (jsonwebtoken), bcryptjs, express-validator |
| Database | MySQL |
| Mobile | React Native 0.74, Expo SDK 51, React Navigation 6 (bottom tabs + stacks), Axios, Expo Secure Store |
| Tests | Jest, Supertest (backend API) |

## Project Structure

```
/                 Web application (Vite + React), entry point src/main.tsx → src/App.tsx
  src/pages/      Web pages (user pages and organizer/ pages)
  src/services/   Axios API clients
backend/          Express REST API
  src/routes/ → controllers/ → services/ → repositories/ → MySQL
  sql/schema.sql  Database schema (creates the database)
  sql/seed.sql    Demo data
  tests/          Jest + Supertest tests
mobile/           Expo / React Native application
  src/screens/    Mobile screens
  src/services/   Axios API clients
```

## Architecture

```
Web (React)    ─┐
                ├─ REST API (Express) → Services (business logic) → Repositories (SQL) → MySQL
Mobile (Expo)  ─┘
```

Clients never access the database directly. Business rules (ownership checks, status checks, bracket generation, winner advancement) live in `backend/src/services`. SQL lives in `backend/src/repositories`. Multi-step operations (bracket generation, saving/changing results) run in MySQL transactions.

## Database Tables

- **users**: `role` is `USER` or `ORGANIZER`; passwords are stored as bcrypt hashes
- **teams**: owned by a user (`owner_id`)
- **tournaments**: created by an organizer (`created_by`); `format` is only `SINGLE_ELIMINATION`
- **tournament_registrations**: links teams to tournaments; unique (tournament_id, team_id)
- **matches**: bracket nodes; `next_match_id` + `next_match_slot` (1 or 2) point to where the winner advances; status `PENDING` / `IN_PROGRESS` / `COMPLETED` / `BYE`
- **match_results**: score and winner per match (one row per match)
- **check_ins**: team check-in per match; unique (match_id, team_id)

## Tournament Status Workflow

Statuses in the schema: `DRAFT`, `REGISTRATION_OPEN`, `REGISTRATION_CLOSED`, `BRACKET_GENERATED`, `IN_PROGRESS`, `COMPLETED`, `CANCELLED`.

The flow that the application actually uses:

```
DRAFT ──(PATCH status)──► REGISTRATION_OPEN ──(close-registration)──► REGISTRATION_CLOSED
      ──(generate-bracket)──► IN_PROGRESS ──(all matches completed)──► COMPLETED
```

- A new tournament starts as `DRAFT`. The organizer opens registration from the Web page, which sends `PATCH /api/tournaments/:id` with `status: REGISTRATION_OPEN`.
- Teams can be registered only while the status is `REGISTRATION_OPEN` and the tournament is not full (`max_teams`).
- `close-registration` works only from `REGISTRATION_OPEN`; `generate-bracket` works only from `REGISTRATION_CLOSED` and needs at least 2 teams. After generation the tournament goes straight to `IN_PROGRESS`.
- After every saved result the backend sets the tournament to `COMPLETED` when all its matches are `COMPLETED`, otherwise to `IN_PROGRESS`.
- `BRACKET_GENERATED` is used only by the seed data. `CANCELLED` exists in the schema but there is no action for it.

## Authentication

`POST /api/auth/login` and `POST /api/auth/register` return a JWT. The Web app stores it in `localStorage`; the Mobile app stores it in Expo Secure Store. Protected endpoints read the `Authorization: Bearer <token>` header. Role checks (`requireRole`) and ownership checks (team owner, tournament organizer) are done on the backend.

## API Endpoints

All responses have the form `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.
Validation errors return 422, missing/invalid token 401, wrong role or not the owner 403, not found 404, conflicts (duplicate e-mail, duplicate registration, existing result, repeated check-in) 409.

Legend: **public**: no token; **auth**: any logged-in user; **org**: ORGANIZER role (plus the backend checks that the organizer created the tournament).

### Auth
| Method | URL | Access | Body |
|---|---|---|---|
| POST | /api/auth/register | public | `name`, `email`, `password` (min 6) |
| POST | /api/auth/login | public | `email`, `password` |
| GET | /api/auth/me | auth | |

### Teams
| Method | URL | Access | Body |
|---|---|---|---|
| GET | /api/teams | public | |
| GET | /api/teams/:id | public | |
| POST | /api/teams | auth | `name` |
| PATCH | /api/teams/:id | auth, owner only | `name` |
| DELETE | /api/teams/:id | auth, owner only | |
| GET | /api/users/me/teams | auth | |

### Tournaments
| Method | URL | Access | Body |
|---|---|---|---|
| GET | /api/tournaments | public | |
| GET | /api/tournaments/:id | public | returns `registrations` too |
| POST | /api/tournaments | org | `name`, `format` = `SINGLE_ELIMINATION`, `max_teams` (≥ 2), optional `description`, `sport`, `start_date` |
| PATCH | /api/tournaments/:id | org | any of the fields above, `status` |
| DELETE | /api/tournaments/:id | org | |
| POST | /api/tournaments/:id/register | auth, team owner | `team_id` |
| POST | /api/tournaments/:id/close-registration | org | |
| POST | /api/tournaments/:id/generate-bracket | org | |
| GET | /api/tournaments/:id/bracket | public | returns `{ tournament, rounds }` |
| GET | /api/tournaments/:id/matches | public | |
| GET | /api/users/me/tournaments | auth | tournaments where the user's teams are registered |
| GET | /api/users/me/organized-tournaments | org | |

### Matches
| Method | URL | Access | Body |
|---|---|---|---|
| GET | /api/matches/:id | public | |
| POST | /api/matches/:id/result | org | `team1_score`, `team2_score` (integers ≥ 0) |
| PATCH | /api/matches/:id/result | org | `team1_score`, `team2_score` |
| POST | /api/matches/:id/checkin | auth, team owner | `team_id` (the team must play in this match) |
| GET | /api/matches/:id/check-ins | public | |
| GET | /api/users/me/matches | auth | matches of the user's teams |

## Local Setup

Requirements: Node.js 22 (see `.mise.toml`), MySQL 8, Expo Go on a phone (or an Android/iOS emulator) for the mobile app.

### 1. MySQL Database

`schema.sql` creates the `sports_tournament_manager` database itself:

```bash
mysql -u root -p < backend/sql/schema.sql
mysql -u root -p < backend/sql/seed.sql
```

### 2. Backend

Create `backend/.env` (there is no `.env.example` in the repository; `.env*` files are git-ignored):

```
PORT=5000
DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=sports_tournament_manager
JWT_SECRET=change_me_to_a_long_random_string
JWT_EXPIRES_IN=7d
```

```bash
cd backend
npm install
npm run dev
```

The API runs on http://localhost:5000/api.
CORS allows only `http://localhost:8443` (the Web dev server), see `backend/src/app.js`.

### 3. Web Application

The Web app lives in the project root. Create `.env` in the root:

```
VITE_API_URL=http://localhost:5000/api
```

```bash
npm install
npm run dev
```

The Vite dev server runs on http://localhost:8443 (port from `vite.config.ts`, can be changed with the `PORT` environment variable; if you change it, change the CORS origin in the backend as well).

### 4. Mobile Application

The API address is hard-coded in `mobile/src/services/api.js` (`BASE_URL`). Set it to the LAN IP address of the computer that runs the backend, for example `http://192.168.0.10:5000/api` (`localhost` does not work on a phone).

```bash
cd mobile
npm install
npx expo start
```

Scan the QR code with Expo Go, or press `a` for Android / `i` for iOS simulator.

## Demo Accounts (seed data)

| Email | Role |
|---|---|
| alice@example.com | USER |
| bob@example.com | USER |
| organizer@example.com | ORGANIZER |

`seed.sql` says the password of all three is `password123`, but the bcrypt hash stored in `seed.sql` does **not** match `password123`, so these accounts cannot log in as-is. Until the hash is replaced, register new accounts through the app and promote one of them to ORGANIZER with the SQL above.

Seed also contains two tournaments: "Spring Open" (registration open) and "Summer Championship" (4 teams, bracket already created).

## Testing

The tests are integration tests: they call the API through Supertest and need a running MySQL with the schema loaded and a configured `backend/.env`.

```bash
cd backend
npm test
```

Covered:
- `auth.test.js`: registration, duplicate e-mail, validation, login, `/auth/me` with and without a token
- `teams.test.js`: team CRUD and the owner-only rule for update
- `tournaments.test.js`: organizer creates a tournament, USER is denied (403), team registration, duplicate registration, closing registration, tournament details
- `bracket.test.js`: `nextPowerOf2` and bracket generation for 3 teams (one BYE)

There are no automated tests for the Web or Mobile clients and none for result submission / result changes.

## Bracket Algorithm

`backend/src/services/bracket.service.js`, runs in one transaction:

1. n = number of registered teams; bracket size = smallest power of 2 ≥ n; rounds = log2(bracket size)
2. Empty match records are created for every round (round 1 has bracket_size / 2 matches, each next round half as many)
3. Every match gets `next_match_id` / `next_match_slot`: match k of a round feeds match ceil(k/2) of the next round, slot 1 for odd k and slot 2 for even k
4. Teams are placed into round 1 in registration order, two per match (no random seeding)
5. A round-1 match with only one team is a `BYE`: that team is the winner and goes straight to round 2

Because teams are placed in order, the BYEs end up in the **last** round-1 matches.

## Match Results and Result Changes

`backend/src/services/match.service.js`:

- Only the organizer of the tournament can save a result; a match needs two teams; a `BYE` match cannot get a result; `POST` refuses if a result already exists (then `PATCH` must be used).
- Higher score wins. On a draw, team 1 is recorded as the winner.
- The winner is written into the next match (`next_match_id` / `next_match_slot`).

When an organizer changes an earlier result (`PATCH`) and the winner changes:

1. The old winner is removed from the next match
2. The result of the next match is deleted, and the same is repeated further down the bracket for every match the old winner had reached
3. The new winner is put into the next match
4. Everything runs in one MySQL transaction

## Known Limitations

- **Brackets with 2 or more BYEs cannot be finished.** When n ≤ bracket size − 2 (for example 5 or 6 teams in an 8-slot bracket, 9–14 teams in a 16-slot bracket), the last round-1 match gets no teams at all; it is marked `BYE` with no winner, so one round-2 match only ever gets one team and no result can be entered for it. 2, 3, 4, 7, 8, 15 and 16 teams work.
- **Tournaments with BYEs never become COMPLETED**: the "all matches completed" check counts only `COMPLETED` matches, not `BYE`.
- `PATCH /api/tournaments/:id` accepts any `status` value; the transition table in `tournament.service.js` (`VALID_TRANSITIONS`) is defined but not used.
- No real-time updates: Web and Mobile show new data after reload / pull-to-refresh, there is no WebSocket or polling.
- Only the `SINGLE_ELIMINATION` format; no ranking system.
- Web: the "Check In" button on the match page calls `/matches/:id/check-in` without `team_id`, but the API route is `/matches/:id/checkin` and needs `team_id`, so check-in works only from Mobile. The "Wins" counter on the dashboard reads a field (`my_team_won`) that the API does not return.
- Mobile: tournament registration sends `teamId` instead of `team_id`; editing a team uses `PUT` (API has `PATCH`); the "All Results" screen calls `/matches/results`, which does not exist.
- No administrator role.
