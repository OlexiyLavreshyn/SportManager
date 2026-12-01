# SPORTS TOURNAMENT MANAGER

## Full-stack working application — React Web + Node.js/Express + MySQL + React Native/Expo

You are a **full-stack software engineer and UI/UX designer**.

Build a complete, working university project called:

**Sports Tournament Manager**

This is NOT a static design, mockup, screenshot, or clickable prototype.

I need an actual working application with:

* real React frontend
* real Node.js/Express backend
* real MySQL database
* real REST API
* real authentication
* real authorization
* real tournament logic
* real bracket generation
* real match result management
* real frontend/backend integration
* real database persistence

The application must be structured so that I can **download the generated source code, install dependencies locally, configure MySQL, run the backend and frontend on my computer, and use the application normally.**

The UI should be designed professionally in Figma style, but every important UI element must be connected to real application functionality.

---

# 1. VERY IMPORTANT: BUILD A REAL APPLICATION

Do NOT create only:

* a static image
* a Figma-only mockup
* a visual prototype
* hardcoded tournament cards
* fake buttons
* fake login
* fake API responses
* local-only frontend state pretending to be a backend
* screens that are not connected to the backend

The final result must contain actual source code.

I must be able to download the project and run it locally.

For example:

```text
npm install
npm run dev
```

should start the corresponding application.

The frontend must make real HTTP requests to the backend.

The backend must communicate with MySQL.

Data created through the UI must be persisted in MySQL.

If I refresh the page, the data must still exist.

---

# 2. TECHNOLOGY STACK

Use the following stack.

## Web

* React
* JavaScript
* Vite
* React Router
* Axios
* CSS or a suitable CSS solution

Do NOT use TypeScript.

## Backend

* Node.js
* Express
* JavaScript
* MySQL
* mysql2
* JWT
* bcryptjs
* dotenv

Do NOT use:

* Prisma
* Sequelize
* TypeORM
* another ORM
* GraphQL

Use direct SQL through `mysql2`.

## Mobile

Create a React Native / Expo application.

Use:

* React Native
* Expo
* JavaScript
* React Navigation
* Expo Secure Store

The mobile application must use the same backend API as the web application.

---

# 3. PROJECT STRUCTURE

Create a real project with a structure similar to:

```text
sports-tournament-manager/

├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── utils/
│   │   ├── db/
│   │   ├── app.js
│   │   └── server.js
│   │
│   ├── sql/
│   │   ├── schema.sql
│   │   └── seed.sql
│   │
│   ├── .env.example
│   └── package.json
│
├── web/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── services/
│   │   ├── hooks/
│   │   ├── context/
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── .env.example
│   └── package.json
│
├── mobile/
│   ├── src/
│   │   ├── screens/
│   │   ├── components/
│   │   ├── navigation/
│   │   ├── services/
│   │   └── hooks/
│   │
│   ├── App.js
│   └── package.json
│
└── README.md
```

Keep frontend, backend and mobile clearly separated.

---

# 4. DATABASE

Use MySQL.

Create:

```text
backend/sql/schema.sql
backend/sql/seed.sql
```

The application must not depend on an external hosted database.

I need to be able to create the database locally.

The README must explain exactly how to:

1. Create the database.
2. Run `schema.sql`.
3. Run `seed.sql`.
4. Configure `.env`.
5. Start the backend.
6. Start the web application.
7. Start the mobile application.

---

# 5. DATABASE ENTITIES

Use the following core entities.

## User

```text
id
name
email
password_hash
role
created_at
```

Roles:

```text
USER
ORGANIZER
```

There must NOT be a `PARTICIPANT` role.

---

## Team

```text
id
name
owner_id
created_at
updated_at
```

A User owns a Team.

There is intentionally NO:

* Participant entity
* TeamMember entity
* Player entity
* team invitation system
* add-person-to-team functionality

A Team itself participates in a tournament.

The domain model is:

```text
User
  ↓ owns
Team
  ↓ registers
Tournament
  ↓ contains
Match
  ↓ produces
MatchResult
```

---

## Tournament

```text
id
name
description
sport
format
status
max_teams
start_date
created_by
created_at
updated_at
```

`created_by` references the organizer who created it.

---

## TournamentRegistration

```text
id
tournament_id
team_id
status
registered_at
```

This represents a Team participating in a Tournament.

Add a unique constraint:

```text
UNIQUE(tournament_id, team_id)
```

---

## Match

```text
id
tournament_id
round
match_number
team1_id
team2_id
winner_team_id
status
next_match_id
next_match_slot
created_at
updated_at
```

---

## MatchResult

```text
id
match_id
team1_score
team2_score
winner_team_id
created_at
updated_at
```

---

## CheckIn

```text
id
match_id
team_id
checked_in_at
```

---

# 6. AUTHENTICATION

Implement real JWT authentication.

Endpoints:

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Registration must create a normal user:

```text
role = USER
```

Do NOT create:

```text
PARTICIPANT
```

A normal user participates through their Team.

The login response should provide a JWT.

The frontend must store the authentication token appropriately.

For web, use a reasonable authentication approach.

For mobile, use Expo Secure Store.

---

# 7. IMPORTANT API CONTRACT

The frontend and backend must use the **exact same API endpoints**.

Do not invent different endpoints for frontend and backend.

For example:

CORRECT:

```text
POST /api/auth/register
```

INCORRECT:

```text
POST /api/auth/register/me
```

The API contract below is authoritative.

---

# 8. AUTH API

```text
POST /api/auth/register
POST /api/auth/login
GET  /api/auth/me
```

Registration:

```json
{
  "name": "Alex",
  "email": "alex@example.com",
  "password": "password123"
}
```

Login:

```json
{
  "email": "alex@example.com",
  "password": "password123"
}
```

The current user endpoint is:

```text
GET /api/auth/me
```

It must use:

```text
Authorization: Bearer <JWT>
```

Do NOT create `/auth/register/me`.

---

# 9. TEAM API

```text
GET    /api/teams
GET    /api/teams/:id
POST   /api/teams
PATCH  /api/teams/:id
DELETE /api/teams/:id
```

Current user's teams:

```text
GET /api/users/me/teams
```

Creating a team:

```text
POST /api/teams
```

Request:

```json
{
  "name": "Thunder Wolves"
}
```

The backend must determine `owner_id` from the authenticated JWT.

Do NOT trust a frontend-supplied `owner_id`.

Only the owner can edit or delete their team.

---

# 10. TOURNAMENT API

```text
GET    /api/tournaments
GET    /api/tournaments/:id
POST   /api/tournaments
PATCH  /api/tournaments/:id
DELETE /api/tournaments/:id

POST /api/tournaments/:id/register
POST /api/tournaments/:id/close-registration
POST /api/tournaments/:id/generate-bracket

GET /api/tournaments/:id/bracket
GET /api/tournaments/:id/matches
```

Current user's tournaments:

```text
GET /api/users/me/tournaments
```

Organizer's tournaments:

```text
GET /api/users/me/organized-tournaments
```

---

# 11. MATCH API

```text
GET   /api/matches/:id
POST  /api/matches/:id/result
PATCH /api/matches/:id/result
```

Current user's matches:

```text
GET /api/users/me/matches
```

---

# 12. CHECK-IN API

```text
POST /api/matches/:id/check-in
GET  /api/matches/:id/check-ins
```

---

# 13. API IMPLEMENTATION RULE

Create a centralized API service on the frontend.

For example:

```text
web/src/services/api.js
web/src/services/auth.service.js
web/src/services/team.service.js
web/src/services/tournament.service.js
web/src/services/match.service.js
```

Use a single Axios instance.

Example:

```js
const api = axios.create({
    baseURL: 'http://localhost:5000/api'
});
```

Then:

```js
api.post('/auth/register', data);
```

must produce:

```text
POST http://localhost:5000/api/auth/register
```

Do NOT produce:

```text
/api/api/auth/register
```

Do NOT append `/me` to registration.

All frontend API calls must correspond exactly to an implemented backend route.

---

# 14. API RESPONSE FORMAT

Use a consistent response structure.

Success:

```json
{
  "success": true,
  "data": {}
}
```

Errors:

```json
{
  "success": false,
  "message": "Team not found"
}
```

Use this consistently across the application.

---

# 15. USER PERMISSIONS

## USER

Can:

* register
* login
* create a team
* view their teams
* edit their own teams
* delete their own teams
* view public tournaments
* register their own team for a tournament
* view tournaments in which their team participates
* view their matches
* view bracket
* view results
* check in their team

Cannot:

* create tournaments
* modify another user's team
* modify another organizer's tournament
* enter match results

---

# 16. ORGANIZER PERMISSIONS

An Organizer can:

* create tournaments
* edit their own tournaments
* cancel/delete their own tournaments
* open registration
* close registration
* view registered teams
* generate bracket
* manage matches
* enter match results
* change match results
* manage check-ins

The backend must verify organizer ownership.

Do not rely only on hiding UI elements.

---

# 17. TEAM OWNERSHIP

The frontend must show only the authenticated user's teams in:

```text
My Teams
```

The backend must enforce:

```sql
WHERE owner_id = ?
```

using the authenticated user ID.

A user must not be able to modify another team by changing the URL:

```text
/api/teams/123
```

The backend must verify ownership.

---

# 18. MY TOURNAMENTS

"My Tournaments" must NOT show every tournament.

It must show tournaments where the authenticated user's team is registered.

Conceptually:

```text
User
 ↓
Team
 ↓
TournamentRegistration
 ↓
Tournament
```

The endpoint:

```text
GET /api/users/me/tournaments
```

must use the authenticated user.

---

# 19. ORGANIZER DASHBOARD

Create a real Organizer Dashboard.

The organizer should be able to:

```text
Create Tournament
View My Tournaments
Open Registration
Close Registration
View Registered Teams
Generate Bracket
Manage Matches
Enter Results
Change Results
```

Create tournament form:

```text
Tournament name
Description
Sport
Format
Maximum teams
Start date
```

Supported mandatory format:

```text
SINGLE_ELIMINATION
```

---

# 20. TOURNAMENT STATUS

Use:

```text
DRAFT
REGISTRATION_OPEN
REGISTRATION_CLOSED
BRACKET_GENERATED
IN_PROGRESS
COMPLETED
CANCELLED
```

Typical flow:

```text
DRAFT
 ↓
REGISTRATION_OPEN
 ↓
REGISTRATION_CLOSED
 ↓
BRACKET_GENERATED
 ↓
IN_PROGRESS
 ↓
COMPLETED
```

Enforce valid state transitions on the backend.

---

# 21. SINGLE ELIMINATION BRACKET

The main advanced feature is automatic bracket generation.

The organizer does NOT manually create the bracket.

The organizer registers teams and clicks:

```text
Generate Bracket
```

The backend generates the bracket.

Support at least:

```text
2 teams
4 teams
6 teams
8 teams
12 teams
16 teams
```

The algorithm must dynamically determine the smallest power of two greater than or equal to the number of registered teams.

For example:

```text
6 teams → 8 bracket slots
12 teams → 16 bracket slots
```

Use BYEs where necessary.

Do not hardcode an 8-team bracket.

---

# 22. BRACKET DEPENDENCIES

Matches must know where their winner goes.

For example:

```text
Quarterfinal 1
       ↓
Semifinal 1
```

and:

```text
Quarterfinal 2
       ↓
Semifinal 1
```

Use:

```text
next_match_id
next_match_slot
```

to represent this relationship.

For example:

```text
Match 1
next_match_id = 5
next_match_slot = 1
```

means:

> Winner of Match 1 becomes Team 1 in Match 5.

---

# 23. MATCH RESULT LOGIC

This must be implemented as real backend business logic.

Example:

```text
Quarterfinal

Team A 2
Team B 1
```

Winner:

```text
Team A
```

Next match:

```text
Team A vs Team C
```

Now change the result:

```text
Team A 2
Team B 3
```

Winner becomes:

```text
Team B
```

The semifinal must automatically become:

```text
Team B vs Team C
```

The user must NOT manually edit the semifinal.

---

# 24. CHANGING PREVIOUS RESULTS

If a previous match result changes and a downstream match has already been calculated, the backend must invalidate the affected downstream results.

Example:

```text
Quarterfinal:
A beats B

Semifinal:
A beats C

Final:
A beats D
```

If the quarterfinal changes to:

```text
B beats A
```

then:

```text
Semifinal:
B vs C
```

The old semifinal result is no longer valid.

Clear the affected downstream result and winner.

Propagate the change forward.

The organizer can then enter the result again.

This logic must be handled inside a database transaction.

---

# 25. BRACKET SERVICE

Implement bracket logic in a dedicated service:

```text
BracketService
```

Responsibilities:

* calculate bracket size
* create BYEs
* create rounds
* create matches
* connect matches
* advance BYE winners
* propagate winners
* support result changes

Do not put all bracket logic directly inside Express route handlers.

---

# 26. BACKEND ARCHITECTURE

Use:

```text
Routes
   ↓
Controllers
   ↓
Services
   ↓
Repositories
   ↓
MySQL
```

Example:

```text
routes/tournament.routes.js
controllers/tournament.controller.js
services/tournament.service.js
repositories/tournament.repository.js
```

Business logic belongs in services.

SQL belongs in repositories.

Use parameterized SQL.

Example:

```js
const [rows] = await db.execute(
    'SELECT * FROM users WHERE id = ?',
    [userId]
);
```

Do NOT construct SQL using string interpolation.

---

# 27. DATABASE TRANSACTIONS

Use MySQL transactions for operations that modify multiple related records.

Especially:

* tournament registration
* bracket generation
* match result creation
* match result modification
* downstream bracket updates
* result invalidation

Use:

```text
BEGIN
COMMIT
ROLLBACK
```

---

# 28. WEB APPLICATION

Create a professional responsive web application.

This should look like a real sports management platform, not a school mockup.

Use a consistent visual system:

* modern dashboard
* clear navigation
* cards
* tables
* status badges
* forms
* dialogs/modals where appropriate
* bracket visualization
* responsive layouts
* loading states
* empty states
* error states
* success notifications

The visual design should be polished but the application must remain functional.

---

# 29. WEB ROUTES

Public:

```text
/login
/register
/tournaments
/tournaments/:id
```

User:

```text
/dashboard
/my-teams
/my-tournaments
/my-matches
/matches/:id
```

Organizer:

```text
/organizer
/organizer/tournaments
/organizer/tournaments/create
/organizer/tournaments/:id
/organizer/tournaments/:id/bracket
/organizer/tournaments/:id/matches
```

Use React Router.

Protected routes must check authentication.

Organizer routes must check the user's role.

---

# 30. LOGIN PAGE

Create a real login form:

```text
Email
Password
Login
```

On submit:

```text
POST /api/auth/login
```

Handle:

* loading
* successful login
* invalid credentials
* server errors

After login, redirect according to the user's role.

---

# 31. REGISTRATION PAGE

Create a real registration form:

```text
Name
Email
Password
Confirm Password
Create Account
```

On submit:

```text
POST /api/auth/register
```

IMPORTANT:

The request MUST go to:

```text
/api/auth/register
```

NOT:

```text
/api/auth/register/me
```

After successful registration, redirect the user to login or automatically authenticate them.

---

# 32. DASHBOARD

Create a real dashboard.

For USER display:

```text
My Teams
My Tournaments
Upcoming Matches
Recent Results
```

For ORGANIZER display:

```text
My Tournaments
Active Tournaments
Upcoming Matches
Quick Actions
Create Tournament
```

All displayed statistics must come from the backend.

Do not hardcode fake statistics.

---

# 33. MY TEAMS

Display only teams owned by the authenticated user.

Provide:

```text
Create Team
Edit Team
Delete Team
View Team
```

Do NOT provide:

```text
Add member
Invite player
Add participant
```

because teams do not contain individual members.

---

# 34. TOURNAMENT LIST

Create:

```text
Tournaments
```

page.

Display:

* name
* sport
* format
* status
* start date
* number of registered teams
* maximum teams

Allow the user to open tournament details.

---

# 35. TOURNAMENT DETAILS

Display:

* tournament information
* status
* registration information
* registered teams
* bracket if generated
* matches
* results

If the user owns a team that is not registered, provide:

```text
Register Team
```

The backend must verify ownership.

---

# 36. MY MATCHES

Display matches belonging to tournaments in which the user's team participates.

Show:

* opponent
* round
* date if available
* status
* score
* check-in state

---

# 37. ORGANIZER TOURNAMENT MANAGEMENT

Create a dedicated management interface.

Organizer can:

```text
Edit tournament
Open registration
Close registration
View registered teams
Generate bracket
View bracket
Manage matches
Enter result
Change result
```

Use confirmation dialogs for destructive actions.

---

# 38. BRACKET UI

Create a visual tournament bracket.

Example:

```text
Quarterfinals       Semifinals        Final

Team A ───┐
          ├── Team A ───┐
Team B ───┘             │
                        ├── Champion
Team C ───┐             │
          ├── Team C ───┘
Team D ───┘
```

The bracket must be generated from actual backend data.

Do not hardcode the displayed teams.

When a result changes, the bracket UI must update automatically after fetching the updated backend state.

---

# 39. MATCH MANAGEMENT

Organizer match page should allow:

```text
Team 1
Score
Team 2
Score
Submit Result
```

After submitting:

```text
POST /api/matches/:id/result
```

When editing:

```text
PATCH /api/matches/:id/result
```

The backend determines the winner.

The frontend must not be responsible for deciding the official winner.

---

# 40. CHECK-IN

Users should be able to check in their team for an eligible match.

Button:

```text
Check In
```

Call:

```text
POST /api/matches/:id/check-in
```

The backend verifies that the authenticated user owns the team participating in that match.

---

# 41. MOBILE APPLICATION

Create a real Expo application using the same backend.

Screens:

```text
Login
Register
Home
Tournaments
Tournament Details
My Teams
My Tournaments
My Matches
Match Details
Bracket
Check-In
Results
Profile
```

Use:

```text
React Navigation
Expo Secure Store
```

for authentication.

Do not duplicate backend logic in the mobile application.

---

# 42. RESPONSIVE DESIGN

The web application must work on:

* desktop
* tablet
* mobile browser

The mobile application is separate and uses the same REST API.

Use responsive layouts rather than simply scaling a desktop screenshot.

---

# 43. LOADING / ERROR / EMPTY STATES

Every data-driven page must have appropriate states.

Examples:

```text
Loading...
```

```text
No teams yet
Create your first team
```

```text
No tournaments found
```

```text
Unable to load tournament
Try again
```

Do not leave blank screens while API requests are loading.

---

# 44. REAL DATA ONLY

The production UI must not rely on hardcoded fake data.

Seed data may be provided through:

```text
backend/sql/seed.sql
```

After that, the application must retrieve data through the API.

For example, tournament cards must come from:

```text
GET /api/tournaments
```

not:

```js
const tournaments = [...]
```

inside the React component.

---

# 45. LOCAL DEVELOPMENT

The project must be designed for local development.

Recommended configuration:

```text
Backend:
http://localhost:5000

Web:
http://localhost:5173

MySQL:
localhost:3306
```

Create:

```text
backend/.env.example
web/.env.example
```

Example backend:

```env
PORT=5000

DB_HOST=localhost
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=sports_tournament_manager

JWT_SECRET=change_me
```

Example web:

```env
VITE_API_URL=http://localhost:5000/api
```

Do not hardcode production URLs.

---

# 46. CORS

Configure the Express backend to allow the local web frontend to communicate with it.

For example:

```text
http://localhost:5173
```

The exact implementation should use Express CORS middleware.

---

# 47. ERROR HANDLING

Create centralized Express error handling.

Return JSON such as:

```json
{
  "success": false,
  "message": "Team not found"
}
```

Use appropriate status codes:

```text
200 OK
201 Created
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
```

Do not expose raw SQL errors or stack traces to the frontend.

---

# 48. VALIDATION

Validate on the backend:

* email
* password
* required fields
* team name
* tournament name
* format
* maximum teams
* tournament status
* match scores
* permissions
* ownership

Frontend validation is useful for UX, but backend validation is authoritative.

---

# 49. TESTING

Create backend tests for:

### Authentication

* registration
* login
* invalid credentials
* JWT authentication

### Teams

* create team
* get own teams
* update own team
* reject updating another user's team

### Tournaments

* organizer creates tournament
* USER cannot create tournament
* register team
* prevent duplicate registration
* my tournaments returns correct tournaments

### Bracket

Test:

```text
2 teams
4 teams
6 teams
8 teams
12 teams
16 teams
```

Test:

* BYEs
* winner advancement
* final
* tournament completion

### Results

Test:

* create result
* change result
* winner advances
* old winner gets replaced
* dependent result gets invalidated

---

# 50. SEED DATA

Provide development seed data.

Create:

* at least 2 normal users
* at least 1 organizer
* several teams
* several tournaments
* registered teams
* sample matches where appropriate

The seed data must make it possible to demonstrate the application immediately after database setup.

Do not create a `PARTICIPANT` role.

---

# 51. README

Create a complete `README.md`.

It must explain:

## Project

What the application does.

## Technologies

Frontend, backend, database, mobile.

## Architecture

Routes → Controllers → Services → Repositories → MySQL.

## Database

Entities and relationships.

## Authentication

JWT.

## Authorization

USER vs ORGANIZER.

## API

All endpoints and methods.

## Local setup

Exact commands.

For example:

```bash
cd backend
npm install
npm run dev
```

```bash
cd web
npm install
npm run dev
```

And:

```bash
cd mobile
npm install
npx expo start
```

## MySQL setup

Explain exactly how to execute:

```text
schema.sql
seed.sql
```

## Environment variables

Explain `.env`.

## Testing

Explain how to run tests.

## Bracket algorithm

Explain how BYEs and match dependencies work.

## Result modification

Explain how changing a previous result affects downstream matches.

---

# 52. PACKAGE SCRIPTS

Provide useful scripts.

Backend:

```json
{
  "scripts": {
    "dev": "nodemon src/server.js",
    "start": "node src/server.js",
    "test": "jest"
  }
}
```

Web:

```json
{
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview"
  }
}
```

Make sure all referenced dependencies actually exist in `package.json`.

---

# 53. NO BROKEN IMPORTS OR PLACEHOLDER CODE

Before finishing, verify the generated project for:

* missing imports
* incorrect file paths
* undefined variables
* incorrect API URLs
* mismatched route names
* missing dependencies
* invalid SQL
* incorrect environment variables
* frontend calls to nonexistent backend routes
* backend routes not used by the frontend
* placeholder buttons that do nothing

Do not leave TODO implementations for core functionality.

Core functionality must actually work.

---

# 54. FRONTEND/BACKEND INTEGRATION AUDIT

Before considering the project complete, verify every API operation.

For each one check:

```text
HTTP method
URL
request body
authentication
authorization
response format
frontend handling
backend implementation
```

At minimum verify:

```text
POST /api/auth/register
POST /api/auth/login
GET /api/auth/me

POST /api/teams
GET /api/users/me/teams
PATCH /api/teams/:id
DELETE /api/teams/:id

GET /api/tournaments
GET /api/tournaments/:id
POST /api/tournaments
PATCH /api/tournaments/:id
POST /api/tournaments/:id/register
POST /api/tournaments/:id/close-registration
POST /api/tournaments/:id/generate-bracket
GET /api/tournaments/:id/bracket
GET /api/tournaments/:id/matches

GET /api/users/me/tournaments
GET /api/users/me/matches

GET /api/matches/:id
POST /api/matches/:id/result
PATCH /api/matches/:id/result
POST /api/matches/:id/check-in
GET /api/matches/:id/check-ins
```

The frontend and backend must match exactly.

---

# 55. FINAL USER FLOW

The following complete flow must work.

## Normal user

```text
Register
 ↓
Login
 ↓
Dashboard
 ↓
Create Team
 ↓
My Teams
 ↓
View Tournaments
 ↓
Open Tournament
 ↓
Register Team
 ↓
My Tournaments
 ↓
View Matches
 ↓
Check In
 ↓
View Results
 ↓
View Bracket
```

## Organizer

```text
Login
 ↓
Organizer Dashboard
 ↓
Create Tournament
 ↓
Open Registration
 ↓
Teams Register
 ↓
Close Registration
 ↓
Generate Bracket
 ↓
Manage Matches
 ↓
Enter Results
 ↓
Bracket Automatically Advances Winners
 ↓
Change Result if Necessary
 ↓
Bracket Automatically Updates
 ↓
Final
 ↓
Tournament Completed
```

---

# 56. MOST IMPORTANT BUSINESS RULES

These rules must always be respected:

### Rule 1

Only:

```text
USER
ORGANIZER
```

exist as user roles.

### Rule 2

A Team is the participant in a tournament.

### Rule 3

There is no team-member system.

### Rule 4

A user can only modify their own team.

### Rule 5

A user can only register their own team.

### Rule 6

Only an ORGANIZER can create and manage tournaments.

### Rule 7

An organizer can only manage tournaments they created.

### Rule 8

The frontend must never invent API routes.

### Rule 9

The frontend and backend must use exactly the same API contract.

### Rule 10

Tournament brackets are generated automatically.

### Rule 11

The bracket supports BYEs.

### Rule 12

Changing a match result automatically updates the downstream bracket.

### Rule 13

Invalid downstream results must be cleared when an earlier result changes.

### Rule 14

All important multi-step database operations use transactions.

### Rule 15

The application must work with real MySQL data.

---

# 57. FINAL DELIVERABLE

The final deliverable must be a complete downloadable project containing:

```text
backend/
web/
mobile/
README.md
```

It must include:

* source code
* package.json files
* SQL schema
* SQL seed data
* `.env.example`
* API implementation
* React frontend
* React Native/Expo mobile app
* authentication
* authorization
* tournament management
* team management
* bracket generation
* match management
* result propagation
* check-in
* tests
* documentation

The result should be a **real runnable full-stack application**, not merely a visual representation.

The UI/design should be professional and modern, but functionality and correct integration are equally important.

Before finishing, verify that the generated frontend, backend, database schema, API contract, and mobile application all agree with each other.
