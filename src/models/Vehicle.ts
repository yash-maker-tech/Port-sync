// src/models/Vehicle.ts
export interface Vehicle {
  id: string;
  name: string;
  type: 'truck' | 'forklift' | 'carrier' | 'crane';
  fuelPercentage: number; // 0‑100
  health: number; // 0‑100
  isAvailable: boolean;
  assignedTask?: string;
}
