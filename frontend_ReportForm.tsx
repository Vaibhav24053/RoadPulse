import React, { useState } from 'react';
import { CategorySelector } from './frontend_CategorySelector';
import { PhotoUpload } from './frontend_PhotoUpload';
import { LocationInput } from './frontend_LocationInput';
import { useGeolocation } from './frontend_useGeolocation';
import { submitReport, validateCoordinates } from './frontend_api';
import { ReportCategory, ReportResponse } from './frontend_types';

interface ReportFormProps {
  onSubmitSuccess: (response: ReportResponse) => void;
}

const formStyles = `
.report-form {
  display: flex;
  flex-direction: column;
  height: 100%;
  min-height: 100vh;
  background-color: var(--bg-primary);
}

.form-header {
  background-color: var(--bg-secondary);
  padding: 24px 20px;
  border-bottom: 1px solid var(--border);
  text-align: center;
}

.form-header h1 {
  font-size: 28px;
  margin-bottom: 8px;
  color: var(--text-primary);
}

.form-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
}

.form-content {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.description-input {
  margin-bottom: 28px;
}

.description-input label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.description-input textarea {
  width: 100%;
  resize: vertical;
}

.form-error-alert {
  background-color: rgba(255, 107, 107, 0.1);
  border: 1px solid var(--error);
  color: var(--error);
  padding: 12px;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 20px;
}

.submit-btn {
  background-color: var(--accent);
  color: #000;
  border: none;
  padding: 16px;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  margin-bottom: 20px;
}

.submit-btn:hover:not(:disabled) {
  background-color: var(--accent-hover);
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 140, 66, 0.3);
}

.submit-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.form-footer {
  padding: 20px;
  background-color: var(--bg-secondary);
  border-top: 1px solid var(--border);
  text-align: center;
}

.privacy-notice {
  font-size: 12px;
  color: var(--text-secondary);
  line-height: 1.6;
}

@media (max-width: 600px) {
  .form-header {
    padding: 20px 16px;
  }

  .form-header h1 {
    font-size: 24px;
  }

  .form-content {
    padding: 16px;
  }

  .submit-btn {
    padding: 14px;
    font-size: 15px;
  }

  .form-footer {
    padding: 16px;
  }
}
`;

export const ReportForm: React.FC<ReportFormProps> = ({ onSubmitSuccess }) => {
  const { location, error: geoError, loading: geoLoading } = useGeolocation();

  const [category, setCategory] = useState<ReportCategory | null>(null);
  const [base64Image, setBase64Image] = useState<string | null>(null);
  const [latitude, setLatitude] = useState<number | null>(location?.latitude ?? null);
  const [longitude, setLongitude] = useState<number | null>(location?.longitude ?? null);
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = formStyles;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);

  React.useEffect(() => {
    if (location) {
      setLatitude(location.latitude);
      setLongitude(location.longitude);
    }
  }, [location]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!category) {
      setError('Please select a report type');
      return;
    }

    if (!base64Image) {
      setError('Please upload a photo');
      return;
    }

    if (latitude === null || longitude === null) {
      setError('Please provide your location');
      return;
    }

    if (!validateCoordinates(latitude, longitude)) {
      setError('Invalid coordinates');
      return;
    }

    setLoading(true);
    try {
      const response = await submitReport({
        category,
        base64_image: base64Image,
        latitude,
        longitude,
        description: description.trim() || undefined,
      });

      onSubmitSuccess(response);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to submit report. Please try again.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form className="report-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <h1>Report an Issue</h1>
        <p className="form-subtitle">Help us improve your roads</p>
      </div>

      <div className="form-content">
        <CategorySelector selected={category} onChange={setCategory} />
        <PhotoUpload onPhotoUpload={setBase64Image} />
        <LocationInput
          latitude={latitude}
          longitude={longitude}
          onLatitudeChange={setLatitude}
          onLongitudeChange={setLongitude}
          autoDetected={!geoError && location !== null}
          error={geoError ? `Location auto-detection: ${geoError.message}` : undefined}
        />

        <div className="description-input">
          <label htmlFor="description">Description (Optional)</label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Describe the issue (size, severity, etc.)"
            rows={4}
          />
        </div>

        {error && <div className="form-error-alert">{error}</div>}

        <button
          type="submit"
          className="submit-btn"
          disabled={loading || geoLoading}
        >
          {loading ? 'Submitting...' : 'Submit Report'}
        </button>
      </div>

      <div className="form-footer">
        <p className="privacy-notice">Your report will be anonymous and help improve infrastructure in your area.</p>
      </div>
    </form>
  );
};
