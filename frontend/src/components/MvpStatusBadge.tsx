import React from 'react';
import { Info, Sparkles } from 'lucide-react';

interface MvpStatusBadgeProps {
  onOpenDisclosure: () => void;
  onOpenRoadmap: () => void;
}

export const MvpStatusBadge: React.FC<MvpStatusBadgeProps> = ({
  onOpenDisclosure,
  onOpenRoadmap
}) => {
  return (
    <div className="flex items-center gap-2">
      {/* Permanent MVP / Simulation Mode Pill */}
      <button
        onClick={onOpenDisclosure}
        className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-500/10 hover:bg-amber-500/20 text-amber-400 border border-amber-500/30 text-[11px] font-bold transition-colors cursor-pointer"
        title="Click to view MVP prototype disclosure & implementation status"
      >
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
        <span>MVP / SIMULATION MODE</span>
      </button>

      {/* Info Icon Button */}
      <button
        onClick={onOpenRoadmap}
        className="p-1.5 rounded-md bg-slate-800 hover:bg-slate-700 text-slate-300 transition-colors cursor-pointer"
        title="About LakeGuard & Technical Roadmap"
      >
        <Info className="w-4 h-4 text-sky-400" />
      </button>
    </div>
  );
};
