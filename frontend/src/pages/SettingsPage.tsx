import React, { useState } from 'react';
import {
  Settings as SettingsIcon,
  Sliders,
  Server,
  ShieldCheck,
  Bell,
  RefreshCw,
  Database,
  Cpu,
  Layers
} from 'lucide-react';
import { api } from '../api/client';

export const SettingsPage: React.FC = () => {
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.85);
  const [simMode, setSimMode] = useState(true);
  const [resetting, setResetting] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="p-6 space-y-6 max-w-5xl mx-auto">
      {/* Subheader */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <SettingsIcon className="w-5 h-5 text-sky-400" />
            System & Architecture Settings
          </h3>
          <p className="text-xs text-slate-400">
            Configure CCTV simulation parameters, AI detection thresholds, and municipal pipeline settings.
          </p>
        </div>
        {saved && (
          <span className="text-xs text-emerald-400 font-semibold bg-emerald-500/10 px-3 py-1 rounded border border-emerald-500/20 animate-fade-in">
            ✓ Settings Saved
          </span>
        )}
      </div>

      <div className="space-y-6">
        {/* SIMULATION & DEMO MODE SETTINGS */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Sliders className="w-4 h-4 text-sky-400" />
            MVP Simulation Controls
          </h4>

          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-semibold text-slate-200 block">Simulation Mode Enabled</span>
                <span className="text-slate-400 block text-[11px]">
                  Use simulated camera streams & mock AI detection engine when physical CCTV cameras are absent.
                </span>
              </div>
              <input
                type="checkbox"
                checked={simMode}
                onChange={(e) => setSimMode(e.target.checked)}
                className="w-4 h-4 accent-sky-500 rounded cursor-pointer"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-slate-800">
              <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-200">Minimum AI Detection Confidence Threshold</span>
                <span className="font-mono font-bold text-emerald-400">{(confidenceThreshold * 100).toFixed(0)}%</span>
              </div>
              <input
                type="range"
                min="0.50"
                max="0.99"
                step="0.01"
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(parseFloat(e.target.value))}
                className="w-full accent-sky-500 cursor-pointer"
              />
              <p className="text-[10px] text-slate-500">
                Detections with confidence below this threshold will be flagged as low priority or discarded.
              </p>
            </div>
          </div>
        </div>

        {/* SYSTEM SPECIFICATIONS & ABSTRACTION INFRASTRUCTURE */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 space-y-4">
          <h4 className="text-sm font-bold text-white flex items-center gap-2 border-b border-slate-800 pb-2">
            <Cpu className="w-4 h-4 text-indigo-400" />
            System Architecture & Extensibility
          </h4>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-slate-500 font-medium block">Camera Ingestion Interface:</span>
              <div className="flex items-center gap-2">
                <Layers className="w-4 h-4 text-sky-400" />
                <span className="font-mono font-bold text-slate-200">CameraSource (Abstract)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Active implementation: <strong>SampleVideoSource</strong>. Ready for <strong>RTSPCameraSource</strong> (IP CCTV streams).
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-slate-500 font-medium block">Detection Engine Interface:</span>
              <div className="flex items-center gap-2">
                <Cpu className="w-4 h-4 text-amber-400" />
                <span className="font-mono font-bold text-slate-200">DetectionEngine (Abstract)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Active implementation: <strong>MockDetectionEngine</strong>. Ready for <strong>YOLODetectionEngine</strong> (YOLOv8/v9).
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-slate-500 font-medium block">Database Layer:</span>
              <div className="flex items-center gap-2">
                <Database className="w-4 h-4 text-emerald-400" />
                <span className="font-mono font-bold text-slate-200">SQLAlchemy ORM</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Current driver: <strong>SQLite (lakeguard.db)</strong>. Extensible to PostgreSQL for production municipal deployment.
              </p>
            </div>

            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 space-y-1.5">
              <span className="text-slate-500 font-medium block">API Engine:</span>
              <div className="flex items-center gap-2">
                <Server className="w-4 h-4 text-indigo-400" />
                <span className="font-mono font-bold text-slate-200">FastAPI (Python)</span>
              </div>
              <p className="text-[11px] text-slate-400">
                Automatic Swagger docs at <code className="text-sky-400">/docs</code>. CORS enabled for Vite frontend.
              </p>
            </div>
          </div>
        </div>

        {/* SAVE BUTTON */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            className="px-5 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg transition-colors"
          >
            Save System Configurations
          </button>
        </div>
      </div>
    </div>
  );
};
