import { useState, useCallback, useEffect, useMemo, useRef } from 'react';
import { createStaffPool, createTicket, TICKET_TIERS } from '../data/ticketTiers';
import { BENCHMARK_SCENARIOS, DEFAULT_SEED, generateTicketStream } from '../data/benchmarkScenarios';
import { DEFAULT_PARAMS, computeEvaluationMetrics } from '../algorithms/costModel';
import { sharedQLAgent } from '../algorithms/qLearning';
import { addTicketToStaff, getRunner, resizeStaff, runBenchmark, takeStaffOffline } from '../algorithms/simulation';

const INITIAL_STAFF = 4;
const INITIAL_TICKETS = 16;
const DEFAULT_PLAY_INTERVAL_MS = 450;
const LOG_LIMIT = 100;
const SINGLE_MEASURE_LOOPS = 25;

const buildLog = (ticket, result, algorithm) => ({
  ticketId: ticket.ticketId,
  tierId: ticket.tierId,
  weight: ticket.effectiveWeight,
  isUrgent: ticket.isUrgent,
  assignedTo: result.selected.staff.name,
  algorithm,
  reason: result.selected.reason,
  plainReason: result.selected.plainReason,
});

export function useTicketRouting() {
  const [selectedAlgorithm, setSelectedAlgorithm] = useState('hybrid');
  const [staffList, setStaffList] = useState(() => createStaffPool(INITIAL_STAFF));
  const [ticketQueue, setTicketQueue] = useState(() => generateTicketStream(INITIAL_TICKETS, 'balanced', DEFAULT_SEED));
  const [routingLogs, setRoutingLogs] = useState([]);
  const [lastDecision, setLastDecision] = useState(null);
  const [params, setParams] = useState(DEFAULT_PARAMS);
  const [decisionTimeMs, setDecisionTimeMs] = useState(0);
  const [benchmarkResults, setBenchmarkResults] = useState([]);
  const [trainingHistory, setTrainingHistory] = useState(sharedQLAgent.trainingHistory);
  const [qStatus, setQStatus] = useState(() => sharedQLAgent.getStatus());
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeedMs, setPlaybackSpeedMs] = useState(DEFAULT_PLAY_INTERVAL_MS);
  const manualSeq = useRef(0);
  const lastDispatchedIdRef = useRef(null);

  const metrics = useMemo(() => computeEvaluationMetrics(staffList, decisionTimeMs), [staffList, decisionTimeMs]);
  const hasActiveStaff = staffList.some((s) => s.status === 'ACTIVE');
  const canDispatch = ticketQueue.length > 0 && hasActiveStaff;

  useEffect(() => {
    if (isPlaying && !canDispatch) setIsPlaying(false);
  }, [isPlaying, canDispatch]);

  const returnToQueue = useCallback((tickets) => {
    if (tickets.length > 0) {
      lastDispatchedIdRef.current = null;
      setTicketQueue((q) => [...tickets, ...q]);
    }
  }, []);

  const updateDynamicStaffCount = useCallback(
    (value) => {
      const { staff, returned } = resizeStaff(staffList, Number(value));
      if (staff === staffList) return;
      setStaffList(staff);
      returnToQueue(returned);
    },
    [staffList, returnToQueue],
  );

  const toggleStaffStatus = useCallback(
    (staffId) => {
      const target = staffList.find((s) => s.id === staffId);
      if (!target) return;
      if (target.status === 'ACTIVE') {
        const { staff, returned } = takeStaffOffline(staffList, staffId);
        setStaffList(staff);
        returnToQueue(returned);
      } else {
        setStaffList(staffList.map((s) => (s.id === staffId ? { ...s, status: 'ACTIVE' } : s)));
      }
    },
    [staffList, returnToQueue],
  );

  const enqueueManualTicket = useCallback((tierId, isUrgent = false) => {
    const tier = TICKET_TIERS.find((t) => t.id === tierId) ?? TICKET_TIERS[0];
    manualSeq.current += 1;
    const ticketId = `TCK-M${String(manualSeq.current).padStart(2, '0')}`;
    setTicketQueue((q) => [...q, createTicket(tier, { ticketId, isUrgent })]);
  }, []);

  const dispatchNextTicket = useCallback(() => {
    if (!canDispatch) return;
    const [ticket, ...rest] = ticketQueue;
    if (!ticket || lastDispatchedIdRef.current === ticket.ticketId) return;
    lastDispatchedIdRef.current = ticket.ticketId;

    const runner = getRunner(selectedAlgorithm);
    let result = null;
    const t0 = performance.now();
    for (let i = 0; i < SINGLE_MEASURE_LOOPS; i++) {
      result = runner.fn(ticket, staffList, params);
    }
    const elapsed = (performance.now() - t0) / SINGLE_MEASURE_LOOPS;
    if (!result?.selected) return;

    setStaffList(addTicketToStaff(staffList, result.selected.staff.id, ticket));
    setTicketQueue(rest);
    if (rest.length === 0) setIsPlaying(false);
    setLastDecision({ ticket, algorithm: runner.name, ...result });
    setDecisionTimeMs(elapsed);
    setRoutingLogs((prev) => [buildLog(ticket, result, runner.name), ...prev].slice(0, LOG_LIMIT));
  }, [canDispatch, ticketQueue, staffList, params, selectedAlgorithm]);

  const dispatchAllTickets = useCallback(() => {
    if (!canDispatch) return;
    const runner = getRunner(selectedAlgorithm);
    let working = staffList;
    let latest = null;
    const logs = [];

    const t0 = performance.now();
    ticketQueue.forEach((ticket) => {
      const result = runner.fn(ticket, working, params);
      if (!result?.selected) return;
      working = addTicketToStaff(working, result.selected.staff.id, ticket);
      latest = { ticket, algorithm: runner.name, ...result };
      logs.unshift(buildLog(ticket, result, runner.name));
    });
    const elapsed = performance.now() - t0;
    if (logs.length === 0) return;

    lastDispatchedIdRef.current = null;
    setStaffList(working);
    setTicketQueue([]);
    setIsPlaying(false);
    setLastDecision(latest);
    setDecisionTimeMs(elapsed / logs.length);
    setRoutingLogs((prev) => [...logs, ...prev].slice(0, LOG_LIMIT));
  }, [canDispatch, ticketQueue, staffList, params, selectedAlgorithm]);

  useEffect(() => {
    if (!isPlaying || !canDispatch) return undefined;
    const id = setTimeout(dispatchNextTicket, playbackSpeedMs);
    return () => clearTimeout(id);
  }, [isPlaying, canDispatch, dispatchNextTicket, playbackSpeedMs]);

  const resetSimulation = useCallback(
    (distribution = 'balanced', count = INITIAL_TICKETS) => {
      setIsPlaying(false);
      lastDispatchedIdRef.current = null;
      setStaffList(createStaffPool(staffList.length));
      setTicketQueue(generateTicketStream(count, distribution, DEFAULT_SEED));
      setRoutingLogs([]);
      setLastDecision(null);
      setDecisionTimeMs(0);
    },
    [staffList.length],
  );

  const syncInitialQueue = useCallback(
    (distribution, count) => {
      if (routingLogs.length > 0) return;
      lastDispatchedIdRef.current = null;
      setTicketQueue(generateTicketStream(count, distribution, DEFAULT_SEED));
    },
    [routingLogs.length],
  );

  const updateParams = useCallback(
    (patch) => {
      const next = { ...params, ...patch };
      setParams(next);
      if (patch.monotonyPenaltyAlpha !== undefined || patch.maxCapacity !== undefined) {
        const history = sharedQLAgent.train(sharedQLAgent.lastConfig, next);
        setTrainingHistory([...history]);
        setQStatus(sharedQLAgent.getStatus());
      }
      setBenchmarkResults([]);
    },
    [params],
  );

  const runQLTraining = useCallback(
    (trainConfig) => {
      const history = sharedQLAgent.train(trainConfig, params);
      setTrainingHistory([...history]);
      setQStatus(sharedQLAgent.getStatus());
      setBenchmarkResults([]);
      return history;
    },
    [params],
  );

  const runFullBenchmark = useCallback(
    (seed = DEFAULT_SEED) => {
      const results = runBenchmark(BENCHMARK_SCENARIOS, params, seed);
      setBenchmarkResults(results);
      return results;
    },
    [params],
  );

  return {
    selectedAlgorithm,
    setSelectedAlgorithm,
    staffList,
    staffCount: staffList.length,
    hasActiveStaff,
    updateDynamicStaffCount,
    toggleStaffStatus,
    ticketQueue,
    canDispatch,
    enqueueManualTicket,
    dispatchNextTicket,
    dispatchAllTickets,
    resetSimulation,
    syncInitialQueue,
    routingLogs,
    lastDecision,
    metrics,
    params,
    updateParams,
    isPlaying,
    setIsPlaying,
    playbackSpeedMs,
    setPlaybackSpeedMs,
    qStatus,
    trainingHistory,
    runQLTraining,
    benchmarkResults,
    runFullBenchmark,
  };
}