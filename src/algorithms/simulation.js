import { createStaffPool, MAX_STAFF, MIN_STAFF } from '../data/ticketTiers';
import { generateTicketStream } from '../data/benchmarkScenarios';
import { computeEvaluationMetrics } from './costModel';
import { selectStaffDijkstra } from './dijkstra';
import { selectStaffAStar } from './astar';
import { selectStaffQLearning } from './qLearning';
import { selectStaffHybrid } from './hybridAStarQL';

export const ALGORITHM_RUNNERS = {
  dijkstra: { id: 'dijkstra', name: 'Dijkstra', fn: selectStaffDijkstra },
  astar: { id: 'astar', name: 'A* (A-Star)', fn: selectStaffAStar },
  qlearning: { id: 'qlearning', name: 'Q-Learning', fn: selectStaffQLearning },
  hybrid: { id: 'hybrid', name: 'Hybrid (A* + Q-Learning)', fn: selectStaffHybrid },
};

export const getRunner = (id) => ALGORITHM_RUNNERS[id] ?? ALGORITHM_RUNNERS.hybrid;

export const addTicketToStaff = (staffList, staffId, ticket) =>
  staffList.map((s) =>
    s.id === staffId ? { ...s, activeLoad: s.activeLoad + ticket.effectiveWeight, tickets: [...s.tickets, ticket] } : s,
  );

/** Mengubah jumlah staf. Tiket milik staf yang dikurangi dikembalikan agar bisa didistribusikan ulang. */
export function resizeStaff(staffList, targetCount) {
  const target = Math.max(MIN_STAFF, Math.min(MAX_STAFF, Math.round(targetCount) || MIN_STAFF));
  if (target === staffList.length) return { staff: staffList, returned: [] };
  if (target > staffList.length) {
    return { staff: [...staffList, ...createStaffPool(target).slice(staffList.length)], returned: [] };
  }
  return { staff: staffList.slice(0, target), returned: staffList.slice(target).flatMap((s) => s.tickets) };
}

/** Mengosongkan staf (saat offline) dan mengembalikan tiketnya ke antrean. */
export function takeStaffOffline(staffList, staffId) {
  const target = staffList.find((s) => s.id === staffId);
  const returned = target ? target.tickets : [];
  const staff = staffList.map((s) => (s.id === staffId ? { ...s, status: 'OFFLINE', activeLoad: 0, tickets: [] } : s));
  return { staff, returned };
}

function simulateScenario(runner, scenario, stream, params) {
  let staff = createStaffPool(scenario.initialStaffCount);

  stream.forEach((ticket, idx) => {
    const batch = [ticket];
    const event = scenario.dynamicEvents.find((ev) => ev.atTicketIndex === idx);
    if (event) {
      const resized = resizeStaff(staff, event.targetStaffCount);
      staff = resized.staff;
      batch.unshift(...resized.returned);
    }
    batch.forEach((t) => {
      const result = runner.fn(t, staff, params);
      if (result?.selected) staff = addTicketToStaff(staff, result.selected.staff.id, t);
    });
  });

  return staff;
}

const median = (values) => {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted[Math.floor(sorted.length / 2)];
};

const BATCH_RUNS = 100;

/** Menjalankan semua skenario pada keempat algoritma dengan batch timing agar presisi mikrodetik terbaca. */
export function runBenchmark(scenarios, params, seed, repeats = 7) {
  const streams = scenarios.map((s) => generateTicketStream(s.ticketCount, s.distribution, seed));

  scenarios.forEach((scenario, i) => {
    Object.values(ALGORITHM_RUNNERS).forEach((runner) => {
      for (let n = 0; n < 3; n++) simulateScenario(runner, scenario, streams[i], params);
    });
  });

  return scenarios.map((scenario, scenarioIdx) => {
    const stream = streams[scenarioIdx];
    const metricsByAlgo = {};

    Object.values(ALGORITHM_RUNNERS).forEach((runner) => {
      let finalStaff = null;
      const timings = [];
      for (let i = 0; i < repeats; i++) {
        const t0 = performance.now();
        for (let b = 0; b < BATCH_RUNS; b++) {
          finalStaff = simulateScenario(runner, scenario, stream, params);
        }
        timings.push((performance.now() - t0) / BATCH_RUNS);
      }
      metricsByAlgo[runner.id] = computeEvaluationMetrics(finalStaff, median(timings));
    });

    return {
      scenarioId: scenario.id,
      scenarioName: scenario.name,
      description: scenario.description,
      ticketCount: scenario.ticketCount,
      dynamicEvents: scenario.dynamicEvents,
      metricsByAlgo,
    };
  });
}