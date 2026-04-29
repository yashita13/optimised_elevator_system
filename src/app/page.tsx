'use client';

import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { useElevatorStore } from '@/store/useElevatorStore';
import { VerticalMap } from '@/components/VerticalMap';
import { Kiosk } from '@/components/Kiosk';
import { ControlPanel } from '@/components/ControlPanel';
import { MetricsDashboard } from '@/components/MetricsDashboard';
import { Building2, Settings, Users, Monitor } from 'lucide-react';

export default function Home() {
  const { tick, initialize } = useElevatorStore();

  useEffect(() => {
    initialize();
    const interval = setInterval(() => {
      tick();
    }, 1000); // 1 tick per second (1 floor/sec speed mock)
    return () => clearInterval(interval);
  }, [tick, initialize]);

  return (
    <main className="min-h-screen bg-black text-white p-6 overflow-hidden flex flex-col gap-6">
      {/* Header */}
      <header className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-cyan-500 rounded-lg shadow-[0_0_15px_rgba(6,182,212,0.5)]">
            <Building2 className="text-black" size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-black tracking-tighter uppercase italic">
              Lift<span className="text-cyan-400">ForSure</span>
            </h1>
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">
              Vertical Metro Systems &bull; 100 Stories &bull; IoT Enabled
            </p>
          </div>
        </div>
        
        <div className="flex gap-4">
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-white/10 transition-all">
            <Users size={14} /> Resident Dashboard
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-white/10 transition-all">
            <Monitor size={14} /> System Logs
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs hover:bg-white/10 transition-all">
            <Settings size={14} />
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="flex-1 grid grid-cols-12 gap-6 min-h-0">
        {/* Left: Kiosk & Control */}
        <div className="col-span-3 flex flex-col gap-6 overflow-hidden">
          <div className="flex-1 overflow-hidden">
             <Kiosk />
          </div>
          <ControlPanel />
        </div>

        {/* Center: Vertical Map */}
        <div className="col-span-6 flex flex-col gap-6 overflow-hidden">
          <MetricsDashboard />
          <div className="flex-1 relative">
            <VerticalMap />
            {/* Overlay for Speed Indicator */}
            <div className="absolute top-4 right-4 bg-black/60 border border-cyan-500/30 rounded px-3 py-1 text-[10px] font-bold text-cyan-400 z-30">
               SPEED: 12m/s
            </div>
          </div>
        </div>

        {/* Right: Live Feed & Info */}
        <div className="col-span-3 flex flex-col gap-6">
          <div className="flex-1 glass-panel p-6 space-y-4">
            <h3 className="font-bold flex items-center gap-2 border-b border-white/10 pb-2">
              <Users size={16} className="text-cyan-400" />
              Building Context
            </h3>
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-white/5 rounded border border-white/10">
                <div className="text-gray-500 mb-1">OCCUPANCY</div>
                <div className="text-lg font-bold">1,402 Residents</div>
              </div>
              <div className="p-3 bg-white/5 rounded border border-white/10">
                <div className="text-gray-500 mb-1">CURRENT TRAFFIC</div>
                <div className="text-lg font-bold text-yellow-400">MODERATE</div>
              </div>
              <div className="p-3 bg-white/5 rounded border border-white/10">
                <div className="text-gray-500 mb-1">SHAFT HEALTH</div>
                <div className="text-lg font-bold text-green-400">OPTIMAL</div>
              </div>
              
              <div className="pt-4">
                <h4 className="text-gray-400 font-bold mb-2 uppercase text-[10px]">Active Tech</h4>
                <div className="space-y-2">
                  <div className="flex justify-between items-center p-2 bg-cyan-500/5 rounded">
                    <span>Double-Deck</span>
                    <span className="text-[10px] bg-cyan-500/20 text-cyan-400 px-2 rounded">Active</span>
                  </div>
                  <div className="flex justify-between items-center p-2 bg-purple-500/5 rounded">
                    <span>TWIN System</span>
                    <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 rounded">Active</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="h-32 glass-panel p-4 flex flex-col justify-center items-center gap-2 border border-cyan-500/20 glow-primary">
            <div className="text-[10px] text-gray-500 font-bold tracking-widest uppercase">IoT Connectivity</div>
            <div className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((i) => (
                <div key={i} className="w-1.5 h-6 bg-cyan-500/20 rounded-full overflow-hidden">
                  <motion.div 
                    animate={{ height: ['20%', '80%', '40%', '100%', '30%'] }}
                    transition={{ repeat: Infinity, duration: 1, delay: i * 0.1 }}
                    className="w-full bg-cyan-400"
                  />
                </div>
              ))}
            </div>
            <div className="text-[10px] font-bold text-cyan-400">LATENCY: 4ms</div>
          </div>
        </div>
      </div>
    </main>
  );
}
