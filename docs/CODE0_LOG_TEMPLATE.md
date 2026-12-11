# Code0 development activity log

These entries describe activities performed during the assessment. Verification claims are limited to the source inspection, manual checks, and commands noted below.

## Activity 1 — Understanding the project structure

- Date/time: 2026-12-11 (time not recorded)
- Objective / prompt: Analyze the actual repository and explain its architecture, API flow, setup, and potential issues.
- Files inspected: `README.md`, `docs/API.md`, `backend/server.js`, `backend/config/db.js`, `backend/routes/jobRoutes.js`, `backend/controllers/jobController.js`, `backend/models/Job.js`, `backend/utils/validateJobPayload.js`, `backend/middleware/errorMiddleware.js`, `backend/tests/jobValidation.test.js`, `frontend/src/main.jsx`, `frontend/src/App.jsx`, `frontend/src/api.js`, and package/environment example files.
- What CodeZero helped with: Traced the React → Express → Mongoose → MongoDB flow, summarized the routes and file responsibilities, and identified setup requirements.
- What I independently checked: No separate independent check was recorded. CodeZero inspected the local checkout files and traced the request flow; no app run or test was recorded for this analysis.
- Result / evidence: The project is a React/Vite frontend with an Express API and MongoDB/Mongoose backend. The README documents local setup; no actual `.env` files were present in the inspected file listing.

## Activity 2 — Backend code review

- Date/time: 2026-12-11 (time not recorded)
- Objective / prompt: Review backend validation, CRUD operations, ID handling, errors, and data-handling risks.
- Files inspected: `backend/models/Job.js`, `backend/controllers/jobController.js`, `backend/utils/validateJobPayload.js`, `backend/routes/jobRoutes.js`, `backend/tests/jobValidation.test.js`, `backend/middleware/errorMiddleware.js`, and `backend/server.js`.
- What CodeZero helped with: Found that malformed JSON could be treated as an internal error and that a non-string `search` query could crash the list controller. Also noted the lack of API-level tests and authentication.
- What I independently checked: No separate independent check was recorded. CodeZero checked the findings against the local implementation; no runtime request or database check was recorded during the review.
- Result / evidence: The review led to the focused backend fixes recorded in Activity 3. Authentication was outside the requested fix.

## Activity 3 — Backend bug fixes and regression tests

- Date/time: 2026-12-11 (time not recorded)
- Objective / prompt: Fix malformed JSON responses and validate `search` and `status` query parameters, with regression tests.
- Files modified: `backend/middleware/errorMiddleware.js`, `backend/controllers/jobController.js`, and `backend/tests/jobValidation.test.js`. `backend/server.js` was inspected but not modified because its parser and error-handler wiring was already present.
- What CodeZero helped with: Mapped parser errors to HTTP 400 with a clear message, added 400 responses for invalid list query parameters, and added focused tests.
- What I independently checked: No separate independent check was recorded. CodeZero checked the changes against the existing response shape and ran the test command; no manual HTTP or MongoDB verification is recorded.
- Result / evidence: `npm test` from `backend` passed: 9 tests, 0 failures, including malformed JSON and invalid search/status query cases.

## Activity 4 — Frontend integration review

- Date/time: 2026-12-11 (time not recorded)
- Objective / prompt: Review frontend API communication, CRUD actions, search/filtering, loading/errors, and form validation.
- Files inspected: `frontend/src/App.jsx` and `frontend/src/api.js`; the calls were compared with the backend routes inspected earlier.
- What CodeZero helped with: Traced the frontend API calls and local search/filter behavior. Identified that whitespace-only required fields could reach the server and that a failed initial load could be shown alongside an empty-list message.
- What I independently checked: No separate independent check was recorded. CodeZero inspected the source flow; no browser session, frontend test, or live API request was recorded for this review.
- Result / evidence: The API call paths matched the backend routes. The two UI issues were reported; this review itself did not change files.

## Activity 5 — Frontend loading, lint, and form validation

- Date/time: 2026-12-11 (time not recorded)
- Objective / prompt: Resolve `react-hooks/set-state-in-effect` while preserving initial loading and retry behavior. Follow-up prompt: “I manually tested the form and found that whitespace-only company and role values are still being sent to the backend.”
- Files modified: `frontend/src/App.jsx` only.
- What CodeZero helped with: Traced the lint warning to `loadJobs()` synchronously calling `setPageError('')` before its first `await`. Changed initial loading to handle the API promise asynchronously, added a successful-load flag and an unmount guard, and kept retry updates in the user event handler. In the follow-up, trimmed company and role values before submission, displayed field-specific errors for blank values, and stopped invalid submissions before `onSave` can call the API.
- What I independently checked: Test A: whitespace-only company was rejected with no API request. Test B: whitespace-only role was rejected with no API request. Test C: surrounding spaces were removed from both values before submission. The successful create request returned HTTP 201.
- Result / evidence: The HTTP 201 request to `POST /api/jobs` contained company `Infosys` and role `Java Developer`. `npm run lint` and `npm run build` both passed in `frontend`.

## Reflection

CodeZero helped me understand the existing project structure, review backend and frontend code, and identify potential bugs. It accelerated debugging and helped me implement improvements such as backend request validation, frontend form validation and loading error handling.

I reviewed the proposed changes before accepting them and independently tested the application using backend tests, frontend linting, production builds and browser Network tools. I avoided adding unnecessary features such as authentication because this assessment project is designed for a single user.

Through this project, I gained practical experience with React, Node.js, Express, MongoDB, REST APIs, Git and GitHub.
