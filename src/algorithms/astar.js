import { calculateAssignmentCost, rankCandidates } from './costModel';

export const ASTAR_HEURISTIC_FACTOR = 1.35;

/**
 * A*: f(n) = g(n) + h(n), dengan h(n) = deviasi beban proyeksi staf terhadap rata-rata ideal tim.
 */
export function selectStaffAStar(ticket, staffList, params) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const totalLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0);
  const idealAverage = (totalLoad + ticket.effectiveWeight) / activeStaff.length;

  return rankCandidates(
    activeStaff.map((staff) => {
      const breakdown = calculateAssignmentCost(staff, ticket, params);
      const projectedLoad = breakdown.projectedLoad ?? staff.activeLoad + ticket.effectiveWeight;
      const g = breakdown.totalCost;
      const h = Math.max(0, projectedLoad - idealAverage) * ASTAR_HEURISTIC_FACTOR;
      const f = g + h;
      const gapText =
        projectedLoad <= idealAverage
          ? `masih di bawah rata-rata ideal tim (${idealAverage.toFixed(0)} pt)`
          : `melebihi rata-rata ideal tim sebesar ${(projectedLoad - idealAverage).toFixed(0)} pt`;

      return {
        staff,
        score: f,
        gScore: g,
        hScore: h,
        qScore: 0,
        breakdown,
        plainReason: `Setelah ditambah tiket ini (${projectedLoad} pt), beban ${staff.name} ${gapText} sehingga menjaga tinggi beban tim tetap sejajar.`,
        reason: `A* f(n)=${f.toFixed(1)} [g=${g.toFixed(0)} + h=${h.toFixed(1)}]`,
      };
    }),
  );
}