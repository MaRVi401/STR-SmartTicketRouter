export const DEFAULT_PARAMS = {
  monotonyPenaltyAlpha: 35, // α: penalti per tiket bertipe sama yang sudah dipegang staf
  maxCapacity: 250, // C_max: batas beban aktif per staf (poin)
  hybridWeightHeuristic: 0.6, // w1
  hybridWeightQL: 0.4, // w2
};

const OVERLOAD_BLOCK_PENALTY = 1000; // melewati C_max padahal staf lain masih muat
const OVERLOAD_SOFT_FACTOR = 3; // melewati C_max dan tidak ada alternatif
const EXTREME_PENALTY = 250;
const EXTREME_LEVEL = 9; // T-09 dan T-10

/**
 * Cost(j, t) = L_j + W_eff(t) + P_monoton + P_overload + P_extreme
 */
export function calculateAssignmentCost(staff, ticket, activeStaff, params = DEFAULT_PARAMS) {
  const { monotonyPenaltyAlpha = 35, maxCapacity = 250 } = params;

  const sameTierCount = staff.tickets.filter((t) => t.tierId === ticket.tierId).length;
  const monotonyPenalty = monotonyPenaltyAlpha * sameTierCount;

  const projectedLoad = staff.activeLoad + ticket.effectiveWeight;
  const hasAvailableAlternative = activeStaff.some(
    (s) => s.id !== staff.id && s.activeLoad + ticket.effectiveWeight <= maxCapacity,
  );

  let overloadPenalty = 0;
  if (projectedLoad > maxCapacity) {
    overloadPenalty = hasAvailableAlternative ? OVERLOAD_BLOCK_PENALTY : (projectedLoad - maxCapacity) * OVERLOAD_SOFT_FACTOR;
  }

  // Tiket T-09/T-10 tidak ditumpuk pada staf yang sudah memegang T-09/T-10,
  // selama masih ada staf lain yang belum memegang tiket ekstrem.
  let extremePenalty = 0;
  if (ticket.level >= EXTREME_LEVEL && staff.tickets.some((t) => t.level >= EXTREME_LEVEL)) {
    const otherWithoutExtreme = activeStaff.some(
      (s) => s.id !== staff.id && !s.tickets.some((t) => t.level >= EXTREME_LEVEL),
    );
    if (otherWithoutExtreme) extremePenalty = EXTREME_PENALTY;
  }

  const totalCost = staff.activeLoad + ticket.effectiveWeight + monotonyPenalty + overloadPenalty + extremePenalty;

  return { totalCost, projectedLoad, monotonyPenalty, overloadPenalty, extremePenalty, sameTierCount };
}

/**
 * Mengurutkan kandidat dari skor terkecil. Jika skor sama, pilih staf yang bebannya lebih ringan
 * (mencegah bias ke staf pertama pada kondisi seri).
 */
export function rankCandidates(candidates) {
  const rankings = [...candidates].sort(
    (a, b) => a.score - b.score || a.staff.activeLoad - b.staff.activeLoad || a.staff.tickets.length - b.staff.tickets.length,
  );
  return { selected: rankings[0], rankings };
}

/** Empat metrik evaluasi BAB IV (hanya menghitung staf ACTIVE). */
export function computeEvaluationMetrics(staffList, executionTimeMs = 0) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  const K = activeStaff.length;

  if (K === 0) {
    return { stdDevLoad: 0, jainsFairness: 1, diversityEntropy: 0, avgLoad: 0, maxLoad: 0, minLoad: 0, executionTimeMs };
  }

  const loads = activeStaff.map((s) => s.activeLoad);
  const sumLoad = loads.reduce((acc, v) => acc + v, 0);
  const avgLoad = sumLoad / K;

  // 1. Standar deviasi beban: mendekati 0 = merata
  const variance = loads.reduce((acc, v) => acc + (v - avgLoad) ** 2, 0) / K;
  const stdDevLoad = Math.sqrt(variance);

  // 2. Jain's Fairness Index: mendekati 1 = adil
  const sumSqLoad = loads.reduce((acc, v) => acc + v * v, 0);
  const jainsFairness = sumSqLoad === 0 ? 1 : (sumLoad * sumLoad) / (K * sumSqLoad);

  // 3. Rata-rata Shannon Entropy tipe tiket per staf: makin besar = makin beragam
  let totalEntropy = 0;
  activeStaff.forEach((staff) => {
    const total = staff.tickets.length;
    if (total <= 1) return;
    const freq = {};
    staff.tickets.forEach((t) => { freq[t.tierId] = (freq[t.tierId] || 0) + 1; });
    Object.values(freq).forEach((count) => {
      const p = count / total;
      totalEntropy -= p * Math.log2(p);
    });
  });
  const diversityEntropy = totalEntropy / K;

  return {
    stdDevLoad: Number(stdDevLoad.toFixed(2)),
    jainsFairness: Number(jainsFairness.toFixed(4)),
    diversityEntropy: Number(diversityEntropy.toFixed(3)),
    avgLoad: Number(avgLoad.toFixed(1)),
    maxLoad: Math.max(...loads),
    minLoad: Math.min(...loads),
    executionTimeMs: Number(executionTimeMs.toFixed(3)),
  };
}