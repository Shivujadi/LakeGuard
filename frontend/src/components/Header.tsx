import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Play, RefreshCw, UserCheck } from 'lucide-react';
import { api } from '../api/client';
import { Incident } from '../types';
import { MvpStatusBadge } from './MvpStatusBadge';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onSimulationTriggered?: (incident: Incident) => void;
  onOpenDisclosure: () => void;
  onOpenRoadmap: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  title,
  subtitle,
  onSimulationTriggered,
  onOpenDisclosure,
  onOpenRoadmap
}) => {
  const navigate = useNavigate();
  const [simulating, setSimulating] = useState(false);

  const handleSimulate = async () => {
    setSimulating(true);
    try {
      const cameras = ['LAKE-NORTH-01', 'LAKE-EAST-01', 'LAKE-SOUTH-01'];
      const chosenCam = cameras[Math.floor(Math.random() * cameras.length)];
      const res = await api.simulateDetection(chosenCam, 0.91 + Math.random() * 0.07);
      if (onSimulationTriggered) {
        onSimulationTriggered(res.incident);
      }
    } catch (err) {
      console.error('Simulation error:', err);
    } finally {
      setSimulating(false);
    }
  };

  return (
    <header className="bg-slate-900 border-b border-slate-800 px-6 py-3.5 flex items-center justify-between sticky top-0 z-40">
      <div>
        <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
          {title}
        </h2>
        {subtitle && (
          <p className="text-xs text-slate-400 font-medium mt-0.5">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3">
        {/* PERMANENT MVP STATUS BADGE & INFO BUTTON */}
        <MvpStatusBadge
          onOpenDisclosure={onOpenDisclosure}
          onOpenRoadmap={onOpenRoadmap}
        />

        {/* DEMO / SIMULATION TRIGGER BUTTON */}
        <button
          onClick={handleSimulate}
          disabled={simulating}
          className="flex items-center gap-2 px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold text-xs shadow-lg shadow-rose-950/40 border border-rose-400/30 transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
          title="Demo Mode: Simulates instant CCTV AI detection & creates an incident"
        >
          {simulating ? (
            <>
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
              <span>Simulating...</span>
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>Simulate Detection</span>
            </>
          )}
        </button>

        {/* CLICKABLE ADMIN OFFICER IDENTITY BADGE */}
        <button
          onClick={() => navigate('/admin')}
          className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs transition-colors cursor-pointer"
          title="Click to open Municipal Authority Console"
        >
          <div className="w-6 h-6 rounded-full bg-sky-600/20 text-sky-400 flex items-center justify-center font-bold">
            <UserCheck className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <span className="font-semibold text-slate-200 block leading-tight">Admin Officer</span>
            <span className="text-[10px] text-amber-400 font-bold block leading-tight">Demo Authority</span>
          </div>
        </button>
      </div>
    </header>
  );
};
