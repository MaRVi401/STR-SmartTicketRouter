import { calculateAssignmentCost, computeEvaluationMetrics } from './costModel';
import { createStaffPool, TICKET_TIERS } from '../data/ticketTiers';
import { createSeededRandom } from '../data/benchmarkScenarios';

/**
 * Representasi state terkuantisasi agar Q-Table generalizable untuk K = 1..10 staf:
 * [tierBucket, loadLevelBucket, hasSameTierBefore]
 */
function buildStateKey(staff, ticket, avgTeamLoad) {
  const tierBucket = ticket.level <= 3 ? 'L' : ticket.level <= 7 ? 'M' : 'H';
  const relLoad = avgTeamLoad === 0 ? 0 : staff.activeLoad / Math.max(1, avgTeamLoad);
  const loadBucket = relLoad < 0.75 ? 'LOW' : relLoad <= 1.15 ? 'MID' : 'HIGH';
  const isMonoton = staff.tickets.some((t) => t.tierId === ticket.tierId) ? 'DUP' : 'NEW';
  return `${tierBucket}_${loadBucket}_${isMonoton}`;
}

export class QLearningTicketAgent {
  constructor() {
    this.qTable = new Map();
    this.isTrained = false;
    this.trainingHistory = [];
    this.initDefaultPolicy();
  }

  // Baseline policy ringan sebelum user menjalankan training penuh
  initDefaultPolicy() {
    const seedEntries = [
      ['H_LOW_NEW', 85],
      ['H_LOW_DUP', 45],
      ['H_MID_NEW', 35],
      ['H_HIGH_NEW', -40],
      ['H_HIGH_DUP', -90],
      ['M_LOW_NEW', 70],
      ['M_MID_NEW', 45],
      ['M_HIGH_NEW', -20],
      ['L_LOW_NEW', 60],
      ['L_MID_NEW', 50],
      ['L_HIGH_NEW', 10],
    ];
    seedEntries.forEach(([k, v]) => this.qTable.set(k, v));
  }

  getQValue(stateKey) {
    return this.qTable.has(stateKey) ? this.qTable.get(stateKey) : 20;
  }

  /**
   * Melatih agen Q-Learning pada variasi jumlah staf (1..10) dan tiket acak (T-01..T-10)
   */
  train({ episodes = 250, alpha = 0.15, gamma = 0.9, epsilon = 0.2, seed = 2305001 } = {}, params) {
    const rng = createSeededRandom(seed);
    this.qTable.clear();
    const history = [];

    for (let ep = 1; ep <= episodes; ep++) {
      // Variasikan jumlah staf secara dinamis (1 s.d. 10 staf) di tiap episode
      const staffCount = 1 + Math.floor(rng() * 10);
      const staffPool = createStaffPool(staffCount, params?.maxCapacity || 250);
      const ticketBatchSize = 12 + Math.floor(rng() * 18);
      let episodeReward = 0;

      for (let step = 0; step < ticketBatchSize; step++) {
        const tier = TICKET_TIERS[Math.floor(rng() * TICKET_TIERS.length)];
        const ticket = {
          ticketId: `TRN-${step}`,
          tierId: tier.id,
          level: tier.level,
          baseWeight: tier.baseWeight,
          effectiveWeight: tier.baseWeight,
        };

        const avgLoad = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;
        let chosenIdx = 0;

        // Epsilon-greedy action selection
        if (rng() < epsilon) {
          chosenIdx = Math.floor(rng() * staffPool.length);
        } else {
          let bestQ = -Infinity;
          staffPool.forEach((st, idx) => {
            const q = this.getQValue(buildStateKey(st, ticket, avgLoad));
            if (q > bestQ) {
              bestQ = q;
              chosenIdx = idx;
            }
          });
        }

        const chosenStaff = staffPool[chosenIdx];
        const stateKey = buildStateKey(chosenStaff, ticket, avgLoad);
        const costInfo = calculateAssignmentCost(chosenStaff, ticket, staffPool, params);

        // Eksekusi penugasan sementara
        chosenStaff.activeLoad += ticket.effectiveWeight;
        chosenStaff.tickets.push(ticket);

        // Reward berdasarkan Jain's Fairness Index setelah penugasan dikurangi penalti
        const metrics = computeEvaluationMetrics(staffPool);
        const reward =
          metrics.jainsFairness * 100 -
          costInfo.monotonyPenalty * 0.8 -
          (costInfo.overloadPenalty > 0 ? 80 : 0);

        episodeReward += reward;

        // Bellman update
        const oldQ = this.getQValue(stateKey);
        const nextAvgLoad = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;
        const maxNextQ = Math.max(
          ...staffPool.map((st) => this.getQValue(buildStateKey(st, ticket, nextAvgLoad)))
        );

        const updatedQ = oldQ + alpha * (reward + gamma * maxNextQ - oldQ);
        this.qTable.set(stateKey, updatedQ);
      }

      if (ep % Math.max(1, Math.floor(episodes / 25)) === 0 || ep === 1) {
        history.push({
          episode: ep,
          avgReward: Number((episodeReward / ticketBatchSize).toFixed(2)),
        });
      }
    }

    this.isTrained = true;
    this.trainingHistory = history;
    return history;
  }
}

export const sharedQLAgent = new QLearningTicketAgent();

export function selectStaffQLearning(ticket, staffList, params, agent = sharedQLAgent) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const avgTeamLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0) / activeStaff.length;

  const candidates = activeStaff.map((staff) => {
    const stateKey = buildStateKey(staff, ticket, avgTeamLoad);
    const qValue = agent.getQValue(stateKey);
    const costBreakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);

    // Konversi Q-value ke skala minimasi skor agar seragam dengan Dijkstra & A*
    const effectiveScore = -qValue + (costBreakdown.overloadPenalty > 0 ? 500 : 0);

    return {
      staff,
      score: effectiveScore,
      gScore: costBreakdown.totalCost,
      hScore: 0,
      qScore: qValue,
      breakdown: costBreakdown,
      reason: `Q-Learning Q(${stateKey})=${qValue.toFixed(1)}`,
    };
  });

  candidates.sort((a, b) => a.score - b.score);
  return {
    selected: candidates[0],
    rankings: candidates,
  };
}