import React, { useEffect } from 'react';
import { X, Download, PlayCircle, Award } from 'lucide-react';

export default function BenchmarkModal({ isOpen, onClose, onRunBenchmark, benchmarkResults }) {
  useEffect(() => {
    if (isOpen && benchmarkResults.length === 0) {
      onRunBenchmark(2305001);
    }
  }, [isOpen, benchmarkResults.length, onRunBenchmark]);

  if (!isOpen) return null;

  const handleExportCSV = () => {
    const headers = [
      'Skenario',
      'Jumlah_Tiket',
      'Algoritma',
      'StdDev_Beban',
      'Jains_Fairness',
      'Diversitas_Entropy',
      'Waktu_Komputasi_ms',
    ];
    const rows = [];

    benchmarkResults.forEach((sc) => {
      Object.entries(sc.metricsByAlgo).forEach(([algoKey, m]) => {
        rows.push([
          `"${sc.scenarioName}"`,
          sc.ticketCount,
          algoKey.toUpperCase(),
          m.stdDevLoad,
          m.jainsFairness,
          m.diversityEntropy,
          m.executionTimeMs,
        ]);
      });
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'benchmark_bab4_smart_ticket_router.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-5xl w-full max-h-[90vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-indigo-400" />
            <h2 className="text-base font-bold text-white">
              Hasil Evaluasi Komparatif 4 Algoritma (Seed Terkunci: 2305001)
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => onRunBenchmark(2305001)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"
            >
              <PlayCircle className="w-4 h-4" />
              Ulangi Uji
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"
            >
              <Download className="w-4 h-4" />
              Export CSV (BAB IV)
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white ml-2">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="p-6 overflow-y-auto space-y-6">
          {benchmarkResults.map((sc) => (
            <div key={sc.scenarioId} className="bg-slate-950 border border-slate-800 rounded-xl p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="text-sm font-bold text-indigo-300">{sc.scenarioName}</h3>
                <span className="text-xs text-slate-400">Total Beban Uji: {sc.ticketCount} Tiket</span>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-400">
                      <th className="py-2 px-3">Algoritma</th>
                      <th className="py-2 px-3">Std Dev Beban (σ) ↓</th>
                      <th className="py-2 px-3">Jain&apos;s Fairness ↑</th>
                      <th className="py-2 px-3">Diversitas Tiket (H) ↑</th>
                      <th className="py-2 px-3">Waktu Eksekusi (ms) ↓</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/60">
                    {[
                      { id: 'dijkstra', label: '1. Dijkstra' },
                      { id: 'astar', label: '2. A-Star (A*)' },
                      { id: 'qlearning', label: '3. Q-Learning (ML)' },
                      { id: 'hybrid', label: '4. Hybrid (A* + Q-Learning)' },
                    ].map((algo) => {
                      const m = sc.metricsByAlgo[algo.id];
                      const isHybrid = algo.id === 'hybrid';
                      return (
                        <tr
                          key={algo.id}
                          className={isHybrid ? 'bg-indigo-500/10 text-white font-semibold' : 'text-slate-300'}
                        >
                          <td className="py-2.5 px-3">{algo.label}</td>
                          <td className="py-2.5 px-3">{m.stdDevLoad}</td>
                          <td className="py-2.5 px-3 text-emerald-400">{m.jainsFairness}</td>
                          <td className="py-2.5 px-3 text-amber-300">{m.diversityEntropy}</td>
                          <td className="py-2.5 px-3 font-mono">{m.executionTimeMs} ms</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}