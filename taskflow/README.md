# TaskFlow

TaskFlow is a full-stack task and project management application built as a Software Developer Internship assessment project. It provides account-based task management, project organization, a visual Kanban workflow, dashboard and analytics views, and deadline notifications.

## Key Features

- User registration and login with protected application routes
- Per-account project and task ownership
- Task creation, editing, status changes, deletion, and filtering
- Project creation, editing, status changes, and deletion
- Kanban board grouped by `To do`, `In progress`, and `Completed`
- Dashboard metrics, completion rate, overdue tasks, and seven-day productivity data
- Analytics for task completion and priority distribution
- Deadline and overdue notifications generated from task due dates
- Search, status, and priority filtering
- Responsive interface for desktop and smaller screens

## Technology Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite, React Router, Axios, Recharts, Lucide React |
| Backend | Node.js, Express |
| Database | MongoDB with Mongoose |
| Authentication | JSON Web Tokens, bcrypt password hashing, HttpOnly cookies |
| Security | Helmet, CORS allowlist, CSRF protection, login rate limiting |

## Architecture

### Frontend

The `client/` directory contains a React single-page application:

- React Router manages authentication and application pages.
- Axios sends credentialed API requests to the backend.
- `AuthContext` maintains the current user session.
- Protected routes prevent unauthenticated access to workspace pages.
- The frontend uses a development server at `http://localhost:5173`.

### Backend

The `server/` directory contains an Express REST API:

- Controllers implement authentication, task, project, analytics, and notification operations.
- Mongoose models store users, tasks, projects, and notifications.
- Authentication middleware validates the JWT session and loads the current user.
- Centralized middleware handles CSRF checks, errors, CORS, security headers, and rate limiting.
- The API uses `http://localhost:5000` by default.

## Project Structure

```text
taskflow/
├── client/
│   ├── src/
│   │   ├── components/       # Layout, protected route, and task form
│   │   ├── context/          # Authentication state
│   │   ├── pages/            # Dashboard, tasks, board, projects, analytics
│   │   └── services/api.js   # Axios and CSRF configuration
│   ├── .env.example
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/           # Database and environment validation
│   │   ├── controllers/      # Request handling
│   │   ├── middleware/       # Auth, CSRF, rate limits, and errors
│   │   ├── models/           # Mongoose schemas
│   │   ├── routes/           # Express route definitions
│   │   └── utils/            # Validation and shared helpers
│   ├── test/                 # Node test runner tests
│   ├── .env.example
│   └── package.json
├── docs/
│   └── code0-usage.md
├── package.json              # Combined install, dev, build, and start scripts
└── README.md
```

## Windows Installation

### Prerequisites

- Node.js 20 or later
- npm, included with Node.js
- MongoDB Atlas or a local MongoDB installation
- Git

### 1. Clone the Repository

```powershell
git clone <repository-url>
cd TaskFlow_MERN_Assessment_Project\taskflow
```

### 2. Install Dependencies

Install root tooling and both applications:

```powershell
npm install
npm run install:all
```

Dependencies can also be installed separately:

```powershell
npm install --prefix server
npm install --prefix client
```

### 3. Configure Environment Variables

Backend:

```powershell
Copy-Item server\.env.example server\.env
```

Edit `server\.env` and set private values for the environment:

```dotenv
PORT=5000
NODE_ENV=development
MONGO_URI=<your-mongodb-connection-string>
JWT_SECRET=<generate-a-long-random-secret>
CLIENT_URL=http://localhost:5173
COOKIE_SECURE=false
```

Frontend:

```powershell
Copy-Item client\.env.example client\.env
```

The default frontend configuration is:

```dotenv
VITE_API_URL=http://localhost:5000/api
```

Never commit `.env` files or replace the examples with real credentials. The repository's `.gitignore` excludes local environment files. `JWT_SECRET` must contain at least 32 characters and pass the server's startup validation.

For a strong local secret, PowerShell can generate a suitable value:

```powershell
[Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
```

Copy the generated output into `JWT_SECRET`; do not share or commit it.

## Running the Project

### Run Both Applications

From the `taskflow/` directory:

```powershell
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

### Run Separately

Backend:

```powershell
cd server
npm run dev
```

Frontend, in a second PowerShell terminal:

```powershell
cd C:\path\to\TaskFlow_MERN_Assessment_Project\taskflow\client
npm run dev
```

For a frontend production build:

```powershell
npm run build --prefix client
```

For a production API process:

```powershell
npm start --prefix server
```

## API Documentation

Authenticated routes require the `taskflow_token` HttpOnly session cookie or a valid Bearer token. Mutating cookie-authenticated requests also require the CSRF token returned by `GET /api/auth/csrf`.

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | Public | API health check |
| `GET` | `/api/auth/csrf` | Public | Issues a CSRF token |
| `POST` | `/api/auth/register` | Public, rate limited | Registers a user |
| `POST` | `/api/auth/login` | Public, rate limited | Logs in and creates a session |
| `POST` | `/api/auth/logout` | Public | Clears session and CSRF cookies |
| `GET` | `/api/auth/me` | Protected | Returns the current user |
| `GET` | `/api/tasks` | Protected | Lists the user's tasks |
| `GET` | `/api/tasks/:id` | Protected | Gets a user-owned task |
| `POST` | `/api/tasks` | Protected | Creates a task |
| `PUT` | `/api/tasks/:id` | Protected | Updates a task |
| `DELETE` | `/api/tasks/:id` | Protected | Deletes a task |
| `GET` | `/api/projects` | Protected | Lists the user's projects |
| `POST` | `/api/projects` | Protected | Creates a project |
| `PUT` | `/api/projects/:id` | Protected | Updates a project |
| `DELETE` | `/api/projects/:id` | Protected | Deletes a project |
| `GET` | `/api/analytics/overview` | Protected | Returns task, project, and priority metrics |
| `GET` | `/api/analytics/productivity` | Protected | Returns seven-day completed-task data |
| `GET` | `/api/notifications` | Protected | Generates and lists recent notifications |
| `PATCH` | `/api/notifications/:id/read` | Protected | Marks a notification as read |

### Task Filters

`GET /api/tasks` supports these optional query parameters:

- `status=todo|in-progress|completed`
- `priority=low|medium|high|urgent`
- `project=<project-id>`
- `search=<text>`

### Example Request Bodies

Registration:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "replace-with-a-user-password"
}
```

Task:

```json
{
  "title": "Prepare assessment submission",
  "description": "Review the project and documentation",
  "status": "todo",
  "priority": "high",
  "dueDate": "2026-12-31",
  "tags": ["assessment"],
  "project": null
}
```

## Authentication and Security

- Passwords are hashed with bcrypt before storage.
- Sessions use signed seven-day JWTs stored in HttpOnly cookies.
- Protected API routes verify the JWT and confirm that the user account exists.
- Registration and login operations are protected by configured IP and account-based rate limits.
- Mongoose queries scope tasks, projects, and notifications to the authenticated user.
- CSRF protection validates mutation requests against an HttpOnly CSRF cookie and request header.
- CORS accepts only origins configured through `CLIENT_URL`.
- Helmet adds common HTTP security headers.
- JSON request payloads are limited to 1 MB.
- Production responses suppress internal error details, and environment startup rejects weak JWT secrets.

## Screenshots

> Add final application screenshots to this section before submitting the repository.

### Login

![Login page placeholder](docs/screenshots/login.png)

### Dashboard

![Dashboard placeholder](docs/screenshots/dashboard.png)

### Task Board

![Kanban board placeholder](docs/screenshots/board.png)

### Analytics

![Analytics placeholder](docs/screenshots/analytics.png)

## Testing

The server includes Node's built-in test runner tests for security validation, CSRF protection, input validation, escaping, error handling, and authentication rate limits.

From the `taskflow/` directory:

```powershell
npm test --prefix server
```

For a manual end-to-end check:

1. Register a new account.
2. Verify that the dashboard loads for the authenticated account.
3. Create, edit, filter, and delete tasks.
4. Change a task status in the task list or Kanban board.
5. Create and update a project, then assign tasks to it.
6. Delete a project and confirm that retained tasks no longer reference it.
7. Confirm that overdue and upcoming deadline notifications appear.
8. Mark notifications as read and log out.

## Known Limitations

- Notifications are generated only when the notifications endpoint is requested; there is no background scheduler or email delivery.
- The board supports status changes through a select control rather than drag-and-drop.
- The application is account-oriented; it does not implement teams or collaboration between accounts.
- The project does not include real-time updates or WebSocket communication.
- Automated test coverage is limited to selected backend security and validation behavior; there is no browser end-to-end suite.
- MongoDB availability and network access must be managed separately in local and hosted environments.

## Deployment

The following is a general deployment pattern using separate frontend and backend hosts.

### Backend

Create a Node.js web service with:

- Root directory: `server`
- Build command: `npm install`
- Start command: `npm start`

Configure these production environment variables in the hosting provider:

- `NODE_ENV=production`
- `MONGO_URI=<your-production-mongodb-connection-string>`
- `JWT_SECRET=<a-new-long-random-secret>`
- `CLIENT_URL=<exact-deployed-frontend-origin>`
- `COOKIE_SECURE=true`

Use an allowlisted MongoDB Atlas network configuration and a separate database or credentials for production.

### Frontend

Create a static/Vite deployment with:

- Root directory: `client`
- Build command: `npm run build`
- Output directory: `dist`

Set:

```dotenv
VITE_API_URL=<deployed-backend-origin>/api
```

If the frontend and backend use different domains, set `CLIENT_URL` to the exact frontend origin. In production the server applies `SameSite=None` and `Secure` cookie settings.
