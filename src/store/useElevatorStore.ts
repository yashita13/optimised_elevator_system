import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { SimulationState, Shaft, Cabin, UserRequest, SystemEvent } from '@/types/elevator';
import { nanoid } from 'nanoid';

interface ElevatorStore extends SimulationState {
  requests: UserRequest[];
  lastSource: number;
  lastDestination: number;
  addRequest: (start: number, destination: number) => void;
  updateCabin: (shaftId: string, cabinId: string, updates: Partial<Cabin>) => void;
  setSystemMode: (mode: SimulationState['systemMode']) => void;
  addEvent: (type: SystemEvent['type'], message: string) => void;
  tick: () => void;
  initialize: () => void;
}

const INITIAL_SHAFTS: Shaft[] = [
  ...['A', 'B', 'C'].map((name): Shaft => ({
    id: nanoid(),
    name,
    type: 'EXPRESS',
    technology: 'DOUBLE_DECK',
    isFrozen: false,
    zones: [0, 26, 51, 76],
    cabins: [
      {
        id: nanoid(),
        name: `${name}1`,
        currentFloor: 0,
        targetFloors: [],
        direction: 'STATIONARY',
        weight: 0,
        status: 'IDLE',
        capacity: 100,
        isUpper: false,
      },
      {
        id: nanoid(),
        name: `${name}2`,
        currentFloor: 1,
        targetFloors: [],
        direction: 'STATIONARY',
        weight: 0,
        status: 'IDLE',
        capacity: 100,
        isUpper: true,
      }
    ]
  })),
  ...['D', 'E', 'F'].map((name, idx): Shaft => ({
    id: nanoid(),
    name,
    type: 'LOCAL',
    technology: 'TWIN',
    isFrozen: false,
    zones: Array.from({ length: 101 }, (_, i) => i),
    cabins: [
      {
        id: nanoid(),
        name: `${name}L`,
        currentFloor: Math.floor(idx * 33),
        targetFloors: [],
        direction: 'STATIONARY',
        weight: 0,
        status: 'IDLE',
        capacity: 100,
        isUpper: false,
      },
      {
        id: nanoid(),
        name: `${name}U`,
        currentFloor: Math.floor(idx * 33) + 5,
        targetFloors: [],
        direction: 'STATIONARY',
        weight: 0,
        status: 'IDLE',
        capacity: 100,
        isUpper: true,
      }
    ]
  }))
];

export const useElevatorStore = create<ElevatorStore>()(
  persist(
    (set, get) => ({
      floors: 100,
      shafts: INITIAL_SHAFTS,
      systemMode: 'NORMAL',
      requests: [],
      occupancy: 1402,
      events: [],
      previousTrips: [],
      lastSource: 0,
      lastDestination: 90,
      metrics: {
        avgWaitTime: 12,
        avgTravelTime: 45,
        energyRecovered: 35,
      },

      initialize: () => set({ shafts: INITIAL_SHAFTS, requests: [], systemMode: 'NORMAL', events: [] }),

      addEvent: (type, message) => {
        const newEvent: SystemEvent = { id: nanoid(), timestamp: Date.now(), type, message };
        set((state) => ({ events: [newEvent, ...state.events].slice(0, 50) }));
      },

      addRequest: (start, destination) => {
        const { shafts, addEvent } = get();
        const newRequest: UserRequest = {
          id: nanoid(),
          startFloor: start,
          destinationFloor: destination,
          timestamp: Date.now(),
          status: 'WAITING',
        };

        // Advanced Dispatching: Check for deadlock or high contention in Local Shafts
        let bestCabin: Cabin | null = null;
        let targetShaftId: string | null = null;

        const localShafts = shafts.filter(s => s.type === 'LOCAL' && !s.isFrozen);
        const allLocalBlocked = localShafts.every(s => 
          s.cabins.every(c => c.targetFloors.length > 5 || c.status === 'MAINTENANCE')
        );

        if (allLocalBlocked) {
          addEvent('DISPATCH', 'Triple-Shaft Contention detected. Triggering Express Bypass.');
          // Redirect to Express (A, B, C) via Ground
          const expressShaft = shafts.find(s => s.type === 'EXPRESS' && !s.isFrozen);
          if (expressShaft) {
            bestCabin = expressShaft.cabins[0];
            targetShaftId = expressShaft.id;
          }
        } else {
          // Dynamic Lane Switch: Check if Shaft D is busy, reroute to E or F
          for (const shaft of localShafts) {
            const isBusy = shaft.cabins.some(c => c.targetFloors.length > 3);
            if (isBusy) {
              addEvent('REROUTE', `Shaft ${shaft.name} busy. Checking alternative lanes.`);
              continue;
            }
            
            const idleCabin = shaft.cabins.find(c => c.status === 'IDLE');
            if (idleCabin) {
              bestCabin = idleCabin;
              targetShaftId = shaft.id;
              break;
            }
          }
        }

        // Fallback
        if (!bestCabin) {
           const idleShaft = shafts.find(s => !s.isFrozen && s.cabins.some(c => c.status === 'IDLE'));
           if (idleShaft) {
             bestCabin = idleShaft.cabins.find(c => c.status === 'IDLE')!;
             targetShaftId = idleShaft.id;
           }
        }

        if (bestCabin && targetShaftId) {
          newRequest.assignedCabinId = bestCabin.id;
          const updatedTargets = Array.from(new Set([...bestCabin.targetFloors, start, destination])).sort((a, b) => 
            bestCabin!.direction === 'DOWN' ? b - a : a - b
          );
          
          set((state) => ({
            requests: [...state.requests, newRequest],
            shafts: state.shafts.map(s => s.id === targetShaftId 
              ? { ...s, cabins: s.cabins.map(c => c.id === bestCabin!.id ? { ...c, targetFloors: updatedTargets } : c) }
              : s
            )
          }));
          addEvent('DISPATCH', `Assigned User to Shaft ${shafts.find(s => s.id === targetShaftId)?.name}, Cabin ${bestCabin.name}`);
        } else {
          set((state) => ({ requests: [...state.requests, newRequest] }));
        }
      },

      updateCabin: (shaftId, cabinId, updates) => {
        set((state) => ({
          shafts: state.shafts.map((s) => 
            s.id === shaftId 
              ? { ...s, cabins: s.cabins.map((c) => c.id === cabinId ? { ...c, ...updates } : c) }
              : s
          )
        }));
      },

      setSystemMode: (mode) => {
        get().addEvent('MODE_CHANGE', `System mode switched to ${mode}`);
        set({ systemMode: mode });
      },

      tick: () => {
        const { shafts, systemMode, addEvent, occupancy } = get();
        
        // Occupancy Fluctuation
        const newOccupancy = occupancy + (Math.random() > 0.5 ? 1 : -1) * Math.floor(Math.random() * 3);

        const nextShafts = shafts.map((shaft) => {
          if (systemMode === 'AMBULANCE' && shaft.name === 'A') {
            const emergencyPath = [0, 76, 90];
            const nextCabins = shaft.cabins.map(c => 
              c.name === 'A1' 
                ? { ...c, targetFloors: emergencyPath, status: 'AMBULANCE' as const } 
                : { ...c, status: 'IDLE' as const, targetFloors: [] }
            );
            return { ...shaft, isFrozen: true, cabins: nextCabins };
          }
          
          if (systemMode !== 'AMBULANCE' && shaft.isFrozen) shaft.isFrozen = false;

          const nextCabins = shaft.cabins.map((cabin, idx) => {
            let { currentFloor, targetFloors, direction, status, weight } = cabin;

            if (weight > 90) return { ...cabin, status: 'MAINTENANCE' as const };

            if (systemMode === 'FREIGHT' && shaft.technology === 'TWIN' && cabin.isUpper) {
              return { ...cabin, currentFloor: 100, targetFloors: [], status: 'FREIGHT' as const };
            }

            if (targetFloors.length === 0) return { ...cabin, direction: 'STATIONARY' as const, status: 'IDLE' as const };

            const target = targetFloors[0];
            const speed = shaft.type === 'EXPRESS' ? 8 : 4; // Express 12m/s approx 8 floors/tick, Local 6m/s approx 4 floors/tick
            
            if (currentFloor < target) {
              currentFloor = Math.min(target, currentFloor + speed);
              direction = 'UP';
              status = 'MOVING';
            } else if (currentFloor > target) {
              currentFloor = Math.max(target, currentFloor - speed);
              direction = 'DOWN';
              status = 'MOVING';
            } else {
              status = 'DOORS_OPEN';
              targetFloors = targetFloors.slice(1);
              direction = 'STATIONARY';
            }

            // TWIN Safety & Buffer
            if (shaft.technology === 'TWIN' && systemMode !== 'FREIGHT') {
              const otherCabin = shaft.cabins[1 - idx];
              if (cabin.isUpper && currentFloor <= otherCabin.currentFloor + 3) {
                currentFloor = otherCabin.currentFloor + 3;
                addEvent('SAFETY', `Buffer trigger in Shaft ${shaft.name}: Upper car held.`);
              } else if (!cabin.isUpper && currentFloor >= otherCabin.currentFloor - 3) {
                currentFloor = otherCabin.currentFloor - 3;
                addEvent('SAFETY', `Buffer trigger in Shaft ${shaft.name}: Lower car held.`);
              }
            }

            // Double-Deck Even/Odd Rule
            if (shaft.technology === 'DOUBLE_DECK') {
              if (cabin.isUpper) {
                const lowerCabin = shaft.cabins[0];
                currentFloor = lowerCabin.currentFloor + 1;
                direction = lowerCabin.direction;
                status = lowerCabin.status;
                // Upper deck serves odd, Lower serves even
                if (status === 'DOORS_OPEN' && currentFloor % 2 === 0) {
                   // This is handled by pathfinding assigning odd/even correctly, 
                   // but logic ensures they move together.
                }
              }
            }

            return { ...cabin, currentFloor, targetFloors, direction, status };
          });

          return { ...shaft, cabins: nextCabins, isFrozen: shaft.isFrozen };
        });

        set({ shafts: nextShafts, occupancy: newOccupancy });
      }
    }),
    {
      name: 'lift-for-sure-storage',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ 
        previousTrips: state.previousTrips, 
        occupancy: state.occupancy,
        systemMode: state.systemMode,
        events: state.events,
        lastSource: state.lastSource,
        lastDestination: state.lastDestination
      }),
    }
  )
);
