import React, { useState, useEffect } from 'react';
import { Play, Brain, RotateCcw, Users, Layers } from 'lucide-react';
import { INITIAL_OPERATORS, generateScenarioTickets } from './data/servicePresets';
import { runDijkstra } from './algorithms/dijkstra';
import { runAStar } from './algorithms/astar';
import { trainQLearningAgent, runQLearning } from './algorithms/qLearning';
import { runHybridAStarQL } from './algorithms/hybridAStarQL';
import SimulationScene3D from './components/SimulationScene3D';
import BenchmarkTable from './components/BenchmarkTable';

export default function App() {
  const [scenario, setScenario] = useState('NORMAL');
  const [lambdaPenalty, setLambdaPenalty] = useState(50);
  const [hybridAlpha, setHybridAlpha] = useState(0.35);
  const [offlineStaffIds, setOfflineStaffIds] = useState([]);
  const [qTable, setQTable] = useState({});
  const [isTrained, setIsTrained] = useState(false);

  const [results, setResults] = useState([]);
  const [selectedAlgo, setSelectedAlgo] = useState('Hybrid (A* + Q-Learning)');

  // Latih agen Q-Learning secara otomatis saat pertama kali dibuka
  useEffect(() => {
    const { qTable: trainedTable } = trainQLearningAgent(INITIAL_OPERATORS, 250, lambdaPenalty);
    setQTable(trainedTable);
    setIsTrained(true);
  }, []);

  const handleTrainRL = () => {
    const { qTable: trainedTable } = trainQLearningAgent(INITIAL_OPERATORS, 300, lambdaPenalty);
    setQTable(trainedTable);
    setIsTrained(true);
  };

  const toggleStaffStatus = (id) => {
    setOfflineStaffIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const runAllBenchmarks = () => {
    const tickets = generateScenarioTickets(scenario, 101);
    const baseOperators = INITIAL_OPERATORS.map((op) => ({
      ...op,
      online: !offlineStaffIds.includes(op.id),
    }));

    const resDijkstra = runDijkstra(tickets, baseOperators, { lambda: lambdaPenalty });
    const resAStar = runAStar(tickets, baseOperators, { lambda: lambdaPenalty });
    const resQL = runQLearning(tickets, baseOperators, qTable, { lambda: lambdaPenalty });
    const resHybrid = runHybridAStarQL(tickets, baseOperators, qTable, {
      lambda: lambdaPenalty,
      hybridAlpha,
    });

    setResults([resDijkstra, resAStar, resQL, resHybrid]);
  };

  useEffect(() => {
    if (isTrained) {
      runAllBenchmarks();
    }
  }, [scenario, lambdaPenalty, hybridAlpha, offlineStaffIds, isTrained]);

  const activeResult =
    results.find((r) => r.algorithm === selectedAlgo) || results[0];

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-4 md:p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <header className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div>
            <h1 className="text-xl font-bold text-white">
              e-Gov Smart Ticket Routing &amp; Algorithm Comparator
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Studi Kasus: Distribusi Beban Kerumitan Tiket Layanan Diskominfo (Dijkstra vs A* vs Q-Learning vs Hybrid)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleTrainRL}
              className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium px-3.5 py-2 rounded-lg transition"
            >
              <Brain className="w-4 h-4" />
              {isTrained ? 'Latih Ulang RL (300 Ep)' : 'Latih Agen RL'}
            </button>
            <button
              onClick={runAllBenchmarks}
              className="flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white text-xs font-medium px-4 py-2 rounded-lg transition"
            >
              <Play className="w-4 h-4" />
              Jalankan Komparasi
            </button>
          </div>
        </header>

        {/* Grid Utama */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sidebar Kontrol (4 Kolom) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-sky-400">
                <Layers className="w-4 h-4" />
                <span>Skenario &amp; Parameter Uji</span>
              </div>

              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Pilih Skenario Trafik Tiket
                </label>
                <select
                  value={scenario}
                  onChange={(e) => setScenario(e.target.value)}
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-xs text-white"
                >
                  <option value="NORMAL">1. Beban Normal (20 Tiket Seimbang)</option>
                  <option value="BURST">2. Burst Traffic (50 Tiket Dominasi Berat)</option>
                  <option value="DAILY_PEAK">3. Simulasi Jam Kerja (Pagi Ringan - Siang Berat)</option>
                  <option value="FAILOVER">4. Uji Failover (30 Tiket Acak)</option>
                </select>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Pinalti Tiket Sejenis (λ)</span>
                  <span className="text-sky-400 font-semibold">{lambdaPenalty} poin</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="150"
                  step="10"
                  value={lambdaPenalty}
                  onChange={(e) => setLambdaPenalty(Number(e.target.value))}
                  className="w-full accent-sky-500"
                />
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Mencegah 1 staf menerima jenis tiket berat yang sama berulang kali.
                </p>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-slate-400">Bobot Memori RL pada Hybrid (α)</span>
                  <span className="text-purple-400 font-semibold">{hybridAlpha}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={hybridAlpha}
                  onChange={(e) => setHybridAlpha(Number(e.target.value))}
                  className="w-full accent-purple-500"
                />
              </div>
            </div>

            {/* Simulasi Ketersediaan Staf (Obstacle Dinamis) */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-sm font-semibold text-amber-400">
                  <Users className="w-4 h-4" />
                  <span>Status Staf Operator (Klik untuk Offline)</span>
                </div>
                {offlineStaffIds.length > 0 && (
                  <button
                    onClick={() => setOfflineStaffIds([])}
                    className="text-[11px] text-slate-400 hover:text-white flex items-center gap-1"
                  >
                    <RotateCcw className="w-3 h-3" /> Reset
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {INITIAL_OPERATORS.map((op) => {
                  const isOffline = offlineStaffIds.includes(op.id);
                  return (
                    <button
                      key={op.id}
                      onClick={() => toggleStaffStatus(op.id)}
                      className={`p-2 rounded-lg border text-left text-xs transition ${
                        isOffline
                          ? 'bg-red-950/40 border-red-800 text-red-300'
                          : 'bg-slate-800/70 border-slate-700 text-slate-200 hover:border-slate-500'
                      }`}
                    >
                      <div className="font-semibold truncate">{op.name}</div>
                      <div className="text-[10px] opacity-75">
                        {isOffline ? 'OFFLINE / CUTI' : `Spesialis: ${op.specialty}`}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Area Visualisasi & Hasil (8 Kolom) */}
          <div className="lg:col-span-8 space-y-4">
            {/* Visualisasi 3D */}
            {activeResult && (
              <SimulationScene3D operators={activeResult.operators} />
            )}

            {/* Tabel Komparasi 4 Algoritma */}
            <BenchmarkTable
              results={results}
              activeAlgo={selectedAlgo}
              onSelectAlgo={setSelectedAlgo}
            />

            {/* Detail Pembagian Kerumitan Tiket Per Staf */}
            {activeResult && (
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
                <h3 className="text-sm font-semibold text-white mb-3">
                  Distribusi Kerumitan Tiket per Staf — <span className="text-sky-400">{activeResult.algorithm}</span>
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                  {activeResult.operators.map((op) => (
                    <div
                      key={op.id}
                      className="bg-slate-800/60 border border-slate-700/80 rounded-lg p-3 space-y-2"
                    >
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">{op.name}</span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-slate-700 text-sky-300">
                          {op.activeLoad} pts
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {!op.online ? (
                          <span className="text-[11px] text-red-400">Staf Nonaktif</span>
                        ) : op.tickets.length === 0 ? (
                          <span className="text-[11px] text-slate-500">Belum ada tiket</span>
                        ) : (
                          op.tickets.map((t) => (
                            <span
                              key={t.id}
                              title={`${t.serviceName} (${t.baseWeight} pts)`}
                              style={{ backgroundColor: `${t.color}25`, borderColor: t.color, color: t.color }}
                              className="text-[10px] font-medium px-1.5 py-0.5 rounded border"
                            >
                              {t.serviceCode} ({t.baseWeight})
                            </span>
                          ))
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}