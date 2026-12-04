import { HttpError } from '../utils/HttpError.js';

function toDetails(issues) {
  return issues.map((issue) => ({
    field: issue.path.join('.') || null,
    message: issue.message,
  }));
}

/**
 * Validates req[source] against a zod schema. The parsed value is stored on
 * req.validated[source] (Express 5 exposes req.query as a read-only getter).
 */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const result = schema.safeParse(req[source] ?? {});
  if (!result.success) {
    const details = toDetails(result.error.issues);
    return next(HttpError.badRequest(details[0]?.message || 'Invalid input', details));
  }
  req.validated = { ...(req.validated || {}), [source]: result.data };
  return next();
};
