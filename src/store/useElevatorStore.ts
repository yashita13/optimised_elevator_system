import { create } from 'zustand';
import { SimulationState, Shaft, Cabin, UserRequest, LiftStatus } from '@/types/elevator';
import { nanoid } from 'nanoid';

interface ElevatorStore extends SimulationState {
  requests: UserRequest[];
  addRequest: (start: number, destination: number) => void;
  updateCabin: (shaftId: string, cabinId: string, updates: Partial<Cabin>) => void;
  setSystemMode: (mode: SimulationState['systemMode']) => void;
  tick: () => void;
  initialize: () => void;
}

const INITIAL_SHAFTS: Shaft[] = [
  // Express Shafts (A, B, C) - Double-Deck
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
  // Local Shafts (D, E, F) - TWIN
  ...['D', 'E', 'F'].map((name, idx): Shaft => ({
    id: nanoid(),
    name,
    type: 'LOCAL',
    technology: 'TWIN',
    isFrozen: false,
    zones: Array.from({ length: 101 }, (_, i) => i), // All floors for local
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

export const useElevatorStore = create<ElevatorStore>((set, get) => ({
  floors: 100,
  shafts: INITIAL_SHAFTS,
  systemMode: 'NORMAL',
  requests: [],
  metrics: {
    avgWaitTime: 12,
    avgTravelTime: 45,
    energyRecovered: 35,
  },

  initialize: () => set({ shafts: INITIAL_SHAFTS, requests: [], systemMode: 'NORMAL' }),

  addRequest: (start, destination) => {
    const { shafts } = get();
    const newRequest: UserRequest = {
      id: nanoid(),
      startFloor: start,
      destinationFloor: destination,
      timestamp: Date.now(),
      status: 'WAITING',
    };

    // Find best cabin (Batching Logic)
    let bestCabin: Cabin | null = null;
    let targetShaftId: string | null = null;

    for (const shaft of shafts) {
      if (shaft.isFrozen) continue;
      
      for (const cabin of shaft.cabins) {
        if (cabin.status === 'MAINTENANCE') continue;

        // Neighborhood Match (within 5 floors)
        const isNearby = cabin.targetFloors.some(f => Math.abs(f - destination) <= 5);
        const isHeadingRightWay = (destination > cabin.currentFloor && cabin.direction !== 'DOWN') ||
                                   (destination < cabin.currentFloor && cabin.direction !== 'UP');

        if (isNearby && isHeadingRightWay) {
          bestCabin = cabin;
          targetShaftId = shaft.id;
          break;
        }
      }
      if (bestCabin) break;
    }

    // Fallback to idle cabin
    if (!bestCabin) {
      for (const shaft of shafts) {
        if (shaft.isFrozen) continue;
        const idleCabin = shaft.cabins.find(c => c.status === 'IDLE');
        if (idleCabin) {
          bestCabin = idleCabin;
          targetShaftId = shaft.id;
          break;
        }
      }
    }

    if (bestCabin && targetShaftId) {
      newRequest.assignedCabinId = bestCabin.id;
      // Update cabin target floors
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

  setSystemMode: (mode) => set({ systemMode: mode }),

  tick: () => {
    const { shafts, systemMode } = get();
    
    const nextShafts = shafts.map((shaft) => {
      // Ambulance Mode: Freeze Shaft A (first shaft)
      if (systemMode === 'AMBULANCE' && shaft.name === 'A') {
        // Reserve Cabin A1 for the emergency path: Ground -> 76 -> 90
        const emergencyPath = [0, 76, 90];
        const nextCabins = shaft.cabins.map(c => 
          c.name === 'A1' 
            ? { ...c, targetFloors: emergencyPath, status: 'AMBULANCE' as const } 
            : { ...c, status: 'IDLE' as const, targetFloors: [] }
        );
        return { ...shaft, isFrozen: true, cabins: nextCabins };
      }
      
      // Reset freeze if mode changes
      if (systemMode !== 'AMBULANCE' && shaft.isFrozen) {
        shaft.isFrozen = false;
      }

      const nextCabins = shaft.cabins.map((cabin, idx) => {
        let { currentFloor, targetFloors, direction, status, weight } = cabin;

        // Weight Sensing: 90% cutoff
        if (weight > 90) {
          return { ...cabin, status: 'MAINTENANCE' as const };
        }

        // Freight Mode: Park Upper TWIN at floor 100
        if (systemMode === 'FREIGHT' && shaft.technology === 'TWIN' && cabin.isUpper) {
          return { ...cabin, currentFloor: 100, targetFloors: [], status: 'IDLE' as const };
        }

        if (targetFloors.length === 0) {
          return { ...cabin, direction: 'STATIONARY' as const, status: 'IDLE' as const };
        }

        const target = targetFloors[0];
        
        // Speed Logic: Express 12m/s (~4 floors per tick if 1 tick = 1s), Local 6m/s (~2 floors)
        const speed = shaft.type === 'EXPRESS' ? 4 : 2;
        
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

        // TWIN Safety Constraint: 3-floor buffer
        if (shaft.technology === 'TWIN' && systemMode !== 'FREIGHT') {
          const otherCabin = shaft.cabins[1 - idx];
          if (cabin.isUpper) {
            if (currentFloor <= otherCabin.currentFloor + 3) {
              currentFloor = Math.max(currentFloor, otherCabin.currentFloor + 3);
            }
          } else {
            if (currentFloor >= otherCabin.currentFloor - 3) {
              currentFloor = Math.min(currentFloor, otherCabin.currentFloor - 3);
            }
          }
        }

        // Double-Deck Constraint: Cabins are bolted together
        if (shaft.technology === 'DOUBLE_DECK') {
          if (cabin.isUpper) {
            const lowerCabin = shaft.cabins[0];
            // In a real double-deck, we update both together. 
            // Here we just ensure consistency.
            currentFloor = lowerCabin.currentFloor + 1;
            direction = lowerCabin.direction;
            status = lowerCabin.status;
          }
        }

        return { ...cabin, currentFloor, targetFloors, direction, status };
      });

      return { ...shaft, cabins: nextCabins, isFrozen: shaft.isFrozen };
    });

    set({ shafts: nextShafts });
  }
}));
