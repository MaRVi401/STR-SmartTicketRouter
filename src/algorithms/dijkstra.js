import { calculateAssignmentCost, rankCandidates } from './costModel';

/**
 * Dijkstra: mengevaluasi semua staf aktif dan memilih biaya kumulatif g(n) terkecil (tanpa heuristik).
 */
export function selectStaffDijkstra(ticket, staffList, params) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  return rankCandidates(
    activeStaff.map((staff) => {
      const breakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
      const g = breakdown.totalCost;
      return {
        staff,
        score: g,
        gScore: g,
        hScore: 0,
        qScore: 0,
        breakdown,
        reason: `Dijkstra g(n)=${g.toFixed(1)} (beban awal ${staff.activeLoad}, penalti monoton +${breakdown.monotonyPenalty})`,
      };
    }),
  );
}