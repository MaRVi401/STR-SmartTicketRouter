import React, { useEffect, useState } from 'react';
import { X, Download, RefreshCw, Award } from 'lucide-react';
import { ALGOS, METRICS } from '../data/algorithms';

const SEED = 2305001;

export default function BenchmarkModal({ isOpen, onClose, onRunBenchmark, benchmarkResults }) {
  const [scIdx, setScIdx] = useState(0);
  const [metricKey, setMetricKey] = useState('stdDevLoad');

  useEffect(() => {
    if (isOpen && benchmarkResults.length === 0) onRunBenchmark(SEED);
  }, [isOpen, benchmarkResults.length, onRunBenchmark]);

  if (!isOpen || benchmarkResults.length === 0) return null;

  const sc = benchmarkResults[Math.min(scIdx, benchmarkResults.length - 1)];
  const metric = METRICS.find((m) => m.key === metricKey);
  const bestOf = (scenario, m) => {
    const vals = ALGOS.map((a) => scenario.metricsByAlgo[a.id][m.key]);
    return m.better === 'min' ? Math.min(...vals) : Math.max(...vals);
  };
  // Ringkasan: jumlah skenario di mana tiap algoritma terbaik pada Jain's Fairness
  const wins = Object.fromEntries(ALGOS.map((a) => [a.id, 0]));
  benchmarkResults.forEach((s) => {
    const best = bestOf(s, METRICS[1]);
    ALGOS.forEach((a) => { if (s.metricsByAlgo[a.id].jainsFairness === best) wins[a.id] += 1; });
  });
  const chartVals = ALGOS.map((a) => sc.metricsByAlgo[a.id][metricKey]);
  const chartMax = Math.max(...chartVals, 0.0001);

  const exportCSV = () => {
    const rows = [['Skenario', 'Jumlah_Tiket', 'Algoritma', 'StdDev_Beban', 'Jains_Fairness', 'Diversitas_Entropy', 'Waktu_ms']];
    benchmarkResults.forEach((s) => ALGOS.forEach((a) => {
      const m = s.metricsByAlgo[a.id];
      rows.push([`"${s.scenarioName}"`, s.ticketCount, a.label, m.stdDevLoad, m.jainsFairness, m.diversityEntropy, m.executionTimeMs]);
    }));
    const blob = new Blob([rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'benchmark_bab4_smart_ticket_router.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl">
        <div className="flex items-center justify-between px-5 py-3 border-b border-slate-800">
          <div className="flex items-center gap-2"><Award className="w-5 h-5 text-indigo-400" /><h2 className="text-sm font-bold text-white">Benchmark 4 algoritma <span className="font-normal text-slate-400">· seed {SEED}</span></h2></div>
          <div className="flex items-center gap-2">
            <button onClick={() => onRunBenchmark(SEED)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold"><RefreshCw className="w-3.5 h-3.5" /> Ulangi</button>
            <button onClick={exportCSV} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold"><Download className="w-3.5 h-3.5" /> Export CSV</button>
            <button onClick={onClose} className="text-slate-400 hover:text-white ml-1"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="p-5 overflow-y-auto space-y-4">
          <div className="flex flex-wrap gap-2">
            {benchmarkResults.map((s, i) => (
              <button key={s.scenarioId} onClick={() => setScIdx(i)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${i === scIdx ? 'bg-indigo-600 border-indigo-500 text-white' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>{s.scenarioName.replace(/^\d+\.\s*/, '')}</button>
            ))}
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="text-xs text-slate-400">{sc.ticketCount} tiket · <span className="text-slate-300">{metric.hint}</span></div>
              <div className="flex gap-1">
                {METRICS.map((m) => (
                  <button key={m.key} onClick={() => setMetricKey(m.key)} className={`px-2.5 py-1 rounded-md text-[11px] font-semibold ${m.key === metricKey ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>{m.label}</button>
                ))}
              </div>
            </div>
            <div className="space-y-2">
              {ALGOS.map((a, i) => {
                const v = chartVals[i];
                const isBest = v === bestOf(sc, metric);
                return (
                  <div key={a.id} className="flex items-center gap-3">
                    <div className="w-24 text-xs text-slate-300">{a.label}</div>
                    <div className="flex-1 h-6 bg-slate-900 rounded overflow-hidden"><div className={`h-full ${a.bar} ${isBest ? '' : 'opacity-50'} transition-all`} style={{ width: `${Math.max(2, (v / chartMax) * 100)}%` }} /></div>
                    <div className={`w-20 text-right text-xs font-mono ${isBest ? 'text-emerald-400 font-bold' : 'text-slate-300'}`}>{v}{isBest ? ' ★' : ''}</div>
                  </div>
                );
              })}
            </div>
          </div>

          <table className="w-full text-xs text-left">
            <thead><tr className="text-slate-400 border-b border-slate-800"><th className="py-2 px-3">Algoritma</th>{METRICS.map((m) => <th key={m.key} className="py-2 px-3">{m.label}</th>)}</tr></thead>
            <tbody className="divide-y divide-slate-800/60">
              {ALGOS.map((a) => (
                <tr key={a.id}>
                  <td className={`py-2 px-3 font-semibold ${a.text}`}>{a.label}</td>
                  {METRICS.map((m) => {
                    const v = sc.metricsByAlgo[a.id][m.key];
                    return <td key={m.key} className={`py-2 px-3 font-mono ${v === bestOf(sc, m) ? 'text-emerald-400 font-bold' : 'text-slate-300'}`}>{v}</td>;
                  })}
                </tr>
              ))}
            </tbody>
          </table>

          <div className="text-xs text-slate-400 bg-slate-800/40 border border-slate-700/60 rounded-lg px-4 py-3">
            <b className="text-slate-200">Ringkasan (Jain&apos;s Fairness terbaik dari {benchmarkResults.length} skenario):</b>{' '}
            {ALGOS.map((a) => `${a.label} ${wins[a.id]}×`).join(' · ')} <span className="text-slate-500">— ★ hijau = nilai terbaik per metrik; seri dihitung untuk semua pemenang.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
