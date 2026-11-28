// src/models/Berth.ts
export interface Berth {
  id: string;
  name: string;
  isOccupied: boolean;
  assignedShipId?: string;
}
