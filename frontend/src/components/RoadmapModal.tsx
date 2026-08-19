import React from 'react';
import { X, Layers, ArrowDown, CheckCircle2, AlertTriangle, Cpu, Radio, ShieldCheck } from 'lucide-react';

interface RoadmapModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RoadmapModal: React.FC<RoadmapModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border-2 border-indigo-500/40 rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 flex items-center justify-center font-bold">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                LakeGuard — Architecture & Future Deployment Pipeline
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Comparison of Current MVP vs. Future Production CCTV Deployment
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-300">
          {/* FLOWCHART COMPARISON */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CURRENT MVP PIPELINE */}
            <div className="bg-slate-950 p-4 rounded-lg border border-amber-500/30 space-y-3">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-2">
                CURRENT MVP PIPELINE (SIMULATED)
              </h4>
              <div className="space-y-2 text-[11px] font-mono">
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-center text-slate-300">
                  Sample / Simulated CCTV Footage
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-amber-500/10 rounded border border-amber-500/30 text-center text-amber-300 font-semibold">
                  Simulation Detection Service
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-center text-slate-300">
                  FastAPI Incident Repository
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-sky-500/10 rounded border border-sky-500/30 text-center text-sky-300 font-semibold">
                  Authority Action Console
                </div>
              </div>
            </div>

            {/* FUTURE PRODUCTION PIPELINE */}
            <div className="bg-slate-950 p-4 rounded-lg border border-emerald-500/30 space-y-3">
              <h4 className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] border-b border-slate-800 pb-2">
                FUTURE PRODUCTION PIPELINE (REAL DEPLOYMENT)
              </h4>
              <div className="space-y-2 text-[11px] font-mono">
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-center text-emerald-400 font-bold">
                  Municipal IP CCTV Cameras (RTSP)
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-emerald-500/10 rounded border border-emerald-500/30 text-center text-emerald-300 font-semibold">
                  YOLOv8 / OpenCV Computer Vision
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-slate-900 rounded border border-slate-800 text-center text-slate-300">
                  FastAPI + PostgreSQL DB
                </div>
                <ArrowDown className="w-3.5 h-3.5 text-slate-500 mx-auto" />
                <div className="p-2 bg-sky-500/10 rounded border border-sky-500/30 text-center text-sky-300 font-semibold">
                  Municipal Authority Console
                </div>
              </div>
            </div>
          </div>

          {/* PROJECT STATUS BREAKDOWN TABLE */}
          <div className="bg-slate-950 rounded-lg border border-slate-800 overflow-hidden">
            <div className="p-3 bg-slate-900 border-b border-slate-800 font-bold text-xs text-white">
              Detailed Feature Implementation Status
            </div>
            <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-[11px]">
              <div>
                <span className="font-bold text-emerald-400 block border-b border-slate-800 pb-1 mb-2">
                  ● Implemented (Ready)
                </span>
                <ul className="space-y-1 text-slate-300">
                  <li>• Dashboard & Analytics UI</li>
                  <li>• Incident Management System</li>
                  <li>• Evidence Review Workflow</li>
                  <li>• Authority Action Console</li>
                  <li>• Camera Infrastructure UI</li>
                  <li>• Detection Simulation API</li>
                  <li>• REST API Backend</li>
                </ul>
              </div>

              <div>
                <span className="font-bold text-amber-400 block border-b border-slate-800 pb-1 mb-2">
                  ○ Currently Simulated
                </span>
                <ul className="space-y-1 text-slate-300">
                  <li>• CCTV Video Feeds</li>
                  <li>• AI Detection Telemetry</li>
                  <li>• Real-Time Event Triggers</li>
                  <li>• Evidence Snapshots</li>
                </ul>
              </div>

              <div>
                <span className="font-bold text-sky-400 block border-b border-slate-800 pb-1 mb-2">
                  🚀 Future Integration
                </span>
                <ul className="space-y-1 text-slate-300">
                  <li>• Physical IP CCTV Installation</li>
                  <li>• RTSP Stream Ingestion</li>
                  <li>• Production YOLO Model</li>
                  <li>• SMS / Email Authority Alerts</li>
                  <li>• PostgreSQL Database Driver</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow transition-colors"
          >
            Close Roadmap
          </button>
        </div>
      </div>
    </div>
  );
};
