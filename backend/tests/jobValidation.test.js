import test from 'node:test';
import assert from 'node:assert/strict';
import express from 'express';
import { errorHandler } from '../middleware/errorMiddleware.js';
import { getJobs } from '../controllers/jobController.js';
import { ValidationError, validateJobPayload } from '../utils/validateJobPayload.js';

function responseCapture() {
  return {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };
}

test('creates a clean job payload and trims text fields', () => {
  const result = validateJobPayload({
    company: '  Frigga Cloud  ',
    role: ' Software Developer Intern ',
    location: ' Hyderabad ',
    status: 'Applied',
    appliedDate: '2026-12-11',
    notes: '  Applied through company website  ',
  });

  assert.equal(result.company, 'Frigga Cloud');
  assert.equal(result.role, 'Software Developer Intern');
  assert.equal(result.location, 'Hyderabad');
  assert.equal(result.notes, 'Applied through company website');
  assert.ok(result.appliedDate instanceof Date);
});

test('rejects missing company name', () => {
  assert.throws(
    () => validateJobPayload({ role: 'Java Developer' }),
    (error) => error instanceof ValidationError && /Company name is required/.test(error.message)
  );
});

test('rejects a status outside the allowed list', () => {
  assert.throws(
    () => validateJobPayload({ company: 'Example Ltd', role: 'Developer', status: 'In Progress' }),
    /Status must be one of/
  );
});

test('supports partial updates', () => {
  const result = validateJobPayload({ status: 'Interview' }, { partial: true });
  assert.deepEqual(result, { status: 'Interview' });
});

test('rejects an empty partial update', () => {
  assert.throws(
    () => validateJobPayload({}, { partial: true }),
    /Provide at least one valid field/
  );
});

test('rejects unknown fields instead of silently accepting them', () => {
  assert.throws(
    () => validateJobPayload({ company: 'Example Ltd', role: 'Developer', admin: true }),
    /Unsupported field/
  );
});

test('returns 400 for invalid search query types', async () => {
  for (const search of [['one', 'two'], { term: 'one' }, 42]) {
    const res = responseCapture();
    await getJobs({ query: { search } }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, { success: false, message: 'Search must be a string.' });
  }
});

test('returns 400 for invalid status query types and values', async () => {
  for (const status of [['Applied', 'Interview'], { value: 'Applied' }, 42, 'In Progress']) {
    const res = responseCapture();
    await getJobs({ query: { status } }, res);

    assert.equal(res.statusCode, 400);
    assert.deepEqual(res.body, {
      success: false,
      message: 'Status must be All or one of: Applied, Interview, Selected, Rejected.',
    });
  }
});

test('returns 400 with a clear message for malformed JSON', async (t) => {
  const app = express();
  app.use(express.json());
  app.post('/jobs', (req, res) => res.status(200).json({ success: true }));
  app.use(errorHandler);

  const server = app.listen(0);
  t.after(() => server.close());
  await new Promise((resolve) => server.once('listening', resolve));
  const { port } = server.address();

  const response = await fetch(`http://127.0.0.1:${port}/jobs`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{"company":',
  });

  assert.equal(response.status, 400);
  assert.deepEqual(await response.json(), {
    success: false,
    message: 'Invalid JSON request body.',
  });
});
