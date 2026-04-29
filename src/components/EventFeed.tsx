'use client';

import React from 'react';
import { useElevatorStore } from '@/store/useElevatorStore';
import { format } from 'date-fns';
import { AlertCircle, Info, ShieldCheck, Activity } from 'lucide-react';
import { clsx } from 'clsx';

export const EventFeed: React.FC = () => {
  const { events } = useElevatorStore();

  return (
    <div className="flex flex-col h-full bg-black/40 border border-white/5 rounded-2xl overflow-hidden">
      <div className="p-4 border-b border-white/10 flex items-center justify-between">
        <h3 className="text-sm font-bold uppercase tracking-wider flex items-center gap-2">
          <Activity size={14} className="text-cyan-400" />
          System Logs
        </h3>
        <span className="text-[10px] text-gray-500">{events.length} Recent Events</span>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {events.map((event) => (
          <div key={event.id} className="flex gap-3 text-xs border-b border-white/5 pb-2 last:border-0">
            <div className="mt-1">
              {event.type === 'DISPATCH' && <Info size={14} className="text-blue-400" />}
              {event.type === 'REROUTE' && <AlertCircle size={14} className="text-yellow-400" />}
              {event.type === 'SAFETY' && <ShieldCheck size={14} className="text-red-400" />}
              {event.type === 'MODE_CHANGE' && <Activity size={14} className="text-purple-400" />}
            </div>
            <div className="flex-1">
              <div className="flex justify-between items-center mb-1">
                <span className={clsx(
                  "font-bold uppercase text-[9px]",
                  event.type === 'DISPATCH' && "text-blue-400",
                  event.type === 'REROUTE' && "text-yellow-400",
                  event.type === 'SAFETY' && "text-red-400",
                  event.type === 'MODE_CHANGE' && "text-purple-400"
                )}>
                  {event.type}
                </span>
                <span className="text-[9px] text-gray-600">
                  {format(event.timestamp, 'HH:mm:ss')}
                </span>
              </div>
              <p className="text-gray-300 leading-tight">{event.message}</p>
            </div>
          </div>
        ))}
        {events.length === 0 && (
          <div className="text-center py-10 text-gray-600 text-xs italic">
            Waiting for system activity...
          </div>
        )}
      </div>
    </div>
  );
};
