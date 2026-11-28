import {
  Berth,
  Container,
  Crane,
  DispatchPlan,
  PortAlert,
  Ship,
  Vehicle,
  Warehouse,
  YardBlock,
} from '../models/types';

export interface PortKPIs {
  shipsInPort: number;
  approachingShips: number;
  activeBerths: number;
  totalBerths: number;
  availableCranes: number;
  totalCranes: number;
  activeVehicles: number;
  totalVehicles: number;
  containersInYard: number;
  warehouseUtilizationPct: number;
  pendingDispatches: number;
  portHealthScore: number;
  totalFuelLiters: number;
  totalCo2Kg: number;
  co2PerContainerKg: number;
}

export const analyticsService = {
  computeKPIs(state: {
    ships: Ship[];
    berths: Berth[];
    cranes: Crane[];
    vehicles: Vehicle[];
    containers: Container[];
    warehouses: Warehouse[];
    dispatches: DispatchPlan[];
    alerts: PortAlert[];
  }): PortKPIs {
    const shipsInPort = state.ships.filter(
      (s) => s.status === 'berthed' || s.status === 'unloading' || s.status === 'ready_to_depart'
    ).length;
    const approachingShips = state.ships.filter((s) => s.status === 'approaching').length;
    const activeBerths = state.berths.filter((b) => b.status === 'occupied' || b.status === 'congested').length;
    const availableCranes = state.cranes.filter((c) => c.isAvailable && c.status !== 'critical').length;
    const activeVehicles = state.vehicles.filter((v) => v.status !== 'critical').length;
    const containersInYard = state.containers.filter((c) => c.stage === 'yard_storage').length;

    const totalWhCap = state.warehouses.reduce((acc, w) => acc + w.capacity, 0) || 1;
    const totalWhOcc = state.warehouses.reduce((acc, w) => acc + w.occupied, 0);
    const warehouseUtilizationPct = Math.round((totalWhOcc / totalWhCap) * 100);

    const pendingDispatches = state.dispatches.filter(
      (d) => d.status === 'scheduled' || d.status === 'delayed'
    ).length;

    const criticalAlerts = state.alerts.filter(
      (a) => a.status === 'active' && a.severity === 'critical'
    ).length;
    const warningAlerts = state.alerts.filter(
      (a) => a.status === 'active' && a.severity === 'warning'
    ).length;
    const avgCraneHealth =
      state.cranes.reduce((acc, c) => acc + c.health, 0) / (state.cranes.length || 1);

    const portHealthScore = Math.max(
      40,
      Math.min(
        99,
        Math.round(avgCraneHealth * 0.65 + (100 - warehouseUtilizationPct * 0.3) * 0.35 - criticalAlerts * 6 - warningAlerts * 2)
      )
    );

    const totalFuelLiters = state.vehicles.reduce((acc, v) => acc + v.fuelConsumedLiters, 0);
    const totalCo2Kg = state.vehicles.reduce((acc, v) => acc + v.co2EmissionKg, 0);
    const co2PerContainerKg = Math.round((totalCo2Kg / Math.max(1, state.containers.length)) * 10) / 10;

    return {
      shipsInPort,
      approachingShips,
      activeBerths,
      totalBerths: state.berths.length,
      availableCranes,
      totalCranes: state.cranes.length,
      activeVehicles,
      totalVehicles: state.vehicles.length,
      containersInYard,
      warehouseUtilizationPct,
      pendingDispatches,
      portHealthScore,
      totalFuelLiters,
      totalCo2Kg,
      co2PerContainerKg,
    };
  },

  generateOperationalInsights(state: {
    yardBlocks: YardBlock[];
    warehouses: Warehouse[];
    cranes: Crane[];
    vehicles: Vehicle[];
    ships: Ship[];
  }): { id: string; title: string; action: string; severity: 'info' | 'warning' | 'critical' }[] {
    const insights: { id: string; title: string; action: string; severity: 'info' | 'warning' | 'critical' }[] = [];

    const congestedYard = state.yardBlocks.find((y) => y.occupied / y.capacity >= 0.85);
    if (congestedYard) {
      insights.push({
        id: 'ins-yard',
        title: `Yard Block ${congestedYard.code} is filling up (${Math.round((congestedYard.occupied / congestedYard.capacity) * 100)}%)`,
        action: 'Reroute incoming haul trucks to Warehouse B and shift next road dispatch earlier.',
        severity: 'warning',
      });
    }

    const degradedCrane = state.cranes.find((c) => c.health < 70 && c.isAvailable);
    if (degradedCrane) {
      insights.push({
        id: 'ins-crane',
        title: `${degradedCrane.name} health at ${degradedCrane.health}%`,
        action: 'Stage Crane 5 as hot standby or run What-If failure simulation before peak shift.',
        severity: 'warning',
      });
    }

    const lowFuelVehs = state.vehicles.filter((v) => v.fuelLevel <= 25);
    if (lowFuelVehs.length > 0) {
      insights.push({
        id: 'ins-fuel',
        title: `${lowFuelVehs.length} fleet vehicle(s) below 25% fuel`,
        action: `Schedule refueling for ${lowFuelVehs.map((v) => v.code).join(', ')} during berth changeover.`,
        severity: 'info',
      });
    }

    const approaching = state.ships.filter((s) => s.status === 'approaching' && !s.assignedBerthId);
    if (approaching.length > 0) {
      insights.push({
        id: 'ins-ship',
        title: `${approaching.length} approaching vessel(s) awaiting berth confirmation`,
        action: `Assign ${approaching[0].name} to Berth 3 to preserve the 5–7 minute berth window.`,
        severity: 'info',
      });
    }

    return insights;
  },

  getHourlyActivitySeries() {
    return [
      { hour: '06:00', containersMoved: 42, craneUtil: 68, truckQueueMin: 4 },
      { hour: '08:00', containersMoved: 58, craneUtil: 76, truckQueueMin: 5 },
      { hour: '10:00', containersMoved: 74, craneUtil: 84, truckQueueMin: 6 },
      { hour: '12:00', containersMoved: 69, craneUtil: 81, truckQueueMin: 5 },
      { hour: '14:00', containersMoved: 85, craneUtil: 89, truckQueueMin: 4 },
      { hour: '16:00', containersMoved: 92, craneUtil: 91, truckQueueMin: 3 },
      { hour: '18:00', containersMoved: 78, craneUtil: 82, truckQueueMin: 4 },
    ];
  },

  getPredictiveMaintenanceFlags(cranes: Crane[], vehicles: Vehicle[]) {
    const craneFlags = cranes
      .filter((c) => c.health < 75 || c.totalOperatingHours > 2200)
      .map((c) => ({
        assetId: c.id,
        code: c.code,
        name: c.name,
        category: 'Crane' as const,
        health: c.health,
        nextDue: c.nextServiceDue,
        risk: c.health < 60 ? ('Critical' as const) : ('Warning' as const),
        ruleReason:
          c.health < 60
            ? `Health ${c.health}% below 60% threshold`
            : `Operating hours (${c.totalOperatingHours}h) & health (${c.health}%) indicate hydraulic service needed`,
      }));

    const vehicleFlags = vehicles
      .filter((v) => v.health < 78 || v.maintenanceStatus !== 'OK')
      .map((v) => ({
        assetId: v.id,
        code: v.code,
        name: v.name,
        category: 'Vehicle' as const,
        health: v.health,
        nextDue: v.nextServiceDue,
        risk: v.health < 65 ? ('Critical' as const) : ('Warning' as const),
        ruleReason:
          v.maintenanceStatus === 'Required'
            ? `Maintenance required immediately (health ${v.health}%)`
            : `Health ${v.health}% approaching 75% service threshold`,
      }));

    return [...craneFlags, ...vehicleFlags];
  },
};
