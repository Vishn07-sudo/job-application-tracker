# Trackr — Job Application Tracker

Trackr is a MERN-stack application for recording job applications and following their progress through Applied, Interview, Selected, and Rejected.

> This is a single-user assessment project. It does not include authentication or user separation.

## Features

- Create, view, edit, and delete job applications.
- Store company, role, location, status, date applied, and notes.
- Search applications and filter by status.
- Dashboard counts for total applications, applied, interviews, and selected offers.
- Server-side validation, Mongoose schema validation, and consistent error responses.
- Responsive React interface.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| API | REST / JSON |
| Tests | Node.js built-in test runner |

## APPLICATION ARCHITECTURE

```mermaid
flowchart LR
    UI[React + Vite UI] --> API[frontend/src/api.js]
    API --> REQUEST[HTTP/JSON REST requests]
    REQUEST --> MW[Express middleware]
    MW --> ROUTES[Job routes and controllers]
    ROUTES --> VALIDATE[validateJobPayload]
    VALIDATE --> MODEL[Mongoose Job model]
    MODEL --> DB[(MongoDB)]
    DB --> MODEL
    MODEL --> ROUTES
    ROUTES --> RESPONSE[HTTP response]
    RESPONSE --> API
    API --> STATE[React state]
    STATE --> UI
```

In the current React UI, search and status filtering are performed locally on the loaded applications. The backend list API also supports optional `search` and `status` query parameters.

## Project structure

```text
job-application-tracker/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── tests/
│   ├── utils/
│   ├── .env.example
│   ├── package.json
│   └── server.js
├── frontend/
│   ├── src/
│   ├── .env.example
│   ├── index.html
│   └── package.json
└── docs/
    ├── API.md
    └── CODE0_LOG_TEMPLATE.md
```

## Prerequisites

- Node.js 20.19 or newer.
- npm.
- A MongoDB database: local MongoDB Community Server or MongoDB Atlas.

## Run locally

### 1. Backend

Open PowerShell at the repository root:

```powershell
cd backend
Copy-Item .env.example .env
npm install
```

Edit `backend/.env` and set `MONGODB_URI` to your own MongoDB connection string. The example local URI is:

```env
PORT=5000
MONGODB_URI=mongodb://127.0.0.1:27017/job_application_tracker
CLIENT_URL=http://localhost:5173
NODE_ENV=development
```

Start the API:

```powershell
npm run dev
```

The API listens at `http://localhost:5000` once the database connection succeeds. Keep this terminal open.

### 2. Frontend

Open a second terminal at the repository root:

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open the Vite URL printed by the terminal, normally `http://localhost:5173`. The frontend API URL is configured in `frontend/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

## API

See [docs/API.md](docs/API.md) for request examples and response formats.

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | API health check |
| GET | `/api/jobs` | List applications |
| GET | `/api/jobs/:id` | Get one application |
| POST | `/api/jobs` | Create an application |
| PUT | `/api/jobs/:id` | Update an application |
| DELETE | `/api/jobs/:id` | Delete an application |

The list endpoint accepts optional `status` and `search` query parameters.

## Tests and build

Verified backend results:

```powershell
cd backend
npm test
```

- `npm test`: 9 passed, 0 failed.
- `npm audit`: 0 vulnerabilities.

Verified frontend results:

```powershell
cd frontend
npm run lint
npm run build
```

- `npm run lint`: passed.
- `npm run build`: passed.

### Manual verification

The following functionality was manually verified:

- Applications can be created, read, updated, and deleted.
- Application data persists after refreshing the browser.
- Status filtering works.
- Whitespace-only company and role values are rejected without sending an API request.
- Valid company and role values are trimmed before submission.

## Project Screenshots

### Dashboard overview

![Dashboard overview showing the application summary and tracked jobs](docs/screenshots/01-dashboard-overview.png)

### Edit application

![Edit application form showing existing application details](docs/screenshots/02-edit-application.png)

### Status filtering

![Applications list filtered by status](docs/screenshots/03-status-filter.png)

## Assessment evidence

- Project screenshots are included in `docs/screenshots/` and displayed above.
- CodeZero development activities, changes, and independent verification are documented in [docs/CODE0_LOG_TEMPLATE.md](docs/CODE0_LOG_TEMPLATE.md).

## AI DEVELOPMENT EXPERIENCE

The five activities recorded in the [CodeZero activity log](docs/CODE0_LOG_TEMPLATE.md) were:

1. **Project understanding:** CodeZero inspected the project files and traced the React/Vite, Express, Mongoose, and MongoDB architecture and setup.
2. **Backend review:** CodeZero inspected backend validation, CRUD handling, IDs, errors, and data handling, identifying malformed-JSON and query-validation issues. No runtime or database check was recorded for this review.
3. **Backend fixes:** CodeZero helped handle malformed JSON and invalid search/status parameters with HTTP 400 responses and added regression tests.
4. **Frontend integration review:** CodeZero traced API calls and local search/filter behavior, and identified form-validation and initial-load error-display issues. This was source inspection, not a browser or live API check.
5. **Frontend fixes and checks:** CodeZero helped address loading/lint behavior and form validation, including rejecting blank required fields before an API request and trimming submitted values.

**Verification evidence:** Source inspections and code-flow reviews informed the findings, but were not runtime verification. Automated results recorded in the CodeZero activity log include backend tests (**9 passed, 0 failed**), frontend lint (**passed**), and frontend build (**passed**). Separately, the backend `npm audit` reported **0 vulnerabilities**, as noted in the Tests and build section. The log records manual browser checks that whitespace-only company and role values were rejected without an API request, surrounding spaces were trimmed, and a valid create request returned HTTP 201 with the expected values (`Infosys` and `Java Developer`).

## Limitations

- There is no login or user separation. Anyone who can reach the API can access its records.
- The project is configured for local development; deployment is not included.
- No file uploads, email notifications, or calendar integrations.

## Security

Never commit `.env` files, database credentials, or access tokens. `node_modules/` and build output are excluded through `.gitignore`. Review the source and dependency audit results before submission.
