// Structured logger for Secure+ backend — Pino
const pino = require('pino');

const isProduction = process.env.NODE_ENV === 'production';

/**
 * Pino logger instance.
 *
 * - In development: pretty-printed, colorized output
 * - In production: JSON lines for machine parsing & log aggregation
 *
 * Sensitive paths (password, token, authorization) are automatically
 * redacted from log output.
 */
const logger = pino({
  level: process.env.LOG_LEVEL || (isProduction ? 'info' : 'debug'),

  // Base fields attached to every log line
  base: {
    service: 'secureplus-api',
    env: process.env.NODE_ENV || 'development',
  },

  // Redact sensitive data from logs
  redact: {
    paths: [
      'req.headers.authorization',
      'req.headers.cookie',
      'body.password',
      'body.token',
      'err.config.headers.Authorization',
    ],
    censor: '[REDACTED]',
  },

  // Timestamp as ISO string for readability
  timestamp: pino.stdTimeFunctions.isoTime,

  // Pretty-print in development
  ...(isProduction
    ? {}
    : {
        transport: {
          target: 'pino-pretty',
          options: {
            colorize: true,
            translateTime: 'SYS:HH:MM:ss.l',
            ignore: 'pid,hostname,service,env',
          },
        },
      }),
});

module.exports = logger;
