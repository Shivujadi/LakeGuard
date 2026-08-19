import React, { useEffect, useState, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Radio,
  Play,
  Pause,
  AlertTriangle,
  ShieldCheck,
  RefreshCw,
  Camera as CameraIcon,
  Layers,
  ArrowRight,
  Info
} from 'lucide-react';
import { api } from '../api/client';
import { Camera, Incident } from '../types';

export const LiveMonitoringPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const selectedCamParam = searchParams.get('camera') || 'LAKE-NORTH-01';

  const [cameras, setCameras] = useState<Camera[]>([]);
  const [activeCamId, setActiveCamId] = useState<string>(selectedCamParam);
  const [isPlaying, setIsPlaying] = useState(true);
  const [showOverlays, setShowOverlays] = useState(true);
  const [simulating, setSimulating] = useState(false);
  const [lastIncident, setLastIncident] = useState<Incident | null>(null);
  const [alertBanner, setAlertBanner] = useState<string | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    loadCameras();
  }, []);

  const loadCameras = async () => {
    try {
      const data = await api.getCameras();
      setCameras(data);
    } catch (err) {
      console.error('Error loading cameras:', err);
    }
  };

  const currentCam = cameras.find((c) => c.camera_id === activeCamId) || {
    camera_id: activeCamId,
    name: 'North Boundary Camera 01',
    location: 'North Lake Boundary (Near Hair Shop Cluster)',
    status: 'Online',
    monitoring_enabled: true
  };

  // Canvas Simulated Video Frame & Bounding Box Animation Loop
  useEffect(() => {
    let animFrame: number;
    let tick = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const width = canvas.width;
      const height = canvas.height;

      // Dark slate CCTV background
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, width, height);

      // Grid pattern
      ctx.strokeStyle = '#1e293b';
      ctx.lineWidth = 1;
      for (let x = 0; x < width; x += 60) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, height);
        ctx.stroke();
      }
      for (let y = 0; y < height; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(width, y);
        ctx.stroke();
      }

      // Lake Water Simulation
      ctx.fillStyle = '#0c4a6e';
      ctx.beginPath();
      ctx.moveTo(0, height * 0.55);
      ctx.bezierCurveTo(width * 0.3, height * 0.5, width * 0.7, height * 0.65, width, height * 0.55);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      // Shoreline boundary
      ctx.strokeStyle = '#0284c7';
      ctx.lineWidth = 3;
      ctx.stroke();

      if (showOverlays && isPlaying) {
        tick += 0.03;
        const dx = Math.sin(tick) * 15;

        // 1. Restricted Zone Box (Amber)
        ctx.strokeStyle = '#f59e0b';
        ctx.lineWidth = 2;
        ctx.setLineDash([6, 6]);
        ctx.strokeRect(100, 80, width - 200, height - 160);
        ctx.setLineDash([]);
        ctx.fillStyle = '#f59e0b';
        ctx.font = '11px sans-serif';
        ctx.fillText('RESTRICTED DUMPING ZONE [ZONE A]', 110, 98);

        // 2. Person Box (Blue)
        const pX = 220 + dx;
        const pY = 140;
        ctx.strokeStyle = '#3b82f6';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(pX, pY, 90, 160);
        ctx.fillStyle = '#3b82f6';
        ctx.fillRect(pX, pY - 20, 140, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Person Detected (94%)', pX + 5, pY - 6);

        // 3. Discarded Waste Box (Red/Amber)
        const wX = pX + 95;
        const wY = pY + 100;
        ctx.strokeStyle = '#ef4444';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(wX, wY, 70, 55);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(wX, wY - 20, 150, 20);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 11px sans-serif';
        ctx.fillText('Waste Object (91%)', wX + 5, wY - 6);
      }

      // Top Overlay Header inside Feed
      ctx.fillStyle = 'rgba(2, 6, 23, 0.85)';
      ctx.fillRect(0, 0, width, 36);
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 12px monospace';
      ctx.fillText(`● REC [${currentCam.camera_id}] - ${currentCam.location}`, 15, 22);

      const now = new Date();
      ctx.fillStyle = '#94a3b8';
      ctx.font = '12px monospace';
      ctx.fillText(now.toISOString().replace('T', ' ').substring(0, 19), width - 210, 22);

      if (isPlaying) {
        animFrame = requestAnimationFrame(render);
      }
    };

    render();

    return () => {
      if (animFrame) cancelAnimationFrame(animFrame);
    };
  }, [isPlaying, showOverlays, currentCam]);

  const triggerSimulation = async () => {
    setSimulating(true);
    setAlertBanner(null);
    try {
      const res = await api.simulateDetection(activeCamId, 0.94);
      setLastIncident(res.incident);
      setAlertBanner(`Demo Detection Triggered: A simulated suspected dumping event has been generated for ${currentCam.location}. In a real deployment, this event would be generated automatically by the AI detection engine from a connected CCTV feed.`);
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Subheader */}
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div>
          <h3 className="text-lg font-bold text-white tracking-tight flex items-center gap-2">
            <Radio className="w-5 h-5 text-amber-500 animate-pulse" />
            Simulated CCTV Feed & Monitoring Preview
          </h3>
          <p className="text-xs text-slate-400">
            Preview of restricted lake dumping zone AI analysis using demo video feeds.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs bg-amber-500/10 text-amber-400 px-3 py-1.5 rounded-lg border border-amber-500/20 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
            DEMO FEED / SIMULATED MODE
          </span>
        </div>
      </div>

      {/* SECTION 4: CLEAR TOP EXPLANATION BANNER */}
      <div className="bg-slate-900 border border-slate-800 rounded-lg p-3.5 flex items-center gap-3 text-xs text-slate-300">
        <Info className="w-5 h-5 text-sky-400 shrink-0" />
        <div>
          <strong className="font-bold text-sky-300 uppercase tracking-wider text-[11px] block">
            SIMULATED CCTV FEED DISCLOSURE
          </strong>
          <p className="text-slate-400 text-[11px]">
            Demo video / simulated camera source. Real municipal CCTV integration is planned for future deployment once village camera infrastructure is installed.
          </p>
        </div>
      </div>

      {/* ALERT BANNER IF TRIGGERED */}
      {alertBanner && (
        <div className="bg-rose-500/20 border-2 border-rose-500 text-rose-200 p-4 rounded-lg flex items-center justify-between animate-bounce shadow-xl">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider">🚨 Demo Detection Triggered</h4>
              <p className="text-xs text-rose-300 max-w-2xl leading-relaxed">
                {alertBanner}
              </p>
            </div>
          </div>
          {lastIncident && (
            <button
              onClick={() => navigate(`/incidents/${lastIncident.incident_id}`)}
              className="flex items-center gap-2 px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded font-bold text-xs shadow transition-colors shrink-0"
            >
              Review Evidence
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      )}

      {/* MAIN MONITORING GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* LEFT CAMERA LIST */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
              <CameraIcon className="w-4 h-4 text-sky-400" />
              Camera Feeds
            </h4>
            <span className="text-[10px] text-amber-400 font-bold bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
              SIMULATED
            </span>
          </div>

          <div className="space-y-2">
            {cameras.map((cam) => {
              const isSelected = cam.camera_id === activeCamId;

              return (
                <button
                  key={cam.camera_id}
                  onClick={() => setActiveCamId(cam.camera_id)}
                  className={`w-full text-left p-3 rounded-lg border transition-all ${
                    isSelected
                      ? 'bg-sky-600/15 border-sky-500/50 text-white shadow-md'
                      : 'bg-slate-950/60 border-slate-800/80 text-slate-400 hover:bg-slate-800/40 hover:text-slate-200'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-sky-400">{cam.camera_id}</span>
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                  </div>
                  <p className="text-xs font-semibold text-slate-200 mt-1 truncate">{cam.name}</p>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5">{cam.location}</p>
                </button>
              );
            })}
          </div>
        </div>

        {/* CENTER CANVASCCTV PLAYER & RIGHT TELEMETRY */}
        <div className="lg:col-span-3 grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* CCTV VIDEO CONTAINER */}
          <div className="lg:col-span-2 space-y-3">
            <div className="relative bg-slate-950 border-2 border-slate-800 rounded-lg overflow-hidden shadow-2xl">
              {/* SIMULATED CCTV FEED WATERMARK BADGE */}
              <div className="absolute top-12 left-3 z-30 bg-amber-500/20 border border-amber-500/40 text-amber-300 text-[10px] font-bold px-2 py-0.5 rounded flex items-center gap-1 backdrop-blur">
                <Radio className="w-3 h-3 text-amber-400 animate-pulse" />
                <span>SIMULATED CCTV FEED (MVP DEMO)</span>
              </div>

              {/* CANVAS FEED */}
              <canvas
                ref={canvasRef}
                width={640}
                height={380}
                className="w-full h-auto block"
              />

              {/* VIDEO CONTROLS BAR */}
              <div className="p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs text-slate-300">
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setIsPlaying(!isPlaying)}
                    className="p-1.5 rounded bg-slate-800 hover:bg-slate-700 text-white transition-colors"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    onClick={() => setShowOverlays(!showOverlays)}
                    className={`flex items-center gap-1 px-2.5 py-1 rounded text-xs font-medium transition-colors ${
                      showOverlays ? 'bg-sky-600/20 text-sky-400 border border-sky-500/30' : 'bg-slate-800 text-slate-400'
                    }`}
                  >
                    <Layers className="w-3.5 h-3.5" />
                    <span>AI Overlays</span>
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-[11px] text-slate-400 font-mono">1080p Simulated</span>
                  <button
                    onClick={triggerSimulation}
                    disabled={simulating}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs shadow transition-all active:scale-95 cursor-pointer"
                  >
                    {simulating ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" />
                    )}
                    <span>Simulate Dumping Event</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT TELEMETRY PANEL */}
          <div className="bg-slate-900/90 border border-slate-800 rounded-lg p-4 flex flex-col justify-between space-y-4">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-800 pb-2 mb-3">
                Simulated AI Detection Telemetry
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <span className="text-slate-500 font-medium">Camera ID:</span>
                  <p className="font-mono font-bold text-sky-400">{currentCam.camera_id}</p>
                </div>

                <div>
                  <span className="text-slate-500 font-medium">Location:</span>
                  <p className="font-semibold text-slate-200">{currentCam.location}</p>
                </div>

                <div>
                  <span className="text-slate-500 font-medium">Feed Source:</span>
                  <p className="font-semibold text-amber-400 flex items-center gap-1.5 mt-0.5">
                    <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                    Simulated Demo Stream
                  </p>
                </div>

                <div>
                  <span className="text-slate-500 font-medium">AI Monitoring Engine:</span>
                  <p className="font-semibold text-sky-400 flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-4 h-4 text-sky-400" />
                    Simulation Engine Active
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-2">
                  <div className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-slate-400">Person Detected:</span>
                    <span className="font-bold text-sky-400">Yes (94%)</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-slate-400">Waste / Object:</span>
                    <span className="font-bold text-rose-400">Yes (91%)</span>
                  </div>
                  <div className="flex justify-between items-center bg-slate-950 p-2 rounded border border-slate-800">
                    <span className="text-slate-400">Restricted Zone:</span>
                    <span className="font-bold text-amber-400">Zone A Violation</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-slate-400 space-y-1">
              <strong className="text-slate-300 font-semibold block">Ethical Safety Notice:</strong>
              <p>
                AI flags telemetry events only. No facial recognition or automatic identity matching is performed. Final enforcement decisions rest with municipal officers.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
