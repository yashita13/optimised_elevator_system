export type LiftType = 'EXPRESS' | 'LOCAL';
export type LiftTechnology = 'DOUBLE_DECK' | 'TWIN';
export type LiftStatus = 'IDLE' | 'MOVING' | 'DOORS_OPEN' | 'MAINTENANCE' | 'AMBULANCE';

export interface Cabin {
  id: string;
  name: string; // e.g., "A1", "A2"
  currentFloor: number;
  targetFloors: number[];
  direction: 'UP' | 'DOWN' | 'STATIONARY';
  weight: number; // Percentage 0-100
  status: LiftStatus;
  capacity: number; // max weight
  isUpper: boolean; // For TWIN and Double-Deck
}

export interface Shaft {
  id: string;
  name: string; // A, B, C, D, E, F
  type: LiftType;
  technology: LiftTechnology;
  cabins: Cabin[];
  zones: number[]; // floors it can serve
  isFrozen: boolean;
}

export interface SimulationState {
  floors: number;
  shafts: Shaft[];
  systemMode: 'NORMAL' | 'TIMETABLE' | 'AMBULANCE' | 'FREIGHT';
  metrics: {
    avgWaitTime: number;
    avgTravelTime: number;
    energyRecovered: number;
  };
}

export interface UserRequest {
  id: string;
  startFloor: number;
  destinationFloor: number;
  timestamp: number;
  assignedCabinId?: string;
  status: 'WAITING' | 'IN_TRANSIT' | 'COMPLETED';
}
