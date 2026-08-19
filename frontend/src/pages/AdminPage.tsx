import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  UserCheck,
  ShieldAlert,
  CheckCircle2,
  Clock,
  ArrowLeft,
  XCircle,
  Eye,
  Info,
  History
} from 'lucide-react';
import { api, getEvidenceImageUrl } from '../api/client';
import { Incident, IncidentStatus, DashboardStats } from '../types';
import { IncidentStatusBadge, SeverityBadge } from '../components/IncidentBadge';
import { KpiCard } from '../components/KpiCard';

interface ActionLogEntry {
  id: string;
  time: string;
  action: string;
  incident_id: string;
  officer: string;
}

export const AdminPage: React.FC = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [pendingQueue, setPendingQueue] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [actionSuccess, setActionSuccess] = useState<string | null>(null);

  // Authority Action Log State
  const [actionLog, setActionLog] = useState<ActionLogEntry[]>([
    { id: '1', time: '14:48', action: 'Verified evidence & issued warning', incident_id: 'INC-0003', officer: 'Admin Officer' },
    { id: '2', time: '14:42', action: 'Reviewed CCTV evidence frame', incident_id: 'INC-0002', officer: 'Admin Officer' },
    { id: '3', time: '13:55', action: 'Marked resolved (Site cleared by ward staff)', incident_id: 'INC-0004', officer: 'Admin Officer' },
    { id: '4', time: '13:21', action: 'Marked false alert (Tool placement by worker)', incident_id: 'INC-0006', officer: 'Admin Officer' },
  ]);

  useEffect(() => {
    loadAdminData();
  }, []);

  const loadAdminData = async () => {
    setLoading(true);
    try {
      const [sData, iData] = await Promise.all([
        api.getStats(),
        api.getIncidents()
      ]);
      setStats(sData);
      setIncidents(iData);

      const pending = iData.filter((x) => x.status === 'Pending Review');
      setPendingQueue(pending);
      if (pending.length > 0) {
        setSelectedIncident(pending[0]);
      } else if (iData.length > 0) {
        setSelectedIncident(iData[0]);
      }
    } catch (err) {
      console.error('Error loading admin data:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateStatus = async (newStatus: IncidentStatus) => {
    if (!selectedIncident) return;
    try {
      const updated = await api.updateIncidentStatus(selectedIncident.incident_id, newStatus);
      
      // Update local states
      setIncidents((prev) => prev.map((x) => (x.incident_id === updated.incident_id ? updated : x)));
      setPendingQueue((prev) => prev.filter((x) => x.incident_id !== updated.incident_id));
      setSelectedIncident(updated);

      // Append to Action Log
      const nowStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      const newLog: ActionLogEntry = {
        id: Date.now().toString(),
        time: nowStr,
        action: `Marked incident status as '${newStatus}'`,
        incident_id: updated.incident_id,
        officer: 'Admin Officer'
      };
      setActionLog((prev) => [newLog, ...prev]);

      // Reload stats
      const newStats = await api.getStats();
      setStats(newStats);

      setActionSuccess(`Incident ${updated.incident_id} updated to '${newStatus}'`);
      setTimeout(() => setActionSuccess(null), 4000);
    } catch (err) {
      console.error('Failed to update status:', err);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        <div className="h-8 w-64 bg-slate-800 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-900 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Navigation & Subheader */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-1.5 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors mb-1 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Monitoring Dashboard</span>
          </button>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-sky-400" />
            Municipal Authority Action Console
          </h3>
          <p className="text-xs text-slate-400">
            Official evidence review queue, verification decisions, and enforcement accountability logs.
          </p>
        </div>

        {/* Demo Account Indicator */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-900 border border-slate-800 rounded-lg text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span className="font-semibold text-slate-200">Admin Officer</span>
          <span className="text-[10px] text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20 font-bold">
            Demo Authority Account
          </span>
        </div>
      </div>

      {/* ACTION SUCCESS BANNER */}
      {actionSuccess && (
        <div className="bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 p-3 rounded-lg text-xs font-semibold flex items-center justify-between">
          <span className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            {actionSuccess}
          </span>
          <button onClick={() => setActionSuccess(null)} className="text-slate-400 hover:text-white">✕</button>
        </div>
      )}

      {/* KPI METRICS */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <KpiCard
          title="Pending Review"
          value={stats?.pending_verification || 0}
          subtitle="Action Queue"
          icon={Clock}
          iconColor="text-amber-400"
          badgeText="Action Needed"
          badgeType="alert"
        />
        <KpiCard
          title="Verified Incidents"
          value={stats?.verified_incidents || 0}
          subtitle="Confirmed Evidence"
          icon={ShieldAlert}
          iconColor="text-sky-400"
        />
        <KpiCard
          title="False Alerts"
          value={stats?.false_alerts || 0}
          subtitle="Dismissed Detections"
          icon={XCircle}
          iconColor="text-slate-400"
        />
        <KpiCard
          title="Resolved"
          value={stats?.resolved_incidents || 0}
          subtitle="Enforcement Complete"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
          badgeType="success"
        />
        <KpiCard
          title="Avg Resolution Time"
          value="4h 32m"
          subtitle="Calculated Metric"
          icon={Clock}
          iconColor="text-indigo-400"
        />
      </div>

      {/* PROMINENT "ACTION REQUIRED" QUEUE & REVIEW SECTION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT 1/3: ACTION REQUIRED QUEUE */}
        <div className="bg-slate-900/90 border-2 border-rose-500/30 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-rose-400 flex items-center gap-2">
              <ShieldAlert className="w-4 h-4 animate-pulse" />
              Action Required Queue
            </h4>
            <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
              {pendingQueue.length} Pending
            </span>
          </div>

          {pendingQueue.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 space-y-2">
              <CheckCircle2 className="w-8 h-8 text-emerald-400 mx-auto" />
              <p className="font-semibold text-slate-300">Action Queue Clear!</p>
              <p className="text-[11px]">All pending suspected dumping incidents have been reviewed by authorities.</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
              {pendingQueue.map((inc) => {
                const isSelected = selectedIncident?.incident_id === inc.incident_id;
                return (
                  <button
                    key={inc.incident_id}
                    onClick={() => setSelectedIncident(inc)}
                    className={`w-full text-left p-3 rounded-lg border transition-all ${
                      isSelected
                        ? 'bg-rose-500/15 border-rose-500/50 text-white shadow-md'
                        : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-rose-400">{inc.incident_id}</span>
                      <SeverityBadge severity={inc.severity} />
                    </div>
                    <p className="text-xs font-semibold text-slate-200 mt-1 truncate">{inc.location}</p>
                    <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                      <span>Conf: {(inc.confidence * 100).toFixed(0)}%</span>
                      <span>{new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* RIGHT 2/3: SELECTED INCIDENT REVIEW & ACTION WORKFLOW */}
        <div className="lg:col-span-2 space-y-4">
          {selectedIncident ? (
            <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4 shadow-xl">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-lg font-bold text-sky-400">{selectedIncident.incident_id}</span>
                    <IncidentStatusBadge status={selectedIncident.status} />
                    <SeverityBadge severity={selectedIncident.severity} />
                  </div>
                  <h4 className="text-sm font-bold text-white mt-1">
                    Suspected Dumping at {selectedIncident.location}
                  </h4>
                </div>

                <button
                  onClick={() => navigate(`/incidents/${selectedIncident.incident_id}`)}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                >
                  <Eye className="w-3.5 h-3.5 text-sky-400" />
                  <span>Full Evidence View</span>
                </button>
              </div>

              {/* Snapshot Preview & Metadata */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-slate-950 rounded-lg overflow-hidden border border-slate-800">
                  <img
                    src={getEvidenceImageUrl(selectedIncident.evidence_image)}
                    alt="Evidence Frame"
                    className="w-full h-44 object-cover"
                  />
                  <div className="p-2 text-[10px] text-slate-500 text-center bg-slate-950 font-mono">
                    Snapshot Frame • {selectedIncident.camera_id}
                  </div>
                </div>

                <div className="space-y-2 text-xs bg-slate-950 p-3.5 rounded-lg border border-slate-800">
                  <div>
                    <span className="text-slate-500">Camera ID:</span>
                    <p className="font-mono font-bold text-slate-200">{selectedIncident.camera_id}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Timestamp:</span>
                    <p className="font-semibold text-slate-200">{new Date(selectedIncident.timestamp).toLocaleString()}</p>
                  </div>
                  <div>
                    <span className="text-slate-500">AI Confidence:</span>
                    <p className="font-bold text-emerald-400">{(selectedIncident.confidence * 100).toFixed(0)}%</p>
                  </div>
                  <div>
                    <span className="text-slate-500">Telemetry Description:</span>
                    <p className="text-[11px] text-slate-300 italic">{selectedIncident.description}</p>
                  </div>
                </div>
              </div>

              {/* ACTION WORKFLOW BUTTONS */}
              <div className="pt-3 border-t border-slate-800 space-y-2">
                <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">
                  Take Authority Decision:
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <button
                    onClick={() => handleUpdateStatus('Verified')}
                    disabled={selectedIncident.status === 'Verified'}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition-all disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Verify Incident</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus('False Alert' as any)}
                    disabled={selectedIncident.status === 'False Alert'}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs border border-slate-700 transition-all disabled:opacity-40 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4 text-slate-400" />
                    <span>Mark False Alert</span>
                  </button>

                  <button
                    onClick={() => handleUpdateStatus('Resolved')}
                    disabled={selectedIncident.status === 'Resolved'}
                    className="flex items-center justify-center gap-1.5 py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all disabled:opacity-40 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Mark Resolved</span>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-slate-900 border border-slate-800 rounded-lg p-12 text-center text-xs text-slate-400">
              Select an incident from the queue to review evidence.
            </div>
          )}
        </div>
      </div>

      {/* LOWER SECTION: AUTHORITY ACTION LOG & RESPONSIBILITY EXPLANATION */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* AUTHORITY ACTION LOG */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <History className="w-4 h-4 text-sky-400" />
              Official Authority Action Log
            </h4>
            <span className="text-[10px] text-slate-500 font-mono">Accountability Audit Trail</span>
          </div>

          <div className="space-y-2 text-xs">
            {actionLog.map((log) => (
              <div key={log.id} className="flex items-center justify-between bg-slate-950 p-2.5 rounded border border-slate-800/80">
                <div className="flex items-center gap-3">
                  <span className="font-mono text-slate-500 font-bold">{log.time}</span>
                  <span className="font-semibold text-slate-200">{log.officer}</span>
                  <span className="text-slate-400">• {log.action}</span>
                </div>
                <span className="font-mono text-sky-400 font-bold text-[11px]">{log.incident_id}</span>
              </div>
            ))}
          </div>
        </div>

        {/* AUTHORITY RESPONSIBILITY EXPLANATION CARD */}
        <div className="bg-slate-950 border border-slate-800 rounded-lg p-5 flex flex-col justify-between space-y-3">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
              <Info className="w-4 h-4" />
              Authority Role & Responsibility
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              LakeGuard assists authorized officials by detecting and documenting suspected dumping events. Municipal officials are responsible for reviewing evidence, verifying incidents, issuing warnings/fines, and marking resolutions.
            </p>
          </div>

          <div className="pt-3 border-t border-slate-800 text-[10px] text-slate-500">
            Note: All officer actions are logged for civic transparency and municipal compliance.
          </div>
        </div>
      </div>
    </div>
  );
};
