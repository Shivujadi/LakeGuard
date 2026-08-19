import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  FileWarning,
  Search,
  CheckCircle2,
  AlertTriangle
} from 'lucide-react';
import { api } from '../api/client';
import { Incident } from '../types';
import { IncidentStatusBadge, SeverityBadge } from '../components/IncidentBadge';

export const IncidentsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialStatus = searchParams.get('status') || '';
  const initialSeverity = searchParams.get('severity') || '';

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);

  // Filters & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>(initialStatus);
  const [selectedSeverity, setSelectedSeverity] = useState<string>(initialSeverity);
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'confidence' | 'severity'>('newest');

  useEffect(() => {
    loadIncidents();
  }, [selectedStatus, selectedSeverity, searchQuery]);

  const loadIncidents = async () => {
    setLoading(true);
    try {
      const data = await api.getIncidents({
        status: selectedStatus || undefined,
        severity: selectedSeverity || undefined,
        search: searchQuery || undefined,
      });
      setIncidents(data);
    } catch (err) {
      console.error('Error fetching incidents:', err);
    } finally {
      setLoading(false);
    }
  };

  // Client-side sorting helper
  const sortedIncidents = [...incidents].sort((a, b) => {
    if (sortBy === 'newest') return new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime();
    if (sortBy === 'oldest') return new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime();
    if (sortBy === 'confidence') return b.confidence - a.confidence;
    if (sortBy === 'severity') {
      const sevMap: Record<string, number> = { Critical: 4, High: 3, Medium: 2, Low: 1 };
      return (sevMap[b.severity] || 0) - (sevMap[a.severity] || 0);
    }
    return 0;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Subheader */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <FileWarning className="w-5 h-5 text-amber-400" />
            Suspected Dumping Incident Management
          </h3>
          <p className="text-xs text-slate-400">
            Central repository of automated CCTV evidence snapshots awaiting municipal verification.
          </p>
        </div>
        <div className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-800">
          Showing {sortedIncidents.length} Incidents
        </div>
      </div>

      {/* FILTER & SEARCH BAR */}
      <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
          <input
            type="text"
            placeholder="Search by ID, Location, Camera..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-9 pr-3 py-2 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-sky-500"
          />
        </div>

        {/* Filter Status */}
        <div className="relative">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Statuses</option>
            <option value="Pending Review">Pending Review</option>
            <option value="Verified">Verified</option>
            <option value="Resolved">Resolved</option>
            <option value="False Alert">False Alert</option>
          </select>
        </div>

        {/* Filter Severity */}
        <div className="relative">
          <select
            value={selectedSeverity}
            onChange={(e) => setSelectedSeverity(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="">All Severities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>
        </div>

        {/* Sort Select */}
        <div className="relative">
          <select
            value={sortBy}
            onChange={(e: any) => setSortBy(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-sky-500"
          >
            <option value="newest">Sort: Newest First</option>
            <option value="oldest">Sort: Oldest First</option>
            <option value="confidence">Sort: Highest Confidence</option>
            <option value="severity">Sort: Highest Severity</option>
          </select>
        </div>
      </div>

      {/* INCIDENTS LIST */}
      {loading ? (
        <div className="space-y-3">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-900 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : sortedIncidents.length === 0 ? (
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-12 text-center space-y-3">
          <FileWarning className="w-12 h-12 text-slate-600 mx-auto" />
          <h4 className="text-base font-bold text-slate-300">No Incidents Found</h4>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            There are no incidents matching your selected filters or search parameters.
          </p>
        </div>
      ) : (
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase text-[10px] tracking-wider border-b border-slate-800">
                <tr>
                  <th className="p-3">Incident ID</th>
                  <th className="p-3">Timestamp</th>
                  <th className="p-3">Camera</th>
                  <th className="p-3">Location</th>
                  <th className="p-3">Confidence</th>
                  <th className="p-3">Severity</th>
                  <th className="p-3">Status</th>
                  <th className="p-3 text-right">Review Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {sortedIncidents.map((inc) => (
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
                        year: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </td>
                    <td className="p-3 font-semibold text-slate-300">{inc.camera_id}</td>
                    <td className="p-3 font-medium text-slate-200">{inc.location}</td>
                    <td className="p-3 font-bold text-emerald-400">{(inc.confidence * 100).toFixed(0)}%</td>
                    <td className="p-3">
                      <SeverityBadge severity={inc.severity} />
                    </td>
                    <td className="p-3">
                      <IncidentStatusBadge status={inc.status} />
                    </td>
                    <td className="p-3 text-right font-semibold text-sky-400 hover:underline">
                      Review Evidence →
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
