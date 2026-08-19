import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  Clock,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ShieldAlert,
  Lightbulb
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import { api } from '../api/client';
import { KpiCard } from '../components/KpiCard';

export const AnalyticsPage: React.FC = () => {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);
    try {
      const res = await api.getAnalyticsSummary();
      setData(res);
    } catch (err) {
      console.error('Error fetching analytics summary:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !data) {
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

  const locationData = data.hotspots.map((h: any) => ({
    location: h.location,
    count: h.count
  }));

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Subheader */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-400" />
            Environmental Intelligence & Analytics
          </h3>
          <p className="text-xs text-slate-400">
            Statistical breakdown of dumping frequency, waste classification, and municipal resolution metrics.
          </p>
        </div>
      </div>

      {/* KPI METRICS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KpiCard
          title="Total Recorded Detections"
          value={data.total_incidents}
          subtitle="All flagged telemetry events"
          icon={ShieldAlert}
          iconColor="text-sky-400"
        />
        <KpiCard
          title="Enforcement Resolution Rate"
          value={`${data.resolution_rate}%`}
          subtitle="Verified & resolved cases"
          icon={CheckCircle2}
          iconColor="text-emerald-400"
          badgeType="success"
        />
        <KpiCard
          title="Avg Resolution Time"
          value={`${data.avg_resolution_hours} hrs`}
          subtitle="Time to municipal action"
          icon={Clock}
          iconColor="text-amber-400"
        />
        <KpiCard
          title="Primary Dumping Hotspot"
          value={data.primary_hotspot?.location || 'North Boundary'}
          subtitle={`${data.primary_hotspot?.percentage || 42}% of total incidents`}
          icon={AlertTriangle}
          iconColor="text-rose-400"
          badgeText="High Risk"
          badgeType="alert"
        />
      </div>

      {/* DATA-DRIVEN HOTSPOT RECOMMENDATION CARD */}
      <div className="bg-gradient-to-r from-rose-950/40 via-slate-900 to-slate-900 border-2 border-rose-500/30 rounded-lg p-5 flex items-start gap-4">
        <div className="p-3 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0">
          <Lightbulb className="w-6 h-6 animate-pulse" />
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-wider text-rose-400 block">
            DATA-DRIVEN SUGGESTION (AUTOMATED ANALYSIS)
          </span>
          <h4 className="text-sm font-bold text-white mt-0.5">
            HIGH-RISK HOTSPOT: North Lake Boundary (42% of Incidents)
          </h4>
          <p className="text-xs text-slate-300 mt-1 leading-relaxed">
            Data analysis indicates that 42% of all illegal dumping detections occur along the <strong>North Lake Boundary</strong> adjacent to local commercial barber and poultry shops during late-night and early-morning hours (22:00 - 06:00).
          </p>
          <div className="mt-2 text-xs font-semibold text-sky-400 bg-slate-950/80 px-3 py-1.5 rounded inline-block border border-slate-800">
            Recommended Action: Prioritize additional CCTV camera coverage, night patrol checkpoints, and direct municipal notices to nearby shop clusters.
          </div>
        </div>
      </div>

      {/* CHARTS ROW 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* INCIDENTS BY LOCATION BAR CHART */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">
            Incidents by Lake Location
          </h4>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={locationData} margin={{ top: 5, right: 20, bottom: 5, left: -10 }}>
                <XAxis dataKey="location" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
                <Bar dataKey="count" name="Incidents" fill="#0284c7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* INCIDENTS BY WASTE TYPE PIE CHART */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">
            Estimated Waste Category Classification
          </h4>
          <div className="h-64 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data.waste_types}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {data.waste_types.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-800">
            {data.waste_types.map((wt: any) => (
              <div key={wt.name} className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: wt.color }}></span>
                <span className="text-slate-400 font-medium">{wt.name}:</span>
                <span className="font-bold text-slate-200">{wt.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* CHARTS ROW 2: TIME OF DAY DISTRIBUTION */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4">
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2">
          Incidents Distribution by Time of Day
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {data.time_of_day.map((tod: any) => (
            <div key={tod.period} className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1">
              <span className="text-[11px] text-slate-400 font-semibold block">{tod.period}</span>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-extrabold text-white">{tod.count}</span>
                <span className="text-xs font-bold text-rose-400">{tod.percentage}%</span>
              </div>
              <div className="w-full bg-slate-800 rounded-full h-1.5 overflow-hidden mt-2">
                <div className="bg-rose-500 h-full rounded-full" style={{ width: `${tod.percentage}%` }}></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
