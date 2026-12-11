import test from 'node:test';
import assert from 'node:assert/strict';
import { ValidationError, validateJobPayload } from '../utils/validateJobPayload.js';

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
