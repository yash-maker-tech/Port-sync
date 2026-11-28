import {
  Ship,
  Berth,
  Crane,
  Vehicle,
  Driver,
  Container,
  Warehouse,
  YardBlock,
  DispatchPlan,
  PortAlert,
} from '../models/types';

const now = Date.now();
const minsFromNow = (m: number) => new Date(now + m * 60 * 1000).toISOString();
const minsAgo = (m: number) => new Date(now - m * 60 * 1000).toISOString();

export function createInitialBerths(): Berth[] {
  return [
    {
      id: 'berth-1',
      code: 'B1',
      name: 'Berth 1 — Deepwater East',
      maxLengthMeters: 360,
      maxDraftMeters: 15.5,
      craneIds: ['crane-1', 'crane-2'],
      status: 'occupied',
      assignedShipId: 'ship-1',
      x: 185,
      y: 120,
    },
    {
      id: 'berth-2',
      code: 'B2',
      name: 'Berth 2 — Central Container Quay',
      maxLengthMeters: 340,
      maxDraftMeters: 14.8,
      craneIds: ['crane-3', 'crane-4', 'crane-5'],
      status: 'occupied',
      assignedShipId: 'ship-2',
      x: 470,
      y: 120,
    },
    {
      id: 'berth-3',
      code: 'B3',
      name: 'Berth 3 — Express Feeder Dock',
      maxLengthMeters: 280,
      maxDraftMeters: 13.0,
      craneIds: ['crane-6', 'crane-7', 'crane-8'],
      status: 'available',
      assignedShipId: undefined,
      x: 755,
      y: 120,
    },
  ];
}

export function createInitialShips(): Ship[] {
  return [
    {
      id: 'ship-1',
      name: 'MV Nordic Horizon',
      imo: 'IMO-9812345',
      flag: 'NOR',
      eta: minsAgo(95),
      berthWindowMinutes: 6,
      containerCount: 420,
      unloadedCount: 310,
      priority: 'high',
      cargoType: 'Electronics & High-Value',
      draftMeters: 14.2,
      lengthMeters: 320,
      status: 'unloading',
      assignedBerthId: 'berth-1',
      assignedCraneIds: ['crane-1', 'crane-2'],
      delayMinutes: 0,
    },
    {
      id: 'ship-2',
      name: 'MV Pacific Pioneer',
      imo: 'IMO-9834567',
      flag: 'SGP',
      eta: minsAgo(45),
      berthWindowMinutes: 5,
      containerCount: 360,
      unloadedCount: 145,
      priority: 'high',
      cargoType: 'Pharmaceuticals & Cold Chain',
      draftMeters: 13.8,
      lengthMeters: 305,
      status: 'unloading',
      assignedBerthId: 'berth-2',
      assignedCraneIds: ['crane-3', 'crane-4'],
      delayMinutes: 0,
    },
    {
      id: 'ship-3',
      name: 'MV Atlantic Voyager',
      imo: 'IMO-9856789',
      flag: 'PAN',
      eta: minsFromNow(18),
      berthWindowMinutes: 6,
      containerCount: 280,
      unloadedCount: 0,
      priority: 'medium',
      cargoType: 'Automotive Parts',
      draftMeters: 12.1,
      lengthMeters: 255,
      status: 'approaching',
      assignedBerthId: undefined,
      assignedCraneIds: [],
      delayMinutes: 0,
    },
    {
      id: 'ship-4',
      name: 'MV Emerald Star',
      imo: 'IMO-9870123',
      flag: 'GBR',
      eta: minsFromNow(55),
      berthWindowMinutes: 7,
      containerCount: 195,
      unloadedCount: 0,
      priority: 'low',
      cargoType: 'Textiles & Consumer Goods',
      draftMeters: 11.4,
      lengthMeters: 225,
      status: 'approaching',
      assignedBerthId: undefined,
      assignedCraneIds: [],
      delayMinutes: 12,
    },
    {
      id: 'ship-5',
      name: 'MV Titan Express',
      imo: 'IMO-9890345',
      flag: 'DEU',
      eta: minsFromNow(110),
      berthWindowMinutes: 5,
      containerCount: 310,
      unloadedCount: 0,
      priority: 'high',
      cargoType: 'Industrial Machinery',
      draftMeters: 13.5,
      lengthMeters: 290,
      status: 'approaching',
      assignedBerthId: undefined,
      assignedCraneIds: [],
      delayMinutes: 0,
    },
  ];
}

export function createInitialCranes(): Crane[] {
  return [
    {
      id: 'crane-1',
      code: 'C1',
      name: 'Crane 1',
      berthId: 'berth-1',
      type: 'STS Gantry',
      status: 'operational',
      isAvailable: true,
      health: 96,
      liftsPerHour: 36,
      totalOperatingHours: 1420,
      lastServiceDate: '2026-10-18',
      nextServiceDue: '2026-12-18',
      assignedShipId: 'ship-1',
      fuelOrPowerType: 'Electric',
      energyUsageKwh: 310,
      x: 155,
      y: 162,
    },
    {
      id: 'crane-2',
      code: 'C2',
      name: 'Crane 2',
      berthId: 'berth-1',
      type: 'STS Gantry',
      status: 'operational',
      isAvailable: true,
      health: 92,
      liftsPerHour: 34,
      totalOperatingHours: 1680,
      lastServiceDate: '2026-10-05',
      nextServiceDue: '2026-12-05',
      assignedShipId: 'ship-1',
      fuelOrPowerType: 'Electric',
      energyUsageKwh: 295,
      x: 230,
      y: 162,
    },
    {
      id: 'crane-3',
      code: 'C3',
      name: 'Crane 3',
      berthId: 'berth-2',
      type: 'STS Gantry',
      status: 'warning',
      isAvailable: true,
      health: 64,
      liftsPerHour: 33,
      totalOperatingHours: 2390,
      lastServiceDate: '2026-08-29',
      nextServiceDue: '2026-11-28',
      assignedShipId: 'ship-2',
      fuelOrPowerType: 'Hybrid',
      energyUsageKwh: 340,
      x: 410,
      y: 162,
    },
    {
      id: 'crane-4',
      code: 'C4',
      name: 'Crane 4',
      berthId: 'berth-2',
      type: 'STS Gantry',
      status: 'operational',
      isAvailable: true,
      health: 91,
      liftsPerHour: 35,
      totalOperatingHours: 1510,
      lastServiceDate: '2026-10-12',
      nextServiceDue: '2026-12-12',
      assignedShipId: 'ship-2',
      fuelOrPowerType: 'Electric',
      energyUsageKwh: 288,
      x: 475,
      y: 162,
    },
    {
      id: 'crane-5',
      code: 'C5',
      name: 'Crane 5',
      berthId: 'berth-2',
      type: 'STS Gantry',
      status: 'operational',
      isAvailable: true,
      health: 97,
      liftsPerHour: 38,
      totalOperatingHours: 980,
      lastServiceDate: '2026-11-01',
      nextServiceDue: '2027-01-01',
      assignedShipId: undefined,
      fuelOrPowerType: 'Electric',
      energyUsageKwh: 260,
      x: 540,
      y: 162,
    },
    {
      id: 'crane-6',
      code: 'C6',
      name: 'Crane 6',
      berthId: 'berth-3',
      type: 'STS Gantry',
      status: 'operational',
      isAvailable: true,
      health: 94,
      liftsPerHour: 32,
      totalOperatingHours: 1120,
      lastServiceDate: '2026-10-22',
      nextServiceDue: '2026-12-22',
      assignedShipId: undefined,
      fuelOrPowerType: 'Electric',
      energyUsageKwh: 245,
      x: 705,
      y: 162,
    },
    {
      id: 'crane-7',
      code: 'C7',
      name: 'Crane 7',
      berthId: 'berth-3',
      type: 'Mobile Harbor',
      status: 'operational',
      isAvailable: true,
      health: 88,
      liftsPerHour: 29,
      totalOperatingHours: 1850,
      lastServiceDate: '2026-09-25',
      nextServiceDue: '2026-12-01',
      assignedShipId: undefined,
      fuelOrPowerType: 'Hybrid',
      energyUsageKwh: 275,
      x: 775,
      y: 162,
    },
    {
      id: 'crane-8',
      code: 'C8',
      name: 'Crane 8',
      berthId: 'berth-3',
      type: 'RTG Yard',
      status: 'inactive',
      isAvailable: false,
      health: 52,
      liftsPerHour: 26,
      totalOperatingHours: 2610,
      lastServiceDate: '2026-08-10',
      nextServiceDue: '2026-11-26',
      assignedShipId: undefined,
      fuelOrPowerType: 'Hybrid',
      energyUsageKwh: 0,
      x: 840,
      y: 162,
    },
  ];
}

export function createInitialVehicles(): Vehicle[] {
  const types: Vehicle['type'][] = [
    'Terminal Truck',
    'Terminal Truck',
    'Terminal Truck',
    'Forklift',
    'Reach Stacker',
    'AGV Carrier',
  ];
  const zones = ['Berth 1 Quay', 'Berth 2 Quay', 'Yard Block A', 'Yard Block B', 'Yard Block C2', 'Warehouse Lane', 'Rail Siding'];

  return Array.from({ length: 20 }, (_, idx) => {
    const num = idx + 1;
    const type = types[idx % types.length];
    const isLowFuel = num === 7 || num === 14;
    const isMaint = num === 18;
    const health = isMaint ? 54 : num === 11 ? 72 : 84 + ((idx * 7) % 16);
    const fuelLevel = isLowFuel ? 19 : 55 + ((idx * 11) % 42);
    const status: Vehicle['status'] = isMaint
      ? 'critical'
      : isLowFuel || health < 75
      ? 'warning'
      : 'operational';
    const isBusy = idx < 7;

    return {
      id: `veh-${num}`,
      code: `TRK-${String(num).padStart(2, '0')}`,
      name: `${type} #${num}`,
      type,
      status,
      isAvailable: !isMaint && !isBusy,
      fuelLevel,
      health,
      currentZone: zones[idx % zones.length],
      assignedTask: isBusy ? `Haul to ${zones[(idx + 2) % zones.length]}` : undefined,
      assignedDriverId: idx < 15 ? `drv-${idx + 1}` : undefined,
      maintenanceStatus: isMaint ? 'Required' : health < 78 ? 'Due Soon' : 'OK',
      lastServiceDate: isMaint ? '2026-08-14' : '2026-10-19',
      nextServiceDue: isMaint ? '2026-11-25' : '2026-12-28',
      fuelConsumedLiters: 42 + ((idx * 9) % 55),
      co2EmissionKg: Math.round((42 + ((idx * 9) % 55)) * 2.68),
      x: 160 + ((idx * 73) % 680),
      y: 205 + ((idx * 47) % 210),
    };
  });
}

export function createInitialDrivers(): Driver[] {
  const names = [
    'Aarav Mehta',
    'Elena Vance',
    'Marcus Thorne',
    'Priya Nair',
    'Liam O’Connor',
    'Kenji Sato',
    'Sofia Alvarez',
    'David Kim',
    'Nadia Hassan',
    'Lucas Meyer',
    'Rohan Kulkarni',
    'Chloe Bennett',
    'Tariq Al-Mansoor',
    'Hannah Lindqvist',
    'Vikram Joshi',
  ];
  const shifts: Driver['shift'][] = ['Morning', 'Morning', 'Afternoon', 'Afternoon', 'Night'];

  return names.map((name, idx) => ({
    id: `drv-${idx + 1}`,
    name,
    employeeCode: `OP-${101 + idx}`,
    shift: shifts[idx % shifts.length],
    certifiedTypes:
      idx % 3 === 0
        ? ['Terminal Truck', 'AGV Carrier']
        : idx % 3 === 1
        ? ['Terminal Truck', 'Reach Stacker']
        : ['Forklift', 'Terminal Truck'],
    isAvailable: idx >= 7 && idx !== 13,
    assignedVehicleId: idx < 7 ? `veh-${idx + 1}` : undefined,
    fatigueScore: 76 + ((idx * 5) % 23),
    efficiencyRating: 85 + ((idx * 3) % 14),
  }));
}

export function createInitialYardBlocks(): YardBlock[] {
  const blocks: YardBlock[] = [];
  const rows = ['A', 'B', 'C'];
  for (let r = 0; r < rows.length; r++) {
    for (let c = 1; c <= 4; c++) {
      const code = `${rows[r]}${c}`;
      const isC2 = code === 'C2';
      const occupied = isC2 ? 46 : 18 + ((r * 7 + c * 5) % 22);
      const capacity = 50;
      blocks.push({
        id: `yard-${code}`,
        code,
        zone: `Yard Sector ${rows[r]}`,
        capacity,
        occupied,
        status: isC2 ? 'warning' : occupied > 36 ? 'warning' : 'operational',
        x: 68 + (c - 1) * 126,
        y: 248 + r * 66,
      });
    }
  }
  return blocks;
}

export function createInitialWarehouses(): Warehouse[] {
  return [
    {
      id: 'wh-a',
      code: 'WH-A',
      name: 'Warehouse A — General Cargo',
      specialty: 'Consumer & Textiles',
      capacity: 120,
      occupied: 74,
      incomingContainers: 6,
      outgoingContainers: 4,
      status: 'operational',
      x: 615,
      y: 250,
    },
    {
      id: 'wh-b',
      code: 'WH-B',
      name: 'Warehouse B — Smart High-Bay',
      specialty: 'Electronics & High-Value',
      capacity: 100,
      occupied: 58,
      incomingContainers: 4,
      outgoingContainers: 5,
      status: 'operational',
      x: 775,
      y: 250,
    },
    {
      id: 'wh-c',
      code: 'WH-C',
      name: 'Warehouse C — Cold Chain',
      specialty: 'Pharma & Perishables',
      capacity: 80,
      occupied: 71,
      incomingContainers: 5,
      outgoingContainers: 2,
      status: 'warning',
      x: 615,
      y: 350,
    },
    {
      id: 'wh-d',
      code: 'WH-D',
      name: 'Warehouse D — Heavy & Auto',
      specialty: 'Automotive & Machinery',
      capacity: 110,
      occupied: 49,
      incomingContainers: 3,
      outgoingContainers: 4,
      status: 'operational',
      x: 775,
      y: 350,
    },
  ];
}

export function createInitialContainers(): Container[] {
  const cargoTypes: Container['cargoType'][] = [
    'Electronics',
    'Pharmaceuticals',
    'Automotive',
    'Cold Chain',
    'Textiles',
    'Machinery',
  ];
  const stages: Container['stage'][] = [
    'ship_arrival',
    'unloading',
    'yard_storage',
    'warehouse',
    'rail_road_dispatch',
    'dispatched',
  ];
  const destinations = [
    'Inland Rail Hub North',
    'Metro Logistics Park',
    'Regional Pharma Depot',
    'Auto Assembly Plant 4',
    'West Freight Corridor',
  ];
  const yardCodes = ['A1', 'A2', 'B1', 'B3', 'C2', 'C3'];
  const whIds = ['wh-a', 'wh-b', 'wh-c', 'wh-d'];

  return Array.from({ length: 30 }, (_, idx) => {
    const num = idx + 1;
    const stage = stages[idx % stages.length];
    const shipId = idx % 2 === 0 ? 'ship-1' : 'ship-2';
    const yardCode = yardCodes[idx % yardCodes.length];
    const whId = whIds[idx % whIds.length];

    let currentLocation = `Ship: ${shipId === 'ship-1' ? 'MV Nordic Horizon' : 'MV Pacific Pioneer'}`;
    if (stage === 'unloading') currentLocation = `Quay Berth ${shipId === 'ship-1' ? 'B1' : 'B2'}`;
    if (stage === 'yard_storage') currentLocation = `Yard Block ${yardCode}`;
    if (stage === 'warehouse') currentLocation = `Warehouse ${whId.split('-')[1].toUpperCase()}`;
    if (stage === 'rail_road_dispatch') currentLocation = idx % 2 === 0 ? 'Rail Siding 1' : 'Road Gate B';
    if (stage === 'dispatched') currentLocation = `Departed (${destinations[idx % destinations.length]})`;

    return {
      id: `cnt-${num}`,
      code: `GOES-${4820 + num}`,
      shipId,
      cargoType: cargoTypes[idx % cargoTypes.length],
      weightTons: 14 + ((idx * 3) % 16),
      priority: idx % 4 === 0 ? 'high' : idx % 3 === 0 ? 'medium' : 'low',
      stage,
      currentLocation,
      yardBlockId: stage === 'yard_storage' ? `yard-${yardCode}` : undefined,
      warehouseId: stage === 'warehouse' ? whId : undefined,
      assignedVehicleId: idx < 7 ? `veh-${idx + 1}` : undefined,
      destination: destinations[idx % destinations.length],
      dispatchMode: idx % 2 === 0 ? 'Rail' : 'Road',
      arrivalTimestamp: minsAgo(120 - idx * 3),
    };
  });
}

export function createInitialDispatches(): DispatchPlan[] {
  return [
    {
      id: 'disp-1',
      code: 'DSP-RAIL-101',
      mode: 'Rail',
      priority: 'high',
      departureTime: minsFromNow(35),
      warehouseId: 'wh-b',
      vehicleId: 'veh-1',
      containerIds: ['cnt-5', 'cnt-11', 'cnt-17'],
      destination: 'Inland Rail Hub North',
      status: 'approved',
      estimatedDelayMinutes: 0,
    },
    {
      id: 'disp-2',
      code: 'DSP-ROAD-204',
      mode: 'Road',
      priority: 'high',
      departureTime: minsFromNow(22),
      warehouseId: 'wh-c',
      vehicleId: 'veh-2',
      containerIds: ['cnt-6', 'cnt-12'],
      destination: 'Regional Pharma Depot',
      status: 'in_progress',
      estimatedDelayMinutes: 0,
    },
    {
      id: 'disp-3',
      code: 'DSP-ROAD-209',
      mode: 'Road',
      priority: 'medium',
      departureTime: minsFromNow(65),
      warehouseId: 'wh-a',
      vehicleId: 'veh-3',
      containerIds: ['cnt-23', 'cnt-29'],
      destination: 'Metro Logistics Park',
      status: 'scheduled',
      estimatedDelayMinutes: 8,
    },
  ];
}

export function createInitialAlerts(): PortAlert[] {
  return [
    {
      id: 'alt-1',
      title: 'Crane 3 Hydraulic Health Degradation',
      message: 'Crane 3 at Berth 2 health dropped to 64%. Predictive maintenance window recommended within 72h.',
      category: 'maintenance',
      severity: 'warning',
      assetId: 'crane-3',
      assetName: 'Crane 3',
      timestamp: minsAgo(14),
      status: 'active',
    },
    {
      id: 'alt-2',
      title: 'Yard Block C2 Approaching Capacity',
      message: 'Yard Block C2 is at 92% occupancy (46/50 TEU). Reroute incoming containers to Warehouse B.',
      category: 'warehouse_capacity',
      severity: 'warning',
      assetId: 'yard-C2',
      assetName: 'Yard Block C2',
      timestamp: minsAgo(9),
      status: 'active',
    },
    {
      id: 'alt-3',
      title: 'Low Fuel Alert: TRK-07 & TRK-14',
      message: 'Terminal Truck #7 and #14 dropped to 19% fuel. Refueling required before next haul.',
      category: 'low_fuel',
      severity: 'warning',
      assetId: 'veh-7',
      assetName: 'TRK-07',
      timestamp: minsAgo(22),
      status: 'active',
    },
    {
      id: 'alt-4',
      title: 'TRK-18 Out of Service (Brake Inspection)',
      message: 'AGV Carrier #18 marked critical and removed from active dispatch pool.',
      category: 'maintenance',
      severity: 'critical',
      assetId: 'veh-18',
      assetName: 'TRK-18',
      timestamp: minsAgo(41),
      status: 'acknowledged',
    },
    {
      id: 'alt-5',
      title: 'MV Emerald Star ETA Slippage (+12m)',
      message: 'Approach speed reduced in channel; berth window shifted by 12 minutes.',
      category: 'ship_delay',
      severity: 'info',
      assetId: 'ship-4',
      assetName: 'MV Emerald Star',
      timestamp: minsAgo(6),
      status: 'active',
    },
  ];
}
