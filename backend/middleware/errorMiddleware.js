import { ValidationError } from '../utils/validateJobPayload.js';

export function notFound(req, res, next) {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(error, req, res, next) {
  let statusCode = error.statusCode || 500;
  let message = error.message || 'An unexpected server error occurred.';

  if (error.type === 'entity.parse.failed') {
    statusCode = 400;
    message = 'Invalid JSON request body.';
  } else if (error instanceof ValidationError) {
    statusCode = 400;
  } else if (error.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(error.errors).map((item) => item.message).join(' ');
  } else if (error.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid value supplied for a database field.';
  } else if (error.code === 11000) {
    statusCode = 409;
    message = 'A record with this information already exists.';
  }

  if (statusCode >= 500) {
    console.error(error);
    if (process.env.NODE_ENV === 'production') {
      message = 'An unexpected server error occurred.';
    }
  }

  res.status(statusCode).json({ success: false, message });
}
