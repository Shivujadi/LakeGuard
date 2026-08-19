import React from 'react';
import { Camera } from '../types';
import { MapPin, ShieldAlert, Radio } from 'lucide-react';

interface MapViewProps {
  cameras: Camera[];
  onSelectCamera?: (cameraId: string) => void;
}

export const MapView: React.FC<MapViewProps> = ({ cameras, onSelectCamera }) => {
  // Map relative position mappings for demo lake diagram
  const getPos = (id: string) => {
    switch (id) {
      case 'LAKE-NORTH-01': return { x: '50%', y: '18%', color: 'border-rose-500 bg-rose-500/20 text-rose-400' };
      case 'LAKE-EAST-01': return { x: '82%', y: '50%', color: 'border-amber-500 bg-amber-500/20 text-amber-400' };
      case 'LAKE-SOUTH-01': return { x: '50%', y: '82%', color: 'border-sky-500 bg-sky-500/20 text-sky-400' };
      case 'LAKE-WEST-01': return { x: '18%', y: '50%', color: 'border-slate-500 bg-slate-500/20 text-slate-400' };
      default: return { x: '50%', y: '50%', color: 'border-sky-500 bg-sky-500/20 text-sky-400' };
    }
  };

  return (
    <div className="relative w-full h-[320px] bg-slate-950 border border-slate-800 rounded-lg overflow-hidden flex flex-col justify-between p-4">
      {/* Background SVG Lake Shoreline & Hotspot Zones */}
      <svg className="absolute inset-0 w-full h-full opacity-40 pointer-events-none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="lakeGrad" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#0284c7" stopOpacity="0.5" />
            <stop offset="70%" stopColor="#0369a1" stopOpacity="0.2" />
            <stop offset="100%" stopColor="#090d16" stopOpacity="0.8" />
          </radialGradient>
          <pattern id="grid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M 30 0 L 0 0 0 30" fill="none" stroke="#1e293b" strokeWidth="0.8" />
          </pattern>
        </defs>

        <rect width="100%" height="100%" fill="url(#grid)" />

        {/* Lake Body Contour */}
        <path
          d="M 120 160 C 220 80, 480 90, 680 150 C 740 240, 660 300, 520 310 C 320 320, 100 280, 120 160 Z"
          fill="url(#lakeGrad)"
          stroke="#38bdf8"
          strokeWidth="2"
        />

        {/* Hotspot Alert Area at North Boundary */}
        <circle cx="50%" cy="20%" r="45" fill="#ef4444" fillOpacity="0.15" stroke="#ef4444" strokeDasharray="4 4" />
      </svg>

      {/* Header Overlay */}
      <div className="relative z-10 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg text-xs font-semibold">
          <MapPin className="w-3.5 h-3.5 text-sky-400" />
          <span>Village Lake Monitoring Map</span>
        </div>
        <span className="text-[10px] text-slate-400 bg-slate-900/80 px-2 py-1 rounded border border-slate-800">
          Geospatial CCTV Positioning
        </span>
      </div>

      {/* Lake Title Overlay */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-center pointer-events-none">
        <span className="text-xs font-bold tracking-widest text-sky-400/80 uppercase block">
          CENTRAL VILLAGE LAKE
        </span>
        <span className="text-[10px] text-slate-500 font-medium">Protected Water Zone</span>
      </div>

      {/* Interactive Camera Pin Markers */}
      <div className="absolute inset-0 z-20 pointer-events-auto">
        {cameras.map((cam) => {
          const pos = getPos(cam.camera_id);
          const isOnline = cam.status === 'Online';
          return (
            <button
              key={cam.camera_id}
              onClick={() => onSelectCamera && onSelectCamera(cam.camera_id)}
              style={{ left: pos.x, top: pos.y }}
              className="absolute -translate-x-1/2 -translate-y-1/2 group focus:outline-none"
            >
              <div className="relative flex flex-col items-center">
                {/* Ping animation for active camera */}
                {isOnline && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-emerald-400 rounded-full animate-ping"></span>
                )}
                <div className={`p-2 rounded-full border-2 bg-slate-900 shadow-xl transition-transform group-hover:scale-110 ${pos.color}`}>
                  <Radio className="w-4 h-4" />
                </div>
                <div className="mt-1 px-2 py-0.5 rounded bg-slate-900/90 border border-slate-800 text-[10px] font-bold text-slate-200 shadow whitespace-nowrap">
                  {cam.camera_id}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Map Legend */}
      <div className="relative z-10 flex items-center gap-4 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg text-[11px] text-slate-400 self-start">
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
          <span>Online Feed</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-rose-500"></span>
          <span>High Risk Hotspot</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="w-2 h-2 rounded-full bg-slate-500"></span>
          <span>Offline Feed</span>
        </div>
      </div>
    </div>
  );
};
