# Sports Tournament Manager

Monorepo with three parts that share one backend and one MySQL database:

- **Web** (project root): React 19 + Vite 8 + Tailwind CSS v4, runs inside Figma Make or locally
- **Backend** (`backend/`): Node.js + Express REST API, mysql2, JWT, bcryptjs, express-validator, Jest tests
- **Mobile** (`mobile/`): React Native + Expo SDK 51, React Navigation

See `README.md` for features, API, setup and known limitations.

## Web Development Server

Inside Figma Make a Vite dev server is **already running** on `$PORT` (default 8443). You don't need to start it manually. Locally, run `npm run dev` in the project root; it also uses port 8443 (`vite.config.ts`).

- The backend CORS setting (`backend/src/app.js`) allows only `http://localhost:8443`
- The API base URL comes from `VITE_API_URL` in the root `.env` (default `http://localhost:5000/api`)

## Project Structure

Web (root):
- `src/main.tsx` - React entrypoint; imports `src/index.css` and mounts `src/App.tsx` into `#root`
- `src/App.tsx` - React Router routes (public, user and organizer pages)
- `src/pages/` - user pages; `src/pages/organizer/` - organizer pages
- `src/components/` - shared components (BracketView, ProtectedRoute, StatusBadge, LoadingSpinner)
- `src/context/AuthContext.jsx` - auth state, token in `localStorage`
- `src/services/` - Axios API clients
- `src/index.css` - global CSS and Tailwind CSS v4 import
- `src/imports/pasted_text/sports-tournament-manager.md` - original generation prompt/spec (not the coursework assignment)
- `index.html`, `vite.config.ts`, `package.json`, `.mise.toml` - Vite shell, config, dependencies, toolchain (Node 22, pnpm)

Backend (`backend/`):
- `src/app.js` / `src/server.js` - Express app and entrypoint
- `src/routes/` → `src/controllers/` → `src/services/` (business logic) → `src/repositories/` (SQL)
- `src/middleware/` - JWT auth, role check, error handler
- `src/validators/` - express-validator rules
- `sql/schema.sql`, `sql/seed.sql` - database schema and demo data
- `tests/` - Jest + Supertest integration tests (need a running MySQL)

Mobile (`mobile/`):
- `App.js`, `src/navigation/` - auth stack and bottom tabs
- `src/screens/` - screens; `src/services/` - Axios API clients (`BASE_URL` is hard-coded in `src/services/api.js`)

## Styling (Web)

Tailwind CSS v4 through the `@tailwindcss/vite` plugin configured in `vite.config.ts`. `src/index.css` imports Tailwind with `@import 'tailwindcss';`. Use Tailwind utility classes directly in JSX and put global CSS or Tailwind v4 theme customization in `src/index.css`. No Tailwind config file or PostCSS config is needed.

`src/main.tsx` imports `src/index.css`, so global font wiring belongs in `src/index.css`. Keep CSS `@import` statements first, then add any `@font-face` rules and font-family defaults there.
