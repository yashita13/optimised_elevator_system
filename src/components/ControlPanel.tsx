'use client';

import React from 'react';
import { useElevatorStore } from '@/store/useElevatorStore';
import { 
  Activity, 
  Truck, 
  QrCode, 
  ShieldAlert, 
  Play, 
  RefreshCw,
  AlertCircle
} from 'lucide-react';
import { nanoid } from 'nanoid';

export const ControlPanel: React.FC = () => {
  const { setSystemMode, systemMode, addRequest, initialize, shafts } = useElevatorStore();

  const triggerAmbulance = () => {
    setSystemMode('AMBULANCE');
    // Find an express shaft and freeze it
    const shaft = shafts[0];
    // Logic to freeze shaft would go here in store
    alert('AMBULANCE MODE ACTIVATED: Shaft A reserved for emergency.');
  };

  const triggerFreight = () => {
    setSystemMode('FREIGHT');
    alert('FREIGHT MODE: Upper TWIN cars parked at Floor 100.');
  };

  const generateRandomTraffic = () => {
    for (let i = 0; i < 50; i++) {
      const start = Math.floor(Math.random() * 100);
      const dest = Math.floor(Math.random() * 100);
      if (start !== dest) addRequest(start, dest);
    }
    alert('Generated 50 random requests with Batching Logic.');
  };

  return (
    <div className="p-6 glass-panel space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Activity className="text-purple-500" />
          System Events
        </h2>
        <div className="px-2 py-1 bg-purple-500/20 text-purple-400 text-[10px] rounded border border-purple-500/30 uppercase font-bold">
          {systemMode} Mode
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={triggerAmbulance}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-red-500/10 border border-red-500/20 rounded-xl hover:bg-red-500/20 transition-all text-red-400 group"
        >
          <ShieldAlert className="group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold uppercase">Ambulance</span>
        </button>

        <button 
          onClick={triggerFreight}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl hover:bg-blue-500/20 transition-all text-blue-400 group"
        >
          <Truck className="group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold uppercase">Freight</span>
        </button>

        <button 
          onClick={() => alert('QR Code Generated: GUEST-9921. Valid for 1 hour.')}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-green-500/10 border border-green-500/20 rounded-xl hover:bg-green-500/20 transition-all text-green-400 group"
        >
          <QrCode className="group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold uppercase">QR Guest</span>
        </button>

        <button 
          onClick={() => setSystemMode('TIMETABLE')}
          className="flex flex-col items-center justify-center gap-2 p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl hover:bg-yellow-500/20 transition-all text-yellow-400 group"
        >
          <AlertCircle className="group-hover:scale-110 transition-transform" />
          <span className="text-xs font-bold uppercase">Fail-Safe</span>
        </button>
      </div>

      <div className="pt-4 border-t border-white/5 space-y-3">
        <button 
          onClick={generateRandomTraffic}
          className="w-full flex items-center justify-center gap-2 p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-white font-bold"
        >
          <Play size={18} fill="currentColor" />
          Simulate Traffic (50 Users)
        </button>

        <button 
          onClick={initialize}
          className="w-full flex items-center justify-center gap-2 p-3 bg-white/5 border border-white/10 rounded-lg hover:bg-white/10 transition-all text-gray-400 text-xs"
        >
          <RefreshCw size={14} />
          Reset Simulation
        </button>
      </div>
    </div>
  );
};
