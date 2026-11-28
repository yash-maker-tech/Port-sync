// src/models/Crane.ts
export interface Crane {
  id: string;
  name: string;
  isAvailable: boolean;
  health: number; // 0-100
  fuelLevel?: number; // optional for electric cranes
  assignedBerthId?: string;
}
