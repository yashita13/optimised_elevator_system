'use client';

import React, { useState } from 'react';
import { calculatePaths, PathOption } from '@/lib/pathfinder';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Zap, Navigation, Map, Info } from 'lucide-react';
import { useElevatorStore } from '@/store/useElevatorStore';

export const Kiosk: React.FC = () => {
  const [start, setStart] = useState<number>(0);
  const [dest, setDest] = useState<number>(90);
  const [paths, setPaths] = useState<PathOption[]>([]);
  const { addRequest } = useElevatorStore();

  const handleSearch = () => {
    const results = calculatePaths(start, dest);
    setPaths(results);
  };

  const handleSelectPath = (path: PathOption) => {
    addRequest(start, dest);
    // In a real system, we would assign the specific path steps to the simulation
    alert(`Path Selected: ${path.label}. Proceed to designated lift.`);
  };

  return (
    <div className="flex flex-col gap-6 p-6 glass-panel h-full">
      <div className="space-y-4">
        <h2 className="text-xl font-bold flex items-center gap-2">
          <Navigation className="text-cyan-400" />
          LiftForSure Kiosk
        </h2>
        
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs text-gray-400 uppercase">Current Floor</label>
            <input 
              type="number" 
              value={start}
              onChange={(e) => setStart(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs text-gray-400 uppercase">Destination</label>
            <input 
              type="number" 
              value={dest}
              onChange={(e) => setDest(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded px-3 py-2 outline-none focus:border-cyan-400 transition-colors"
            />
          </div>
        </div>

        <button 
          onClick={handleSearch}
          className="w-full bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          Calculate Fast Paths
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2">
        <AnimatePresence>
          {paths.map((path, idx) => (
            <motion.div
              key={path.type}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              transition={{ delay: idx * 0.1 }}
              onClick={() => handleSelectPath(path)}
              className="p-4 bg-white/5 border border-white/10 rounded-xl hover:bg-white/10 cursor-pointer transition-all group relative overflow-hidden"
            >
              {path.type === 'OVERSHOOT' && (
                <div className="absolute top-0 right-0 bg-yellow-500 text-black text-[10px] font-black px-2 py-1 rounded-bl-lg">
                  RECOMMENDED
                </div>
              )}
              
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h3 className="font-bold text-lg text-white group-hover:text-cyan-400 transition-colors flex items-center gap-2">
                    {path.type === 'DIRECT' && <Map size={16} />}
                    {path.type === 'ZONE_TRANSFER' && <ArrowRight size={16} />}
                    {path.type === 'HUB_SPOKE' && <Zap size={16} />}
                    {path.type === 'OVERSHOOT' && <Navigation size={16} />}
                    {path.label}
                  </h3>
                  <p className="text-xs text-gray-400">{path.description}</p>
                </div>
                <div className="text-right">
                  <span className="block text-xl font-black text-cyan-400">{path.estimatedTime}s</span>
                  <span className="text-[10px] text-gray-500 uppercase">Est. Time</span>
                </div>
              </div>

              <div className="space-y-1 mt-3 border-t border-white/5 pt-3">
                {path.steps.map((step, sidx) => (
                  <div key={sidx} className="flex items-center gap-2 text-[11px]">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500/50" />
                    <span className="font-mono text-gray-500">F{step.floor}</span>
                    <span className="text-gray-300">{step.action}</span>
                  </div>
                ))}
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
