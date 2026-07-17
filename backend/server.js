// Entry point for Polaris backend
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const logger = require('./config/logger');
const requestId = require('./middleware/requestId');
const httpLogger = require('./middleware/httpLogger');
const errorHandler = require('./middleware/errorHandler');
require('dotenv').config();

const app = express();

// ============================================================
// Request ID + HTTP logging (must be first middleware)
// ============================================================
app.use(requestId);
app.use(httpLogger);

// ============================================================
// Security middleware
// ============================================================

// Helmet — sets secure HTTP headers (CSP, HSTS, etc.)
app.use(helmet());

// CORS — restrict to frontend origin
app.use(cors({
  origin: ['http://localhost:5173', 'http://localhost', process.env.FRONTEND_URL].filter(Boolean),
  credentials: true,
}));

// Body parser
app.use(express.json({ limit: '10mb' }));

// Global rate limiter — 100 requests per 15 minutes per IP
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);

// Stricter rate limiter for auth routes — 10 requests per 15 minutes per IP
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many authentication attempts, please try again later.' },
});

// ============================================================
// Health check
// ============================================================
app.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ============================================================
// Routes
// ============================================================

// Auth routes (with stricter rate limiting)
const authRoutes = require('./routes/auth');
app.use('/auth', authLimiter, authRoutes);

// API routes
const apiRoutes = require('./routes/api');
app.use('/api', apiRoutes);

// Analytics routes
const analyticsRoutes = require('./routes/analytics');
const authMiddleware = require('./middleware/auth');
app.use('/api/analytics', authMiddleware, analyticsRoutes);

// ============================================================
// Centralized error handler (must be last middleware)
// ============================================================
app.use(errorHandler);

// ============================================================
// Start server (only if not required in tests)
// ============================================================
if (require.main === module) {
  // MongoDB connection with retry logic for Docker environments.
  // Docker containers get a different IP that may not be whitelisted
  // in MongoDB Atlas — set Atlas Network Access to 0.0.0.0/0 for dev.
  const mongoOptions = {
    serverSelectionTimeoutMS: 30000,  // 30s timeout (default is 30s)
    socketTimeoutMS: 45000,
    family: 4,                        // Force IPv4 (avoids IPv6 issues in Docker)
    retryWrites: true,
  };

  const connectWithRetry = (attempt = 1, maxAttempts = 3) => {
    logger.info({ attempt, maxAttempts }, 'Attempting MongoDB connection...');
    mongoose.connect(process.env.MONGO_URI, mongoOptions)
      .then(() => logger.info('MongoDB connected'))
      .catch((err) => {
        logger.error({ err, attempt }, 'MongoDB connection failed');
        if (attempt < maxAttempts) {
          const delay = attempt * 5000; // 5s, 10s, 15s
          logger.info({ retryInMs: delay }, 'Retrying MongoDB connection...');
          setTimeout(() => connectWithRetry(attempt + 1, maxAttempts), delay);
        } else {
          logger.fatal('All MongoDB connection attempts exhausted — exiting');
          process.exit(1);
        }
      });
  };

  connectWithRetry();

  const PORT = process.env.PORT || 5000;
  const server = app.listen(PORT, () => {
    logger.info({ port: PORT }, `Server running on port ${PORT}`);
  });

  // ============================================================
  // Graceful shutdown
  // ============================================================
  function gracefulShutdown(signal) {
    logger.info({ signal }, 'Shutdown signal received — closing gracefully');
    server.close(async () => {
      try {
        await mongoose.connection.close();
        logger.info('MongoDB connection closed');
      } catch (err) {
        logger.error({ err }, 'Error closing MongoDB connection');
      }
      process.exit(0);
    });

    setTimeout(() => {
      logger.error('Forced shutdown after timeout');
      process.exit(1);
    }, 10000);
  }

  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
}

module.exports = app;
