import { calculateAssignmentCost } from './costModel';

/**
 * Adaptasi Dijkstra untuk State-Space Ticket Assignment:
 * Mengevaluasi seluruh node staf aktif secara blind cost-based search tanpa heuristik pengarah,
 * memilih edge penugasan dengan akumulasi cost g(n) minimum.
 */
export function selectStaffDijkstra(ticket, staffList, params) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  // Priority queue sederhana berbasis biaya kumulatif g(n)
  const candidates = activeStaff.map((staff) => {
    const costBreakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
    const gScore = costBreakdown.totalCost;

    return {
      staff,
      score: gScore,
      gScore,
      hScore: 0,
      qScore: 0,
      breakdown: costBreakdown,
      reason: `Dijkstra g(n)=${gScore.toFixed(1)} (Beban awal: ${staff.activeLoad}, Penalti monoton: +${costBreakdown.monotonyPenalty})`,
    };
  });

  candidates.sort((a, b) => a.score - b.score);
  return {
    selected: candidates[0],
    rankings: candidates,
  };
}