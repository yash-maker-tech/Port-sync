import { Berth, Crane, RankedOption, SimulationResult, WhatIfScenario } from '../models/types';

export const PRESET_SCENARIOS: WhatIfScenario[] = [
  {
    id: 'scen-crane3-berth2',
    title: 'Crane 3 fails at Berth 2',
    description:
      'Hydraulic pressure drop forces immediate shutdown of Crane 3 during MV Pacific Pioneer unloading.',
    failedCraneId: 'crane-3',
    affectedBerthId: 'berth-2',
  },
  {
    id: 'scen-crane1-berth1',
    title: 'Crane 1 spreader fault at Berth 1',
    description:
      'Spreader lock sensor fault halts Crane 1 on MV Nordic Horizon; evaluates cross-berth crane reassignment.',
    failedCraneId: 'crane-1',
    affectedBerthId: 'berth-1',
  },
];

export const simulationEngine = {
  /**
   * Clones current crane/berth state in memory and runs a non-destructive What-If simulation.
   * Operational state is NOT modified until the operator clicks Approve.
   */
  runScenario(
    scenario: WhatIfScenario,
    cranes: Crane[],
    berths: Berth[]
  ): SimulationResult {
    const clonedCranes = cranes.map((c) => ({ ...c }));
    const failedCrane =
      clonedCranes.find((c) => c.id === scenario.failedCraneId) || clonedCranes[2];
    const affectedBerth =
      berths.find((b) => b.id === scenario.affectedBerthId) || berths[1];

    // Mark failed crane unavailable in simulation sandbox only
    failedCrane.isAvailable = false;
    failedCrane.status = 'critical';

    const candidates: RankedOption<Crane>[] = clonedCranes
      .filter((c) => c.id !== failedCrane.id && c.isAvailable && c.status !== 'critical')
      .map((c) => {
        const sameBerth = c.berthId === affectedBerth.id;
        const dist = Math.round(Math.hypot(c.x - failedCrane.x, c.y - failedCrane.y) * 1.3);
        const score = Math.min(
          99,
          Math.round(
            c.health * 0.45 +
              (sameBerth ? 100 : 55) * 0.35 +
              Math.min(100, c.liftsPerHour * 2.5) * 0.2
          )
        );
        const reasons: string[] = [];
        if (sameBerth) reasons.push(`Already stationed at ${affectedBerth.code} (zero transit)`);
        else reasons.push(`Cross-berth transfer (${dist}m)`);
        if (!c.assignedShipId) reasons.push('Idle & immediately available');
        else reasons.push('Reallocated from lower-priority task');
        reasons.push(`Health ${c.health}% · ${c.liftsPerHour} lifts/hr`);

        return {
          item: c,
          score,
          reasons,
          estimatedDistanceMeters: dist,
          breakdown: {
            availabilityScore: c.assignedShipId ? 70 : 100,
            healthScore: c.health,
            fuelScore: 95,
            distanceScore: sameBerth ? 100 : 65,
            priorityEtaScore: 90,
          },
        };
      })
      .sort((a, b) => b.score - a.score);

    const bestOption = candidates[0] || null;
    const replacementCrane = bestOption ? bestOption.item : null;

    const remainingContainers = 140;
    const origLifts = failedCrane.liftsPerHour || 33;
    const origMins = Math.round((remainingContainers / origLifts) * 60);

    const altLifts = replacementCrane ? replacementCrane.liftsPerHour : 18;
    const altMins = Math.round((remainingContainers / altLifts) * 60) + 6; // +6 min handoff
    const waitWithoutReallocationMinutes = 78;
    const dispatchDelayMinutes = Math.max(0, altMins - origMins);
    const timeSavedMinutes = Math.max(12, waitWithoutReallocationMinutes - dispatchDelayMinutes);

    return {
      scenario,
      failedCrane,
      affectedBerth,
      replacementCrane,
      alternativeCranes: candidates.slice(0, 3),
      originalPlan: {
        craneName: failedCrane.name,
        throughputLiftsPerHr: origLifts,
        estimatedCompletionMinutes: origMins,
        dispatchDelayMinutes: 0,
        portHealthImpact: 0,
      },
      alternativePlan: {
        craneName: replacementCrane ? replacementCrane.name : 'No backup available',
        throughputLiftsPerHr: altLifts,
        estimatedCompletionMinutes: altMins,
        dispatchDelayMinutes,
        waitWithoutReallocationMinutes,
        timeSavedMinutes,
        portHealthImpact: -3,
      },
      recommendationSummary: replacementCrane
        ? `Reassign ${replacementCrane.name} (${replacementCrane.health}% health, ${replacementCrane.liftsPerHour} lifts/hr) to ${affectedBerth.code}. Cuts projected delay from ${waitWithoutReallocationMinutes}m down to ${dispatchDelayMinutes}m (saves ${timeSavedMinutes}m).`
        : 'No healthy backup crane available; escalate to emergency maintenance.',
      status: 'active',
    };
  },
};
