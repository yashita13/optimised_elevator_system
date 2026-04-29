'use client';

import React from 'react';
import { useElevatorStore } from '@/store/useElevatorStore';
import { Clock, Zap, Timer, BatteryCharging } from 'lucide-react';

export const MetricsDashboard: React.FC = () => {
  const { metrics, requests } = useElevatorStore();
  
  const waitingCount = requests.filter(r => r.status === 'WAITING').length;

  return (
    <div className="grid grid-cols-4 gap-4">
      <MetricCard 
        icon={<Timer className="text-cyan-400" />}
        label="Avg. Wait Time"
        value={`<${metrics.avgWaitTime}s`}
        sub="Efficiency Target"
      />
      <MetricCard 
        icon={<Clock className="text-purple-400" />}
        label="Travel Time"
        value={`<${metrics.avgTravelTime}s`}
        sub="Peak Performance"
      />
      <MetricCard 
        icon={<BatteryCharging className="text-green-400" />}
        label="Energy Recovered"
        value={`${metrics.energyRecovered}%`}
        sub="Regen Braking"
      />
      <MetricCard 
        icon={<Zap className="text-yellow-400" />}
        label="Active Requests"
        value={waitingCount}
        sub="Live Queue"
      />
    </div>
  );
};

const MetricCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, sub: string }> = ({ icon, label, value, sub }) => (
  <div className="p-4 glass-panel flex items-center gap-4 border border-white/5 hover:border-white/20 transition-all">
    <div className="p-3 bg-white/5 rounded-lg">
      {icon}
    </div>
    <div>
      <div className="text-[10px] text-gray-500 uppercase font-bold tracking-wider">{label}</div>
      <div className="text-2xl font-black text-white">{value}</div>
      <div className="text-[10px] text-gray-500">{sub}</div>
    </div>
  </div>
);
