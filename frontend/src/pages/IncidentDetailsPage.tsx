import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  ShieldCheck,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Camera,
  MapPin,
  UserCheck,
  Sparkles,
  Info,
  Cpu,
  Layers
} from 'lucide-react';
import { api, getEvidenceImageUrl } from '../api/client';
import { Incident, IncidentStatus } from '../types';
import { IncidentStatusBadge, SeverityBadge } from '../components/IncidentBadge';

export const IncidentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      loadIncident(id);
    }
  }, [id]);

  const loadIncident = async (incidentId: string) => {
    setLoading(true);
    try {
      const data = await api.getIncidentById(incidentId);
      setIncident(data);
    } catch (err) {
      console.error('Error fetching incident:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: IncidentStatus) => {
    if (!incident) return;
    setUpdating(true);
    setActionSuccess(null);
    try {
      const updated = await api.updateIncidentStatus(incident.incident_id, newStatus);
      setIncident(updated);
      setActionSuccess(`Status successfully updated to '${newStatus}'`);
    } catch (err) {
      console.error('Failed to update status:', err);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="h-8 w-48 bg-slate-800 rounded animate-pulse"></div>
        <div className="h-96 bg-slate-900 rounded-lg animate-pulse"></div>
      </div>
    );
  }

  if (!incident) {
    return (
      <div className="p-12 text-center space-y-4 max-w-lg mx-auto">
        <AlertTriangle className="w-12 h-12 text-rose-500 mx-auto" />
        <h3 className="text-lg font-bold text-white">Incident Not Found</h3>
        <p className="text-xs text-slate-400">The requested incident ID '{id}' could not be located in the database.</p>
        <button
          onClick={() => navigate('/incidents')}
          className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded text-xs font-semibold"
        >
          Back to Incidents
        </button>
      </div>
    );
  }

  const fullEvidenceUrl = getEvidenceImageUrl(incident.evidence_image);

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      {/* Back Button & Top Navigation */}
      <div className="flex items-center justify-between">
        <button
          onClick={() => navigate('/incidents')}
          className="flex items-center gap-2 text-xs font-semibold text-slate-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Incidents List</span>
        </button>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <span>Incident Reference:</span>
          <span className="font-mono font-bold text-sky-400">{incident.incident_id}</span>
        </div>
      </div>

      {/* Action Notification Alert */}
      {actionSuccess && (
        <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-lg text-xs font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {actionSuccess}
          </span>
          <button onClick={() => setActionSuccess(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* HEADER CARD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-xl font-bold text-sky-400">{incident.incident_id}</span>
            <IncidentStatusBadge status={incident.status} />
            <SeverityBadge severity={incident.severity} />
          </div>
          <h2 className="text-xl font-extrabold text-white mt-1 uppercase tracking-tight flex items-center gap-2">
            🚨 Suspected Illegal Dumping Event
          </h2>
          <p className="text-xs text-slate-400 mt-1 flex items-center gap-4">
            <span className="flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-sky-400" />
              {incident.location}
            </span>
            <span className="flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-slate-400" />
              {incident.camera_id}
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              {new Date(incident.timestamp).toLocaleString()}
            </span>
          </p>
        </div>

        {/* AI Confidence Metric */}
        <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-center shrink-0">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
            AI Detection Confidence
          </span>
          <span className="text-3xl font-extrabold text-emerald-400">
            {(incident.confidence * 100).toFixed(0)}%
          </span>
        </div>
      </div>

      {/* SECTION 13: AI DETECTION STATUS CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="bg-slate-950 p-3 rounded border border-slate-800">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">Detection Source</span>
          <span className="font-bold text-amber-400 flex items-center gap-1.5 mt-0.5">
            <Layers className="w-3.5 h-3.5 text-amber-400" />
            Simulation Mode (Demo Feed)
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded border border-slate-800">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">AI Integration</span>
          <span className="font-bold text-slate-400 flex items-center gap-1.5 mt-0.5">
            <Cpu className="w-3.5 h-3.5 text-slate-400" />
            Not Connected (YOLO Prepared)
          </span>
        </div>

        <div className="bg-slate-950 p-3 rounded border border-slate-800">
          <span className="text-slate-500 text-[10px] uppercase font-bold block">Evidence Frame</span>
          <span className="font-bold text-sky-400 flex items-center gap-1.5 mt-0.5">
            <Camera className="w-3.5 h-3.5 text-sky-400" />
            Sample / Simulated Evidence
          </span>
        </div>
      </div>

      {/* MAIN TWO COLUMN CONTENT: EVIDENCE VIEW + DETAILS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT COLUMN: CCTV EVIDENCE FRAME */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-slate-900 border border-slate-800 rounded-lg overflow-hidden shadow-2xl">
            <div className="bg-slate-950 p-3 border-b border-slate-800 flex items-center justify-between text-xs text-slate-300">
              <span className="font-bold flex items-center gap-2">
                <Camera className="w-4 h-4 text-sky-400" />
                CCTV Evidence Frame Capture
              </span>
              <span className="text-[10px] text-slate-500 font-mono">
                {incident.camera_id} • 1080p Frame Snapshot
              </span>
            </div>

            {/* Evidence Image Display */}
            <div className="relative bg-slate-950">
              <img
                src={fullEvidenceUrl}
                alt={`Evidence snapshot for incident ${incident.incident_id}`}
                className="w-full h-auto object-cover max-h-[480px]"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <div className="p-4 bg-slate-950 text-center text-xs text-slate-500 border-t border-slate-900">
                Evidence image served directly via FastAPI static mount
              </div>
            </div>
          </div>

          {/* AI DETECTION TELEMETRY BREAKDOWN */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-800 pb-2">
              <Sparkles className="w-4 h-4 text-amber-400" />
              AI Automated Heuristics Breakdown
            </h4>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
              <div className="bg-slate-950 p-3 rounded border border-slate-800">
                <span className="text-slate-500 block">Person Detected</span>
                <strong className="text-sky-400 font-bold text-sm">Yes (94%)</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded border border-slate-800">
                <span className="text-slate-500 block">Waste / Object</span>
                <strong className="text-rose-400 font-bold text-sm">Yes (91%)</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded border border-slate-800">
                <span className="text-slate-500 block">Restricted Zone</span>
                <strong className="text-amber-400 font-bold text-sm">Yes (Zone A)</strong>
              </div>
              <div className="bg-slate-950 p-3 rounded border border-slate-800">
                <span className="text-slate-500 block">Possible Dumping</span>
                <strong className="text-rose-400 font-bold text-sm">Flagged</strong>
              </div>
            </div>

            <p className="text-xs text-slate-400 leading-relaxed pt-2">
              {incident.description || 'Automated detection flagged suspected dumping activity near lake boundary.'}
            </p>
          </div>
        </div>

        {/* RIGHT COLUMN: AUTHORITY ACTIONS WORKFLOW */}
        <div className="space-y-6">
          {/* ACTION BUTTONS PANEL */}
          <div className="bg-slate-900/90 border-2 border-sky-500/30 rounded-lg p-5 space-y-4">
            <div>
              <h4 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
                <UserCheck className="w-4 h-4 text-sky-400" />
                Municipal Authority Actions
              </h4>
              <p className="text-xs text-slate-400 mt-1">
                Authorized human review workflow. Select decision to update municipal record:
              </p>
            </div>

            <div className="space-y-2.5">
              <button
                onClick={() => handleUpdateStatus('Verified')}
                disabled={updating || incident.status === 'Verified'}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition-all disabled:opacity-40 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>Verify Incident (Confirm Evidence)</span>
              </button>

              <button
                onClick={() => handleUpdateStatus('False Alert' as any)}
                disabled={updating || incident.status === 'False Alert'}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs border border-slate-700 transition-all disabled:opacity-40 cursor-pointer"
              >
                <XCircle className="w-4 h-4 text-slate-400" />
                <span>Mark False Alert</span>
              </button>

              <button
                onClick={() => handleUpdateStatus('Resolved')}
                disabled={updating || incident.status === 'Resolved'}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all disabled:opacity-40 cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Mark Resolved (Action Enforcement Complete)</span>
              </button>
            </div>
          </div>

          {/* ETHICAL & LEGAL SAFEGUARDS NOTICE */}
          <div className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <Info className="w-4 h-4" />
              Ethical & Legal Safeguard Notice
            </div>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              LakeGuard strictly implements <strong>human-in-the-loop verification</strong>. The AI flags evidence for suspected dumping events only. Facial recognition and automatic identity matching are disabled. Authority officers conduct physical or administrative follow-up.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
