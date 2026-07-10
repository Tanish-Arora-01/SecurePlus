// Request ID middleware — generates a unique correlation ID for every request
const crypto = require('crypto');
const logger = require('../config/logger');

/**
 * Attaches a unique request ID to every incoming request.
 *
 * - Reuses the client-provided `x-request-id` header if present
 * - Otherwise generates a new UUID v4
 * - Stores the ID on `req.id` for downstream use
 * - Echoes the ID back in the `x-request-id` response header
 * - Creates a child logger `req.log` with the request ID bound
 */
function requestId(req, res, next) {
  const id = req.headers['x-request-id'] || crypto.randomUUID();

  req.id = id;
  res.setHeader('x-request-id', id);

  // Create a child logger with the request ID bound to every log line
  req.log = logger.child({ requestId: id });

  next();
}

module.exports = requestId;
