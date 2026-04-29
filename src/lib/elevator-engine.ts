import { UserRequest } from "@/types/elevator";

export function batchRequests(requests: UserRequest[]): Record<number, UserRequest[]> {
  const groups: Record<number, UserRequest[]> = {};
  
  requests.forEach(req => {
    // Group into 5-floor "neighborhoods"
    const neighborhood = Math.floor(req.destinationFloor / 5) * 5;
    if (!groups[neighborhood]) groups[neighborhood] = [];
    groups[neighborhood].push(req);
  });

  return groups;
}

export function calculateEnergyEfficiency(trips: number, recovered: number): number {
  // Mock logic for energy recovery
  return Math.min(35, (recovered / trips) * 100);
}
