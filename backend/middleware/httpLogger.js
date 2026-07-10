// HTTP request/response logging middleware using pino-http
const pinoHttp = require('pino-http');
const logger = require('../config/logger');

/**
 * Pino HTTP middleware — logs every request/response with:
 * - Method, URL, status code, response time
 * - Request ID (from requestId middleware)
 * - User ID (if authenticated)
 *
 * Automatically serializes request/response objects and redacts
 * sensitive headers (authorization, cookie) via the logger's
 * redact configuration.
 */
const httpLogger = pinoHttp({
  logger,

  // Use the request ID already set by our requestId middleware
  genReqId: (req) => req.id,

  // Custom log level based on response status
  customLogLevel: (_req, res, err) => {
    if (err || res.statusCode >= 500) return 'error';
    if (res.statusCode >= 400) return 'warn';
    return 'info';
  },

  // Custom success message
  customSuccessMessage: (req, res) => {
    return `${req.method} ${req.url} → ${res.statusCode}`;
  },

  // Custom error message
  customErrorMessage: (req, _res, err) => {
    return `${req.method} ${req.url} — ${err.message}`;
  },

  // Add user ID to log if authenticated
  customProps: (req) => {
    const props = {};
    if (req.user?.userId) {
      props.userId = req.user.userId;
    }
    return props;
  },

  // Don't log health check endpoint to reduce noise
  autoLogging: {
    ignore: (req) => req.url === '/health',
  },
});

module.exports = httpLogger;
