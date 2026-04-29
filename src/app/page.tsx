'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useElevatorStore } from '@/store/useElevatorStore';
import { VerticalMap } from '@/components/VerticalMap';
import { Kiosk } from '@/components/Kiosk';
import { ControlPanel } from '@/components/ControlPanel';
import { MetricsDashboard } from '@/components/MetricsDashboard';
import { EventFeed } from '@/components/EventFeed';
import { 
  Building2, 
  LayoutDashboard, 
  Activity, 
  History, 
  Wifi, 
  Signal
} from 'lucide-react';
import { clsx } from 'clsx';

export default function Home() {
  const { tick } = useElevatorStore();
  const [activeTab, setActiveTab] = useState<'DASHBOARD' | 'SYSTEM' | 'LOGS'>('DASHBOARD');
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    const interval = setInterval(() => {
      tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [tick]);

  if (!isMounted) return <div className="min-h-screen bg-black" />;

  return (
    <main className="min-h-screen bg-black text-white flex flex-col max-w-2xl mx-auto relative">
      {/* Header */}
      <header className="p-4 flex justify-between items-center bg-black/80 backdrop-blur-md border-b border-white/5 sticky top-0 z-50 max-w-2xl mx-auto w-full">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-cyan-400 rounded-lg">
            <Building2 className="text-black" size={18} />
          </div>
          <div>
            <h1 className="text-sm font-black tracking-tighter uppercase italic">
              Lift<span className="text-cyan-400">ForSure</span>
            </h1>
            <div className="flex items-center gap-1">
               <Signal size={8} className="text-cyan-400" />
               <span className="text-[8px] text-gray-500 font-bold uppercase tracking-widest">IoT BRAIN v2.4</span>
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10">
          <Wifi size={10} className="text-green-400 animate-pulse" />
          <span className="text-[9px] font-bold text-gray-400 uppercase">Live Feed</span>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="pb-32 p-4 space-y-4">
        <AnimatePresence mode="wait">
          {activeTab === 'DASHBOARD' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="space-y-4"
            >
              <MetricsDashboard />
              
              <div className="h-[400px] w-full relative">
                 <VerticalMap />
                 <div className="absolute top-2 right-2 px-2 py-1 bg-black/60 rounded text-[8px] font-black text-cyan-400 border border-cyan-400/20 backdrop-blur-sm">
                   REAL-TIME PHYSICS
                 </div>
              </div>

              <Kiosk />
            </motion.div>
          )}

          {activeTab === 'SYSTEM' && (
            <motion.div 
              key="system"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4 h-full flex flex-col"
            >
              <ControlPanel />
              <div className="flex-1 min-h-[300px]">
                <EventFeed />
              </div>
            </motion.div>
          )}

          {activeTab === 'LOGS' && (
            <motion.div 
              key="logs"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-4"
            >
              <div className="p-10 text-center glass-panel">
                <History size={48} className="mx-auto mb-4 text-gray-600" />
                <h3 className="font-bold text-lg mb-2">Historical Analytics</h3>
                <p className="text-xs text-gray-500">Persistent trip logs and performance heatmaps will be displayed here.</p>
              </div>
              <EventFeed />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-2xl mx-auto bg-black/80 backdrop-blur-xl border-t border-white/10 p-2 flex justify-around items-center z-50">
        <NavButton 
          active={activeTab === 'DASHBOARD'} 
          onClick={() => setActiveTab('DASHBOARD')}
          icon={<LayoutDashboard size={20} />}
          label="Dashboard"
        />
        <NavButton 
          active={activeTab === 'SYSTEM'} 
          onClick={() => setActiveTab('SYSTEM')}
          icon={<Activity size={20} />}
          label="Events"
        />
        <NavButton 
          active={activeTab === 'LOGS'} 
          onClick={() => setActiveTab('LOGS')}
          icon={<History size={20} />}
          label="History"
        />
      </nav>
    </main>
  );
}

function NavButton({ active, onClick, icon, label }: { active: boolean, onClick: () => void, icon: React.ReactNode, label: string }) {
  return (
    <button 
      onClick={onClick}
      className={clsx(
        "flex flex-col items-center gap-1 px-4 py-2 rounded-xl transition-all duration-300",
        active ? "text-cyan-400 scale-110" : "text-gray-500 hover:text-gray-300"
      )}
    >
      <div className={clsx(
        "transition-all duration-300",
        active && "drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
      )}>
        {icon}
      </div>
      <span className="text-[10px] font-black uppercase tracking-tighter">{label}</span>
      {active && (
        <motion.div 
          layoutId="nav-active"
          className="w-1 h-1 bg-cyan-400 rounded-full"
        />
      )}
    </button>
  );
}
