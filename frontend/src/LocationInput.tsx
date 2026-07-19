import React from 'react';

interface LocationInputProps {
  latitude: number | null;
  longitude: number | null;
  onLatitudeChange: (lat: number) => void;
  onLongitudeChange: (lng: number) => void;
  autoDetected: boolean;
  error?: string;
}

const locationStyles = `
.location-input {
  margin-bottom: 28px;
}

.location-label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.auto-badge {
  font-size: 12px;
  background-color: var(--accent);
  color: #000;
  padding: 4px 8px;
  border-radius: 4px;
  font-weight: 600;
}

.coordinates-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 12px;
}

.coordinate-input {
  display: flex;
  flex-direction: column;
}

.coordinate-input label {
  font-size: 12px;
  font-weight: 500;
  color: var(--text-secondary);
  margin-bottom: 6px;
}

.coordinate-input input {
  font-size: 14px;
}

.location-error {
  color: var(--error);
  font-size: 12px;
  margin-top: 8px;
}

@media (max-width: 600px) {
  .location-label {
    flex-wrap: wrap;
    gap: 8px;
  }

  .coordinates-grid {
    gap: 10px;
  }
}
`;

export const LocationInput: React.FC<LocationInputProps> = ({
  latitude,
  longitude,
  onLatitudeChange,
  onLongitudeChange,
  autoDetected,
  error,
}) => {
  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = locationStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  return (
    <div className="location-input">
      <label className="location-label">
        Location * {autoDetected && <span className="auto-badge">Auto-detected</span>}
      </label>

      <div className="coordinates-grid">
        <div className="coordinate-input">
          <label htmlFor="latitude">Latitude</label>
          <input
            id="latitude"
            type="number"
            min="-90"
            max="90"
            step="0.000001"
            value={latitude ?? ''}
            onChange={(e) => onLatitudeChange(parseFloat(e.target.value) || 0)}
            placeholder="e.g., 28.6139"
          />
        </div>

        <div className="coordinate-input">
          <label htmlFor="longitude">Longitude</label>
          <input
            id="longitude"
            type="number"
            min="-180"
            max="180"
            step="0.000001"
            value={longitude ?? ''}
            onChange={(e) => onLongitudeChange(parseFloat(e.target.value) || 0)}
            placeholder="e.g., 77.2090"
          />
        </div>
      </div>

      {error && <p className="location-error">{error}</p>}
    </div>
  );
};
