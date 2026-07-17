import { useMemo, useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { blurImageRequest } from '../lib/api';
import '../select.css';

// Minimalistic icon components
const IconUser = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/>
    <circle cx="12" cy="7" r="4"/>
  </svg>
);

const IconFace = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="10"/>
    <path d="M8 14s1.5 2 4 2 4-2 4-2"/>
    <line x1="9" y1="9" x2="9.01" y2="9"/>
    <line x1="15" y1="9" x2="15.01" y2="9"/>
  </svg>
);

const IconMapPin = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
    <circle cx="12" cy="10" r="3"/>
  </svg>
);

const IconMail = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
    <polyline points="22,6 12,13 2,6"/>
  </svg>
);

const IconId = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="16" rx="2"/>
    <circle cx="9" cy="10" r="2"/>
    <path d="M15 8h2"/>
    <path d="M15 12h2"/>
    <path d="M7 16h10"/>
  </svg>
);

const IconPassport = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="4" y="2" width="16" height="20" rx="2"/>
    <circle cx="12" cy="10" r="3"/>
    <path d="M8 18h8"/>
  </svg>
);

const IconVote = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M9 11l3 3L22 4"/>
    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11"/>
  </svg>
);

const IconCreditCard = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="1" y="4" width="22" height="16" rx="2" ry="2"/>
    <line x1="1" y1="10" x2="23" y2="10"/>
  </svg>
);

const IconPhone = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>
  </svg>
);

const IconCalendar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="4" width="18" height="18" rx="2" ry="2"/>
    <line x1="16" y1="2" x2="16" y2="6"/>
    <line x1="8" y1="2" x2="8" y2="6"/>
    <line x1="3" y1="10" x2="21" y2="10"/>
  </svg>
);

const IconCar = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 17h14v4H5z"/>
    <path d="M5 17V9l2-4h10l2 4v8"/>
    <circle cx="7" cy="17" r="2"/>
    <circle cx="17" cy="17" r="2"/>
    <line x1="5" y1="9" x2="19" y2="9"/>
  </svg>
);

const IconBank = () => (
  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="3" y1="21" x2="21" y2="21"/>
    <path d="M3 10h18"/>
    <path d="M5 6l7-3 7 3"/>
    <path d="M4 10v11"/>
    <path d="M20 10v11"/>
    <path d="M8 14v3"/>
    <path d="M12 14v3"/>
    <path d="M16 14v3"/>
  </svg>
);

function SelectPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { image, preselectedFields } = location.state || {};
  const src = image?.imageUrl || image;

  const options = useMemo(
    () => [
      { key: 'face', label: 'Face', icon: <IconFace /> },
      { key: 'name', label: 'Name', icon: <IconUser /> },
      { key: 'address', label: 'Address', icon: <IconMapPin /> },
      { key: 'email', label: 'Email address', icon: <IconMail /> },
      { key: 'aadhaar', label: 'Aadhaar number', icon: <IconId /> },
      { key: 'passport', label: 'Passport number', icon: <IconPassport /> },
      { key: 'voter', label: 'Voter ID number', icon: <IconVote /> },
      { key: 'pan', label: 'PAN number', icon: <IconCreditCard /> },
      { key: 'phone', label: 'Phone number', icon: <IconPhone /> },
      { key: 'dob', label: 'Date of birth', icon: <IconCalendar /> },
      { key: 'dl', label: "Driver's license", icon: <IconCar /> },
      { key: 'credit', label: 'Credit/Debit card', icon: <IconCreditCard /> },
      { key: 'account', label: 'Bank account #', icon: <IconBank /> },
    ],
    []
  );

  const [selected, setSelected] = useState(new Set());
  const [targetName, setTargetName] = useState('');
  
  // Initialize with preselected fields if they exist
  useEffect(() => {
    if (preselectedFields && Array.isArray(preselectedFields)) {
      setSelected(new Set(preselectedFields));
    }
  }, [preselectedFields]);
  
  const toggle = (key) =>
    setSelected((prev) => {
      const next = new Set(prev);
      next.has(key) ? next.delete(key) : next.add(key);
      return next;
    });

  const [error, setError] = useState(null);

  const blurMutation = useMutation({
    mutationFn: (fields) => blurImageRequest({
      mlApiUrl: 'http://localhost:8000/blur',
      src,
      fields,
      targetName
    }),
    onSuccess: (data, fields) => {
      navigate('/result', { 
        state: { 
          image: `data:image/png;base64,${data.blurred_image_base64}`,
          originalImage: src,
          fields,
          detections: data.detections,
          summary: data.summary
        } 
      });
    },
    onError: (err) => {
      console.error(err);
      setError('Failed to securely process the document. Please try again.');
    }
  });

  const [statusMessage, setStatusMessage] = useState('Processing Document...');

  useEffect(() => {
    let interval;
    if (blurMutation.isPending) {
      const messages = [
        'Downloading image...',
        'Running OCR engine...',
        'Analyzing PII with Groq LLM...',
        'Redacting sensitive regions...',
        'Finalizing image...'
      ];
      let i = 0;
      setStatusMessage(messages[0]);
      interval = setInterval(() => {
        i = (i + 1) % messages.length;
        setStatusMessage(messages[i]);
      }, 1000); // Change message every second
    } else {
      setStatusMessage('Processing Document...');
    }
    return () => clearInterval(interval);
  }, [blurMutation.isPending]);

  const handleContinue = () => {
    if (selected.size === 0) return;
    setError(null);
    blurMutation.mutate(Array.from(selected));
  };

  const handleBack = () => navigate(-1);

  return (
    <div className="select-wrap">
      <div className="select-container">
        <div className="select-header">
          <button className="back-btn" onClick={handleBack} aria-label="Go back">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M19 12H5M12 19l-7-7 7-7"/>
            </svg>
            Back
          </button>
          <div className="select-title">
            <p className="select-eyebrow">Redaction workflow / 01</p>
            <h2>Choose credentials to secure</h2>
            <p className="muted">
              {selected.size === 0 
                ? 'Select the information you want to protect'
                : `${selected.size} field${selected.size !== 1 ? 's' : ''} selected`
              }
            </p>
          </div>
          <div className="select-progress" aria-label="Current workflow step">
            <span className="select-progress-label">Step</span>
            <span className="select-progress-value">01 <i>/ 02</i></span>
          </div>
        </div>

        <div className="select-content">
          <div className="select-preview-column">
            <div className="select-panel-heading">
              <span className="select-panel-label">Source document</span>
              <span className="select-panel-meta">Preview</span>
            </div>
            <div className="select-image-wrap">
            {src ? (
              <img className="select-image" src={src} alt="Document to secure" />
            ) : (
              <div className="select-image-placeholder">
                <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="3" y="3" width="18" height="18" rx="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <path d="M21 15l-5-5L5 21" />
                </svg>
                <p>No image selected</p>
              </div>
            )}
            </div>
            <p className="select-preview-note">Your original image stays unchanged. Choose the fields to remove from the secured copy.</p>
          </div>

          <div className="select-options-section">
            <div className="select-section-heading">
              <div>
                <span className="select-panel-label">Sensitive fields</span>
                <h3>Select fields to protect</h3>
              </div>
              <span className="selection-count">{String(selected.size).padStart(2, '0')} selected</span>
            </div>
            <div className="select-options-grid" role="group" aria-label="PII to secure">
              {options.map((opt) => {
                const active = selected.has(opt.key);
                return (
                  <button
                    key={opt.key}
                    type="button"
                    className={`chip-grid ${active ? 'chip--active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggle(opt.key)}
                  >
                    <span className="chip-icon">{opt.icon}</span>
                    <span className="chip-label">{opt.label}</span>
                    <span className="chip-indicator" aria-hidden="true">
                      {active && (
                        <svg className="chip-check" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="name-input-section">
              <label htmlFor="target-name">Optional name match</label>
              <input 
                id="target-name"
                type="text" 
                className="input-field" 
                placeholder="e.g. Tanish Arora" 
                value={targetName}
                onChange={(e) => setTargetName(e.target.value)}
              />
              <p className="muted">
                Providing a name helps the AI locate it accurately, even without a &quot;Name:&quot; label.
              </p>
            </div>
          </div>
        </div>

        <div className="select-actions">
          <button className="btn-secondary" onClick={() => setSelected(new Set())} disabled={selected.size === 0}>
            Clear selection
          </button>
          <div className="select-action-panel">
            {error && (
              <span className="error-msg">
                {error}
              </span>
            )}
            <button
              className="btn-primary"
              onClick={handleContinue}
              disabled={selected.size === 0 || blurMutation.isPending}
            >
              {blurMutation.isPending ? (
                <>
                  <svg className="spinner-icon" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="2" x2="12" y2="6"/>
                    <line x1="12" y1="18" x2="12" y2="22"/>
                    <line x1="4.93" y1="4.93" x2="7.76" y2="7.76"/>
                    <line x1="16.24" y1="16.24" x2="19.07" y2="19.07"/>
                    <line x1="2" y1="12" x2="6" y2="12"/>
                    <line x1="18" y1="12" x2="22" y2="12"/>
                    <line x1="4.93" y1="19.07" x2="7.76" y2="16.24"/>
                    <line x1="16.24" y1="7.76" x2="19.07" y2="4.93"/>
                  </svg>
                  {statusMessage}
                </>
              ) : (
                `Secure Document (${selected.size})`
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SelectPage;
