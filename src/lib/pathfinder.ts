export interface PathOption {
  type: 'DIRECT' | 'ZONE_TRANSFER' | 'HUB_SPOKE' | 'OVERSHOOT';
  label: string;
  description: string;
  estimatedTime: number; // in seconds
  steps: {
    floor: number;
    action: string;
    cabinId?: string;
  }[];
}

const SKY_LOBBIES = [0, 26, 51, 76];

export function calculatePaths(start: number, end: number): PathOption[] {
  const paths: PathOption[] = [];

  // 1. Direct Local
  paths.push({
    type: 'DIRECT',
    label: 'Direct Local',
    description: 'Single lift travel within your zone.',
    estimatedTime: Math.abs(start - end) * 2, // 2s per floor for local
    steps: [
      { floor: start, action: 'Board Local TWIN (D/E/F)' },
      { floor: end, action: 'Arrive at destination' }
    ]
  });

  // 2. Zone Transfer
  const nearestLobby = SKY_LOBBIES.reduce((prev, curr) => 
    Math.abs(curr - end) < Math.abs(prev - end) ? curr : prev
  );
  paths.push({
    type: 'ZONE_TRANSFER',
    label: 'Zone Transfer',
    description: 'Transfer at Sky Lobby for neighborhood travel.',
    estimatedTime: Math.abs(start - nearestLobby) * 2 + Math.abs(nearestLobby - end) * 2 + 30, // 30s transfer
    steps: [
      { floor: start, action: 'Board Local Lift' },
      { floor: nearestLobby, action: `Transfer at Sky Lobby ${nearestLobby}` },
      { floor: end, action: 'Arrive via Local Lift' }
    ]
  });

  // 3. Hub & Spoke
  paths.push({
    type: 'HUB_SPOKE',
    label: 'Hub & Spoke',
    description: 'Express shuttle from Ground Hub.',
    estimatedTime: (start * 2) + (Math.abs(0 - nearestLobby) / 6) + (Math.abs(nearestLobby - end) * 2) + 45,
    steps: [
      { floor: start, action: 'Down to Ground Hub' },
      { floor: 0, action: 'Board Express Shuttle (A/B/C)' },
      { floor: nearestLobby, action: `Exit Express at Lobby ${nearestLobby}` },
      { floor: end, action: 'Final Local connection' }
    ]
  });

  // 4. The "Overshoot"
  const higherLobby = SKY_LOBBIES.find(l => l > end) || 76;
  paths.push({
    type: 'OVERSHOOT',
    label: 'The Overshoot',
    description: 'Fast track via higher-zone Express.',
    estimatedTime: (Math.abs(start - 0) * 2) + (higherLobby / 12) + (Math.abs(higherLobby - end) * 2) + 20,
    steps: [
      { floor: start, action: 'Down to Ground' },
      { floor: 0, action: 'Board Express to High Zone' },
      { floor: higherLobby, action: 'Fly past destination to Lobby' },
      { floor: end, action: 'Drop down via Local lift' }
    ]
  });

  return paths;
}
