export const DEFAULT_PARAMS = {
  monotonyPenaltyAlpha: 35, // Penalti jika staf mendapat tipe tiket yang sama berulang
  maxCapacity: 250,         // Batas maksimal beban aktif per staf
  hybridWeightHeuristic: 0.6,
  hybridWeightQL: 0.4,
};

/**
 * Menghitung biaya penugasan tiket ke staf tertentu sesuai PRD Bab 4.2:
 * Cost(j, t) = L_j + W_eff + P_monoton(j, T_i) + P_overload(j)
 */
export function calculateAssignmentCost(staff, ticket, allActiveStaff, params = DEFAULT_PARAMS) {
  const { monotonyPenaltyAlpha = 35, maxCapacity = 250 } = params;

  // Hitung berapa kali staf ini sudah memegang tipe tiket yang sama (T-01 .. T-10)
  const sameTierCount = staff.tickets.filter((t) => t.tierId === ticket.tierId).length;
  const monotonyPenalty = monotonyPenaltyAlpha * sameTierCount;

  // Cek apakah melebihi kapasitas maksimal (jika masih ada staf lain yang muat, beri penalti besar)
  const projectedLoad = staff.activeLoad + ticket.effectiveWeight;
  const hasAvailableAlternative = allActiveStaff.some(
    (s) => s.id !== staff.id && s.activeLoad + ticket.effectiveWeight <= maxCapacity
  );

  let overloadPenalty = 0;
  if (projectedLoad > maxCapacity) {
    overloadPenalty = hasAvailableAlternative ? 1000 : (projectedLoad - maxCapacity) * 3;
  }

  // Batasan khusus tiket T-09 & T-10 (maksimal 1 tiket ekstrem aktif jika ada staf lain yang belum pegang)
  let extremePenalty = 0;
  if (ticket.level >= 9 && sameTierCount >= 1) {
    const othersWithoutExtreme = allActiveStaff.some(
      (s) => s.id !== staff.id && !s.tickets.some((t) => t.level >= 9)
    );
    if (othersWithoutExtreme) extremePenalty = 250;
  }

  const totalCost =
    staff.activeLoad + ticket.effectiveWeight + monotonyPenalty + overloadPenalty + extremePenalty;

  return {
    totalCost,
    projectedLoad,
    monotonyPenalty,
    overloadPenalty,
    extremePenalty,
    sameTierCount,
  };
}

/**
 * Menghitung 4 Metrik Evaluasi BAB IV (PRD Bab 6)
 */
export function computeEvaluationMetrics(staffList, executionTimeMs = 0) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  const K = activeStaff.length;

  if (K === 0) {
    return {
      stdDevLoad: 0,
      jainsFairness: 1,
      diversityEntropy: 0,
      avgLoad: 0,
      maxLoad: 0,
      minLoad: 0,
      executionTimeMs,
    };
  }

  const loads = activeStaff.map((s) => s.activeLoad);
  const sumLoad = loads.reduce((acc, v) => acc + v, 0);
  const avgLoad = sumLoad / K;

  // 1. Standar Deviasi Beban Kerumitan (sigma_L) -> Mendekati 0 semakin merata
  const variance = loads.reduce((acc, v) => acc + Math.pow(v - avgLoad, 2), 0) / K;
  const stdDevLoad = Math.sqrt(variance);

  // 2. Jain's Fairness Index -> Mendekati 1.0 semakin adil
  const sumSqLoad = loads.reduce((acc, v) => acc + v * v, 0);
  const jainsFairness = sumSqLoad === 0 ? 1 : (sumLoad * sumLoad) / (K * sumSqLoad);

  // 3. Rata-rata Shannon Entropy untuk Diversitas Tipe Tiket (T-01 .. T-10) per staf
  let totalEntropy = 0;
  activeStaff.forEach((staff) => {
    const totalTickets = staff.tickets.length;
    if (totalTickets <= 1) return;

    const freqMap = {};
    staff.tickets.forEach((t) => {
      freqMap[t.tierId] = (freqMap[t.tierId] || 0) + 1;
    });

    let entropy = 0;
    Object.values(freqMap).forEach((count) => {
      const p = count / totalTickets;
      entropy -= p * Math.log2(p);
    });
    totalEntropy += entropy;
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