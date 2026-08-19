export interface Camera {
  id: number;
  camera_id: string;
  name: string;
  location: string;
  latitude?: number;
  longitude?: number;
  status: 'Online' | 'Offline' | 'Maintenance';
  monitoring_enabled: boolean;
  last_seen: string;
  created_at: string;
}

export type IncidentStatus = 'Pending Review' | 'Verified' | 'False Alert' | 'Resolved';
export type IncidentSeverity = 'Low' | 'Medium' | 'High' | 'Critical';

export interface Incident {
  id: number;
  incident_id: string;
  camera_id: string;
  location: string;
  timestamp: string;
  event_type: string;
  confidence: number;
  severity: IncidentSeverity;
  evidence_image: string;
  status: IncidentStatus;
  description?: string;
  created_at: string;
  updated_at: string;
}

export interface DetectionEvent {
  id: number;
  camera_id: string;
  timestamp: string;
  event_type: string;
  confidence: number;
  person_detected: boolean;
  waste_detected: boolean;
  restricted_zone: boolean;
  evidence_image?: string;
  incident_id?: string;
  created_at: string;
}

export interface DashboardStats {
  total_incidents: number;
  incidents_today: number;
  pending_verification: number;
  verified_incidents: number;
  resolved_incidents: number;
  false_alerts: number;
  active_cameras: string;
  avg_confidence: number;
}

export interface HotspotInfo {
  location: string;
  camera_id: string;
  count: number;
  percentage: number;
}

export interface IncidentTrendItem {
  date: string;
  total: number;
  pending: number;
  verified: number;
  resolved: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message: string;
}

export interface SimulationResult {
  incident: Incident;
  detection_event: DetectionEvent;
  telemetry: any;
}
