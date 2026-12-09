import React, { useState } from 'react';
import { useTicketRouting } from './hooks/useTicketRouting';
import Header from './components/Header';
import KpiStrip from './components/KpiStrip';
import Sidebar from './components/Sidebar';
import WorkloadBoard from './components/WorkloadBoard';
import DecisionPanel from './components/DecisionPanel';
import TrainingModal from './components/TrainingModal';
import BenchmarkModal from './components/BenchmarkModal';

export default function App() {
  const r = useTicketRouting();
  const [trainingOpen, setTrainingOpen] = useState(false);
  const [benchmarkOpen, setBenchmarkOpen] = useState(false);

  return (
    <div className="h-screen bg-slate-950 text-slate-100 flex flex-col overflow-hidden">
      <Header selectedAlgorithm={r.selectedAlgorithm} setSelectedAlgorithm={r.setSelectedAlgorithm} onOpenTraining={() => setTrainingOpen(true)} onOpenBenchmark={() => setBenchmarkOpen(true)} />
      <div className="flex-1 min-h-0 flex flex-col lg:flex-row overflow-y-auto lg:overflow-hidden">
        <Sidebar {...r} ticketQueueCount={r.ticketQueue.length} />
        <main className="flex-1 min-w-0 p-4 flex flex-col gap-3 lg:overflow-y-auto">
          <KpiStrip metrics={r.metrics} />
          <WorkloadBoard staffList={r.staffList} toggleStaffStatus={r.toggleStaffStatus} ticketQueue={r.ticketQueue} lastAssignedId={r.lastDecision?.selected?.staff?.id} capacity={r.params.maxCapacity} />
        </main>
        <DecisionPanel lastDecision={r.lastDecision} routingLogs={r.routingLogs} />
      </div>
      <TrainingModal isOpen={trainingOpen} onClose={() => setTrainingOpen(false)} onTrain={r.runQLTraining} trainingHistory={r.trainingHistory} />
      <BenchmarkModal isOpen={benchmarkOpen} onClose={() => setBenchmarkOpen(false)} onRunBenchmark={r.runFullBenchmark} benchmarkResults={r.benchmarkResults} />
    </div>
  );
}
