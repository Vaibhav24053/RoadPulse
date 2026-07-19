import React, { useState, useRef } from 'react';
import { fileToBase64 } from './api';

interface PhotoUploadProps {
  onPhotoUpload: (base64: string) => void;
  error?: string;
}

const photoStyles = `
.photo-upload {
  margin-bottom: 28px;
}

.photo-label {
  display: block;
  font-size: 16px;
  font-weight: 600;
  margin-bottom: 12px;
  color: var(--text-primary);
}

.photo-upload-area {
  border: 2px dashed var(--border);
  border-radius: 12px;
  padding: 40px 20px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  background-color: var(--bg-secondary);
  user-select: none;
}

.photo-upload-area:hover {
  border-color: var(--accent);
  background-color: var(--bg-tertiary);
}

.photo-upload-area:focus {
  outline: none;
  border-color: var(--accent);
  box-shadow: 0 0 0 2px rgba(255, 140, 66, 0.1);
}

.upload-icon {
  font-size: 48px;
  margin-bottom: 12px;
}

.upload-text {
  font-size: 16px;
  color: var(--text-primary);
  margin-bottom: 6px;
  font-weight: 500;
}

.upload-hint {
  font-size: 12px;
  color: var(--text-secondary);
}

.photo-preview {
  position: relative;
  border-radius: 12px;
  overflow: hidden;
  background-color: var(--bg-secondary);
  border: 1px solid var(--border);
}

.photo-preview img {
  width: 100%;
  height: auto;
  display: block;
  max-height: 400px;
  object-fit: cover;
}

.remove-photo-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  background-color: var(--error);
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.remove-photo-btn:hover {
  background-color: #ff5252;
}

.photo-error {
  color: var(--error);
  font-size: 12px;
  margin-top: 8px;
}

@media (max-width: 600px) {
  .photo-upload-area {
    padding: 30px 15px;
  }

  .upload-icon {
    font-size: 40px;
  }

  .upload-text {
    font-size: 14px;
  }
}
`;

export const PhotoUpload: React.FC<PhotoUploadProps> = ({ onPhotoUpload, error }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  React.useEffect(() => {
    const style = document.createElement('style');
    style.textContent = photoStyles;
    document.head.appendChild(style);
    return () => {
      document.head.removeChild(style);
    };
  }, []);

  const handleFileSelect = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      console.error('Please select an image file');
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      console.error('Image must be smaller than 10MB');
      return;
    }

    setUploading(true);
    try {
      const base64 = await fileToBase64(file);
      setPreview(base64);
      onPhotoUpload(base64);
    } catch (err) {
      console.error('Error converting image:', err);
    } finally {
      setUploading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <div className="photo-upload">
      <label className="photo-label">Photo *</label>
      
      {preview ? (
        <div className="photo-preview">
          <img src={preview} alt="Preview" />
          <button
            className="remove-photo-btn"
            onClick={() => {
              setPreview(null);
              if (fileInputRef.current) {
                fileInputRef.current.value = '';
              }
            }}
            type="button"
          >
            Remove Photo
          </button>
        </div>
      ) : (
        <div
          className="photo-upload-area"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onClick={() => fileInputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              fileInputRef.current?.click();
            }
          }}
        >
          <div className="upload-icon">📷</div>
          <p className="upload-text">
            {uploading ? 'Processing...' : 'Tap to upload or drag a photo'}
          </p>
          <p className="upload-hint">JPG, PNG, GIF up to 10MB</p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleInputChange}
        style={{ display: 'none' }}
        disabled={uploading}
      />

      {error && <p className="photo-error">{error}</p>}
    </div>
  );
};
