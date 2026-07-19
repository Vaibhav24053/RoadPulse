/**
 * Type definitions for RoadPulse frontend
 */

export type ReportCategory = 'pothole' | 'waterlogging' | 'accident' | 'signal_failure' | 'blocked_road';

export interface ReportInput {
  category: ReportCategory;
  photo_url?: string;
  base64_image?: string;
  latitude: number;
  longitude: number;
  description?: string;
  reporter_id?: string;
}

export interface DepartmentInfo {
  id: string;
  name: string;
  category?: string;
}

export interface ClusterInfo {
  id: string;
  ward?: string;
  report_count: number;
  status: string;
  ai_reasoning?: string;
  route_advisory?: string;
}

export interface ReportResponse {
  id: string;
  category: ReportCategory;
  latitude: number;
  longitude: number;
  status: string;
  needs_review: boolean;
  cluster?: ClusterInfo;
  department?: DepartmentInfo;
  created_at: string;
}

export interface GeolocationCoordinates {
  latitude: number;
  longitude: number;
}

export interface LocationError {
  code: number;
  message: string;
}
