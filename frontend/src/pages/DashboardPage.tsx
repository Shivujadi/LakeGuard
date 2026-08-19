import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FileWarning,
  Calendar,
  Clock,
  CheckCircle2,
  Camera,
  ShieldCheck,
  MapPin,
  ArrowRight,
  TrendingUp,
  AlertCircle,
  Activity,
  Layers,
  HelpCircle,
  Lightbulb,
  Check,
  Minus
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { api } from '../api/client';
import { DashboardStats, HotspotInfo, IncidentTrendItem, Incident } from '../types';
import { KpiCard } from '../components/KpiCard';
import { IncidentStatusBadge, SeverityBadge } from '../components/IncidentBadge';
import { MapView } from '../components/MapView';

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [trends, setTrends] = useState<IncidentTrendItem[]>([]);
  const [hotspots, setHotspots] = useState<HotspotInfo[]>([]);
  const [recentIncidents, setRecentIncidents] = useState<Incident[]>([]);
  const [cameras, setCameras] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);
    try {
      const [sData, tData, hData, iData, cData] = await Promise.all([
        api.getStats(),
        api.getTrends(7),
        api.getHotspots(),
        api.getIncidents({ search: '' }),
        api.getCameras()
      ]);
      setStats(sData);
      setTrends(tData);
      setHotspots(hData);
      setRecentIncidents(iData.slice(0, 6));
      setCameras(cData);
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statusPieData = [
    { name: 'Pending Review', value: stats?.pending_verification || 0, color: '#f59e0b' },
    { name: 'Verified', value: stats?.verified_incidents || 0, color: '#38bdf8' },
    { name: 'Resolved', value: stats?.resolved_incidents || 0, color: '#34d399' },
    { name: 'False Alert', value: stats?.false_alerts || 0, color: '#64748b' }
  ];

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="h-8 w-64 bg-slate-800 rounded animate-pulse"></div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-24 bg-slate-900 rounded-lg animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Subheader context */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight">
            Lake Protection Overview
          </h3>
          <p className="text-xs text-slate-400">
            Real-time evidence telemetry and authority verification pipeline for village lake protection.
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs text-emerald-400 bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/20">
          <ShieldCheck className="w-4 h-4" />
          <span>Monitoring Active (4 Hotspots)</span>
        </div>
      </div>

      {/* SECTION 3: CURRENT IMPLEMENTATION STATUS CARD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Activity className="w-4 h-4 text-sky-400" />
            Current Implementation Status (MVP Prototype)
          </h4>
          <span className="text-[10px] font-mono text-slate-500">Live Status Checklist</span>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 text-xs">
          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">CCTV Integration</span>
            <span className="font-bold text-slate-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-slate-500"></span>
              Not Connected
            </span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">AI Detection Engine</span>
            <span className="font-bold text-amber-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse"></span>
              Simulation Mode
            </span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">Incident Management</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Implemented
            </span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">Evidence Workflow</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Implemented
            </span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">Authority Review</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Implemented
            </span>
          </div>

          <div className="bg-slate-950 p-2.5 rounded border border-slate-800/80">
            <span className="text-slate-500 block text-[10px]">Analytics & Maps</span>
            <span className="font-bold text-emerald-400 flex items-center gap-1.5 mt-0.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              Implemented
            </span>
          </div>
        </div>
      </div>

      {/* KPI CARDS */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <KpiCard
          title="Total Incidents"
          value={stats?.total_incidents || 0}
          subtitle="All recorded events"
          icon={FileWarning}
          iconColor="text-sky-400"
        />
        <KpiCard
          title="Incidents Today"
          value={stats?.incidents_today || 0}
          subtitle="Past 24 hours"
          icon={Calendar}
          iconColor="text-amber-400"
          badgeText="Active"
          badgeType="alert"
        />
        <KpiCard
          title="Pending Verification"
          value={stats?.pending_verification || 0}
          subtitle="Requires Review"
          icon={Clock}
          iconColor="text-amber-400"
          badgeText="Action Needed"
          badgeType="alert"
        />
        <KpiCard
          title="Resolved"
          value={stats?.resolved_incidents || 0}
          subtitle="Enforcement complete"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
          badgeType="success"
        />
        <KpiCard
          title="Active Cameras"
          value={stats?.active_cameras || '3 / 4'}
          subtitle="CCTV Feeds"
          icon={Camera}
          iconColor="text-indigo-400"
        />
        <KpiCard
          title="Avg Confidence"
          value={`${((stats?.avg_confidence || 0.91) * 100).toFixed(0)}%`}
          subtitle="Average Detection Confidence"
          icon={TrendingUp}
          iconColor="text-teal-400"
        />
      </div>

      {/* SECTION 16: HOW LAKEGUARD WORKS CARD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-3">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-800 pb-2">
          <Layers className="w-4 h-4 text-sky-400" />
          How LakeGuard Works — 6-Step Workflow
        </h4>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3 text-xs">
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-sky-400 font-bold text-xs block">01 — MONITOR</span>
            <p className="text-[11px] text-slate-300">CCTV cameras monitor identified lake boundary hotspots.</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-amber-400 font-bold text-xs block">02 — DETECT</span>
            <p className="text-[11px] text-slate-300">AI flags suspected restricted zone dumping events.</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-indigo-400 font-bold text-xs block">03 — CAPTURE</span>
            <p className="text-[11px] text-slate-300">Evidence frame snapshot & camera metadata recorded.</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-teal-400 font-bold text-xs block">04 — REPORT</span>
            <p className="text-[11px] text-slate-300">Incident automatically created in repository.</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-sky-400 font-bold text-xs block">05 — VERIFY</span>
            <p className="text-[11px] text-slate-300">Authorized officials review evidence snapshots.</p>
          </div>
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 space-y-1">
            <span className="font-mono text-emerald-400 font-bold text-xs block">06 — RESOLVE</span>
            <p className="text-[11px] text-slate-300">Officials log enforcement action & mark resolved.</p>
          </div>
        </div>
      </div>

      {/* MAP VIEW & HOTSPOTS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <MapView
            cameras={cameras}
            onSelectCamera={(camId) => navigate(`/monitoring?camera=${camId}`)}
          />
        </div>

        {/* RANKED DUMPING HOTSPOTS */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h4 className="text-sm font-bold text-white flex items-center gap-2">
                <MapPin className="w-4 h-4 text-rose-400" />
                Dumping Hotspots Ranking
              </h4>
              <span className="text-[10px] text-slate-400 font-medium uppercase">By Volume</span>
            </div>
            <div className="mt-4 space-y-3">
              {hotspots.map((hs, index) => (
                <div key={hs.location} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-200 flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-slate-800 text-[10px] flex items-center justify-center text-slate-400 font-bold">
                        {index + 1}
                      </span>
                      {hs.location}
                    </span>
                    <span className="font-bold text-rose-400">{hs.percentage}%</span>
                  </div>
                  <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden">
                    <div
                      className="bg-rose-500 h-full rounded-full transition-all duration-500"
                      style={{ width: `${hs.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-800/80 bg-rose-500/10 rounded-md p-2.5 flex items-start gap-2 text-[11px] text-rose-300">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <p>
              <strong className="font-semibold text-rose-200">High Risk Priority:</strong> North Lake Boundary accounts for highest dumping volume near commercial shops.
            </p>
          </div>
        </div>
      </div>

      {/* SECTION 17: WHY THIS PROJECT CARD */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-2">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2 border-b border-slate-800 pb-2">
          <HelpCircle className="w-4 h-4 text-sky-400" />
          Why LakeGuard?
        </h4>
        <p className="text-xs text-slate-300 leading-relaxed">
          Awareness campaigns alone have not stopped repeated dumping around lake boundaries. LakeGuard adds a continuous monitoring and accountability layer so that suspected dumping events can be documented and reviewed by responsible municipal authorities.
        </p>
        <div className="pt-2 font-mono text-[11px] text-sky-400 font-bold">
          Awareness + Monitoring + Evidence + Authority Action = Better Lake Protection
        </div>
      </div>

      {/* CHARTS GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* INCIDENT TREND LINE CHART */}
        <div className="lg:col-span-2 bg-slate-900/90 border border-slate-800 rounded-lg p-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
            <div>
              <h4 className="text-sm font-bold text-white">Incident Activity Trend (Past 7 Days)</h4>
              <p className="text-xs text-slate-400">Daily breakdown of suspected dumping detections</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trends} margin={{ top: 5, right: 20, bottom: 5, left: -20 }}>
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Line type="monotone" dataKey="total" name="Total Incidents" stroke="#38bdf8" strokeWidth={2.5} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="pending" name="Pending Review" stroke="#f59e0b" strokeWidth={2} strokeDasharray="3 3" />
                <Line type="monotone" dataKey="resolved" name="Resolved" stroke="#34d399" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* INCIDENT STATUS DONUT CHART */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 flex flex-col justify-between">
          <div>
            <h4 className="text-sm font-bold text-white border-b border-slate-800 pb-3 mb-4">
              Status Distribution
            </h4>
            <div className="h-44 relative">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={statusPieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {statusPieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
            {statusPieData.map((s) => (
              <div key={s.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }}></span>
                <span className="text-slate-400 font-medium">{s.name}:</span>
                <span className="font-bold text-slate-200">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* RECENT INCIDENTS TABLE */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-3">
          <div>
            <h4 className="text-sm font-bold text-white">Recent Suspected Dumping Incidents</h4>
            <p className="text-xs text-slate-400">Click any incident to open CCTV evidence review & authority action controls</p>
          </div>
          <button
            onClick={() => navigate('/incidents')}
            className="flex items-center gap-1 text-xs font-semibold text-sky-400 hover:text-sky-300 transition-colors"
          >
            <span>View All Incidents</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950/60 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
              <tr>
                <th className="p-3">Incident ID</th>
                <th className="p-3">Timestamp</th>
                <th className="p-3">Camera</th>
                <th className="p-3">Location</th>
                <th className="p-3">Event</th>
                <th className="p-3">Confidence</th>
                <th className="p-3">Severity</th>
                <th className="p-3">Status</th>
                <th className="p-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {recentIncidents.map((inc) => (
                <tr
                  key={inc.incident_id}
                  onClick={() => navigate(`/incidents/${inc.incident_id}`)}
                  className="hover:bg-slate-800/50 cursor-pointer transition-colors"
                >
                  <td className="p-3 font-mono font-bold text-sky-400">{inc.incident_id}</td>
                  <td className="p-3 text-slate-400 whitespace-nowrap">
                    {new Date(inc.timestamp).toLocaleString('en-GB', {
                      day: '2-digit',
                      month: 'short',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </td>
                  <td className="p-3 font-medium text-slate-300">{inc.camera_id}</td>
                  <td className="p-3 font-medium text-slate-200 max-w-[180px] truncate">{inc.location}</td>
                  <td className="p-3 text-slate-400 capitalize">{inc.event_type.replace('_', ' ')}</td>
                  <td className="p-3 font-bold text-emerald-400">{(inc.confidence * 100).toFixed(0)}%</td>
                  <td className="p-3">
                    <SeverityBadge severity={inc.severity} />
                  </td>
                  <td className="p-3">
                    <IncidentStatusBadge status={inc.status} />
                  </td>
                  <td className="p-3 text-right font-medium text-sky-400 hover:underline">
                    Review →
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
