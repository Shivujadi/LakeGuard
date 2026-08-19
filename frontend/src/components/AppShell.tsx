import React, { useState, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { NotificationToast } from './NotificationToast';
import { FirstVisitModal } from './FirstVisitModal';
import { RoadmapModal } from './RoadmapModal';
import { Incident } from '../types';

export const AppShell: React.FC = () => {
  const location = useLocation();
  const [activeToastIncident, setActiveToastIncident] = useState<Incident | null>(null);

  // Modal States
  const [isDisclosureOpen, setIsDisclosureOpen] = useState(false);
  const [isRoadmapOpen, setIsRoadmapOpen] = useState(false);

  useEffect(() => {
    // Show disclosure modal automatically on first visit
    const visited = localStorage.getItem('lakeguard_mvp_visited');
    if (!visited) {
      setIsDisclosureOpen(true);
      localStorage.setItem('lakeguard_mvp_visited', 'true');
    }
  }, []);

  // Map route path to professional page title
  const getPageTitle = (path: string) => {
    if (path === '/') return { title: 'Lake Monitoring Dashboard', subtitle: 'Real-time overview of dumping incidents, cameras and enforcement activity.' };
    if (path.startsWith('/monitoring')) return { title: 'Live Video Feed Monitoring', subtitle: 'Simulated IP CCTV feeds & restricted lake dumping zone AI analysis.' };
    if (path.startsWith('/incidents/')) return { title: 'Incident Evidence & Verification', subtitle: 'Municipal authority evidence review and action workflow.' };
    if (path.startsWith('/incidents')) return { title: 'Incident Management Repository', subtitle: 'Search, filter, and review suspected illegal dumping incidents.' };
    if (path.startsWith('/cameras')) return { title: 'CCTV Camera Infrastructure', subtitle: 'Surveillance nodes, stream connectivity and AI monitoring status.' };
    if (path.startsWith('/analytics')) return { title: 'Lake Protection Analytics', subtitle: 'Hotspot ranking, waste categorization, and enforcement performance.' };
    if (path.startsWith('/admin')) return { title: 'Municipal Authority Action Console', subtitle: 'Official evidence review queue, verification decisions, and enforcement logs.' };
    if (path.startsWith('/settings')) return { title: 'System & Architecture Settings', subtitle: 'CCTV simulation controls, detection thresholds, and API configurations.' };
    return { title: 'LakeGuard Platform', subtitle: 'Lake Protection & Dumping Watch' };
  };

  const pageInfo = getPageTitle(location.pathname);

  return (
    <div className="flex h-screen bg-slate-950 text-slate-100 overflow-hidden font-sans">
      {/* Sidebar Navigation */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        <Header
          title={pageInfo.title}
          subtitle={pageInfo.subtitle}
          onSimulationTriggered={(incident) => setActiveToastIncident(incident)}
          onOpenDisclosure={() => setIsDisclosureOpen(true)}
          onOpenRoadmap={() => setIsRoadmapOpen(true)}
        />

        <main className="flex-1 pb-12">
          <Outlet context={{ onSimulationTriggered: (inc: Incident) => setActiveToastIncident(inc) }} />
        </main>
      </div>

      {/* Real-time Incident Detection Toast Banner */}
      <NotificationToast
        incident={activeToastIncident}
        onClose={() => setActiveToastIncident(null)}
      />

      {/* First Visit MVP Disclosure Modal */}
      <FirstVisitModal
        isOpen={isDisclosureOpen}
        onClose={() => setIsDisclosureOpen(false)}
        onOpenRoadmap={() => setIsRoadmapOpen(true)}
      />

      {/* Technical Roadmap Modal */}
      <RoadmapModal
        isOpen={isRoadmapOpen}
        onClose={() => setIsRoadmapOpen(false)}
      />
    </div>
  );
};
