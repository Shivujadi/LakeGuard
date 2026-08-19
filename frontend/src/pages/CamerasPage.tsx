import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Camera as CameraIcon,
  Video,
  Power,
  MapPin,
  ShieldCheck,
  RefreshCw,
  Info
} from 'lucide-react';
import { api } from '../api/client';
import { Camera } from '../types';

export const CamerasPage: React.FC = () => {
  const navigate = useNavigate();
  const [cameras, setCameras] = useState<Camera[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<string | null>(null);

  useEffect(() => {
    loadCameras();
  }, []);

  const loadCameras = async () => {
    setLoading(true);
    try {
      const data = await api.getCameras();
      setCameras(data);
    } catch (err) {
      console.error('Error fetching cameras:', err);
    } finally {
      setLoading(false);
    }
  };

  const toggleMonitoring = async (camera: Camera) => {
    setUpdatingId(camera.camera_id);
    try {
      const updated = await api.updateCameraStatus(camera.camera_id, {
        monitoring_enabled: !camera.monitoring_enabled,
      });
      setCameras((prev) => prev.map((c) => (c.camera_id === camera.camera_id ? updated : c)));
    } catch (err) {
      console.error('Failed to toggle camera monitoring:', err);
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Subheader */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <CameraIcon className="w-5 h-5 text-sky-400" />
            CCTV Infrastructure & AI Monitoring Nodes
          </h3>
          <p className="text-xs text-slate-400">
            Registered village lake surveillance points and IP camera stream connectivity status.
          </p>
        </div>

        <button
          onClick={loadCameras}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Cameras</span>
        </button>
      </div>

      {/* DISCLOSURE CARD */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 flex items-center gap-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-amber-400 shrink-0" />
        <div>
          <strong className="font-bold text-amber-300 uppercase tracking-wider text-[11px] block">
            CAMERA SOURCE ABSTRACTION STATUS
          </strong>
          <p className="text-slate-400 text-[11px]">
            In this MVP, cameras display <strong>Simulated</strong> status with <strong>Demo Video</strong> sources. The architecture separates video ingestion (`CameraSource`), allowing direct connection to municipal IP CCTV / RTSP streams in production.
          </p>
        </div>
      </div>

      {/* CAMERA GRID */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-56 bg-slate-900 rounded-lg animate-pulse"></div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {cameras.map((cam) => {
            const isUpdating = updatingId === cam.camera_id;

            return (
              <div
                key={cam.camera_id}
                className="bg-slate-900/90 border border-slate-800 rounded-lg p-5 flex flex-col justify-between space-y-4 hover:border-slate-700 transition-colors shadow-lg"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-extrabold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded border border-sky-500/20">
                      {cam.camera_id}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                      Simulated
                    </span>
                  </div>

                  <h4 className="text-sm font-bold text-white mt-3">{cam.name}</h4>

                  <p className="text-xs text-slate-400 flex items-start gap-1.5 mt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-500 shrink-0 mt-0.5" />
                    <span>{cam.location}</span>
                  </p>
                </div>

                <div className="space-y-2.5 pt-3 border-t border-slate-800 text-xs">
                  <div className="flex items-center justify-between text-slate-400">
                    <span>Source:</span>
                    <span className="font-semibold text-amber-400">Demo Video</span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400">
                    <span>AI Monitoring:</span>
                    <span className="font-semibold text-sky-400 flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" />
                      {cam.monitoring_enabled ? 'Simulation Mode' : 'Disabled'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-slate-400">
                    <span>Last Active:</span>
                    <span className="font-mono text-slate-300">
                      {new Date(cam.last_seen).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      onClick={() => navigate(`/monitoring?camera=${cam.camera_id}`)}
                      className="w-full flex items-center justify-center gap-1.5 py-2 rounded bg-slate-800 hover:bg-slate-700 text-white font-semibold text-xs transition-colors"
                    >
                      <Video className="w-3.5 h-3.5 text-sky-400" />
                      <span>View Stream</span>
                    </button>

                    <button
                      onClick={() => toggleMonitoring(cam)}
                      disabled={isUpdating}
                      className={`w-full flex items-center justify-center gap-1.5 py-2 rounded font-semibold text-xs transition-colors ${
                        cam.monitoring_enabled
                          ? 'bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30'
                          : 'bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                      <span>{cam.monitoring_enabled ? 'Disable' : 'Enable'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
