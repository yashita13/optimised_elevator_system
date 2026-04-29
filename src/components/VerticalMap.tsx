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
    <div className="relative h-[80vh] w-full flex gap-4 p-4 glass-panel overflow-hidden">
      {/* Floor Indicators */}
      <div className="flex flex-col-reverse justify-between text-[10px] text-gray-500 w-8 py-2">
        {Array.from({ length: 11 }, (_, i) => i * 10).map((f) => (
          <span key={f}>F{f}</span>
        ))}
      </div>

      {/* Shafts */}
      <div className="flex-1 flex gap-2 h-full">
        {shafts.map((shaft) => (
          <div 
            key={shaft.id} 
            className={cn(
              "relative flex-1 bg-white/5 rounded-md border-x border-white/10",
              shaft.isFrozen && "bg-red-500/10 border-red-500/30"
            )}
          >
            <div className="absolute top-0 left-0 w-full text-center text-[10px] font-bold py-1 bg-black/40 z-10">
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
                transition={{ type: 'spring', stiffness: 50, damping: 20 }}
                className={cn(
                  "absolute left-1 right-1 h-2 rounded-sm z-20 flex items-center justify-center",
                  shaft.type === 'EXPRESS' ? "bg-cyan-400 glow-primary" : "bg-purple-500 glow-secondary",
                  cabin.status === 'DOORS_OPEN' && "scale-x-110 brightness-125"
                )}
              >
                <div className="text-[6px] font-bold text-black truncate px-0.5">
                  {cabin.name}
                </div>
              </motion.div>
            ))}

            {/* Sky Lobbies Highlight */}
            {[26, 51, 76].map((lobby) => (
              <div 
                key={lobby}
                className="absolute w-full h-[1px] bg-white/20"
                style={{ bottom: `${(lobby / floors) * 100}%` }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};
