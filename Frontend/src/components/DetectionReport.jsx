/* eslint-disable react/prop-types */
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import './DetectionReport.css';

/**
 * DetectionReport — displays explainability data for OCR-based redactions.
 *
 * Props:
 *   detections: array of detection objects from the ML API
 *   summary: summary object with totals and timing
 */
function DetectionReport({ detections = [], summary = null }) {
  const [expanded, setExpanded] = useState(true);

  if (!detections.length && !summary) {
    return null;
  }

  const getConfidenceClass = (conf) => {
    if (conf >= 75) return 'high';
    if (conf >= 50) return 'medium';
    return 'low';
  };

  const formatMethod = (method) => {
    return method === 'direct_regex' ? 'Regex' : 'Keyword';
  };

  return (
    <div className="detection-report">
      {/* Toggle header */}
      <button
        className="detection-toggle"
        onClick={() => setExpanded((prev) => !prev)}
        type="button"
      >
        <h3>
          🔍 Detection Report
          {summary && (
            <span style={{ fontWeight: 400, color: '#64748b', fontSize: '0.85rem' }}>
              ({summary.total_detections} found)
            </span>
          )}
        </h3>
        <span className={`toggle-arrow ${expanded ? 'open' : ''}`}>▼</span>
      </button>

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: 'easeInOut' }}
            style={{ overflow: 'hidden' }}
          >
            {/* Summary chips */}
            {summary && (
              <div className="detection-summary">
                <div className="summary-chip">
                  <span className="chip-value">{summary.total_detections}</span>
                  detections
                </div>
                <div className="summary-chip">
                  <span className="chip-value">{summary.total_regions_erased}</span>
                  regions erased
                </div>
                <div className="summary-chip confidence">
                  <span className="chip-value">{summary.average_confidence}%</span>
                  avg confidence
                </div>
                {summary.processing_time_ms && (
                  <div className="summary-chip time">
                    <span className="chip-value">{summary.processing_time_ms.toFixed(0)}ms</span>
                    processing
                  </div>
                )}
              </div>
            )}

            {/* Detection list */}
            {detections.length > 0 ? (
              <div className="detection-list">
                {detections.map((det, idx) => (
                  <motion.div
                    key={idx}
                    className="detection-item"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.05, duration: 0.2 }}
                  >
                    {/* Field type badge */}
                    <span className={`field-badge ${det.field_type}`}>
                      {det.field_type}
                    </span>

                    {/* Detection details */}
                    <div className="detection-details">
                      <div className="detection-text">{det.matched_text}</div>
                      <div className="detection-meta">
                        <span className="method-tag">
                          {formatMethod(det.detection_method)}
                        </span>
                        <span>Line {det.line_number}</span>
                        <span>
                          ({det.bounding_box.x}, {det.bounding_box.y})
                        </span>
                      </div>
                    </div>

                    {/* Confidence bar */}
                    <div className="confidence-bar-wrap">
                      <span className="confidence-label">{det.confidence}%</span>
                      <div className="confidence-bar">
                        <div
                          className={`confidence-fill ${getConfidenceClass(det.confidence)}`}
                          style={{ width: `${det.confidence}%` }}
                        />
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="detection-empty">
                <p>No sensitive fields detected in this document.</p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default DetectionReport;
