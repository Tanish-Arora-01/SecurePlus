import React, { useRef, useState, useEffect } from 'react';
import './ConfidenceOverlay.css';

/**
 * ConfidenceOverlay
 * Takes an original image URL and an array of detections.
 * Overlays bounding boxes colored by confidence.
 */
export default function ConfidenceOverlay({ originalImage, detections }) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0, scaleX: 1, scaleY: 1 });
  const [hoveredDetection, setHoveredDetection] = useState(null);

  // Update dimensions when image loads or window resizes
  useEffect(() => {
    const updateDimensions = () => {
      if (imgRef.current && containerRef.current) {
        const { naturalWidth, naturalHeight, clientWidth, clientHeight } = imgRef.current;
        if (naturalWidth && naturalHeight && clientWidth && clientHeight) {
          // Scale between original image and displayed size
          const scaleX = clientWidth / naturalWidth;
          const scaleY = clientHeight / naturalHeight;
          setDimensions({
            width: naturalWidth,
            height: naturalHeight,
            scaleX,
            scaleY
          });
        }
      }
    };

    updateDimensions();
    window.addEventListener('resize', updateDimensions);
    return () => window.removeEventListener('resize', updateDimensions);
  }, [originalImage]);

  return (
    <div className="confidence-overlay-wrap" ref={containerRef}>
      <img 
        ref={imgRef}
        src={originalImage} 
        alt="Original Document" 
        className="confidence-base-image"
        onLoad={() => window.dispatchEvent(new Event('resize'))}
      />
      
      {dimensions.width > 0 && detections && detections.map((det, idx) => {
        if (!det.bounding_box) return null;
        
        const { x, y, width, height } = det.bounding_box;
        
        // Skip invalid bounding boxes
        if (width <= 0 || height <= 0) return null;

        const color = 'var(--primary-color, #6366f1)'; // Indigo

        const style = {
          left: `${x * dimensions.scaleX}px`,
          top: `${y * dimensions.scaleY}px`,
          width: `${width * dimensions.scaleX}px`,
          height: `${height * dimensions.scaleY}px`,
          borderColor: color,
          backgroundColor: `${color}25` // ~15% opacity hex
        };

        const isHovered = hoveredDetection === idx;
        
        let normConf = det.confidence;
        if (det.confidence > 1) normConf = det.confidence / 100;

        return (
          <div 
            key={idx}
            className={`bbox ${isHovered ? 'hovered' : ''}`}
            style={style}
            onMouseEnter={() => setHoveredDetection(idx)}
            onMouseLeave={() => setHoveredDetection(null)}
          >
            {isHovered && (
              <div className="bbox-tooltip">
                <strong className="bbox-type">{det.field_type}</strong>
                <span className="bbox-conf">{Math.round(normConf * 100)}%</span>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
