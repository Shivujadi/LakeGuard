import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Video,
  FileWarning,
  Camera,
  BarChart3,
  Settings,
  ShieldCheck,
  Radio,
  UserCheck
} from 'lucide-react';

export const Sidebar: React.FC = () => {
  const navItems = [
    { to: '/', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/monitoring', label: 'Live Monitoring', icon: Video, badge: 'Live' },
    { to: '/incidents', label: 'Incidents', icon: FileWarning },
    { to: '/cameras', label: 'Cameras', icon: Camera },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/admin', label: 'Authority Console', icon: UserCheck, badge: 'Admin' },
    { to: '/settings', label: 'Settings', icon: Settings },
  ];

  return (
    <aside className="w-64 bg-slate-900 border-r border-slate-800 flex flex-col justify-between shrink-0 min-h-screen">
      <div>
        {/* Brand Header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-sky-600/20 border border-sky-500/30 flex items-center justify-center text-sky-400">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide flex items-center gap-1.5">
              LakeGuard
            </h1>
            <p className="text-[10px] text-slate-400 font-medium leading-tight">
              Lake Protection & Dumping Watch
            </p>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="p-3 space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center justify-between px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-600/15 text-sky-400 border border-sky-500/30 font-semibold'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/60'
                  }`
                }
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </div>
                {item.badge && (
                  <span className={`flex items-center gap-1 text-[10px] px-1.5 py-0.5 rounded font-bold ${
                    item.badge === 'Live'
                      ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                      : 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                  }`}>
                    {item.badge === 'Live' && <Radio className="w-2.5 h-2.5 animate-pulse" />}
                    {item.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Municipal Footer Metadata */}
      <div className="p-4 border-t border-slate-800 bg-slate-950/40">
        <div className="flex items-center gap-2 mb-1.5">
          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
          <span className="text-xs font-semibold text-amber-400 uppercase tracking-wider">
            MVP Simulation Mode
          </span>
        </div>
        <p className="text-[11px] text-slate-400 leading-tight">
          Authorized Municipal Monitoring Platform
        </p>
        <div className="mt-2 text-[10px] text-slate-400 border-t border-slate-800/80 pt-2">
          LakeGuard MVP • Simulation Mode • Demo Data
        </div>
      </div>
    </aside>
  );
};
