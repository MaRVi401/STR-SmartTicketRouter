import { DEFAULT_PARAMS, calculateAssignmentCost, rankCandidates } from './costModel';
import { buildStateKey, sharedQLAgent } from './qLearning';

const Q_ADVANTAGE_SCALE = 14; // Penyesuaian tambahan berbasis kebijakan RL (pt) di atas g(n)
const Q_NORM_DIVISOR = 20; // Skala karakteristik selisih nilai Q antarstate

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
    const breakdown = calculateAssignmentCost(staff, ticket, params);
    const projectedLoad = breakdown.projectedLoad ?? staff.activeLoad + ticket.effectiveWeight;

    // Mempertahankan biaya dasar g(n) penuh agar duplikat ke-2/ke-3 tetap dicegah saat semua kandidat berstatus DUP
    const gScore = breakdown.totalCost;

    // Heuristik dispersi beban untuk menjaga pemerataan pada tim kecil maupun besar (K = 2..10)
    const excessOverIdeal = Math.max(0, projectedLoad - idealProjectedLoad);
    const dispersionGap = projectedLoad - minProjectedLoad;
    const hScore = 1.5 * excessOverIdeal + 0.55 * dispersionGap;

    const stateKey = buildStateKey(staff, ticket, avgTeamLoad);
    const qValue = agent.getQValue(stateKey);

    return {
      staff,
      breakdown,
      gScore,
      hScore,
      qValue,
      stateKey,
    };
  });

  const meanQ = rawCandidates.reduce((sum, c) => sum + c.qValue, 0) / rawCandidates.length;

  return rankCandidates(
    rawCandidates.map((c) => {
      const qAdvantage = c.qValue - meanQ;
      const normalizedAdvantage = Math.tanh(qAdvantage / Q_NORM_DIVISOR);
      const weightedH = w1 * c.hScore;
      const weightedQ = w2 * (normalizedAdvantage * Q_ADVANTAGE_SCALE);
      const score = c.gScore + weightedH - weightedQ;

      const loadStatus =
        c.breakdown.projectedLoad <= idealProjectedLoad
          ? `beban kerjanya tetap terjaga merata (${c.staff.activeLoad} → ${c.breakdown.projectedLoad} pt)`
          : `selisih bebannya paling terkendali (${c.staff.activeLoad} → ${c.breakdown.projectedLoad} pt)`;
      const varietyStatus =
        c.breakdown.duplicateCount === 0
          ? `belum pernah memegang tiket ${ticket.tierId} sehingga variasi tugas tetap tinggi`
          : `memiliki nilai kebijakan RL yang lebih baik dibanding kandidat lain`;

      return {
        staff: c.staff,
        score,
        gScore: c.gScore,
        hScore: weightedH,
        qScore: weightedQ,
        qMode: 'advantage',
        breakdown: c.breakdown,
        plainReason: `${c.staff.name} dipilih karena ${loadStatus}, serta ${varietyStatus}.`,
        reason: `Hybrid g=${c.gScore.toFixed(0)} + w₁·h=${weightedH.toFixed(1)} − w₂·ΔQ_norm=${weightedQ.toFixed(1)} (${c.stateKey})`,
      };
    }),
  );
}