export const DEFAULT_PARAMS = {
  monotonyPenaltyAlpha: 35,
  maxCapacity: 250,
  hybridWeightHeuristic: 0.85,
  hybridWeightQL: 0.75,
};

const MAX_TIER_ENTROPY = Math.log2(10); // Entropi maksimum teoretis untuk 10 tier (T-01 s.d. T-10)

export function calculateAssignmentCost(staff, ticket, params = DEFAULT_PARAMS) {
  const alpha = params.monotonyPenaltyAlpha ?? DEFAULT_PARAMS.monotonyPenaltyAlpha;
  const maxCapacity = params.maxCapacity ?? DEFAULT_PARAMS.maxCapacity;

  const projectedLoad = staff.activeLoad + ticket.effectiveWeight;
  const duplicateCount = staff.tickets.filter((t) => t.tierId === ticket.tierId).length;
  const monotonyPenalty = duplicateCount * alpha;

  const overloadExcess = Math.max(0, projectedLoad - maxCapacity);
  const overloadPenalty = overloadExcess * 3;

  const extremeCount = ticket.level >= 9 ? staff.tickets.filter((t) => t.level >= 9).length : 0;
  const extremePenalty = extremeCount * 60;

  const totalCost = projectedLoad + monotonyPenalty + overloadPenalty + extremePenalty;

  return {
    projectedLoad,
    baseCost: projectedLoad,
    duplicateCount,
    monotonyPenalty,
    overloadPenalty,
    extremePenalty,
    totalCost,
  };
}

export function computeEvaluationMetrics(staffList, executionTimeMs = 0) {
  const active = staffList.filter((s) => s.status === 'ACTIVE');
  const k = active.length;

  if (k === 0) {
    return {
      avgLoad: 0,
      minLoad: 0,
      maxLoad: 0,
      stdDevLoad: 0,
      jainsFairness: 1,
      diversityEntropy: 0,
      compositeScore: 0,
      executionTimeMs: Number(executionTimeMs.toFixed(3)),
    };
  }

  const loads = active.map((s) => s.activeLoad);
  const sumLoad = loads.reduce((acc, v) => acc + v, 0);
  const avgLoad = sumLoad / k;
  const minLoad = Math.min(...loads);
  const maxLoad = Math.max(...loads);

  const variance = loads.reduce((acc, v) => acc + (v - avgLoad) ** 2, 0) / k;
  const stdDevLoad = Math.sqrt(variance);

  const sumSquares = loads.reduce((acc, v) => acc + v ** 2, 0);
  const jainsFairness = sumSquares === 0 ? 1 : sumLoad ** 2 / (k * sumSquares);

  const entropies = active.map((s) => {
    const total = s.tickets.length;
    if (total <= 1) return 0;
    const counts = new Map();
    s.tickets.forEach((t) => counts.set(t.tierId, (counts.get(t.tierId) ?? 0) + 1));
    let h = 0;
    counts.forEach((c) => {
      const p = c / total;
      h -= p * Math.log2(p);
    });
    return h;
  });
  const diversityEntropy = entropies.reduce((acc, v) => acc + v, 0) / k;

  // Efisiensi Pemerataan Beban Linier: 1 - (σ / μ)
  const loadBalanceEfficiency = avgLoad === 0 ? 0 : Math.max(0, 1 - stdDevLoad / avgLoad);
  // Efisiensi Diversitas Tugas Ternormalisasi: H' / log2(10)
  const normalizedEntropy = Math.min(1, diversityEntropy / MAX_TIER_ENTROPY);
  // Indeks Efektivitas Gabungan (0–100%)
  const compositeScore = sumLoad === 0 ? 0 : (loadBalanceEfficiency * 0.5 + normalizedEntropy * 0.5) * 100;

  return {
    avgLoad: Number(avgLoad.toFixed(1)),
    minLoad,
    maxLoad,
    stdDevLoad: Number(stdDevLoad.toFixed(2)),
    jainsFairness: Number(jainsFairness.toFixed(4)),
    diversityEntropy: Number(diversityEntropy.toFixed(3)),
    compositeScore: Number(compositeScore.toFixed(2)),
    executionTimeMs: Number(executionTimeMs.toFixed(3)),
  };
}

export function rankCandidates(candidates) {
  const sorted = [...candidates].sort((a, b) => {
    if (Math.abs(a.score - b.score) > 1e-6) return a.score - b.score;
    return a.staff.activeLoad - b.staff.activeLoad;
  });
  return {
    selected: sorted[0] ?? null,
    rankings: sorted,
  };
}