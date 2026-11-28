// src/models/types.ts
// Core domain models for PortSync GOES Port Digital Twin & Resource Platform

export type PriorityLevel = 'high' | 'medium' | 'low';
export type AssetHealthStatus = 'operational' | 'warning' | 'critical' | 'inactive';

export type ShipStatus =
  | 'approaching'
  | 'berthed'
  | 'unloading'
  | 'ready_to_depart'
  | 'departed';

export interface Ship {
  id: string;
  name: string;
  imo: string;
  flag: string;
  eta: string; // ISO string
  berthWindowMinutes: number; // e.g. 5-7 min precision window
  containerCount: number;
  unloadedCount: number;
  priority: PriorityLevel;
  cargoType: string;
  draftMeters: number;
  lengthMeters: number;
  status: ShipStatus;
  assignedBerthId?: string;
  assignedCraneIds: string[];
  delayMinutes: number;
}

export interface Berth {
  id: string;
  code: string; // B1, B2, B3
  name: string;
  maxLengthMeters: number;
  maxDraftMeters: number;
  craneIds: string[];
  status: 'available' | 'occupied' | 'congested' | 'maintenance';
  assignedShipId?: string;
  x: number; // Digital twin coordinate
  y: number;
}

export interface Crane {
  id: string;
  name: string;
  code: string; // C1..C8
  berthId: string;
  type: 'STS Gantry' | 'RTG Yard' | 'Mobile Harbor';
  status: AssetHealthStatus;
  isAvailable: boolean;
  health: number; // 0-100
  liftsPerHour: number;
  totalOperatingHours: number;
  lastServiceDate: string;
  nextServiceDue: string;
  assignedShipId?: string;
  fuelOrPowerType: 'Electric' | 'Hybrid';
  energyUsageKwh: number;
  x: number;
  y: number;
}

export type VehicleType = 'Terminal Truck' | 'Forklift' | 'Reach Stacker' | 'AGV Carrier';

export interface Vehicle {
  id: string;
  code: string;
  name: string;
  type: VehicleType;
  status: AssetHealthStatus;
  isAvailable: boolean;
  fuelLevel: number; // 0-100%
  health: number; // 0-100%
  currentZone: string;
  assignedTask?: string;
  assignedDriverId?: string;
  assignedContainerId?: string;
  maintenanceStatus: 'OK' | 'Due Soon' | 'Required';
  lastServiceDate: string;
  nextServiceDue: string;
  fuelConsumedLiters: number;
  co2EmissionKg: number;
  x: number; // 0-1000 SVG space
  y: number; // 0-560 SVG space
}

export interface Driver {
  id: string;
  name: string;
  employeeCode: string;
  shift: 'Morning' | 'Afternoon' | 'Night';
  certifiedTypes: VehicleType[];
  isAvailable: boolean;
  assignedVehicleId?: string;
  fatigueScore: number; // 0-100 (higher = fresher)
  efficiencyRating: number; // 0-100
}

export type ContainerStage =
  | 'ship_arrival'
  | 'unloading'
  | 'yard_storage'
  | 'warehouse'
  | 'rail_road_dispatch'
  | 'dispatched';

export interface Container {
  id: string;
  code: string; // e.g., MSCU-482910
  shipId: string;
  cargoType: 'Electronics' | 'Automotive' | 'Pharmaceuticals' | 'Cold Chain' | 'Textiles' | 'Machinery';
  weightTons: number;
  priority: PriorityLevel;
  stage: ContainerStage;
  currentLocation: string; // e.g. "Ship: MV Horizon", "Yard Block C2", "Warehouse B"
  yardBlockId?: string;
  warehouseId?: string;
  assignedVehicleId?: string;
  destination: string;
  dispatchMode: 'Rail' | 'Road';
  arrivalTimestamp: string;
}

export interface YardBlock {
  id: string;
  code: string; // A1..C4
  zone: string;
  capacity: number;
  occupied: number;
  status: AssetHealthStatus;
  x: number;
  y: number;
}

export interface Warehouse {
  id: string;
  code: string; // WH-A .. WH-D
  name: string;
  specialty: string;
  capacity: number;
  occupied: number;
  incomingContainers: number;
  outgoingContainers: number;
  status: AssetHealthStatus;
  x: number;
  y: number;
}

export interface DispatchPlan {
  id: string;
  code: string;
  mode: 'Rail' | 'Road';
  priority: PriorityLevel;
  departureTime: string;
  warehouseId: string;
  vehicleId?: string;
  containerIds: string[];
  destination: string;
  status: 'scheduled' | 'approved' | 'in_progress' | 'completed' | 'delayed';
  estimatedDelayMinutes: number;
}

export type AlertSeverity = 'info' | 'warning' | 'critical';
export type AlertCategory =
  | 'crane_failure'
  | 'low_fuel'
  | 'maintenance'
  | 'berth_congestion'
  | 'warehouse_capacity'
  | 'ship_delay'
  | 'dispatch_delay';

export interface PortAlert {
  id: string;
  title: string;
  message: string;
  category: AlertCategory;
  severity: AlertSeverity;
  assetId?: string;
  assetName?: string;
  timestamp: string;
  status: 'active' | 'acknowledged' | 'resolved';
}

export interface AllocationWeights {
  availability: number;
  health: number;
  fuel: number;
  warehouseCapacity: number;
  priority: number;
  distance: number;
  eta: number;
}

export interface RankedOption<T> {
  item: T;
  score: number; // 0-100
  reasons: string[];
  estimatedDistanceMeters: number;
  breakdown: {
    availabilityScore: number;
    healthScore: number;
    fuelScore: number;
    distanceScore: number;
    priorityEtaScore: number;
  };
}

export interface AllocationRecommendation {
  id: string;
  createdAt: string;
  targetShipId?: string;
  targetContainerId?: string;
  priority: PriorityLevel;
  recommendedCrane: RankedOption<Crane> | null;
  alternativeCranes: RankedOption<Crane>[];
  recommendedVehicle: RankedOption<Vehicle> | null;
  alternativeVehicles: RankedOption<Vehicle>[];
  recommendedDriver: RankedOption<Driver> | null;
  alternativeDrivers: RankedOption<Driver>[];
  recommendedWarehouse: {
    warehouse: Warehouse;
    score: number;
    availableSlots: number;
    reason: string;
  } | null;
  recommendedDispatchTiming: {
    suggestedTime: string;
    mode: 'Rail' | 'Road';
    reason: string;
  };
  status: 'pending' | 'accepted' | 'rejected';
  engineNote: string; // Honest label: Rule-based weighted scoring simulation
}

export interface WhatIfScenario {
  id: string;
  title: string;
  description: string;
  failedCraneId: string;
  affectedBerthId: string;
}

export interface SimulationResult {
  scenario: WhatIfScenario;
  failedCrane: Crane;
  affectedBerth: Berth;
  replacementCrane: Crane | null;
  alternativeCranes: RankedOption<Crane>[];
  originalPlan: {
    craneName: string;
    throughputLiftsPerHr: number;
    estimatedCompletionMinutes: number;
    dispatchDelayMinutes: number;
    portHealthImpact: number;
  };
  alternativePlan: {
    craneName: string;
    throughputLiftsPerHr: number;
    estimatedCompletionMinutes: number;
    dispatchDelayMinutes: number;
    waitWithoutReallocationMinutes: number;
    timeSavedMinutes: number;
    portHealthImpact: number;
  };
  recommendationSummary: string;
  status: 'active' | 'approved' | 'rejected';
}

export interface OperatorUser {
  id: string;
  name: string;
  role: 'Senior Port Controller' | 'Berth Planner' | 'Fleet Supervisor';
  email: string;
  shift: string;
}
