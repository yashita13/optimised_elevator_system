'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useElevatorStore } from '@/store/useElevatorStore';
import { Clock, Zap, Timer, BatteryCharging, Users } from 'lucide-react';

export const MetricsDashboard: React.FC = () => {
  const { metrics, requests, occupancy } = useElevatorStore();
  
  const activeTrips = requests.filter(r => r.status !== 'COMPLETED').length;

  return (
    <div className="grid grid-cols-2 gap-2">
      <MetricCard 
        icon={<Users className="text-cyan-400" size={16} />}
        label="Occupancy"
        value={occupancy.toLocaleString()}
        sub="Live Feed"
      />
      <MetricCard 
        icon={<BatteryCharging className="text-green-400" size={16} />}
        label="Energy Saved"
        value={`${metrics.energyRecovered}%`}
        sub="Regen Braking"
      />
      <MetricCard 
        icon={<Timer className="text-purple-400" size={16} />}
        label="Wait Time"
        value={`<${metrics.avgWaitTime}s`}
        sub="Target Meta"
      />
      <MetricCard 
        icon={<Zap className="text-yellow-400" size={16} />}
        label="Active Trips"
        value={activeTrips}
        sub="System Load"
      />
    </div>
  );
};

const MetricCard: React.FC<{ icon: React.ReactNode, label: string, value: string | number, sub: string }> = ({ icon, label, value, sub }) => (
  <motion.div 
    whileTap={{ scale: 0.98 }}
    className="p-3 bg-black/40 border border-white/5 rounded-2xl flex items-center gap-3"
  >
    <div className="p-2 bg-white/5 rounded-lg">
      {icon}
    </div>
    <div>
      <div className="text-[8px] text-gray-500 uppercase font-black tracking-widest leading-none mb-1">{label}</div>
      <div className="text-lg font-black text-white leading-none">{value}</div>
    </div>
  </motion.div>
);
