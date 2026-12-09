import { calculateAssignmentCost } from './costModel';

/**
 * Adaptasi A-Star (A*) dengan Heuristik Keseimbangan Global:
 * f(n) = g(n) + h(n)
 * di mana h(n) mengukur deviasi proyeksi beban staf terhadap rata-rata beban ideal seluruh tim.
 */
export function selectStaffAStar(ticket, staffList, params) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const totalCurrentLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0);
  const idealAverageAfterTicket = (totalCurrentLoad + ticket.effectiveWeight) / activeStaff.length;

  const candidates = activeStaff.map((staff) => {
    const costBreakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
    const gScore = costBreakdown.totalCost;

    // Heuristik h(n): seberapa jauh proyeksi beban staf ini melampaui rata-rata ideal tim
    const gapFromIdeal = Math.max(0, costBreakdown.projectedLoad - idealAverageAfterTicket);
    const hScore = gapFromIdeal * 1.35;
    const fScore = gScore + hScore;

    return {
      staff,
      score: fScore,
      gScore,
      hScore,
      qScore: 0,
      breakdown: costBreakdown,
      reason: `A* f(n)=${fScore.toFixed(1)} [g=${gScore.toFixed(0)} + h=${hScore.toFixed(1)} deviasi rata-rata]`,
    };
  });

  candidates.sort((a, b) => a.score - b.score);
  return {
    selected: candidates[0],
    rankings: candidates,
  };
}