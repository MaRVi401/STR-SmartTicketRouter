import { useCallback, useState } from 'react';
import { useTicketRouting } from './hooks/useTicketRouting';
import Header from './components/Header';
import KpiStrip from './components/KpiStrip';
import Sidebar from './components/Sidebar';
import WorkloadBoard from './components/WorkloadBoard';
import DecisionPanel from './components/DecisionPanel';
import SettingsModal from './components/SettingsModal';
import BenchmarkModal from './components/BenchmarkModal';
import GuideModal from './components/GuideModal';

export default function App() {
  const r = useTicketRouting();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [benchmarkOpen, setBenchmarkOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const closeSettings = useCallback(() => setSettingsOpen(false), []);
  const closeBenchmark = useCallback(() => setBenchmarkOpen(false), []);
  const closeGuide = useCallback(() => setGuideOpen(false), []);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-slate-950 text-slate-100">
      <Header
        selectedAlgorithm={r.selectedAlgorithm}
        setSelectedAlgorithm={r.setSelectedAlgorithm}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenBenchmark={() => setBenchmarkOpen(true)}
        onOpenGuide={() => setGuideOpen(true)}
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
          isPlaying={r.isPlaying}
          setIsPlaying={r.setIsPlaying}
          playbackSpeedMs={r.playbackSpeedMs}
          setPlaybackSpeedMs={r.setPlaybackSpeedMs}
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
            hasStarted={r.routingLogs.length > 0}
          />
        </main>

        <DecisionPanel
          lastDecision={r.lastDecision}
          routingLogs={r.routingLogs}
          selectedAlgorithm={r.selectedAlgorithm}
        />
      </div>

      <SettingsModal
        isOpen={settingsOpen}
        onClose={closeSettings}
        params={r.params}
        updateParams={r.updateParams}
        onTrain={r.runQLTraining}
        trainingHistory={r.trainingHistory}
        qStatus={r.qStatus}
      />

      <BenchmarkModal
        isOpen={benchmarkOpen}
        onClose={closeBenchmark}
        onRunBenchmark={r.runFullBenchmark}
        benchmarkResults={r.benchmarkResults}
        qStatus={r.qStatus}
        params={r.params}
      />

      <GuideModal isOpen={guideOpen} onClose={closeGuide} />
    </div>
  );
}