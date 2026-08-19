import React from 'react';
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  Layers,
  Info,
  X,
  Compass
} from 'lucide-react';

interface FirstVisitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenRoadmap: () => void;
}

export const FirstVisitModal: React.FC<FirstVisitModalProps> = ({
  isOpen,
  onClose,
  onOpenRoadmap
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-slate-900 border-2 border-sky-500/40 rounded-xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="bg-slate-950 px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/20 text-sky-400 border border-sky-500/30 flex items-center justify-center font-bold">
              <ShieldAlert className="w-5 h-5 text-sky-400" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-wide">
                LakeGuard — MVP Prototype Disclosure
              </h3>
              <p className="text-[11px] text-slate-400 font-medium">
                Important context for municipal & technical reviewers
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

        {/* Modal Scrollable Body */}
        <div className="p-6 overflow-y-auto space-y-5 text-xs text-slate-300 leading-relaxed">
          {/* Main Statement */}
          <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 text-slate-200">
            <p className="font-medium">
              <strong>LakeGuard</strong> is a prototype for AI-assisted monitoring, evidence capture, and municipal accountability around village lake dumping hotspots.
            </p>
          </div>

          {/* Grid: What is Implemented vs Current Limitation */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Currently Implemented */}
            <div className="bg-emerald-500/10 border border-emerald-500/20 rounded-lg p-3.5 space-y-2">
              <h4 className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                Currently Implemented
              </h4>
              <ul className="space-y-1.5 text-slate-300 text-[11px]">
                <li className="flex items-start gap-1.5">✓ Monitoring dashboard & analytics</li>
                <li className="flex items-start gap-1.5">✓ Incident management & evidence review</li>
                <li className="flex items-start gap-1.5">✓ Camera infrastructure interface</li>
                <li className="flex items-start gap-1.5">✓ Detection simulation for demonstration</li>
                <li className="flex items-start gap-1.5">✓ Admin / Authority action console</li>
              </ul>
            </div>

            {/* Current Limitation */}
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3.5 space-y-2">
              <h4 className="font-bold text-amber-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" />
                Current Limitation
              </h4>
              <p className="text-slate-300 text-[11px] leading-relaxed">
                <strong>Real CCTV and AI detection are not yet connected in this MVP.</strong> The target village currently has no CCTV camera infrastructure. The current system uses simulated detection and sample evidence snapshots to demonstrate the complete workflow.
              </p>
            </div>
          </div>

          {/* Future Integration Architecture */}
          <div className="bg-slate-950 p-3.5 rounded-lg border border-slate-800 space-y-1">
            <h4 className="font-bold text-sky-400 text-xs flex items-center gap-1.5">
              <Layers className="w-4 h-4" />
              Future Integration Architecture
            </h4>
            <p className="text-slate-400 text-[11px]">
              The architecture is designed to integrate directly with municipal IP CCTV / RTSP video streams and a production computer-vision detection engine (such as YOLO). Once cameras are installed, the simulated detection layer can be swapped with real feeds without altering the authority review workflow.
            </p>
          </div>

          {/* Ethical Safeguard Notice */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-800 text-[11px] text-amber-300 flex items-start gap-2">
            <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <p>
              <strong>Ethical AI Guardrail:</strong> AI-generated events are intended for authority review. LakeGuard does not automatically identify, accuse, or penalize individuals.
            </p>
          </div>
        </div>

        {/* Modal Footer Buttons */}
        <div className="bg-slate-950 px-6 py-4 border-t border-slate-800 flex items-center justify-between">
          <button
            onClick={() => {
              onClose();
              onOpenRoadmap();
            }}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
          >
            <Compass className="w-3.5 h-3.5 text-sky-400" />
            <span>View Technical Roadmap</span>
          </button>

          <button
            onClick={onClose}
            className="flex items-center gap-2 px-5 py-2 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow-lg transition-colors"
          >
            <span>Explore MVP</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
