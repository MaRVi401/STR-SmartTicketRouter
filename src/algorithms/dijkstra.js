import { calculateAssignmentCost, rankCandidates } from './costModel';

/**
 * Dijkstra: mengevaluasi semua staf aktif dan memilih biaya kumulatif g(n) terkecil (tanpa heuristik).
 */
export function selectStaffDijkstra(ticket, staffList, params) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  return rankCandidates(
    activeStaff.map((staff) => {
      const breakdown = calculateAssignmentCost(staff, ticket, params);
      const g = breakdown.totalCost;
      const novelNote =
        breakdown.duplicateCount === 0
          ? `belum pernah menangani ${ticket.tierId}`
          : `sudah memegang ${breakdown.duplicateCount} tiket ${ticket.tierId}`;

      return {
        staff,
        score: g,
        gScore: g,
        hScore: 0,
        qScore: 0,
        breakdown,
        plainReason: `${staff.name} memiliki total biaya langsung terendah (${g.toFixed(0)} poin) dengan beban awal ${staff.activeLoad} pt dan ${novelNote}.`,
        reason: `Dijkstra g(n)=${g.toFixed(1)} (beban awal ${staff.activeLoad}, penalti monoton +${breakdown.monotonyPenalty})`,
      };
    }),
  );
}