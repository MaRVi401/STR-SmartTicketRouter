import { calculateAssignmentCost } from './costModel';
import { sharedQLAgent } from './qLearning';

/**
 * Algoritma Hybrid (A* + Q-Learning):
 * Menggabungkan presisi heuristik pemerataan beban A* dengan kebijakan adaptif Q-Learning:
 * f_hybrid(n) = g(n) + w1 * h(n) - w2 * Q(s, a)
 */
export function selectStaffHybrid(ticket, staffList, params, agent = sharedQLAgent) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const w1 = params?.hybridWeightHeuristic ?? 0.6;
  const w2 = params?.hybridWeightQL ?? 0.4;

  const totalCurrentLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0);
  const avgTeamLoad = totalCurrentLoad / activeStaff.length;
  const idealAverageAfterTicket = (totalCurrentLoad + ticket.effectiveWeight) / activeStaff.length;

  const candidates = activeStaff.map((staff) => {
    const costBreakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
    const gScore = costBreakdown.totalCost;

    // Komponen Heuristik A*
    const gapFromIdeal = Math.max(0, costBreakdown.projectedLoad - idealAverageAfterTicket);
    const hScore = gapFromIdeal * 1.35;

    // Komponen Policy Q-Learning
    const tierBucket = ticket.level <= 3 ? 'L' : ticket.level <= 7 ? 'M' : 'H';
    const relLoad = avgTeamLoad === 0 ? 0 : staff.activeLoad / Math.max(1, avgTeamLoad);
    const loadBucket = relLoad < 0.75 ? 'LOW' : relLoad <= 1.15 ? 'MID' : 'HIGH';
    const isMonoton = staff.tickets.some((t) => t.tierId === ticket.tierId) ? 'DUP' : 'NEW';
    const stateKey = `${tierBucket}_${loadBucket}_${isMonoton}`;
    const qValue = agent.getQValue(stateKey);

    // Evaluasi Hybrid (meminimalkan biaya + deviasi heuristik, memaksimalkan Q-value)
    const hybridScore = gScore + w1 * hScore - w2 * qValue;

    return {
      staff,
      score: hybridScore,
      gScore,
      hScore,
      qScore: qValue,
      breakdown: costBreakdown,
      reason: `Hybrid f=${hybridScore.toFixed(1)} [g=${gScore.toFixed(0)} + ${w1}·h(${hScore.toFixed(1)}) - ${w2}·Q(${qValue.toFixed(1)})]`,
    };
  });

  candidates.sort((a, b) => a.score - b.score);
  return {
    selected: candidates[0],
    rankings: candidates,
  };
}