export interface PathStep {
  floor: number;
  action: string;
  cabinId?: string;
}

export interface PathOption {
  type: 'DIRECT' | 'ZONE_TRANSFER' | 'HUB_SPOKE' | 'OVERSHOOT';
  label: string;
  description: string;
  estimatedTime: number;
  steps: PathStep[];
}

const SKY_LOBBIES = [0, 26, 51, 76];
const SECONDS_PER_FLOOR = 5;
const WAIT_TIME_BUFFER = 18; // < 20s

export function generatePathDetails(
  source: number, 
  destination: number, 
  trafficInZone2: number = 0
): PathOption[] {
  const paths: PathOption[] = [];
  const distance = Math.abs(destination - source);

  // 1. Direct Local
  let directTime = distance * SECONDS_PER_FLOOR + WAIT_TIME_BUFFER;
  if (trafficInZone2 > 0.85) {
    directTime += 120; // Congestion Penalty
  }

  paths.push({
    type: 'DIRECT',
    label: 'Direct Local',
    description: 'Standard TWIN lane travel.',
    estimatedTime: directTime,
    steps: [
      { floor: source, action: 'Board Local TWIN' },
      { floor: destination, action: 'Arrive' }
    ]
  });

  // 2. Zone Transfer
  const nearestLobby = SKY_LOBBIES.reduce((prev, curr) => 
    Math.abs(curr - destination) < Math.abs(prev - destination) ? curr : prev
  );
  const transferTime = (Math.abs(source - nearestLobby) + Math.abs(nearestLobby - destination)) * SECONDS_PER_FLOOR + (WAIT_TIME_BUFFER * 2);
  
  paths.push({
    type: 'ZONE_TRANSFER',
    label: 'Zone Transfer',
    description: 'Local to Sky Lobby connection.',
    estimatedTime: transferTime,
    steps: [
      { floor: source, action: 'Board Local' },
      { floor: nearestLobby, action: `Transfer @ Sky Lobby ${nearestLobby}` },
      { floor: destination, action: 'Arrive via Local' }
    ]
  });

  // 3. Hub & Spoke
  const hubTime = (source + destination) * SECONDS_PER_FLOOR + (WAIT_TIME_BUFFER * 3);
  paths.push({
    type: 'HUB_SPOKE',
    label: 'Hub & Spoke',
    description: 'Ground Hub to Express Express.',
    estimatedTime: hubTime,
    steps: [
      { floor: source, action: 'Local to Ground' },
      { floor: 0, action: 'Board Express B' },
      { floor: nearestLobby, action: `Exit @ Sky Lobby ${nearestLobby}` },
      { floor: destination, action: 'Final Local' }
    ]
  });

  // 4. The Overshoot (Recommended)
  const higherLobby = SKY_LOBBIES.find(l => l > destination) || 76;
  const overshootTime = (source + higherLobby + Math.abs(higherLobby - destination)) * SECONDS_PER_FLOOR + (WAIT_TIME_BUFFER * 2);
  
  paths.push({
    type: 'OVERSHOOT',
    label: 'The Overshoot',
    description: 'High-speed Express C (Empty).',
    estimatedTime: overshootTime,
    steps: [
      { floor: source, action: 'Local to Ground' },
      { floor: 0, action: 'Board Express C (Empty)' },
      { floor: higherLobby, action: `Exit @ Sky Lobby ${higherLobby}` },
      { floor: destination, action: 'Local Descent' }
    ]
  });

  // Sort paths to make Overshoot the "Recommended" if it's fastest
  return paths.sort((a, b) => a.estimatedTime - b.estimatedTime);
}
