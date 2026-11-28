// src/models/Ship.ts
export interface Ship {
  id: string;
  name: string;
  imo: string; // International Maritime Organization number
  eta: string; // ISO date string
  containerCount: number;
  priority: 'low' | 'medium' | 'high';
  cargoInfo: string;
  status: 'incoming' | 'docked' | 'unloading' | 'departed';
  berthId?: string;
}
