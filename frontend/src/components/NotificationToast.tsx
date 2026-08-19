import React from 'react';
import { AlertTriangle, X, ArrowRight, ShieldAlert } from 'lucide-react';
import { Incident } from '../types';
import { useNavigate } from 'react-router-dom';

interface NotificationToastProps {
  incident: Incident | null;
  onClose: () => void;
}

export const NotificationToast: React.FC<NotificationToastProps> = ({ incident, onClose }) => {
  const navigate = useNavigate();

  if (!incident) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 max-w-md w-full bg-slate-900 border-2 border-rose-500/50 rounded-lg shadow-2xl p-4 text-slate-100 animate-slide-up">
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-rose-400 tracking-wide uppercase flex items-center gap-2">
              🚨 Suspected Dumping Detected
            </h4>
            <p className="text-xs text-slate-300 font-medium mt-0.5">
              Incident {incident.incident_id} created automatically
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-400 hover:text-white p-1 rounded-md hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <div className="mt-3 pt-3 border-t border-slate-800 grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-slate-500">Camera:</span>
          <p className="font-semibold text-slate-200">{incident.camera_id}</p>
        </div>
        <div>
          <span className="text-slate-500">Location:</span>
          <p className="font-semibold text-slate-200 truncate">{incident.location}</p>
        </div>
        <div>
          <span className="text-slate-500">AI Confidence:</span>
          <p className="font-semibold text-emerald-400">{(incident.confidence * 100).toFixed(0)}%</p>
        </div>
        <div>
          <span className="text-slate-500">Severity:</span>
          <p className="font-semibold text-rose-400">{incident.severity}</p>
        </div>
      </div>

      <div className="mt-3 flex justify-end gap-2">
        <button
          onClick={() => {
            onClose();
            navigate(`/incidents/${incident.incident_id}`);
          }}
          className="w-full flex items-center justify-center gap-2 px-3 py-1.5 rounded-md bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold shadow-md transition-colors"
        >
          Review Evidence & Take Action
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
