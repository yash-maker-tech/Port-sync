import {
  AllocationRecommendation,
  AllocationWeights,
  Berth,
  Container,
  Crane,
  Driver,
  PriorityLevel,
  RankedOption,
  Ship,
  Vehicle,
  Warehouse,
} from '../models/types';

export const DEFAULT_ALLOCATION_WEIGHTS: AllocationWeights = {
  availability: 0.22,
  health: 0.2,
  fuel: 0.14,
  warehouseCapacity: 0.14,
  priority: 0.12,
  distance: 0.1,
  eta: 0.08,
};

const priorityFactor = (p: PriorityLevel) => (p === 'high' ? 100 : p === 'medium' ? 75 : 50);

const calcDistance = (x1: number, y1: number, x2: number, y2: number) =>
  Math.round(Math.hypot(x2 - x1, y2 - y1) * 1.4);

export const allocationEngine = {
  /**
   * Deterministic, rule-based weighted scoring engine (simulated optimization).
   * Evaluates 7 operational signals: Availability, Equipment Health, Fuel Level,
   * Warehouse Capacity, Container Priority, Distance, and ETA.
   */
  generateRecommendation(params: {
    ship?: Ship;
    container?: Container;
    berths: Berth[];
    cranes: Crane[];
    vehicles: Vehicle[];
    drivers: Driver[];
    warehouses: Warehouse[];
    weights?: AllocationWeights;
  }): AllocationRecommendation {
    const {
      ship,
      container,
      berths,
      cranes,
      vehicles,
      drivers,
      warehouses,
      weights = DEFAULT_ALLOCATION_WEIGHTS,
    } = params;

    const priority: PriorityLevel = container?.priority || ship?.priority || 'medium';
    const targetBerth =
      berths.find((b) => b.id === ship?.assignedBerthId) ||
      berths.find((b) => b.status === 'available') ||
      berths[0];

    const originX = targetBerth ? targetBerth.x : 470;
    const originY = targetBerth ? targetBerth.y : 140;

    // 1. Rank Cranes
    const rankedCranes: RankedOption<Crane>[] = cranes
      .map((crane) => {
        const availabilityScore = crane.isAvailable && crane.status !== 'critical' ? 100 : 10;
        const healthScore = crane.health;
        const fuelScore = crane.fuelOrPowerType === 'Electric' ? 98 : 85;
        const dist = calcDistance(crane.x, crane.y, originX, originY);
        const distanceScore = Math.max(20, 100 - Math.round(dist / 8));
        const priorityEtaScore =
          (priorityFactor(priority) + (crane.berthId === targetBerth?.id ? 100 : 65)) / 2;

        const score = Math.round(
          availabilityScore * weights.availability +
            healthScore * weights.health +
            fuelScore * weights.fuel +
            distanceScore * weights.distance +
            priorityEtaScore * (weights.priority + weights.eta) +
            80 * weights.warehouseCapacity
        );

        const reasons: string[] = [];
        if (crane.isAvailable) reasons.push('Available for immediate tasking');
        else reasons.push('Currently assigned or offline');
        if (crane.berthId === targetBerth?.id) reasons.push(`Stationed directly at ${targetBerth.code}`);
        reasons.push(`Health ${crane.health}% · ${crane.liftsPerHour} lifts/hr`);

        return {
          item: crane,
          score: Math.min(99, score),
          reasons,
          estimatedDistanceMeters: dist,
          breakdown: {
            availabilityScore,
            healthScore,
            fuelScore,
            distanceScore,
            priorityEtaScore: Math.round(priorityEtaScore),
          },
        };
      })
      .sort((a, b) => b.score - a.score);

    // 2. Rank Vehicles
    const rankedVehicles: RankedOption<Vehicle>[] = vehicles
      .map((veh) => {
        const availabilityScore = veh.isAvailable && veh.status !== 'critical' ? 100 : 15;
        const healthScore = veh.health;
        const fuelScore = veh.fuelLevel;
        const dist = calcDistance(veh.x, veh.y, originX, originY);
        const distanceScore = Math.max(15, 100 - Math.round(dist / 9));
        const priorityEtaScore = priorityFactor(priority);

        const score = Math.round(
          availabilityScore * weights.availability +
            healthScore * weights.health +
            fuelScore * weights.fuel +
            distanceScore * weights.distance +
            priorityEtaScore * (weights.priority + weights.eta) +
            85 * weights.warehouseCapacity
        );

        const reasons: string[] = [];
        reasons.push(veh.isAvailable ? 'Idle & ready' : 'Busy / Maintenance');
        reasons.push(`Fuel ${veh.fuelLevel}% · Health ${veh.health}%`);
        reasons.push(`${dist}m from quay`);

        return {
          item: veh,
          score: Math.min(99, score),
          reasons,
          estimatedDistanceMeters: dist,
          breakdown: {
            availabilityScore,
            healthScore,
            fuelScore,
            distanceScore,
            priorityEtaScore,
          },
        };
      })
      .sort((a, b) => b.score - a.score);

    // 3. Rank Drivers
    const topVehicleType = rankedVehicles[0]?.item.type;
    const rankedDrivers: RankedOption<Driver>[] = drivers
      .map((drv) => {
        const availabilityScore = drv.isAvailable ? 100 : 20;
        const healthScore = drv.fatigueScore;
        const certifiedBonus = topVehicleType && drv.certifiedTypes.includes(topVehicleType) ? 100 : 65;
        const score = Math.round(
          availabilityScore * 0.35 +
            healthScore * 0.25 +
            drv.efficiencyRating * 0.25 +
            certifiedBonus * 0.15
        );

        const reasons = [
          drv.isAvailable ? `Available (${drv.shift} shift)` : 'Assigned to active haul',
          `Efficiency ${drv.efficiencyRating}% · Alertness ${drv.fatigueScore}%`,
          topVehicleType && drv.certifiedTypes.includes(topVehicleType)
            ? `Certified for ${topVehicleType}`
            : `Certified: ${drv.certifiedTypes.join(', ')}`,
        ];

        return {
          item: drv,
          score: Math.min(99, score),
          reasons,
          estimatedDistanceMeters: 0,
          breakdown: {
            availabilityScore,
            healthScore,
            fuelScore: 100,
            distanceScore: 100,
            priorityEtaScore: certifiedBonus,
          },
        };
      })
      .sort((a, b) => b.score - a.score);

    // 4. Rank Warehouses
    const rankedWarehouses = warehouses
      .map((wh) => {
        const availableSlots = Math.max(0, wh.capacity - wh.occupied - wh.incomingContainers);
        const utilPct = Math.round((wh.occupied / wh.capacity) * 100);
        const specialtyMatch =
          container && wh.specialty.toLowerCase().includes(container.cargoType.split(' ')[0].toLowerCase())
            ? 15
            : 0;
        const score = Math.min(99, Math.round(100 - utilPct * 0.75 + specialtyMatch));
        return {
          warehouse: wh,
          score,
          availableSlots,
          reason: `${availableSlots} free slots (${utilPct}% utilized) · ${wh.specialty}`,
        };
      })
      .sort((a, b) => b.score - a.score);

    const bestWh = rankedWarehouses[0] || null;
    const dispatchMode = container?.dispatchMode || (priority === 'high' ? 'Rail' : 'Road');
    const suggestedTime = new Date(Date.now() + (priority === 'high' ? 25 : 55) * 60 * 1000).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });

    return {
      id: `rec-${Date.now()}`,
      createdAt: new Date().toISOString(),
      targetShipId: ship?.id,
      targetContainerId: container?.id,
      priority,
      recommendedCrane: rankedCranes[0] || null,
      alternativeCranes: rankedCranes.slice(1, 4),
      recommendedVehicle: rankedVehicles[0] || null,
      alternativeVehicles: rankedVehicles.slice(1, 4),
      recommendedDriver: rankedDrivers[0] || null,
      alternativeDrivers: rankedDrivers.slice(1, 4),
      recommendedWarehouse: bestWh,
      recommendedDispatchTiming: {
        suggestedTime,
        mode: dispatchMode,
        reason: `Avoids peak quay congestion window; ${dispatchMode} slot aligned with ${priority} priority.`,
      },
      status: 'pending',
      engineNote: 'Rule-based weighted scoring simulation (7 signals) — deterministic prototype logic.',
    };
  },
};
