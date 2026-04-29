export type LiftType = 'EXPRESS' | 'LOCAL';
export type LiftTechnology = 'DOUBLE_DECK' | 'TWIN';
export type LiftStatus = 'IDLE' | 'MOVING' | 'DOORS_OPEN' | 'MAINTENANCE' | 'AMBULANCE' | 'FREIGHT';

export interface Cabin {
  id: string;
  name: string;
  currentFloor: number;
  targetFloors: number[];
  direction: 'UP' | 'DOWN' | 'STATIONARY';
  weight: number;
  status: LiftStatus;
  capacity: number;
  isUpper: boolean;
}

export interface Shaft {
  id: string;
  name: string;
  type: LiftType;
  technology: LiftTechnology;
  cabins: Cabin[];
  zones: number[];
  isFrozen: boolean;
}

export interface SystemEvent {
  id: string;
  timestamp: number;
  type: 'DISPATCH' | 'REROUTE' | 'SAFETY' | 'MODE_CHANGE';
  message: string;
}

export interface SimulationState {
  floors: number;
  shafts: Shaft[];
  systemMode: 'NORMAL' | 'TIMETABLE' | 'AMBULANCE' | 'FREIGHT';
  occupancy: number;
  events: SystemEvent[];
  previousTrips: UserRequest[];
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
