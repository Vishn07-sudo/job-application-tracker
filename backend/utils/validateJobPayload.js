const ALLOWED_STATUSES = ['Applied', 'Interview', 'Selected', 'Rejected'];
const ALLOWED_FIELDS = ['company', 'role', 'location', 'status', 'appliedDate', 'notes'];

export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = 'ValidationError';
    this.statusCode = 400;
  }
}

/**
 * Whitelists and validates client input before it reaches the Mongoose model.
 * Set partial=true for PATCH/PUT-style updates where company and role are optional.
 */
export function validateJobPayload(payload, { partial = false } = {}) {
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new ValidationError('Request body must be a JSON object.');
  }

  const unknownFields = Object.keys(payload).filter((key) => !ALLOWED_FIELDS.includes(key));
  if (unknownFields.length > 0) {
    throw new ValidationError(`Unsupported field(s): ${unknownFields.join(', ')}.`);
  }

  const data = {};

  for (const field of ['company', 'role']) {
    if (!partial || Object.hasOwn(payload, field)) {
      const value = payload[field];
      if (typeof value !== 'string' || value.trim().length === 0) {
        throw new ValidationError(`${field === 'company' ? 'Company name' : 'Job role'} is required.`);
      }
      if (value.trim().length > 100) {
        throw new ValidationError(`${field === 'company' ? 'Company name' : 'Job role'} cannot exceed 100 characters.`);
      }
      data[field] = value.trim();
    }
  }

  if (Object.hasOwn(payload, 'location')) {
    if (typeof payload.location !== 'string' || payload.location.trim().length > 100) {
      throw new ValidationError('Location must be text no longer than 100 characters.');
    }
    data.location = payload.location.trim();
  }

  if (Object.hasOwn(payload, 'status')) {
    if (!ALLOWED_STATUSES.includes(payload.status)) {
      throw new ValidationError(`Status must be one of: ${ALLOWED_STATUSES.join(', ')}.`);
    }
    data.status = payload.status;
  }

  if (Object.hasOwn(payload, 'appliedDate')) {
    if ((typeof payload.appliedDate !== 'string' && !(payload.appliedDate instanceof Date)) || String(payload.appliedDate).trim() === '') {
      throw new ValidationError('Application date must be a valid date.');
    }
    const date = new Date(payload.appliedDate);
    if (Number.isNaN(date.getTime())) {
      throw new ValidationError('Application date must be a valid date.');
    }
    data.appliedDate = date;
  }

  if (Object.hasOwn(payload, 'notes')) {
    if (typeof payload.notes !== 'string' || payload.notes.length > 1000) {
      throw new ValidationError('Notes must be text no longer than 1000 characters.');
    }
    data.notes = payload.notes.trim();
  }

  if (partial && Object.keys(data).length === 0) {
    throw new ValidationError('Provide at least one valid field to update.');
  }

  return data;
}
