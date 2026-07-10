// Analytics service layer — MongoDB aggregation pipeline builders
const UserData = require('../models/UserData');

/**
 * Get high-level overview statistics.
 * Returns total images, total fields redacted, unique users, and date range.
 */
async function getOverviewStats() {
  const [result] = await UserData.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalImages: { $sum: 1 },
              totalFieldsRedacted: {
                $sum: { $size: { $ifNull: ['$sensitiveInfo', []] } },
              },
              uniqueUsers: { $addToSet: '$userId' },
              firstUpload: { $min: '$uploadDate' },
              lastUpload: { $max: '$uploadDate' },
            },
          },
          {
            $project: {
              _id: 0,
              totalImages: 1,
              totalFieldsRedacted: 1,
              uniqueUsers: { $size: '$uniqueUsers' },
              firstUpload: 1,
              lastUpload: 1,
            },
          },
        ],
      },
    },
  ]);

  return result.totals[0] || {
    totalImages: 0,
    totalFieldsRedacted: 0,
    uniqueUsers: 0,
    firstUpload: null,
    lastUpload: null,
  };
}

/**
 * Get breakdown of redacted fields by type.
 * Returns an array of { fieldType, count, percentage }.
 */
async function getFieldBreakdown(period = 'all') {
  const matchStage = buildDateMatch(period);

  const pipeline = [
    ...(matchStage ? [{ $match: matchStage }] : []),
    { $unwind: { path: '$sensitiveInfo', preserveNullAndEmptyArrays: false } },
    {
      $group: {
        _id: '$sensitiveInfo',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
    {
      $group: {
        _id: null,
        fields: { $push: { fieldType: '$_id', count: '$count' } },
        total: { $sum: '$count' },
      },
    },
    {
      $unwind: '$fields',
    },
    {
      $project: {
        _id: 0,
        fieldType: '$fields.fieldType',
        count: '$fields.count',
        percentage: {
          $round: [
            { $multiply: [{ $divide: ['$fields.count', '$total'] }, 100] },
            1,
          ],
        },
      },
    },
    { $sort: { count: -1 } },
  ];

  return UserData.aggregate(pipeline);
}

/**
 * Get volume trends — images processed over time.
 * Returns chart-ready data: { date, count } grouped by day/week/month.
 */
async function getVolumeTrends(period = '30d', groupBy = 'day') {
  const matchStage = buildDateMatch(period);

  const dateFormat = {
    day: '%Y-%m-%d',
    week: '%Y-W%V',
    month: '%Y-%m',
  }[groupBy] || '%Y-%m-%d';

  const pipeline = [
    ...(matchStage ? [{ $match: matchStage }] : []),
    {
      $group: {
        _id: {
          $dateToString: { format: dateFormat, date: '$uploadDate' },
        },
        count: { $sum: 1 },
        fieldsRedacted: {
          $sum: { $size: { $ifNull: ['$sensitiveInfo', []] } },
        },
      },
    },
    { $sort: { _id: 1 } },
    {
      $project: {
        _id: 0,
        date: '$_id',
        count: 1,
        fieldsRedacted: 1,
      },
    },
  ];

  return UserData.aggregate(pipeline);
}

/**
 * Get per-user statistics (for the authenticated user's own data).
 */
async function getUserStats(userId) {
  const [result] = await UserData.aggregate([
    { $match: { userId } },
    {
      $facet: {
        overview: [
          {
            $group: {
              _id: null,
              totalImages: { $sum: 1 },
              totalFieldsRedacted: {
                $sum: { $size: { $ifNull: ['$sensitiveInfo', []] } },
              },
              firstUpload: { $min: '$uploadDate' },
              lastUpload: { $max: '$uploadDate' },
            },
          },
          { $project: { _id: 0 } },
        ],
        fieldBreakdown: [
          {
            $unwind: {
              path: '$sensitiveInfo',
              preserveNullAndEmptyArrays: false,
            },
          },
          {
            $group: {
              _id: '$sensitiveInfo',
              count: { $sum: 1 },
            },
          },
          { $sort: { count: -1 } },
          {
            $project: {
              _id: 0,
              fieldType: '$_id',
              count: 1,
            },
          },
        ],
        recentActivity: [
          { $sort: { uploadDate: -1 } },
          { $limit: 10 },
          {
            $project: {
              _id: 0,
              imageId: '$_id',
              uploadDate: 1,
              fieldsRedacted: { $ifNull: ['$sensitiveInfo', []] },
            },
          },
        ],
      },
    },
  ]);

  return {
    overview: result.overview[0] || {
      totalImages: 0,
      totalFieldsRedacted: 0,
      firstUpload: null,
      lastUpload: null,
    },
    fieldBreakdown: result.fieldBreakdown,
    recentActivity: result.recentActivity,
  };
}

// ============================================================
// Helpers
// ============================================================

/**
 * Build a $match stage for date filtering.
 * Accepts period strings: '7d', '30d', '90d', 'all'
 */
function buildDateMatch(period) {
  if (!period || period === 'all') return null;

  const days = parseInt(period, 10);
  if (isNaN(days) || days <= 0) return null;

  const since = new Date();
  since.setDate(since.getDate() - days);

  return { uploadDate: { $gte: since } };
}

/**
 * Export user's processing history as CSV
 */
async function exportUserHistoryCsv(userId) {
  const images = await UserData.find({ userId }).sort({ uploadDate: -1 }).lean();

  const headers = ['Date', 'Image URL', 'Total Redactions', 'Fields Redacted', 'Processing Time (ms)', 'Confidence (%)'];
  const rows = [headers.join(',')];

  for (const img of images) {
    const date = img.uploadDate ? new Date(img.uploadDate).toISOString() : '';
    const url = img.imageUrl || '';
    const fields = (img.sensitiveInfo || []).join('; ');
    
    // Fallbacks if originResults aren't saved (older docs)
    let totalRedactions = 0;
    let procTime = '';
    let conf = '';
    
    if (img.originResults) {
      totalRedactions = img.originResults.total_regions_erased || 0;
      procTime = img.originResults.processing_time_ms || '';
      conf = img.originResults.average_confidence || '';
    } else {
      totalRedactions = img.sensitiveInfo ? img.sensitiveInfo.length : 0;
    }

    // Escape CSV fields
    const row = [
      `"${date}"`,
      `"${url}"`,
      totalRedactions,
      `"${fields}"`,
      procTime,
      conf
    ];
    rows.push(row.join(','));
  }

  return rows.join('\n');
}

module.exports = {
  getOverviewStats,
  getFieldBreakdown,
  getVolumeTrends,
  getUserStats,
  exportUserHistoryCsv,
};
