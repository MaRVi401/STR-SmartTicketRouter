import { calculateAssignmentCost, rankCandidates } from './costModel';
import { ASTAR_HEURISTIC_FACTOR } from './astar';
import { buildStateKey, sharedQLAgent } from './qLearning';

/**
 * Hybrid (A* + Q-Learning): f = g(n) + w1·h(n) − w2·Q(s, a)
 */
export function selectStaffHybrid(ticket, staffList, params, agent = sharedQLAgent) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const w1 = params?.hybridWeightHeuristic ?? 0.6;
  const w2 = params?.hybridWeightQL ?? 0.4;

  const totalLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0);
  const avgTeamLoad = totalLoad / activeStaff.length;
  const idealAverage = (totalLoad + ticket.effectiveWeight) / activeStaff.length;

  return rankCandidates(
    activeStaff.map((staff) => {
      const breakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
      const g = breakdown.totalCost;
      const h = Math.max(0, breakdown.projectedLoad - idealAverage) * ASTAR_HEURISTIC_FACTOR;
      const q = agent.getQValue(buildStateKey(staff, ticket, avgTeamLoad));
      const f = g + w1 * h - w2 * q;
      return {
        staff,
        score: f,
        gScore: g,
        hScore: h,
        qScore: q,
        breakdown,
        reason: `Hybrid f=${f.toFixed(1)} [g=${g.toFixed(0)} + ${w1}·h(${h.toFixed(1)}) − ${w2}·Q(${q.toFixed(1)})]`,
      };
    }),
  );
}