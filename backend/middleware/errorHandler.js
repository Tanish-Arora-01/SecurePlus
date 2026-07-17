// Centralized error handling middleware for Polaris
const logger = require('../config/logger');

/**
 * Express error handler — must be registered LAST with app.use().
 * Catches errors thrown or passed via next(err) in any route/middleware.
 */
function errorHandler(err, req, res, _next) {
  // Use the request's child logger (has requestId) or fall back to root logger
  const log = req.log || logger;

  // Multer file-size / file-type errors
  if (err.code === 'LIMIT_FILE_SIZE') {
    log.warn({ err }, 'File upload rejected — too large');
    return res.status(413).json({
      error: 'File too large',
      details: 'Maximum file size is 5 MB.',
    });
  }
  if (err.message === 'Only image files are allowed!') {
    log.warn({ err }, 'File upload rejected — invalid type');
    return res.status(400).json({
      error: 'Invalid file type',
      details: 'Only image files (JPEG, PNG, WebP, etc.) are allowed.',
    });
  }

  // Mongoose validation errors
  if (err.name === 'ValidationError') {
    const details = Object.values(err.errors).map((e) => ({
      field: e.path,
      message: e.message,
    }));
    log.warn({ err, details }, 'Mongoose validation failed');
    return res.status(400).json({ error: 'Validation failed', details });
  }

  // Mongoose duplicate key
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || {})[0] || 'field';
    log.warn({ err, field }, 'Duplicate key constraint violated');
    return res.status(409).json({
      error: 'Duplicate entry',
      details: `A record with that ${field} already exists.`,
    });
  }

  // Default — log as error and don't leak stack traces in production
  const statusCode = err.statusCode || 500;
  log.error(
    {
      err,
      statusCode,
      method: req.method,
      url: req.originalUrl,
      userId: req.user?.userId,
    },
    `Unhandled error: ${err.message}`
  );

  res.status(statusCode).json({
    error: statusCode === 500 ? 'Internal server error' : err.message,
  });
}

module.exports = errorHandler;
