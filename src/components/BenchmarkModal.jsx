import { useEffect, useState } from 'react';
import { IconDownload, IconRefresh, IconTrophy } from '@tabler/icons-react';
import Modal from './Modal';
import { ALGOS, METRICS } from '../data/algorithms';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';

const bestOf = (scenario, metric) => {
  const values = ALGOS.map((a) => scenario.metricsByAlgo[a.id][metric.key]);
  return metric.better === 'min' ? Math.min(...values) : Math.max(...values);
};

export default function BenchmarkModal({ isOpen, onClose, onRunBenchmark, benchmarkResults, qStatus }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [metricKey, setMetricKey] = useState('stdDevLoad');

  // Hitung otomatis saat dibuka, dan hitung ulang jika hasil lama dibatalkan (parameter/kebijakan Q berubah)
  useEffect(() => {
    if (isOpen && benchmarkResults.length === 0) onRunBenchmark(DEFAULT_SEED);
  }, [isOpen, benchmarkResults.length, onRunBenchmark]);

  const ready = benchmarkResults.length > 0;
  const scenario = ready ? benchmarkResults[Math.min(scenarioIdx, benchmarkResults.length - 1)] : null;
  const metric = METRICS.find((m) => m.key === metricKey);

  const exportCSV = () => {
    const rows = [['Skenario', 'Jumlah_Tiket', 'Algoritma', 'StdDev_Beban', 'Jains_Fairness', 'Diversitas_Entropy', 'Waktu_ms']];
    benchmarkResults.forEach((s) => ALGOS.forEach((a) => {
      const m = s.metricsByAlgo[a.id];
      rows.push([`"${s.scenarioName.replaceAll('"', '""')}"`, s.ticketCount, a.label, m.stdDevLoad, m.jainsFairness, m.diversityEntropy, m.executionTimeMs]);
    }));
    const blob = new Blob(['\uFEFF' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'benchmark_bab4_smart_ticket_router.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const actions = (
    <>
      <button onClick={() => onRunBenchmark(DEFAULT_SEED)} className="flex items-center gap-1.5 rounded-lg bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700">
        <IconRefresh size={15} stroke={1.75} /> Ulangi
      </button>
      <button onClick={exportCSV} disabled={!ready} className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-40">
        <IconDownload size={15} stroke={1.75} /> Export CSV
      </button>
    </>
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={IconTrophy} title="Benchmark 4 algoritma" subtitle={`Seed ${DEFAULT_SEED} · Q-Learning: ${qStatus.isTrained ? `terlatih (${qStatus.episodes} episode)` : 'kebijakan default'}`} maxWidth="max-w-4xl" actions={actions}>
      {!ready ? <p className="py-10 text-center text-xs text-slate-500">Menghitung benchmark…</p> : (() => {
        const chartValues = ALGOS.map((a) => scenario.metricsByAlgo[a.id][metricKey]);
        const chartMax = Math.max(...chartValues, 0.0001);

        const wins = Object.fromEntries(ALGOS.map((a) => [a.id, Object.fromEntries(METRICS.map((m) => [m.key, 0]))]));
        benchmarkResults.forEach((s) => METRICS.forEach((m) => {
          const best = bestOf(s, m);
          ALGOS.forEach((a) => { if (s.metricsByAlgo[a.id][m.key] === best) wins[a.id][m.key] += 1; });
        }));

        return (
          <>
            <div className="flex flex-wrap gap-2">
              {benchmarkResults.map((s, i) => (
                <button key={s.scenarioId} onClick={() => setScenarioIdx(i)} className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${i === scenarioIdx ? 'border-indigo-500 bg-indigo-600 text-white' : 'border-slate-700 text-slate-300 hover:bg-slate-800'}`}>
                  {s.scenarioName.replace(/^\d+\.\s*/, '')}
                </button>
              ))}
            </div>

            <div className="rounded-lg border border-slate-700/60 bg-slate-800/40 px-4 py-3 text-xs leading-relaxed text-slate-300">
              {scenario.description}
              {scenario.dynamicEvents.length > 0 && (
                <ul className="mt-1.5 list-disc pl-4 text-slate-400">
                  {scenario.dynamicEvents.map((ev) => <li key={ev.atTicketIndex}>Tiket ke-{ev.atTicketIndex}: {ev.label} (K = {ev.targetStaffCount})</li>)}
                </ul>
              )}
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs text-slate-400">{scenario.ticketCount} tiket · <span className="text-slate-300">{metric.hint}</span></div>
                <div className="flex flex-wrap gap-1">
                  {METRICS.map((m) => (
                    <button key={m.key} onClick={() => setMetricKey(m.key)} className={`rounded-md px-2.5 py-1 text-[11px] font-semibold ${m.key === metricKey ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white'}`}>{m.label}</button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                {ALGOS.map((a, i) => {
                  const value = chartValues[i];
                  const isBest = value === bestOf(scenario, metric);
                  return (
                    <div key={a.id} className="flex items-center gap-3">
                      <div className="w-24 text-xs text-slate-300">{a.label}</div>
                      <div className="h-6 flex-1 overflow-hidden rounded bg-slate-900">
                        <div className={`h-full transition-all ${a.bar} ${isBest ? '' : 'opacity-50'}`} style={{ width: `${Math.max(2, (value / chartMax) * 100)}%` }} />
                      </div>
                      <div className={`w-20 text-right font-mono text-xs tabular-nums ${isBest ? 'font-bold text-emerald-400' : 'text-slate-300'}`}>{value}{isBest ? ' ★' : ''}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400">
                    <th className="px-3 py-2">Algoritma</th>
                    {METRICS.map((m) => <th key={m.key} className="px-3 py-2">{m.label}</th>)}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {ALGOS.map((a) => (
                    <tr key={a.id}>
                      <td className={`px-3 py-2 font-semibold ${a.text}`}>{a.label}</td>
                      {METRICS.map((m) => {
                        const v = scenario.metricsByAlgo[a.id][m.key];
                        return <td key={m.key} className={`px-3 py-2 font-mono tabular-nums ${v === bestOf(scenario, m) ? 'font-bold text-emerald-400' : 'text-slate-300'}`}>{v}</td>;
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="overflow-x-auto rounded-lg border border-slate-700/60 bg-slate-800/40 px-4 py-3">
              <div className="mb-2 text-xs font-semibold text-slate-200">Rekap: jumlah skenario terbaik dari {benchmarkResults.length} skenario</div>
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="text-slate-400">
                    <th className="py-1 pr-3">Algoritma</th>
                    {METRICS.map((m) => <th key={m.key} className="py-1 pr-3">{m.label}</th>)}
                  </tr>
                </thead>
                <tbody>
                  {ALGOS.map((a) => (
                    <tr key={a.id}>
                      <td className={`py-1 pr-3 font-semibold ${a.text}`}>{a.label}</td>
                      {METRICS.map((m) => <td key={m.key} className="py-1 pr-3 tabular-nums text-slate-300">{wins[a.id][m.key]}×</td>)}
                    </tr>
                  ))}
                </tbody>
              </table>
              <p className="mt-2 text-[10px] text-slate-500">★ hijau = nilai terbaik per metrik. Jika seri, semua algoritma yang seri dihitung menang.</p>
            </div>
          </>
        );
      })()}
    </Modal>
  );
}