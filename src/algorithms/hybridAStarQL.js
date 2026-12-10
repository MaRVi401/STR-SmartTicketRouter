import { DEFAULT_PARAMS, calculateAssignmentCost, rankCandidates } from './costModel';
import { buildStateKey, sharedQLAgent } from './qLearning';

export function selectStaffHybrid(ticket, staffList, params = DEFAULT_PARAMS, agent = sharedQLAgent) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const w1 = params.hybridWeightHeuristic ?? DEFAULT_PARAMS.hybridWeightHeuristic;
  const w2 = params.hybridWeightQL ?? DEFAULT_PARAMS.hybridWeightQL;

  const totalCurrentLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0);
  const avgTeamLoad = totalCurrentLoad / activeStaff.length;
  const idealProjectedLoad = (totalCurrentLoad + ticket.effectiveWeight) / activeStaff.length;
  const minProjectedLoad = Math.min(...activeStaff.map((s) => s.activeLoad + ticket.effectiveWeight));

  const rawCandidates = activeStaff.map((staff) => {
    const breakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
    const projectedLoad = staff.activeLoad + ticket.effectiveWeight;

    const excessOverIdeal = Math.max(0, projectedLoad - idealProjectedLoad);
    const dispersionGap = projectedLoad - minProjectedLoad;
    const hScore = 1.35 * excessOverIdeal + 0.45 * dispersionGap;

    const stateKey = buildStateKey(staff, ticket, avgTeamLoad);
    const qValue = agent.getQValue(stateKey);

    return {
      staff,
      breakdown,
      gScore: breakdown.totalCost,
      hScore,
      qValue,
      stateKey,
    };
  });

  const meanQ = rawCandidates.reduce((sum, c) => sum + c.qValue, 0) / rawCandidates.length;

  return rankCandidates(
    rawCandidates.map((c) => {
      const qAdvantage = c.qValue - meanQ;
      const score = c.gScore + w1 * c.hScore - w2 * qAdvantage;
      return {
        staff: c.staff,
        score,
        gScore: c.gScore,
        hScore: w1 * c.hScore,
        qScore: qAdvantage,
        breakdown: c.breakdown,
        reason: `Hybrid g=${c.gScore.toFixed(0)} + w1·h=${(w1 * c.hScore).toFixed(1)} − w2·ΔQ=${(w2 * qAdvantage).toFixed(1)} (${c.stateKey})`,
      };
    }),
  );
}