# TaskFlow — MERN Task Management Application

TaskFlow is a locally runnable, full-stack task and project management application built for a Software Developer Internship assessment. It provides account-based task and project management, a status-based Kanban board, dashboard metrics, analytics, and deadline notifications.

> The repository root contains the application in `taskflow/`. All commands below assume a PowerShell terminal opened at that directory unless otherwise stated.

## Problem Statement and Objectives

Individual task and project work can be difficult to organize, prioritize, and track against deadlines. TaskFlow brings these activities into one interface so a user can manage work by status and priority, associate tasks with projects, and review progress and upcoming deadlines.

The project objectives are to:

- Provide authenticated, per-user task and project management.
- Offer list and Kanban views to organize task status.
- Summarize progress through dashboard and analytics views.
- Demonstrate a React frontend, Express API, and MongoDB data layer.
- Apply server-side validation and common web security controls.

## Key Features

- User registration, login, logout, and protected application pages.
- Create, view, update, filter, search, and delete tasks.
- Organize tasks by `todo`, `in-progress`, and `completed` status and by priority.
- Create and manage projects, and associate tasks with a project.
- Kanban board with task status updates.
- Dashboard totals, completion rate, overdue work, and recent productivity.
- Analytics for task progress and priority distribution.
- Notifications for tasks due soon or overdue; users can mark them as read.
- Responsive interface for desktop and smaller screens.

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 6, React Router, Axios, Recharts, Lucide React |
| Backend | Node.js, Express 4 |
| Database | MongoDB, Mongoose 8 |
| Authentication | JSON Web Tokens, bcryptjs, HttpOnly cookies |
| Security middleware | Helmet, CORS allowlist, CSRF checks, express-rate-limit |
| Tests | Node.js built-in test runner (`node:test`) |

## Architecture

### Frontend

The `client/` directory contains the React single-page application. `client/src/main.jsx` configures React Router and maps `/login`, `/register`, `/dashboard`, `/tasks`, `/board`, `/projects`, `/analytics`, and `/notifications` to their pages. `AuthContext` initializes and maintains the current user session, while `Protected` and `Layout` wrap authenticated workspace pages. The shared Axios client sends credentialed requests and obtains a CSRF token for mutation requests. Vite serves the frontend on port `5173` by default.

### Backend

The `server/` directory contains the Express API. `server/src/app.js` configures Helmet, CORS, JSON parsing, cookies, CSRF checks, and route mounting. Route modules connect HTTP methods to controllers; controllers apply user-scoped Mongoose queries and return JSON responses. `server/src/server.js` validates configuration, connects to MongoDB, and starts the HTTP server on port `5000` by default.

### Database Models

| Model | Main fields and relationships |
| --- | --- |
| `User` | Name, unique email, password hash, optional avatar; timestamps. Password is excluded from normal queries. |
| `Task` | Title, description, status, priority, optional due date, tags, owning user, optional project reference; timestamps and a user/status/due-date index. |
| `Project` | Name, description, status, optional deadline, owning user; timestamps. |
| `Notification` | Owning user, title, message, type, read state, optional task reference; timestamps. |

Tasks, projects, and notifications are scoped to their owning user in the API. Deleting a project retains its tasks and clears their project reference.

## Project Structure

```text
taskflow/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, protected route, task form
│   │   ├── context/          # Authentication context
│   │   ├── pages/            # Auth, dashboard, tasks, board, projects,
│   │   │                     # analytics, notifications
│   │   ├── services/         # Axios API client and CSRF handling
│   │   ├── main.jsx          # Router and application entry point
│   │   └── styles.css
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/           # Database connection and environment checks
│   │   ├── controllers/      # Auth, task, project, analytics, notifications
│   │   ├── middleware/       # Auth, CSRF, rate limits, error handling
│   │   ├── models/           # User, Task, Project, Notification
│   │   ├── routes/           # REST API route definitions
│   │   ├── utils/            # Async wrapper, input validation, regex escaping
│   │   ├── app.js
│   │   └── server.js
│   ├── test/                 # Backend security and validation tests
│   ├── .env.example
│   └── package.json
├── docs/
│   ├── code0-usage.md
│   └── screenshots/
├── .gitignore
├── package.json              # Combined install, development, build, start scripts
└── README.md
```

## Requirements

- Windows 10/11 with PowerShell.
- Node.js 18 or later and npm.
- Git.
- MongoDB Community Server running locally.

The documented verification was run with Node.js `v22.23.2` and npm `10.9.8`.

## Windows Setup

### 1. Clone the repository

```powershell
git clone https://github.com/Tejaskp29/fullstack.git
Set-Location fullstack\taskflow
```

The application is nested in the repository's `taskflow` directory.

### 2. Install dependencies

From `taskflow/`, install the root development tool and both application packages:

```powershell
npm install
npm run install:all
```

Alternatively, install the packages separately:

```powershell
npm install --prefix server
npm install --prefix client
```

### 3. Start local MongoDB

The example connection string points to `127.0.0.1:27017` and uses the `taskflow` database. Start the MongoDB Windows service if one is installed, or run MongoDB manually in a separate terminal after creating a data directory:

```powershell
New-Item -ItemType Directory -Force C:\data\db
mongod --dbpath C:\data\db
```

MongoDB creates the database when the application first writes data. The local example URI is `mongodb://127.0.0.1:27017/taskflow`; no hosted database is required for a local demonstration.

### 4. Configure environment variables

Create the backend environment file:

```powershell
Copy-Item server\.env.example server\.env
```

Set the values in `server\.env` for the local environment:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://127.0.0.1:27017/taskflow
JWT_SECRET=<replace-with-a-unique-random-secret-of-at-least-32-characters>
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
```

`MONGO_URI` and a strong `JWT_SECRET` are required. The server validates the JWT secret during startup: it must be at least 32 characters, contain at least 16 distinct characters, and include letters, digits, and a non-alphanumeric character. The following Node.js command generates a cryptographically random Base64URL secret and retries until it meets those rules. Run it locally and copy the output into `JWT_SECRET`; do not share or commit the generated value.

```powershell
node -e "const c=require('node:crypto');let s;do{s=c.randomBytes(48).toString('base64url')}while(s.length<32||new Set(s).size<16||!/[a-z]/i.test(s)||!/[0-9]/.test(s)||!/[^a-z0-9]/i.test(s));console.log(s)"
```

The frontend can use the default local API URL. To set it explicitly, create `client\.env`:

```powershell
Copy-Item client\.env.example client\.env
```

`client\.env.example` contains:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Local `.env` files are ignored by Git. Keep real secrets and database connection strings out of source control; the committed `.env.example` files contain placeholders or local defaults only.

## Run the Application

From `taskflow/`, start both applications together:

```powershell
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`
- Health check: `http://localhost:5000/api/health`

To run them separately, use two PowerShell terminals:

```powershell
npm run dev --prefix server
```

```powershell
npm run dev --prefix client
```

## API Endpoints

The API base path is `/api`. Protected routes accept the `taskflow_token` HttpOnly cookie or a Bearer token. Cookie-authenticated mutation requests require the CSRF token obtained from `GET /api/auth/csrf`; the frontend Axios client handles this exchange.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health status |
| `GET` | `/api/auth/csrf` | Public | Issues/returns a CSRF token |
| `POST` | `/api/auth/register` | Public; rate limited | Creates an account and session |
| `POST` | `/api/auth/login` | Public; rate limited | Authenticates and creates a session |
| `POST` | `/api/auth/logout` | Public | Clears session and CSRF cookies |
| `GET` | `/api/auth/me` | Protected | Returns the current user |
| `GET` | `/api/tasks` | Protected | Lists tasks |
| `GET` | `/api/tasks/:id` | Protected | Returns one owned task |
| `POST` | `/api/tasks` | Protected | Creates a task |
| `PUT` | `/api/tasks/:id` | Protected | Updates an owned task |
| `DELETE` | `/api/tasks/:id` | Protected | Deletes an owned task |
| `GET` | `/api/projects` | Protected | Lists projects |
| `POST` | `/api/projects` | Protected | Creates a project |
| `PUT` | `/api/projects/:id` | Protected | Updates an owned project |
| `DELETE` | `/api/projects/:id` | Protected | Deletes an owned project and unlinks its tasks |
| `GET` | `/api/analytics/overview` | Protected | Returns task, project, and priority metrics |
| `GET` | `/api/analytics/productivity` | Protected | Returns completed-task counts for seven days |
| `GET` | `/api/notifications` | Protected | Creates due/overdue notices as needed and lists recent notices |
| `PATCH` | `/api/notifications/:id/read` | Protected | Marks an owned notification as read |

`GET /api/tasks` supports `status` (`todo`, `in-progress`, `completed`), `priority` (`low`, `medium`, `high`, `urgent`), `project` (project ID), and `search` (task title) query parameters.

## Authentication and Security

The following controls are present in the source:

- Passwords are hashed with bcryptjs using 12 rounds; password hashes are excluded from normal user queries.
- JWT sessions are signed with `JWT_SECRET`, expire after seven days, and are stored in HttpOnly cookies. The authentication middleware also supports Bearer tokens.
- Startup rejects missing, placeholder, weak, or insufficiently diverse JWT secrets.
- Registration validates name, email, and password. Password length is constrained to at least 8 characters and at most 72 UTF-8 bytes.
- Login limits failed attempts by IP (10 per 15 minutes) and normalized account key (30 per 15 minutes); registration is limited to 5 requests per 15 minutes.
- CSRF middleware checks request origins and compares cookie/header tokens in constant time for mutation requests.
- CORS allows configured client origins; Helmet sets security headers, and JSON request bodies are limited to 1 MB.
- Task search input is regex-escaped and capped before being used in a MongoDB regular-expression query.
- Database queries for private resources include the authenticated user.
- Production error responses replace internal server errors with a generic message.

These are implementation details, not a claim that the application has undergone a formal penetration test.

## Application Screenshots

The six application screenshots are included below.

| Screen | Image |
| --- | --- |
| Login | ![TaskFlow login page](docs/screenshots/login.png) |
| Dashboard | ![TaskFlow dashboard](docs/screenshots/dashboard.png) |
| My Tasks | ![TaskFlow My Tasks page](docs/screenshots/tasks.png) |
| Kanban Board | ![TaskFlow Kanban board](docs/screenshots/board.png) |
| Analytics | ![TaskFlow analytics page](docs/screenshots/analytics.png) |
| Notifications | ![TaskFlow notifications page](docs/screenshots/notifications.png) |

See [`docs/screenshots/README.md`](docs/screenshots/README.md) for the included screenshot filenames.

## Testing and Verification

Run the backend tests and frontend production build from `taskflow/`:

```powershell
npm test --prefix server
npm run build --prefix client
```

Results from the local verification performed for this documentation update:

- Backend: **10 tests passed, 0 failed** using Node's built-in test runner.
- Frontend: **production build succeeded** with Vite. Vite reported that the minified JavaScript chunk is larger than 500 kB; see Known Limitations.
- Backend startup: **succeeded** with the configured environment and local MongoDB; `GET /api/health` returned `{"status":"ok","service":"TaskFlow API"}`.

## Known Limitations

- Notifications are generated when the notifications endpoint is requested; there is no background scheduler or email delivery.
- The Kanban board provides status updates but does not implement drag-and-drop.
- The application has no team collaboration, real-time updates, or browser end-to-end test suite.
- Backend automated tests cover selected security and validation behaviors; they do not constitute exhaustive API or UI coverage.
- The frontend production bundle exceeds Vite's 500 kB advisory threshold and could benefit from code splitting.

## Future Enhancements

- Add browser-based end-to-end tests for registration, task workflows, and notifications.
- Introduce lazy-loaded routes or component-level code splitting to reduce initial bundle size.
- Add scheduled notification delivery and optional email reminders.
- Support shared projects, team roles, and real-time collaboration.
- Expand automated API tests for task, project, and analytics workflows.
