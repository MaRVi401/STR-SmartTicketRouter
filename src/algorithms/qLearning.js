import { evaluateMetrics } from './costModel';
import { generateScenarioTickets } from '../data/servicePresets';

// Representasi state: kategori tingkat beban staf + kecocokan jenis tiket
function getStateKey(operator, ticket) {
  const loadLevel =
    operator.activeLoad < 100 ? 'LOW' : operator.activeLoad < 220 ? 'MED' : 'HIGH';
  const hasSame = operator.tickets.some((t) => t.serviceCode === ticket.serviceCode)
    ? 'DUP'
    : 'UNIQ';
  return `${loadLevel}_${hasSame}_${ticket.tier}`;
}

export function trainQLearningAgent(initialOperators, episodes = 200, lambda = 50) {
  const qTable = {};
  const alpha = 0.15; // Learning rate
  const gamma = 0.85; // Discount factor
  let epsilon = 0.9; // Exploration rate
  const rewardHistory = [];

  for (let ep = 0; ep < episodes; ep++) {
    const ops = JSON.parse(JSON.stringify(initialOperators));
    const sampleTickets = generateScenarioTickets('DAILY_PEAK', ep + 1);
    let totalEpisodeReward = 0;

    for (const ticket of sampleTickets) {
      const activeOps = ops.filter((o) => o.online);
      if (activeOps.length === 0) break;

      let chosenOp;
      if (Math.random() < epsilon) {
        chosenOp = activeOps[Math.floor(Math.random() * activeOps.length)];
      } else {
        let bestVal = -Infinity;
        for (const op of activeOps) {
          const sKey = getStateKey(op, ticket);
          const qVal = qTable[sKey]?.[op.id] || 0;
          if (qVal > bestVal) {
            bestVal = qVal;
            chosenOp = op;
          }
        }
      }

      const sKey = getStateKey(chosenOp, ticket);
      if (!qTable[sKey]) qTable[sKey] = {};
      const oldQ = qTable[sKey][chosenOp.id] || 0;

      // Hitung reward: positif jika beban rendah & tiket unik, negatif jika menumpuk/homogen
      const sameCount = chosenOp.tickets.filter(
        (t) => t.serviceCode === ticket.serviceCode
      ).length;
      const newLoad = chosenOp.activeLoad + ticket.baseWeight * ticket.priorityMultiplier;
      const reward = 200 - newLoad * 0.6 - sameCount * lambda;

      chosenOp.activeLoad = newLoad;
      chosenOp.tickets.push(ticket);
      totalEpisodeReward += reward;

      const maxNextQ = Math.max(...Object.values(qTable[sKey]), 0);
      qTable[sKey][chosenOp.id] = oldQ + alpha * (reward + gamma * maxNextQ - oldQ);
    }

    epsilon = Math.max(0.05, epsilon * 0.985);
    rewardHistory.push({ episode: ep + 1, reward: Math.round(totalEpisodeReward) });
  }

  return { qTable, rewardHistory };
}

export function runQLearning(tickets, initialOperators, qTable = {}, config = { lambda: 50 }) {
  const startTime = performance.now();
  const operators = JSON.parse(JSON.stringify(initialOperators));
  const assignments = [];

  for (const ticket of tickets) {
    const activeOps = operators.filter((op) => op.online);
    if (activeOps.length === 0) break;

    let bestOp = activeOps[0];
    let maxQ = -Infinity;

    for (const op of activeOps) {
      const sKey = getStateKey(op, ticket);
      const qVal = qTable[sKey]?.[op.id] ?? -op.activeLoad * 0.5;
      if (qVal > maxQ) {
        maxQ = qVal;
        bestOp = op;
      }
    }

    bestOp.activeLoad += ticket.baseWeight * ticket.priorityMultiplier;
    bestOp.tickets.push(ticket);
    assignments.push({
      ticketId: ticket.id,
      serviceCode: ticket.serviceCode,
      operatorId: bestOp.id,
      operatorName: bestOp.name,
      cost: Number((-maxQ).toFixed(1)),
    });
  }

  const endTime = performance.now();
  return {
    algorithm: 'Q-Learning (ML)',
    operators,
    assignments,
    metrics: evaluateMetrics(operators, endTime - startTime),
  };
}