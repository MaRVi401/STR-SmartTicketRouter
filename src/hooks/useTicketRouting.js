import { useState, useCallback, useEffect } from 'react';
import { createStaffPool, TICKET_TIERS } from '../data/ticketTiers';
import { BENCHMARK_SCENARIOS, generateTicketStream } from '../data/benchmarkScenarios';
import { DEFAULT_PARAMS, computeEvaluationMetrics } from '../algorithms/costModel';
import { selectStaffDijkstra } from '../algorithms/dijkstra';
import { selectStaffAStar } from '../algorithms/astar';
import { selectStaffQLearning, sharedQLAgent } from '../algorithms/qLearning';
import { selectStaffHybrid } from '../algorithms/hybridAStarQL';

const ALGORITHM_RUNNERS = {
  dijkstra: { id: 'dijkstra', name: 'Dijkstra', fn: selectStaffDijkstra },
  astar: { id: 'astar', name: 'A-Star (A*)', fn: selectStaffAStar },
  qlearning: { id: 'qlearning', name: 'Q-Learning (ML)', fn: selectStaffQLearning },
  hybrid: { id: 'hybrid', name: 'Hybrid (A* + Q-Learning)', fn: selectStaffHybrid },
};

export function useTicketRouting() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('hybrid');
  const [staffCount, setStaffCount] = useState(4);
  const [staffList, setStaffList] = useState(() => createStaffPool(4));
  const [ticketQueue, setTicketQueue] = useState(() => generateTicketStream(16, 'balanced', 2305001));
  const [routingLogs, setRoutingLogs] = useState([]);
  const [lastDecision, setLastDecision] = useState(null);
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [metrics, setMetrics] = useState(() => computeEvaluationMetrics(createStaffPool(4), 0));
  const [benchmarkResults, setBenchmarkResults] = useState([]);
  const [trainingHistory, setTrainingHistory] = useState(sharedQLAgent.trainingHistory);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(600);

  // Ubah jumlah staf dinamis (1..10); tiket milik staf yang dikurangi dikembalikan ke antrean (re-balancing)
  const updateDynamicStaffCount = useCallback((newCount) => {
    const clamped = Math.max(1, Math.min(10, Number(newCount)));
    setStaffCount(clamped);
    if (clamped === staffList.length) return;
    let next;
    if (clamped > staffList.length) {
      next = [...staffList, ...createStaffPool(clamped, params.maxCapacity).slice(staffList.length)];
    } else {
      const returned = staffList.slice(clamped).flatMap((s) => s.tickets);
      if (returned.length) setTicketQueue((q) => [...returned, ...q]);
      next = staffList.slice(0, clamped);
    }
    setStaffList(next);
    setMetrics(computeEvaluationMetrics(next, 0));
  }, [staffList, params.maxCapacity]);

  // Toggle status ACTIVE / OFFLINE pada staf tertentu (Dynamic Obstacle)
  const toggleStaffStatus = useCallback((staffId) => {
    setStaffList((prev) => {
      const next = prev.map((s) =>
        s.id === staffId ? { ...s, status: s.status === 'ACTIVE' ? 'OFFLINE' : 'ACTIVE' } : s
      );
      setMetrics(computeEvaluationMetrics(next, 0));
      return next;
    });
  }, []);

  // Tambah 1 tiket manual (T-01 .. T-10)
  const enqueueManualTicket = useCallback((tierId, isUrgent = false) => {
    const tier = TICKET_TIERS.find((t) => t.id === tierId) || TICKET_TIERS[0];
    const newTicket = {
      ticketId: `TCK-${String(Math.floor(100 + Math.random() * 900))}`,
      tierId: tier.id,
      level: tier.level,
      tierName: tier.name,
      category: tier.category,
      baseWeight: tier.baseWeight,
      effectiveWeight: Math.round(tier.baseWeight * (isUrgent ? 1.25 : 1.0)),
      isUrgent,
      estMinutes: tier.estMinutes,
      color: tier.color,
      badge: tier.badge,
    };
    setTicketQueue((prev) => [...prev, newTicket]);
  }, []);

  // Eksekusi 1 tiket berikutnya dari antrean
  const dispatchNextTicket = useCallback(() => {
    if (ticketQueue.length === 0) return;

    const [nextTicket, ...remainingQueue] = ticketQueue;
    const runner = ALGORITHM_RUNNERS[selectedAlgorithm] || ALGORITHM_RUNNERS.hybrid;

    const t0 = performance.now();
    const result = runner.fn(nextTicket, staffList, params);
    const t1 = performance.now();

    if (!result || !result.selected) return;

    const chosenStaffId = result.selected.staff.id;
    const updatedStaff = staffList.map((s) => {
      if (s.id !== chosenStaffId) return s;
      return {
        ...s,
        activeLoad: s.activeLoad + nextTicket.effectiveWeight,
        tickets: [...s.tickets, nextTicket],
      };
    });

    setStaffList(updatedStaff);
    setTicketQueue(remainingQueue);
    setLastDecision({ ticket: nextTicket, algorithm: runner.name, ...result });
    setMetrics(computeEvaluationMetrics(updatedStaff, t1 - t0));
    setRoutingLogs((prev) => [
      {
        ticketId: nextTicket.ticketId,
        tierId: nextTicket.tierId,
        weight: nextTicket.effectiveWeight,
        assignedTo: result.selected.staff.name,
        algorithm: runner.name,
        reason: result.selected.reason,
      },
      ...prev.slice(0, 29),
    ]);
  }, [ticketQueue, selectedAlgorithm, staffList, params]);

  // Animasi otomatis: kirim 1 tiket tiap speedMs sampai antrean habis
  useEffect(() => {
    if (!isPlaying) return undefined;
    if (ticketQueue.length === 0) { setIsPlaying(false); return undefined; }
    const id = setTimeout(dispatchNextTicket, speedMs);
    return () => clearTimeout(id);
  }, [isPlaying, ticketQueue, speedMs, dispatchNextTicket]);

  // Eksekusi seluruh antrean tiket sekaligus
  const dispatchAllTickets = useCallback(() => {
    if (ticketQueue.length === 0) return;

    const runner = ALGORITHM_RUNNERS[selectedAlgorithm] || ALGORITHM_RUNNERS.hybrid;
    let workingStaff = staffList.map((s) => ({ ...s, tickets: [...s.tickets] }));
    const newLogs = [];
    let latestDecision = null;

    const t0 = performance.now();
    ticketQueue.forEach((ticket) => {
      const result = runner.fn(ticket, workingStaff, params);
      if (!result || !result.selected) return;

      const chosenId = result.selected.staff.id;
      workingStaff = workingStaff.map((s) =>
        s.id === chosenId
          ? { ...s, activeLoad: s.activeLoad + ticket.effectiveWeight, tickets: [...s.tickets, ticket] }
          : s
      );

      latestDecision = { ticket, algorithm: runner.name, ...result };
      newLogs.unshift({
        ticketId: ticket.ticketId,
        tierId: ticket.tierId,
        weight: ticket.effectiveWeight,
        assignedTo: result.selected.staff.name,
        algorithm: runner.name,
        reason: result.selected.reason,
      });
    });
    const t1 = performance.now();

    setStaffList(workingStaff);
    setTicketQueue([]);
    if (latestDecision) setLastDecision(latestDecision);
    setMetrics(computeEvaluationMetrics(workingStaff, t1 - t0));
    setRoutingLogs((prev) => [...newLogs, ...prev].slice(0, 30));
  }, [ticketQueue, selectedAlgorithm, staffList, params]);

  // Reset simulasi & buat antrean tiket baru
  const resetSimulation = useCallback((distribution = 'balanced', count = 16, seed = Date.now()) => {
    const freshStaff = createStaffPool(staffCount, params.maxCapacity);
    setStaffList(freshStaff);
    setTicketQueue(generateTicketStream(count, distribution, seed));
    setRoutingLogs([]);
    setLastDecision(null);
    setMetrics(computeEvaluationMetrics(freshStaff, 0));
  }, [staffCount, params.maxCapacity]);

  // Jalankan pelatihan agen Q-Learning
  const runQLTraining = useCallback((trainConfig) => {
    const hist = sharedQLAgent.train(trainConfig, params);
    setTrainingHistory([...hist]);
    return hist;
  }, [params]);

  // Jalankan Auto-Benchmarking 4 Algoritma sekaligus (PRD Modul D)
  const runFullBenchmark = useCallback((seed = 2305001) => {
    const results = BENCHMARK_SCENARIOS.map((scenario) => {
      const stream = generateTicketStream(scenario.ticketCount, scenario.distribution, seed);
      const algoMetrics = {};

      Object.values(ALGORITHM_RUNNERS).forEach((runner) => {
        let simStaff = createStaffPool(scenario.initialStaffCount, params.maxCapacity);

        const t0 = performance.now();
        stream.forEach((ticket, idx) => {
          // Terapkan event perubahan jumlah staf dinamis jika ada
          const dynEvent = scenario.dynamicEvents.find((ev) => ev.atTicketIndex === idx);
          if (dynEvent) {
            if (dynEvent.targetStaffCount > simStaff.length) {
              const extra = Array.from(
                { length: dynEvent.targetStaffCount - simStaff.length },
                (_, i) => ({
                  id: `STF-${String(simStaff.length + i + 1).padStart(2, '0')}`,
                  name: `Staf ${simStaff.length + i + 1}`,
                  status: 'ACTIVE',
                  activeLoad: 0,
                  maxCapacity: params.maxCapacity,
                  tickets: [],
                })
              );
              simStaff = [...simStaff, ...extra];
            } else if (dynEvent.targetStaffCount < simStaff.length) {
              simStaff = simStaff.map((s, sIdx) =>
                sIdx >= dynEvent.targetStaffCount ? { ...s, status: 'OFFLINE' } : s
              );
            }
          }

          const res = runner.fn(ticket, simStaff, params);
          if (res && res.selected) {
            const targetId = res.selected.staff.id;
            simStaff = simStaff.map((s) =>
              s.id === targetId
                ? { ...s, activeLoad: s.activeLoad + ticket.effectiveWeight, tickets: [...s.tickets, ticket] }
                : s
            );
          }
        });
        const t1 = performance.now();

        algoMetrics[runner.id] = computeEvaluationMetrics(simStaff, t1 - t0);
      });

      return {
        scenarioId: scenario.id,
        scenarioName: scenario.name,
        ticketCount: scenario.ticketCount,
        metricsByAlgo: algoMetrics,
      };
    });

    setBenchmarkResults(results);
    return results;
  }, [params]);

  return {
    selectedAlgorithm,
    setSelectedAlgorithm,
    staffCount,
    updateDynamicStaffCount,
    staffList,
    toggleStaffStatus,
    ticketQueue,
    enqueueManualTicket,
    dispatchNextTicket,
    dispatchAllTickets,
    resetSimulation,
    routingLogs,
    lastDecision,
    params,
    setParams,
    metrics,
    runQLTraining,
    trainingHistory,
    runFullBenchmark,
    benchmarkResults,
    isPlaying,
    setIsPlaying,
    speedMs,
    setSpeedMs,
  };
}