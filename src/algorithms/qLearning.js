import { calculateAssignmentCost, computeEvaluationMetrics, rankCandidates } from './costModel';
import { createStaffPool, createTicket, MAX_STAFF, TICKET_TIERS } from '../data/ticketTiers';
import { createSeededRandom, DEFAULT_SEED } from '../data/benchmarkScenarios';

const DEFAULT_Q_VALUE = 20;
const REWARD_FAIRNESS_SCALE = 500;

const clamp = (value, min, max) => Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

/**
 * State terkuantisasi agar Q-Table berlaku untuk K = 1..10 staf: [bucket tier]_[bucket beban]_[NEW|DUP]
 */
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
    this.initDefaultPolicy();
  }

  // Kebijakan awal sederhana sebelum pengguna menjalankan pelatihan
  initDefaultPolicy() {
    [
      ['H_LOW_NEW', 85], ['H_LOW_DUP', 45], ['H_MID_NEW', 35], ['H_HIGH_NEW', -40], ['H_HIGH_DUP', -90],
      ['M_LOW_NEW', 70], ['M_MID_NEW', 45], ['M_HIGH_NEW', -20],
      ['L_LOW_NEW', 60], ['L_MID_NEW', 50], ['L_HIGH_NEW', 10],
    ].forEach(([key, value]) => this.qTable.set(key, value));
  }

  getQValue(stateKey) {
    return this.qTable.has(stateKey) ? this.qTable.get(stateKey) : DEFAULT_Q_VALUE;
  }

  getStatus() {
    return { isTrained: this.isTrained, states: this.qTable.size, episodes: this.episodesTrained };
  }

  /** Melatih agen pada jumlah staf acak (1..10) dan tiket acak (T-01..T-10). */
  train(config = {}, params) {
    const episodes = Math.round(clamp(config.episodes ?? 1500, 10, 5000));
    const alpha = clamp(config.alpha ?? 0.15, 0.01, 1);
    const gamma = clamp(config.gamma ?? 0.3, 0.1, 0.99);
    const epsilon = clamp(config.epsilon ?? 0.3, 0.05, 0.8);
    const rng = createSeededRandom(config.seed ?? DEFAULT_SEED);

    this.qTable.clear();
    const history = [];
    const sampleEvery = Math.max(1, Math.floor(episodes / 25));
    let windowSum = 0;
    let windowCount = 0;

    for (let ep = 1; ep <= episodes; ep++) {
      const staffPool = createStaffPool(1 + Math.floor(rng() * MAX_STAFF));
      const batchSize = 12 + Math.floor(rng() * 18);
      let episodeReward = 0;

      for (let step = 0; step < batchSize; step++) {
        const tier = TICKET_TIERS[Math.floor(rng() * TICKET_TIERS.length)];
        const ticket = createTicket(tier, { ticketId: `TRN-${step}` });
        const avgLoad = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;

        // Epsilon-greedy; saat nilai Q seri, pilih staf dengan beban terendah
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
        const cost = calculateAssignmentCost(chosen, ticket, staffPool, params);
        const fairnessBefore = computeEvaluationMetrics(staffPool).jainsFairness;

        chosen.activeLoad += ticket.effectiveWeight;
        chosen.tickets.push(ticket);

        // Reward: perubahan keadilan beban (ΔJain) akibat pilihan ini, dikurangi penalti monoton dan overload.
        // Memakai selisih (bukan nilai Jain absolut) agar tiap aksi mendapat sinyal yang berbeda.
        const fairnessAfter = computeEvaluationMetrics(staffPool).jainsFairness;
        const reward = (fairnessAfter - fairnessBefore) * REWARD_FAIRNESS_SCALE - cost.monotonyPenalty * 0.8 - (cost.overloadPenalty > 0 ? 80 : 0);
        episodeReward += reward;

        // Bellman update
        const oldQ = this.getQValue(stateKey);
        const nextAvg = staffPool.reduce((s, st) => s + st.activeLoad, 0) / staffPool.length;
        const maxNextQ = Math.max(...staffPool.map((st) => this.getQValue(buildStateKey(st, ticket, nextAvg))));
        this.qTable.set(stateKey, oldQ + alpha * (reward + gamma * maxNextQ - oldQ));
      }

      // Kurva = rata-rata reward per jendela episode (lebih stabil daripada satu episode acak)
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
      const breakdown = calculateAssignmentCost(staff, ticket, activeStaff, params);
      // Q tertinggi = terbaik, dikonversi ke skor minimasi agar seragam dengan algoritma lain
      const score = -qValue + (breakdown.overloadPenalty > 0 ? 500 : 0);
      return {
        staff,
        score,
        gScore: breakdown.totalCost,
        hScore: 0,
        qScore: qValue,
        breakdown,
        reason: `Q-Learning Q(${stateKey})=${qValue.toFixed(1)}`,
      };
    }),
  );
}