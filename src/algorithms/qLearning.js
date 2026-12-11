import { calculateAssignmentCost, computeEvaluationMetrics, rankCandidates } from './costModel';
import { createStaffPool, createTicket, MAX_STAFF, TICKET_TIERS } from '../data/ticketTiers';
import { createSeededRandom, DEFAULT_SEED } from '../data/benchmarkScenarios';

const DEFAULT_Q_VALUE = 20;
const REWARD_FAIRNESS_SCALE = 500;
export const TOTAL_DISCRETE_STATES = 18; // 3 Tier (L/M/H) × 3 Load (LOW/MID/HIGH) × 2 Novelty (NEW/DUP)

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

export function buildStateKey(staff, ticket, avgTeamLoad) {
  const tierBucket = ticket.level <= 3 ? 'L' : ticket.level <= 7 ? 'M' : 'H';
  const relLoad = avgTeamLoad === 0 ? 0 : staff.activeLoad / Math.max(1, avgTeamLoad);
  const loadBucket = relLoad < 0.75 ? 'LOW' : relLoad <= 1.15 ? 'MID' : 'HIGH';
  const isDuplicate = staff.tickets.some((t) => t.tierId === ticket.tierId) ? 'DUP' : 'NEW';
  return `${tierBucket}_${loadBucket}_${isDuplicate}`;
}

export class QLearningTicketAgent {
  constructor() {
    this.qTable = new Map();
    this.isTrained = false;
    this.episodesTrained = 0;
    this.trainingHistory = [];
    this.lastConfig = { episodes: 1500, alpha: 0.15, gamma: 0.3, epsilon: 0.3, seed: DEFAULT_SEED };
    // Otomatis melatih kebijakan awal agar Q-Learning & Hybrid langsung optimal saat aplikasi dibuka
    this.train(this.lastConfig);
  }

  getQValue(stateKey) {
    return this.qTable.has(stateKey) ? this.qTable.get(stateKey) : DEFAULT_Q_VALUE;
  }

  getStatus() {
    return {
      isTrained: this.isTrained,
      states: this.qTable.size,
      totalStates: TOTAL_DISCRETE_STATES,
      episodes: this.episodesTrained,
      config: this.lastConfig,
    };
  }

  train(config = {}, params) {
    const episodes = Math.round(clamp(config.episodes ?? 1500, 10, 5000));
    const alpha = clamp(config.alpha ?? 0.15, 0.01, 1);
    const gamma = clamp(config.gamma ?? 0.3, 0.1, 0.99);
    const epsilon = clamp(config.epsilon ?? 0.3, 0.05, 0.8);
    const seed = config.seed ?? DEFAULT_SEED;
    const rng = createSeededRandom(seed);

    this.qTable.clear();
    const history = [];
    const sampleEvery = Math.max(1, Math.floor(episodes / 25));
    let windowSum = 0;
    let windowCount = 0;

    for (let ep = 1; ep <= episodes; ep++) {
      const staffCount = 2 + Math.floor(rng() * (MAX_STAFF - 1));
      const staffPool = createStaffPool(staffCount);
      const batchSize = 12 + Math.floor(rng() * 18);
      let episodeReward = 0;

      for (let step = 0; step < batchSize; step++) {
        const tier = TICKET_TIERS[Math.floor(rng() * TICKET_TIERS.length)];
        const ticket = createTicket(tier, { ticketId: `TRN-${step}` });
        const avgLoad = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;

        let chosenIdx = 0;
        if (rng() < epsilon) {
          chosenIdx = Math.floor(rng() * staffPool.length);
        } else {
          let bestQ = -Infinity;
          staffPool.forEach((st, idx) => {
            const q = this.getQValue(buildStateKey(st, ticket, avgLoad));
            if (q > bestQ || (q === bestQ && st.activeLoad < staffPool[chosenIdx].activeLoad)) {
              bestQ = q;
              chosenIdx = idx;
            }
          });
        }

        const chosen = staffPool[chosenIdx];
        const stateKey = buildStateKey(chosen, ticket, avgLoad);
        const cost = calculateAssignmentCost(chosen, ticket, params);
        const fairnessBefore = computeEvaluationMetrics(staffPool).jainsFairness;

        chosen.activeLoad += ticket.effectiveWeight;
        chosen.tickets.push(ticket);

        const fairnessAfter = computeEvaluationMetrics(staffPool).jainsFairness;
        const reward =
          (fairnessAfter - fairnessBefore) * REWARD_FAIRNESS_SCALE -
          cost.monotonyPenalty * 0.8 -
          (cost.overloadPenalty > 0 ? 80 : 0) -
          (cost.extremePenalty > 0 ? 40 : 0);
        episodeReward += reward;

        const oldQ = this.getQValue(stateKey);
        const nextAvg = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;
        const maxNextQ = Math.max(...staffPool.map((st) => this.getQValue(buildStateKey(st, ticket, nextAvg))));
        this.qTable.set(stateKey, oldQ + alpha * (reward + gamma * maxNextQ - oldQ));
      }

      windowSum += episodeReward / batchSize;
      windowCount += 1;
      if (ep % sampleEvery === 0 || ep === episodes) {
        history.push({ episode: ep, avgReward: Number((windowSum / windowCount).toFixed(2)) });
        windowSum = 0;
        windowCount = 0;
      }
    }

    this.isTrained = true;
    this.episodesTrained = episodes;
    this.trainingHistory = history;
    this.lastConfig = { episodes, alpha, gamma, epsilon, seed };
    return history;
  }
}

export const sharedQLAgent = new QLearningTicketAgent();

export function selectStaffQLearning(ticket, staffList, params, agent = sharedQLAgent) {
  const activeStaff = staffList.filter((s) => s.status === 'ACTIVE');
  if (activeStaff.length === 0) return null;

  const avgTeamLoad = activeStaff.reduce((sum, s) => sum + s.activeLoad, 0) / activeStaff.length;

  return rankCandidates(
    activeStaff.map((staff) => {
      const stateKey = buildStateKey(staff, ticket, avgTeamLoad);
      const qValue = agent.getQValue(stateKey);
      const breakdown = calculateAssignmentCost(staff, ticket, params);
      const score =
        -qValue +
        (breakdown.overloadPenalty > 0 ? 500 : 0) +
        (breakdown.extremePenalty > 0 ? 150 : 0);
      const noveltyText =
        breakdown.duplicateCount === 0
          ? `belum pernah mengerjakan tier ${ticket.tierId}`
          : `sudah memiliki ${breakdown.duplicateCount} tiket ${ticket.tierId}`;

      return {
        staff,
        score,
        gScore: breakdown.totalCost,
        hScore: 0,
        qScore: qValue,
        qMode: 'value',
        breakdown,
        plainReason: `Agen Q-Learning memberi nilai kecocokan tertinggi (Q = ${qValue.toFixed(1)}) karena ${staff.name} ${noveltyText} dan berada pada kondisi beban ${stateKey.split('_')[1]}.`,
        reason: `Q-Learning Q(${stateKey})=${qValue.toFixed(1)}`,
      };
    }),
  );
}