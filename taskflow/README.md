# TaskFlow – MERN Task Management System

A full-stack task and project manager built with MongoDB, Express, React and Node.js. Includes JWT authentication, task/project CRUD, Kanban board, dashboard analytics, notifications, search/filtering and a responsive interface.

## Requirements
- Node.js 20+ and npm
- MongoDB Atlas cluster or local MongoDB

## Quick start
1. Copy `server/.env.example` to `server/.env` and set `MONGO_URI` and a long random `JWT_SECRET`.
2. From the repository root run `npm install` then `npm run install:all`.
3. Run `npm run dev`. Frontend: http://localhost:5173; API: http://localhost:5000.

Alternatively, install each folder separately with `npm install --prefix server` and `npm install --prefix client`.

## Features
- Registration/login, bcrypt password hashing, JWT in HttpOnly cookie, protected APIs.
- Per-user task and project ownership, CRUD, status/priority/due-date filters.
- Kanban board with status changes, dashboard metrics and productivity chart.
- Notifications generated for overdue/upcoming tasks and mark-as-read.
- Input validation, centralized errors, Helmet, rate limiting and CORS.

## Architecture
`client/` contains the React/Vite SPA. It calls `/api/*` endpoints through Axios. `server/` contains Express routes, controllers, Mongoose models and authentication middleware. MongoDB stores users, tasks, projects and notifications.

## API overview
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET|POST /api/tasks`, `GET|PUT|DELETE /api/tasks/:id`
- `GET|POST /api/projects`, `PUT|DELETE /api/projects/:id`
- `GET /api/analytics/overview`, `GET /api/analytics/productivity`
- `GET /api/notifications`, `PATCH /api/notifications/:id/read`
- `GET /api/health`

## Deployment
**Backend (Render):** create a Web Service from this repository, root directory `server`, build command `npm install`, start command `npm start`. Set `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` (your Vercel origin), and optionally `COOKIE_SECURE=true`.

**Frontend (Vercel):** import repository, root directory `client`, build command `npm run build`, output directory `dist`. Set `VITE_API_URL` to your backend origin plus `/api` (for example `https://your-api.onrender.com/api`).

For cross-site production cookies, set `COOKIE_SECURE=true`; the server uses `SameSite=None; Secure` in production. Configure exact frontend origin in `CLIENT_URL`.

## Testing
Run `npm test --prefix server` for backend model/API-oriented smoke tests (requires test environment and MongoDB for integration). Manually verify registration, login, task CRUD, user data isolation, project CRUD, dashboard stats and notification read state.

## Code0 usage record
The assessment requires 3–5 real Code0 activities. Use Code0 during your own development and complete `docs/code0-usage.md` with the actual prompts, suggestions, independent verification and outcomes. Do not claim the sample activities were performed unless you actually did them.

## Known limitations
- Notifications are generated when the notifications endpoint is requested; there is no background scheduler or email delivery.
- This assessment build is single-user per account; team collaboration and real-time updates are not included.
- Add automated end-to-end tests and production monitoring before commercial use.

## Security notes
Never commit `.env` or production credentials. Use a unique strong `JWT_SECRET`, restrict MongoDB network access, and review cookie/CORS settings for your deployed domains.
