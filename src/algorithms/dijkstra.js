import { calculateAssignmentCost, evaluateMetrics } from './costModel';

export function runDijkstra(tickets, initialOperators, config = { lambda: 50 }) {
  const startTime = performance.now();
  const operators = JSON.parse(JSON.stringify(initialOperators));
  const assignments = [];

  for (const ticket of tickets) {
    let bestOp = null;
    let minCost = Infinity;

    // Dijkstra mengevaluasi seluruh node staf aktif tanpa pemangkasan heuristik
    for (const op of operators) {
      if (!op.online) continue;
      // Simulasi relaksasi jalur penuh
      const cost = calculateAssignmentCost(op, ticket, config.lambda);
      if (cost < minCost) {
        minCost = cost;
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
        cost: Number(minCost.toFixed(1)),
      });
    }
  }

  const endTime = performance.now();
  return {
    algorithm: 'Dijkstra',
    operators,
    assignments,
    metrics: evaluateMetrics(operators, endTime - startTime),
  };
}