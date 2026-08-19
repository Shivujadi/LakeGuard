import {
  ApiResponse,
  DashboardStats,
  HotspotInfo,
  IncidentTrendItem,
  Incident,
  Camera,
  SimulationResult,
  IncidentStatus
} from '../types';

const getApiBaseUrl = (): string => {
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL;
  if (envUrl) {
    return envUrl.replace(/\/+$/, '') + '/api';
  }
  return 'http://localhost:8000/api';
};

export const getEvidenceImageUrl = (imagePath: string): string => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  const envUrl = (import.meta as any).env?.VITE_API_BASE_URL || 'http://localhost:8000';
  const baseUrl = envUrl.replace(/\/+$/, '');
  const cleanPath = imagePath.startsWith('/') ? imagePath : `/${imagePath}`;
  return `${baseUrl}${cleanPath}`;
};

async function fetchJson<T>(endpoint: string, options?: RequestInit): Promise<T> {
  const url = `${getApiBaseUrl()}${endpoint}`;
  try {
    const res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        ...options?.headers,
      },
      ...options,
    });

    if (!res.ok) {
      const errorText = await res.text();
      throw new Error(`API Error [${res.status}]: ${errorText || res.statusText}`);
    }

    const json: ApiResponse<T> = await res.json();
    if (!json.success) {
      throw new Error(json.message || 'API request failed');
    }
    return json.data;
  } catch (err: any) {
    console.error(`Fetch error at ${endpoint}:`, err);
    throw err;
  }
}

export const api = {
  // Dashboard
  getStats: () => fetchJson<DashboardStats>('/dashboard/stats'),
  getTrends: (days: number = 7) => fetchJson<IncidentTrendItem[]>(`/dashboard/trends?days=${days}`),
  getHotspots: () => fetchJson<HotspotInfo[]>('/dashboard/hotspots'),

  // Incidents
  getIncidents: (params?: { status?: string; severity?: string; camera_id?: string; search?: string }) => {
    const query = new URLSearchParams();
    if (params?.status) query.append('status', params.status);
    if (params?.severity) query.append('severity', params.severity);
    if (params?.camera_id) query.append('camera_id', params.camera_id);
    if (params?.search) query.append('search', params.search);
    const qStr = query.toString() ? `?${query.toString()}` : '';
    return fetchJson<Incident[]>(`/incidents${qStr}`);
  },

  getIncidentById: (id: string) => fetchJson<Incident>(`/incidents/${id}`),

  updateIncidentStatus: (id: string, status: IncidentStatus) =>
    fetchJson<Incident>(`/incidents/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),

  // Cameras
  getCameras: () => fetchJson<Camera[]>('/cameras'),
  getCameraById: (id: string) => fetchJson<Camera>(`/cameras/${id}`),
  updateCameraStatus: (id: string, data: { status?: string; monitoring_enabled?: boolean }) =>
    fetchJson<Camera>(`/cameras/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    }),

  // Detection & Simulation
  simulateDetection: (camera_id: string = 'LAKE-NORTH-01', confidence: number = 0.91) =>
    fetchJson<SimulationResult>('/detection/simulate', {
      method: 'POST',
      body: JSON.stringify({ camera_id, confidence, event_type: 'suspected_dumping' }),
    }),

  // Analytics
  getAnalyticsSummary: () => fetchJson<any>('/analytics/summary'),
};
