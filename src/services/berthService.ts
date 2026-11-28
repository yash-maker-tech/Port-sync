import { Berth, Ship } from '../models/types';

export interface BerthRecommendation {
  berth: Berth;
  score: number;
  isSuitable: boolean;
  reasons: string[];
}

export const berthService = {
  recommendBerthsForShip(ship: Ship, berths: Berth[]): BerthRecommendation[] {
    return berths
      .map((berth) => {
        const lengthOk = ship.lengthMeters <= berth.maxLengthMeters;
        const draftOk = ship.draftMeters <= berth.maxDraftMeters;
        const isSuitable = lengthOk && draftOk && berth.status !== 'maintenance';

        let score = 0;
        const reasons: string[] = [];

        if (berth.status === 'available') {
          score += 45;
          reasons.push('Berth immediately available');
        } else if (berth.status === 'occupied') {
          score += 12;
          reasons.push('Currently occupied (queue required)');
        } else {
          reasons.push(`Status: ${berth.status}`);
        }

        if (lengthOk && draftOk) {
          score += 30;
          reasons.push(`Fits vessel (${ship.lengthMeters}m / ${ship.draftMeters}m draft)`);
        } else {
          reasons.push('Vessel exceeds berth dimensions');
        }

        const priorityBonus = ship.priority === 'high' ? 15 : ship.priority === 'medium' ? 10 : 5;
        score += priorityBonus;
        reasons.push(`${ship.priority.toUpperCase()} priority slot weighting`);

        const craneBonus = Math.min(10, berth.craneIds.length * 3.5);
        score += Math.round(craneBonus);
        reasons.push(`${berth.craneIds.length} quay cranes stationed`);

        return {
          berth,
          score: Math.min(100, Math.round(score)),
          isSuitable,
          reasons,
        };
      })
      .sort((a, b) => b.score - a.score);
  },
};
