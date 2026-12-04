import mongoose from 'mongoose';
import { env } from '../config/env.js';
import { HttpError } from '../utils/HttpError.js';

export function notFound(req, _res, next) {
  next(HttpError.notFound(`Route not found: ${req.method} ${req.originalUrl}`));
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, _req, res, _next) {
  let status = err.status || err.statusCode || 500;
  let message = err.message || 'Internal server error';
  let details = err.details;

  if (err instanceof mongoose.Error.ValidationError) {
    status = 400;
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }));
    message = details[0]?.message || 'Validation failed';
  } else if (err instanceof mongoose.Error.CastError) {
    status = 404;
    message = 'Resource not found';
  } else if (err?.code === 11000) {
    status = 409;
    message = 'This email is already registered';
  } else if (err?.type === 'entity.parse.failed') {
    status = 400;
    message = 'Malformed JSON body';
  } else if (err?.type === 'entity.too.large') {
    status = 413;
    message = 'Request body too large';
  }

  if (status >= 500) {
    console.error('[error]', err);
    if (env.isProduction) message = 'Internal server error';
  }

  const body = { error: { message } };
  if (details && !(err instanceof HttpError && status >= 500)) body.error.details = details;
  res.status(status).json(body);
}
