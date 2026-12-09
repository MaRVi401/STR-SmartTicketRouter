/**
 * Menghitung biaya penugasan tiket ke staf operator:
 * Cost(s, t) = B_aktif(s) + (W_base(t) * P_prioritas(t)) + (lambda * N_sejenis(s, jenis(t)))
 */
export function calculateAssignmentCost(operator, ticket, lambdaPenalty = 50) {
  if (!operator.online) return Infinity;

  const effectiveTicketWeight = ticket.baseWeight * ticket.priorityMultiplier;
  const sameTypeCount = operator.tickets.filter(
    (t) => t.serviceCode === ticket.serviceCode
  ).length;

  const homogeneityPenalty = lambdaPenalty * sameTypeCount;
  return operator.activeLoad + effectiveTicketWeight + homogeneityPenalty;
}

/**
 * Menghitung 4 metrik evaluasi penelitian (BAB IV)
 */
export function evaluateMetrics(operators, executionTimeMs) {
  const activeOps = operators.filter((op) => op.online);
  if (activeOps.length === 0) {
    return { stdDev: 0, diversityIndex: 0, avgTurnaround: 0, executionTimeMs };
  }

  // 1. Standar Deviasi Beban Kerumitan (semakin kecil = semakin merata)
  const loads = activeOps.map((op) => op.activeLoad);
  const meanLoad = loads.reduce((a, b) => a + b, 0) / activeOps.length;
  const variance =
    loads.reduce((acc, val) => acc + Math.pow(val - meanLoad, 2), 0) /
    activeOps.length;
  const stdDev = Math.sqrt(variance);

  // 2. Indeks Diversitas Tugas (Shannon Entropy rata-rata per staf)
  let totalEntropy = 0;
  activeOps.forEach((op) => {
    const total = op.tickets.length;
    if (total === 0) return;
    const freq = {};
    op.tickets.forEach((t) => {
      freq[t.serviceCode] = (freq[t.serviceCode] || 0) + 1;
    });
    let entropy = 0;
    Object.values(freq).forEach((count) => {
      const p = count / total;
      entropy -= p * Math.log2(p);
    });
    totalEntropy += entropy;
  });
  const diversityIndex = totalEntropy / activeOps.length;

  // 3. Rata-rata Waktu Penyelesaian / Turnaround Time (dalam menit simulasi)
  let totalWait = 0;
  let totalTickets = 0;
  activeOps.forEach((op) => {
    let cumulativeTime = 0;
    op.tickets.forEach((t) => {
      cumulativeTime += t.baseWeight;
      totalWait += cumulativeTime;
      totalTickets += 1;
    });
  });
  const avgTurnaround = totalTickets > 0 ? totalWait / totalTickets : 0;

  return {
    stdDev: Number(stdDev.toFixed(2)),
    diversityIndex: Number(diversityIndex.toFixed(3)),
    avgTurnaround: Number(avgTurnaround.toFixed(1)),
    executionTimeMs: Number(executionTimeMs.toFixed(3)),
  };
}