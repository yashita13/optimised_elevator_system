'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useElevatorStore } from '@/store/useElevatorStore';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const VerticalMap: React.FC = () => {
  const { shafts, floors } = useElevatorStore();

  return (
    <div className="relative h-full w-full glass-panel flex overflow-hidden">
      {/* Floor Indicators (Sticky) */}
      <div className="flex flex-col-reverse justify-between text-[9px] text-gray-500 w-6 py-2 border-r border-white/5 bg-black/40 z-30">
        {Array.from({ length: 11 }, (_, i) => i * 10).map((f) => (
          <span key={f} className="text-center">{f}</span>
        ))}
      </div>

      {/* Shafts Container (Scrollable) */}
      <div className="flex-1 flex gap-1 h-full overflow-x-auto overflow-y-auto p-2 touch-pan-x touch-pan-y">
        {shafts.map((shaft) => (
          <div 
            key={shaft.id} 
            className={cn(
              "relative min-w-[32px] flex-1 bg-white/5 rounded border border-white/10",
              shaft.isFrozen && "bg-red-500/10 border-red-500/30"
            )}
          >
            <div className="absolute top-0 left-0 w-full text-center text-[8px] font-bold py-1 bg-black/60 z-20">
              {shaft.name}
            </div>

            {/* Cabins */}
            {shaft.cabins.map((cabin) => (
              <motion.div
                key={cabin.id}
                initial={false}
                animate={{ 
                  bottom: `${(cabin.currentFloor / (floors - 1)) * 100}%`,
                  opacity: cabin.status === 'MAINTENANCE' ? 0.3 : 1
                }}
                transition={{ type: 'spring', stiffness: 40, damping: 15 }}
                className={cn(
                  "absolute left-0.5 right-0.5 h-1.5 rounded-full z-20 flex items-center justify-center",
                  shaft.type === 'EXPRESS' ? "bg-cyan-400 glow-primary" : "bg-purple-500 glow-secondary",
                  cabin.status === 'DOORS_OPEN' && "scale-125 brightness-150",
                  cabin.status === 'AMBULANCE' && "bg-red-500 glow-primary scale-110",
                  cabin.status === 'FREIGHT' && "bg-blue-500 glow-secondary"
                )}
              >
                {/* Visual indicator for doors open */}
                {cabin.status === 'DOORS_OPEN' && (
                   <motion.div 
                     animate={{ opacity: [1, 0, 1] }} 
                     transition={{ repeat: Infinity, duration: 0.5 }}
                     className="w-full h-full bg-white rounded-full"
                   />
                )}
              </motion.div>
            ))}

            {/* Sky Lobbies Highlight */}
            {[26, 51, 76].map((lobby) => (
              <div 
                key={lobby}
                className="absolute w-full h-[0.5px] bg-white/10"
                style={{ bottom: `${(lobby / floors) * 100}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
