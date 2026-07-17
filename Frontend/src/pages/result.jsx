import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import DetectionReport from '../components/DetectionReport';
import ConfidenceOverlay from '../components/ConfidenceOverlay';
import './result.css';

// Download icon
const IconDownload = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
    <polyline points="7 10 12 15 17 10"/>
    <line x1="12" y1="15" x2="12" y2="3"/>
  </svg>
);

// Refresh icon
const IconRefresh = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="23 4 23 10 17 10"/>
    <polyline points="1 20 1 14 7 14"/>
    <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15"/>
  </svg>
);

// Plus icon
const IconEdit = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
  </svg>
);


// Check icon
const IconCheck = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"/>
  </svg>
);

function Result() {
  const location = useLocation();
  const navigate = useNavigate();
  const { image, fields, detections, summary } = location.state || {};
  
  const [downloading, setDownloading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [viewMode, setViewMode] = useState('redacted'); // 'redacted' or 'overlay'

  // image now contains the base64 redacted image from the ML API
  const redactedImage = image;

  const handleDownload = async () => {
    setDownloading(true);
    
    // Simulate download delay
    setTimeout(() => {
      // Create download link
      const link = document.createElement('a');
      link.href = redactedImage;
      link.download = `secure-document-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setDownloading(false);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    }, 1000);
  };

  const handleRegenerate = () => {
    navigate('/select', { state: { image: location.state.originalImage } });
  };

  const handleAddFields = () => {
    navigate('/select', { state: { image: location.state.originalImage, preselectedFields: fields } });
  };

  const handleNewDocument = () => {
    navigate('/dashboard');
  };

  if (!image || !fields) {
    return (
      <div className="result-wrap">
        <div className="result-error">
          <h2>No document found</h2>
          <p>Please select a document and fields to secure.</p>
          <button className="btn-primary" onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="result-wrap">
      <div className="result-container">
        <div className="result-header">
          <div className="result-title">
            <h2>Your Secured Document</h2>
            <p className="muted">
              {fields.length} field{fields.length !== 1 ? 's' : ''} successfully secured
            </p>
          </div>
          {showSuccess && (
            <div className="success-badge">
              <IconCheck />
              <span>Downloaded successfully!</span>
            </div>
          )}
        </div>

        <div className="result-content">
          <div className="result-preview">
            <div className="preview-controls">
              <button 
                className={`view-btn ${viewMode === 'redacted' ? 'active' : ''}`}
                onClick={() => setViewMode('redacted')}
              >
                Secured Result
              </button>
              <button 
                className={`view-btn ${viewMode === 'overlay' ? 'active' : ''}`}
                onClick={() => setViewMode('overlay')}
                disabled={!location.state?.originalImage}
              >
                AI Detections (Original)
              </button>
            </div>
            
            <div className="preview-main">
              {viewMode === 'redacted' ? (
                <>
                  <img src={redactedImage} alt="Secured document" />
                  <div className="preview-overlay">
                    <span className="preview-label">Secured Document</span>
                  </div>
                </>
              ) : (
                <ConfidenceOverlay 
                  originalImage={location.state.originalImage} 
                  detections={detections} 
                />
              )}
            </div>
          </div>

          <div className="result-sidebar">
            <div className="sidebar-section">
              <h3>Secured Fields</h3>
              <div className="fields-list">
                {fields.map((field, idx) => (
                  <div key={idx} className="field-item">
                    <IconCheck />
                    <span>{field.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* ── Detection Explainability Report ── */}
            <DetectionReport detections={detections} summary={summary} />

            <div className="sidebar-actions">
              <button 
                className="btn-primary btn-block" 
                onClick={handleDownload}
                disabled={downloading}
              >
                <IconDownload />
                {downloading ? 'Downloading...' : 'Download Image'}
              </button>

              <button className="btn-secondary btn-block" onClick={handleRegenerate}>
                <IconRefresh />
                Regenerate
              </button>

              <button className="btn-secondary btn-block" onClick={handleAddFields}>
                <IconEdit />
                Edit Fields
              </button>

              <button className="btn-ghost btn-block" onClick={handleNewDocument}>
                Secure New Document
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Result;
