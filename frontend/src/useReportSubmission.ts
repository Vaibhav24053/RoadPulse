import { useState, useCallback } from 'react';
import { submitReport as apiSubmitReport } from './api';
import { ReportInput } from './types';
export interface ReportSubmissionResponse {
  id: string;
  category: string;
  status: string;
  needs_review: boolean;
  cluster?: {
    id: string;
    ward: string;
    report_count: number;
    status: string;
    ai_reasoning?: string;
    route_advisory?: string;
  };
  department?: {
    name: string;
    category?: string;
  };
}
export interface ReportFormData {
  category: string;
  latitude: number | null;
  longitude: number | null;
  base64_image: string | null;
  description: string;
  reporter_id?: string;
}

interface UseReportSubmissionReturn {
  formData: ReportFormData;
  setFormData: React.Dispatch<React.SetStateAction<ReportFormData>>;
  loading: boolean;
  error: string | null;
  response: ReportSubmissionResponse | null;
  submitReport: () => Promise<void>;
  reset: () => void;
  updateFormField: <K extends keyof ReportFormData>(
    field: K,
    value: ReportFormData[K]
  ) => void;
}

const initialFormData: ReportFormData = {
  category: '',
  latitude: null,
  longitude: null,
  base64_image: null,
  description: '',
  reporter_id: undefined,
};

export function useReportSubmission(): UseReportSubmissionReturn {
  const [formData, setFormData] = useState<ReportFormData>(initialFormData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [response, setResponse] = useState<ReportSubmissionResponse | null>(null);

  const updateFormField = useCallback(
    <K extends keyof ReportFormData>(field: K, value: ReportFormData[K]) => {
      setFormData((prev) => ({
        ...prev,
        [field]: value,
      }));
    },
    []
  );
  const submitReport = useCallback(async () => {
    setError(null);

    // Validation
    if (!formData.category) {
      setError('Please select a category');
      return;
    }

    if (formData.latitude === null || formData.longitude === null) {
      setError('Location is required');
      return;
    }

    if (!formData.base64_image) {
      setError('Please upload a photo');
      return;
    }

    setLoading(true);
    try {
      const payload: ReportInput = {
        category: formData.category as any,
        latitude: formData.latitude,
        longitude: formData.longitude,
        base64_image: formData.base64_image,
        description: formData.description || undefined,
        reporter_id: formData.reporter_id || undefined,
      };

      const data = await apiSubmitReport(payload);
      setResponse(data as ReportSubmissionResponse);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [formData]);

  const reset = useCallback(() => {
    setFormData(initialFormData);
    setError(null);
    setResponse(null);
  }, []);


  return {
    formData,
    setFormData,
    loading,
    error,
    response,
    submitReport,
    reset,
    updateFormField,
  };
}
