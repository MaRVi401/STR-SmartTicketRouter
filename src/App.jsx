import React, { useState } from 'react';
import { useTicketRouting } from './hooks/useTicketRouting';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import WorkloadBoard from './components/WorkloadBoard';
import TrainingModal from './components/TrainingModal';
import BenchmarkModal from './components/BenchmarkModal';

export default function App() {
  const {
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
  } = useTicketRouting();

  const [isTrainingOpen, setIsTrainingOpen] = useState(false);
  const [isBenchmarkOpen, setIsBenchmarkOpen] = useState(false);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col">
      <Header
        metrics={metrics}
        selectedAlgorithm={selectedAlgorithm}
        onOpenTraining={() => setIsTrainingOpen(true)}
        onOpenBenchmark={() => setIsBenchmarkOpen(true)}
      />

      <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
        <Sidebar
          selectedAlgorithm={selectedAlgorithm}
          setSelectedAlgorithm={setSelectedAlgorithm}
          staffCount={staffCount}
          updateDynamicStaffCount={updateDynamicStaffCount}
          enqueueManualTicket={enqueueManualTicket}
          dispatchNextTicket={dispatchNextTicket}
          dispatchAllTickets={dispatchAllTickets}
          resetSimulation={resetSimulation}
          ticketQueueCount={ticketQueue.length}
          params={params}
          setParams={setParams}
        />

        <WorkloadBoard
          staffList={staffList}
          toggleStaffStatus={toggleStaffStatus}
          ticketQueue={ticketQueue}
          lastDecision={lastDecision}
          routingLogs={routingLogs}
        />
      </div>

      <TrainingModal
        isOpen={isTrainingOpen}
        onClose={() => setIsTrainingOpen(false)}
        onTrain={runQLTraining}
        trainingHistory={trainingHistory}
      />

      <BenchmarkModal
        isOpen={isBenchmarkOpen}
        onClose={() => setIsBenchmarkOpen(false)}
        onRunBenchmark={runFullBenchmark}
        benchmarkResults={benchmarkResults}
      />
    </div>
  );
}