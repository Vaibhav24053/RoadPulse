'use client';

import React, { useEffect, useState } from 'react';
import {
  Camera,
  Droplets,
  AlertTriangle,
  AlertCircle,
  Flag,
  Zap,
} from 'lucide-react';
import { useReportSubmission } from './useReportSubmission';

interface Category {
  id: string;
  label: string;
  icon: React.ReactNode;
}

const CATEGORIES: Category[] = [
  { id: 'pothole', label: 'Pothole', icon: <AlertTriangle className="w-6 h-6" /> },
  { id: 'waterlogging', label: 'Waterlogging', icon: <Droplets className="w-6 h-6" /> },
  { id: 'accident', label: 'Accident', icon: <AlertCircle className="w-6 h-6" /> },
  { id: 'signal_failure', label: 'Signal Failure', icon: <Zap className="w-6 h-6" /> },
  { id: 'blocked_road', label: 'Blocked Road', icon: <Flag className="w-6 h-6" /> },
];

export interface ReportSubmissionFormProps {
  hookState: ReturnType<typeof useReportSubmission>;
}

export function ReportSubmissionForm({
  hookState,
}: ReportSubmissionFormProps) {
  const {
    formData,
    loading,
    error,
    response,
    submitReport,
    updateFormField,
  } = hookState;

  const [geoError, setGeoError] = useState<string | null>(null);
  const [showManualLocation, setShowManualLocation] = useState(false);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);

  // Geolocation on mount
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          updateFormField('latitude', position.coords.latitude);
          updateFormField('longitude', position.coords.longitude);
        },
        (err) => {
          setGeoError('Unable to get location. Please enter manually.');
          setShowManualLocation(true);
        }
      );
    } else {
      setGeoError('Geolocation not supported. Please enter location manually.');
      setShowManualLocation(true);
    }
  }, []);

  // Handle successful submission
  // (Handled by App.tsx via shared hookState and useEffect on response)

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setPhotoPreview(dataUrl);

      // Extract base64 (remove data URL prefix)
      const base64 = dataUrl.split(',')[1];
      updateFormField('base64_image', base64);
    };
    reader.readAsDataURL(file);
  };

  const handleCategorySelect = (categoryId: string) => {
    updateFormField('category', categoryId);
  };

  const handleDescriptionChange = (
    e: React.ChangeEvent<HTMLTextAreaElement>
  ) => {
    updateFormField('description', e.target.value);
  };

  const handleLatitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value ? parseFloat(e.target.value) : null;
    updateFormField('latitude', val);
  };

  const handleLongitudeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value ? parseFloat(e.target.value) : null;
    updateFormField('longitude', val);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitReport();
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-950 via-gray-900 to-gray-950 p-4 md:p-6 flex items-center justify-center">
  <div className="max-w-md w-full mx-auto bg-gray-900/80 backdrop-blur border border-gray-800 rounded-2xl shadow-2xl p-6 md:p-8">
        {/* Header */}
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-bold text-white mb-2">Report Issue</h1>
          <p className="text-gray-400">Help improve our city's infrastructure</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Category Selection */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-3">
              Issue Category *
            </label>
            <div className="grid grid-cols-2 gap-3">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => handleCategorySelect(cat.id)}
                  className={`p-4 rounded-lg transition-all border-2 flex flex-col items-center gap-2 ${
                    formData.category === cat.id
                      ? 'border-orange-500 bg-orange-500/10 text-orange-400'
                      : 'border-gray-700 bg-gray-800 text-gray-400 hover:border-orange-500/50'
                  }`}
                >
                  <div className="text-lg">{cat.icon}</div>
                  <span className="text-xs font-medium text-center">{cat.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Photo Upload */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-3">
              Photo *
            </label>
            <div className="relative">
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="hidden"
                id="photo-input"
              />
              <label
                htmlFor="photo-input"
                className="flex items-center justify-center gap-2 p-4 border-2 border-dashed border-gray-700 rounded-lg bg-gray-800 hover:border-orange-500/50 cursor-pointer transition-colors"
              >
                <Camera className="w-5 h-5 text-orange-500" />
                <span className="text-sm text-gray-300">
                  {photoPreview ? 'Change photo' : 'Upload photo'}
                </span>
              </label>
            </div>
            {photoPreview && (
              <div className="mt-3 rounded-lg overflow-hidden border border-orange-500/30">
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="w-full h-40 object-cover"
                />
              </div>
            )}
          </div>

          {/* Location */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-3">
              Location *
            </label>
            {geoError && (
              <p className="text-xs text-orange-400 mb-2">{geoError}</p>
            )}
            {formData.latitude && formData.longitude && !showManualLocation && (
              <div className="p-3 bg-green-500/10 border border-green-500/30 rounded-lg text-sm text-green-300">
                ✓ Location detected:{' '}
                {formData.latitude.toFixed(4)}, {formData.longitude.toFixed(4)}
              </div>
            )}
            {showManualLocation && (
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Latitude"
                  value={formData.latitude || ''}
                  onChange={handleLatitudeChange}
                  className="px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 text-sm focus:outline-none focus:border-orange-500"
                />
                <input
                  type="number"
                  step="0.0001"
                  placeholder="Longitude"
                  value={formData.longitude || ''}
                  onChange={handleLongitudeChange}
                  className="px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 text-sm focus:outline-none focus:border-orange-500"
                />
              </div>
            )}
          </div>

          {/* Description */}
          <div>
            <label className="block text-sm font-semibold text-gray-200 mb-3">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={handleDescriptionChange}
              placeholder="Describe the issue... (optional)"
              rows={3}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded text-white placeholder-gray-500 text-sm focus:outline-none focus:border-orange-500 resize-none"
            />
          </div>

          {/* Error Message */}
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/30 rounded text-sm text-red-400">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${
              loading
                ? 'bg-gray-600 text-gray-400 cursor-not-allowed'
                : 'bg-orange-500 text-white hover:bg-orange-600 active:bg-orange-700'
            }`}
          >
            {loading ? 'Submitting...' : 'Submit Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
