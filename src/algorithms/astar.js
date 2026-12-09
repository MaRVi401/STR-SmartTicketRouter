import { calculateAssignmentCost, evaluateMetrics } from './costModel';

export function runAStar(tickets, initialOperators, config = { lambda: 50 }) {
  const startTime = performance.now();
  const operators = JSON.parse(JSON.stringify(initialOperators));
  const assignments = [];

  for (const ticket of tickets) {
    const activeOps = operators.filter((op) => op.online);
    if (activeOps.length === 0) break;

    const totalCurrentLoad = activeOps.reduce((sum, op) => sum + op.activeLoad, 0);
    const idealAvgLoad =
      (totalCurrentLoad + ticket.baseWeight * ticket.priorityMultiplier) /
      activeOps.length;

    let bestOp = null;
    let lowestF = Infinity;

    // Urutkan kandidat awal berdasarkan beban terendah (priority queue simulation)
    const sortedCandidates = [...activeOps].sort(
      (a, b) => a.activeLoad - b.activeLoad
    );

    for (const op of sortedCandidates) {
      // g(n): biaya aktual penugasan & pinalti homogenitas
      const g = calculateAssignmentCost(op, ticket, config.lambda);

      // h(n): heuristik jarak terhadap target beban rata-rata ideal + bonus spesialisasi
      const projectedLoad = op.activeLoad + ticket.baseWeight * ticket.priorityMultiplier;
      const specialtyBonus = op.specialty === ticket.serviceCode ? -15 : 0;
      const h = Math.abs(projectedLoad - idealAvgLoad) + specialtyBonus;

      const f = g + h;
      if (f < lowestF) {
        lowestF = f;
        bestOp = op;
      }

      // Pemangkasan cabang (pruning) jika beban kandidat berikutnya sudah jauh melampaui optimal
      if (op.activeLoad > lowestF) break;
    }

    if (bestOp) {
      bestOp.activeLoad += ticket.baseWeight * ticket.priorityMultiplier;
      bestOp.tickets.push(ticket);
      assignments.push({
        ticketId: ticket.id,
        serviceCode: ticket.serviceCode,
        operatorId: bestOp.id,
        operatorName: bestOp.name,
        cost: Number(lowestF.toFixed(1)),
      });
    }
  }

  const endTime = performance.now();
  return {
    algorithm: 'A* (A-Star)',
    operators,
    assignments,
    metrics: evaluateMetrics(operators, endTime - startTime),
  };
}