import { useState, useEffect } from 'react';
import axios from 'axios';

export interface Cluster {
  id: string;
  latitude: number;
  longitude: number;
  status: string;
  category: string;
  report_count: number;
  department?: {
    name: string;
  };
  ai_reasoning?: string;
}

export interface Report {
  id: string;
  category: string;
  latitude: number;
  longitude: number;
  status: string;
  created_at: string;
  department?: {
    name: string;
  };
}

export interface WardStats {
  ward: string;
  total_open: number;
  total_resolved: number;
  avg_resolution_time: number;
  escalated_count: number;
}

export interface ClusterDataState {
  clusters: Cluster[];
  reports: Report[];
  wardStats: WardStats[];
  loading: boolean;
  error: string | null;
}

const API_BASE = `${process.env.REACT_APP_API_URL || 'http://localhost:3000'}/api`;

export function useClusterData(): ClusterDataState {
  const [state, setState] = useState<ClusterDataState>({
    clusters: [],
    reports: [],
    wardStats: [],
    loading: true,
    error: null,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setState(prev => ({ ...prev, loading: true, error: null }));

      const [clustersRes, reportsRes, statsRes] = await Promise.all([
        axios.get(`${API_BASE}/clusters`),
        axios.get(`${API_BASE}/reports`),
        axios.get(`${API_BASE}/wards/stats`),
      ]);

      setState({
        clusters: clustersRes.data || [],
        reports: reportsRes.data || [],
        wardStats: statsRes.data || [],
        loading: false,
        error: null,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to fetch data';
      setState(prev => ({
        ...prev,
        loading: false,
        error: errorMessage,
      }));
    }
  };

  return state;
}
