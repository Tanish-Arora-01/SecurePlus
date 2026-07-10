// Analytics routes for Secure+
const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');
const {
  getOverviewStats,
  getFieldBreakdown,
  getVolumeTrends,
  getUserStats,
  exportUserHistoryCsv,
} = require('../services/analytics');
const ensureRole = require('../middleware/rbac');

// ============================================================
// GET /api/analytics/overview
// High-level platform statistics (all users)
// ============================================================
router.get('/overview', ensureRole('admin'), async (req, res, next) => {
  try {
    const stats = await getOverviewStats();
    req.log.info('Analytics overview fetched');
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// ============================================================
// GET /api/analytics/fields?period=30d
// Breakdown of redacted fields by type
// ============================================================
router.get('/fields', ensureRole('admin'), async (req, res, next) => {
  try {
    const { period = 'all' } = req.query;
    const breakdown = await getFieldBreakdown(period);
    res.json(breakdown);
  } catch (err) {
    next(err);
  }
});

// ============================================================
// GET /api/analytics/trends?period=30d&groupBy=day
// Volume trends over time (chart-ready data)
// ============================================================
router.get('/trends', ensureRole('admin'), async (req, res, next) => {
  try {
    const { period = '30d', groupBy = 'day' } = req.query;

    // Validate groupBy parameter
    const validGroups = ['day', 'week', 'month'];
    if (!validGroups.includes(groupBy)) {
      return res.status(400).json({
        error: 'Invalid groupBy parameter',
        details: `Must be one of: ${validGroups.join(', ')}`,
      });
    }

    const trends = await getVolumeTrends(period, groupBy);
    res.json(trends);
  } catch (err) {
    next(err);
  }
});

// ============================================================
// GET /api/analytics/user-stats
// Per-user statistics (scoped to the authenticated user)
// ============================================================
router.get('/user-stats', async (req, res, next) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const stats = await getUserStats(userId);
    res.json(stats);
  } catch (err) {
    next(err);
  }
});

// ============================================================
// GET /api/analytics/export
// Export user history as CSV
// ============================================================
router.get('/export', async (req, res, next) => {
  try {
    const format = req.query.format;
    if (format !== 'csv') {
      return res.status(400).json({ error: 'Only csv format is supported currently.' });
    }
    
    const userId = new mongoose.Types.ObjectId(req.user.userId);
    const csvData = await exportUserHistoryCsv(userId);
    
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="processing_history.csv"');
    res.send(csvData);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
