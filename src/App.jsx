import { useCallback, useState } from 'react';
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
  const closeTraining = useCallback(() => setTrainingOpen(false), []);
  const closeBenchmark = useCallback(() => setBenchmarkOpen(false), []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-950 text-slate-100">
      <Header
        selectedAlgorithm={r.selectedAlgorithm}
        setSelectedAlgorithm={r.setSelectedAlgorithm}
        qStatus={r.qStatus}
        onOpenTraining={() => setTrainingOpen(true)}
        onOpenBenchmark={() => setBenchmarkOpen(true)}
      />

      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        <Sidebar
          staffCount={r.staffCount}
          updateDynamicStaffCount={r.updateDynamicStaffCount}
          queueCount={r.ticketQueue.length}
          hasStarted={r.routingLogs.length > 0}
          canDispatch={r.canDispatch}
          dispatchNextTicket={r.dispatchNextTicket}
          dispatchAllTickets={r.dispatchAllTickets}
          resetSimulation={r.resetSimulation}
          syncInitialQueue={r.syncInitialQueue}
          enqueueManualTicket={r.enqueueManualTicket}
          params={r.params}
          updateParams={r.updateParams}
          isPlaying={r.isPlaying}
          setIsPlaying={r.setIsPlaying}
          speedMs={r.speedMs}
          setSpeedMs={r.setSpeedMs}
        />

        <main className="flex min-w-0 flex-1 flex-col gap-3 p-4 lg:overflow-y-auto">
          <KpiStrip metrics={r.metrics} />
          <WorkloadBoard
            staffList={r.staffList}
            toggleStaffStatus={r.toggleStaffStatus}
            ticketQueue={r.ticketQueue}
            lastAssignedId={r.lastDecision?.selected?.staff?.id}
            capacity={r.params.maxCapacity}
            hasActiveStaff={r.hasActiveStaff}
          />
        </main>

        <DecisionPanel lastDecision={r.lastDecision} routingLogs={r.routingLogs} selectedAlgorithm={r.selectedAlgorithm} />
      </div>

      <TrainingModal isOpen={trainingOpen} onClose={closeTraining} onTrain={r.runQLTraining} trainingHistory={r.trainingHistory} qStatus={r.qStatus} />
      <BenchmarkModal isOpen={benchmarkOpen} onClose={closeBenchmark} onRunBenchmark={r.runFullBenchmark} benchmarkResults={r.benchmarkResults} qStatus={r.qStatus} />
    </div>
  );
}