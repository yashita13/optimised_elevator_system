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
  const { setSystemMode, systemMode, addRequest, initialize, shafts, addEvent } = useElevatorStore();

  const triggerAmbulance = () => {
    setSystemMode('AMBULANCE');
    addEvent('MODE_CHANGE', 'AMBULANCE MODE: Shaft A reserved. Clearing local traffic.');
  };

  const triggerFreight = () => {
    setSystemMode('FREIGHT');
    addEvent('MODE_CHANGE', 'FREIGHT MODE: Upper TWIN cars parked at F100.');
  };

  const generateRandomTraffic = () => {
    addEvent('DISPATCH', 'Generating 50 random requests. AI Batching active.');
    for (let i = 0; i < 50; i++) {
      const start = Math.floor(Math.random() * 100);
      const dest = Math.floor(Math.random() * 100);
      if (start !== dest) addRequest(start, dest);
    }
  };

  return (
    <div className="p-4 bg-black/40 border border-white/5 rounded-2xl space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-black uppercase tracking-widest flex items-center gap-2">
          <Activity size={16} className="text-purple-400" />
          System Controls
        </h2>
        <div className="px-3 py-1 bg-purple-500/10 text-purple-400 text-[9px] rounded-full border border-purple-500/20 uppercase font-black">
          {systemMode}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <button 
          onClick={triggerAmbulance}
          className="flex items-center gap-3 p-3 bg-red-500/5 border border-red-500/10 rounded-xl hover:bg-red-500/10 active:scale-95 transition-all text-red-400 group"
        >
          <ShieldAlert size={18} className="group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black uppercase">Ambulance</span>
        </button>

        <button 
          onClick={triggerFreight}
          className="flex items-center gap-3 p-3 bg-blue-500/5 border border-blue-500/10 rounded-xl hover:bg-blue-500/10 active:scale-95 transition-all text-blue-400 group"
        >
          <Truck size={18} className="group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black uppercase">Freight</span>
        </button>

        <button 
          onClick={() => {
            addEvent('DISPATCH', 'QR Access Generated: GUEST-PASS-881. Restricted to Lobby & F76.');
          }}
          className="flex items-center gap-3 p-3 bg-green-500/5 border border-green-500/10 rounded-xl hover:bg-green-500/10 active:scale-95 transition-all text-green-400 group"
        >
          <QrCode size={18} className="group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black uppercase">QR Guest</span>
        </button>

        <button 
          onClick={() => setSystemMode('TIMETABLE')}
          className="flex items-center gap-3 p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-xl hover:bg-yellow-500/10 active:scale-95 transition-all text-yellow-400 group"
        >
          <AlertCircle size={18} className="group-hover:scale-110 transition-transform" />
          <span className="text-[10px] font-black uppercase">Fail-Safe</span>
        </button>
      </div>

      <div className="pt-2 flex flex-col gap-2">
        <button 
          onClick={generateRandomTraffic}
          className="w-full flex items-center justify-center gap-2 p-3 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 active:bg-cyan-400/20 active:text-cyan-400 transition-all text-white font-bold text-xs"
        >
          <Play size={14} fill="currentColor" />
          SIMULATE TRAFFIC (50 USERS)
        </button>

        <button 
          onClick={initialize}
          className="w-full flex items-center justify-center gap-2 p-2 text-gray-600 hover:text-white transition-all text-[9px] font-bold uppercase tracking-widest"
        >
          <RefreshCw size={10} />
          Reset System Cache
        </button>
      </div>
    </div>
  );
};
