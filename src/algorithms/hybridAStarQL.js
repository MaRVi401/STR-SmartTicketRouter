import { calculateAssignmentCost, evaluateMetrics } from './costModel';

function getStateKey(operator, ticket) {
  const loadLevel =
    operator.activeLoad < 100 ? 'LOW' : operator.activeLoad < 220 ? 'MED' : 'HIGH';
  const hasSame = operator.tickets.some((t) => t.serviceCode === ticket.serviceCode)
    ? 'DUP'
    : 'UNIQ';
  return `${loadLevel}_${hasSame}_${ticket.tier}`;
}

/**
 * Hybrid (A* + Q-Learning):
 * f_hybrid(n) = g(n) + h_A*(n) - (alphaWeight * Q(s, a))
 */
export function runHybridAStarQL(
  tickets,
  initialOperators,
  qTable = {},
  config = { lambda: 50, hybridAlpha: 0.35 }
) {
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
    let lowestHybridScore = Infinity;

    for (const op of activeOps) {
      // 1. Komponen A*: g(n) + h(n)
      const g = calculateAssignmentCost(op, ticket, config.lambda);
      const projectedLoad = op.activeLoad + ticket.baseWeight * ticket.priorityMultiplier;
      const specialtyBonus = op.specialty === ticket.serviceCode ? -15 : 0;
      const h = Math.abs(projectedLoad - idealAvgLoad) + specialtyBonus;

      // 2. Komponen Q-Learning: memori pengalaman historis Q(s, a)
      const sKey = getStateKey(op, ticket);
      const qVal = qTable[sKey]?.[op.id] || 0;

      // Penggabungan skor Hybrid
      const fHybrid = g + h - config.hybridAlpha * qVal;

      if (fHybrid < lowestHybridScore) {
        lowestHybridScore = fHybrid;
        bestOp = op;
      }
    }

    if (bestOp) {
      bestOp.activeLoad += ticket.baseWeight * ticket.priorityMultiplier;
      bestOp.tickets.push(ticket);
      assignments.push({
        ticketId: ticket.id,
        serviceCode: ticket.serviceCode,
        operatorId: bestOp.id,
        operatorName: bestOp.name,
        cost: Number(lowestHybridScore.toFixed(1)),
      });
    }
  }

  const endTime = performance.now();
  return {
    algorithm: 'Hybrid (A* + Q-Learning)',
    operators,
    assignments,
    metrics: evaluateMetrics(operators, endTime - startTime),
  };
}