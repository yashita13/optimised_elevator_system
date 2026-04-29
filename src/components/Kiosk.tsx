'use client';

import React, { useState, useEffect } from 'react';
import { generatePathDetails, PathOption } from '@/lib/pathfinder';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Zap, 
  Navigation, 
  Map, 
  ChevronRight, 
  ChevronDown,
  Circle,
  ArrowDown
} from 'lucide-react';
import { useElevatorStore } from '@/store/useElevatorStore';
import { clsx } from 'clsx';

export const Kiosk: React.FC = () => {
  const { lastSource, lastDestination, addRequest, addEvent } = useElevatorStore();
  const [start, setStart] = useState<number>(lastSource);
  const [dest, setDest] = useState<number>(lastDestination);
  const [paths, setPaths] = useState<PathOption[]>([]);
  const [expandedPath, setExpandedPath] = useState<string | null>(null);

  useEffect(() => {
    // Initial search if we have persisted values
    if (lastSource !== undefined && lastDestination !== undefined) {
      handleSearch();
    }
  }, []);

  const handleSearch = () => {
    // Mocking zone 2 traffic for demonstration
    const traffic = Math.random(); 
    const results = generatePathDetails(start, dest, traffic);
    setPaths(results);
    setExpandedPath(null);
    
    // Update store for persistence
    useElevatorStore.setState({ lastSource: start, lastDestination: dest });
    addEvent('DISPATCH', `User calculated paths from F${start} to F${dest}. Zone2 Traffic: ${(traffic * 100).toFixed(0)}%`);
  };

  const handleSelectPath = (path: PathOption) => {
    addRequest(start, dest);
    addEvent('DISPATCH', `Path confirmed: ${path.label}. Dispatching unit...`);
    setPaths([]);
  };

  return (
    <div className="flex flex-col gap-4 p-4 bg-black/40 border border-white/5 rounded-2xl h-full">
      <div className="space-y-4">
        <h2 className="text-lg font-black italic uppercase tracking-tighter flex items-center gap-2 text-cyan-400">
          <Navigation size={18} />
          Dynamic Path Navigator
        </h2>
        
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Source</label>
            <input 
              type="number" 
              value={start}
              min={0}
              max={100}
              onChange={(e) => setStart(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-bold outline-none focus:border-cyan-400 focus:bg-cyan-400/5 transition-all"
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Dest</label>
            <input 
              type="number" 
              value={dest}
              min={0}
              max={100}
              onChange={(e) => setDest(Number(e.target.value))}
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-lg font-bold outline-none focus:border-cyan-400 focus:bg-cyan-400/5 transition-all"
            />
          </div>
        </div>

        <button 
          onClick={handleSearch}
          className="w-full bg-cyan-400 hover:bg-cyan-300 active:scale-95 text-black font-black py-4 rounded-xl transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.2)]"
        >
          GENERATE FAST PATHS
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3 pb-2 scrollbar-hide">
        <AnimatePresence>
          {paths.map((path, idx) => (
            <motion.div
              key={path.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ delay: idx * 0.05 }}
              className={clsx(
                "border rounded-2xl overflow-hidden transition-all duration-300",
                expandedPath === path.type ? "bg-cyan-400/5 border-cyan-400/30" : "bg-white/5 border-white/10"
              )}
            >
              <div 
                onClick={() => setExpandedPath(expandedPath === path.type ? null : path.type)}
                className="p-4 cursor-pointer flex justify-between items-center group"
              >
                <div className="flex items-center gap-3">
                  <div className={clsx(
                    "p-2 rounded-lg transition-colors",
                    expandedPath === path.type ? "bg-cyan-400 text-black" : "bg-white/5 text-cyan-400"
                  )}>
                    {path.type === 'DIRECT' && <Map size={18} />}
                    {path.type === 'ZONE_TRANSFER' && <ArrowRight size={18} />}
                    {path.type === 'HUB_SPOKE' && <Zap size={18} />}
                    {path.type === 'OVERSHOOT' && <Navigation size={18} />}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-white">{path.label}</h3>
                    <div className="flex items-center gap-2 leading-none">
                       <span className="text-xl font-black text-cyan-400">{path.estimatedTime}s</span>
                       <span className="text-[9px] text-gray-500 uppercase font-black">Est. Time</span>
                    </div>
                  </div>
                </div>
                {expandedPath === path.type ? <ChevronDown size={20} className="text-cyan-400" /> : <ChevronRight size={20} className="text-gray-600 group-hover:text-cyan-400" />}
              </div>

              <AnimatePresence>
                {expandedPath === path.type && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="px-4 pb-4 border-t border-white/5"
                  >
                    <div className="py-4 space-y-0 relative">
                      {/* Progress Timeline */}
                      <div className="absolute left-[7px] top-6 bottom-6 w-[2px] bg-white/10" />
                      
                      {path.steps.map((step, sidx) => (
                        <div key={sidx} className="relative flex items-start gap-4 mb-4 last:mb-0">
                          <div className={clsx(
                            "mt-1.5 w-4 h-4 rounded-full border-2 bg-black z-10 flex items-center justify-center",
                            sidx === 0 ? "border-cyan-400" : sidx === path.steps.length - 1 ? "border-green-400" : "border-gray-600"
                          )}>
                            <div className={clsx(
                              "w-1.5 h-1.5 rounded-full",
                              sidx === 0 ? "bg-cyan-400" : sidx === path.steps.length - 1 ? "bg-green-400" : "bg-gray-600"
                            )} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black text-cyan-400 uppercase tracking-widest">Floor {step.floor}</span>
                            </div>
                            <p className="text-xs text-gray-300 font-bold">{step.action}</p>
                            {sidx < path.steps.length - 1 && (
                               <div className="text-[9px] text-gray-600 italic mt-1">
                                 Wait Time: {Math.floor(Math.random() * 5) + 12}s
                               </div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelectPath(path);
                      }}
                      className="w-full mt-2 py-3 bg-cyan-400 text-black font-black text-xs uppercase rounded-xl hover:bg-cyan-300 active:scale-95 transition-all"
                    >
                      EXECUTE JOURNEY
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};
