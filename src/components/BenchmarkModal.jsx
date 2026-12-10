import { useEffect, useState } from 'react';
import {
  IconCheck,
  IconDownload,
  IconRefresh,
  IconStarFilled,
  IconTrophy,
} from '@tabler/icons-react';
import Modal from './Modal';
import { ALGOS, METRICS } from '../data/algorithms';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';

const bestOf = (scenario, metric) => {
  const values = ALGOS.map((a) => scenario.metricsByAlgo[a.id][metric.key]);
  return metric.better === 'min' ? Math.min(...values) : Math.max(...values);
};

const qualityPercent = (value, best, better) => {
  if (better === 'min') {
    if (value <= 0) return 100;
    return Math.max(10, Math.min(100, Math.round((best / value) * 100)));
  }
  if (best <= 0) return 100;
  return Math.max(10, Math.min(100, Math.round((value / best) * 100)));
};

const parseScenarioLabel = (scenarioName, ticketCount) => {
  const clean = scenarioName.replace(/^\d+\.\s*/, '');
  const match = clean.match(/^(.+?)\s*\((.+)\)$/);
  return {
    title: match ? match[1] : clean,
    meta: match ? `${match[2]} · ${ticketCount} tiket` : `${ticketCount} tiket`,
  };
};

const ALGO_INFO = {
  dijkstra: {
    role: 'Biaya dasar terendah',
    badge: 'Fokus Kecepatan',
    tone: 'text-sky-300 bg-sky-500/10 border-sky-500/30',
  },
  astar: {
    role: 'Prediksi selisih beban',
    badge: 'Spesialis Beban Rata',
    tone: 'text-indigo-300 bg-indigo-500/10 border-indigo-500/30',
  },
  qlearning: {
    role: 'Pembelajaran variasi tugas',
    badge: 'Spesialis Variasi',
    tone: 'text-amber-300 bg-amber-500/10 border-amber-500/30',
  },
  hybrid: {
    role: 'Gabungan A* + Q-Learning',
    badge: 'Rekomendasi Utama',
    tone: 'text-emerald-300 bg-emerald-500/15 border-emerald-500/40',
  },
};

const METRIC_DISPLAY = {
  stdDevLoad: { title: 'Pemerataan Beban (σ)', sub: 'Makin kecil = makin merata' },
  jainsFairness: { title: 'Indeks Keadilan (J)', sub: 'Makin dekat 1 = makin adil' },
  diversityEntropy: { title: 'Variasi Tugas (H′)', sub: 'Makin besar = tidak monoton' },
  executionTimeMs: { title: 'Kecepatan (ms)', sub: 'Makin kecil = makin cepat' },
};

export default function BenchmarkModal({ isOpen, onClose, onRunBenchmark, benchmarkResults, qStatus }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);

  useEffect(() => {
    if (isOpen && benchmarkResults.length === 0) onRunBenchmark(DEFAULT_SEED);
  }, [isOpen, benchmarkResults.length, onRunBenchmark]);

  const ready = benchmarkResults.length > 0;
  const scenario = ready ? benchmarkResults[Math.min(scenarioIdx, benchmarkResults.length - 1)] : null;

  const exportCSV = () => {
    const rows = [['Skenario', 'Jumlah_Tiket', 'Algoritma', 'StdDev_Beban', 'Jains_Fairness', 'Diversitas_Entropy', 'Waktu_ms']];
    benchmarkResults.forEach((s) =>
      ALGOS.forEach((a) => {
        const m = s.metricsByAlgo[a.id];
        rows.push([
          `"${s.scenarioName.replaceAll('"', '""')}"`,
          s.ticketCount,
          a.label,
          m.stdDevLoad,
          m.jainsFairness,
          m.diversityEntropy,
          m.executionTimeMs,
        ]);
      }),
    );
    const blob = new Blob(['\uFEFF' + rows.map((r) => r.join(',')).join('\n')], { type: 'text/csv;charset=utf-8' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = 'benchmark_bab4_smart_ticket_router.csv';
    link.click();
    URL.revokeObjectURL(link.href);
  };

  const actions = (
    <>
      <button
        onClick={() => onRunBenchmark(DEFAULT_SEED)}
        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700"
      >
        <IconRefresh size={14} stroke={1.75} /> Ulangi
      </button>
      <button
        onClick={exportCSV}
        disabled={!ready}
        className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-40"
      >
        <IconDownload size={14} stroke={1.75} /> Export CSV
      </button>
    </>
  );

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      icon={IconTrophy}
      title="Hasil Pengujian 4 Algoritma"
      subtitle={`Seed ${DEFAULT_SEED} · Q-Learning ${qStatus.isTrained ? `terlatih (${qStatus.episodes} ep)` : 'default'}`}
      maxWidth="max-w-4xl"
      actions={actions}
    >
      {!ready ? (
        <p className="py-12 text-center text-xs text-slate-500">Menghitung hasil pengujian…</p>
      ) : (() => {
        const summary = Object.fromEntries(
          ALGOS.map((a) => {
            const list = benchmarkResults.map((s) => s.metricsByAlgo[a.id]);
            const avgSigma = Number((list.reduce((acc, m) => acc + m.stdDevLoad, 0) / list.length).toFixed(2));
            const maxSigma = Number(Math.max(...list.map((m) => m.stdDevLoad)).toFixed(2));
            const avgH = Number((list.reduce((acc, m) => acc + m.diversityEntropy, 0) / list.length).toFixed(3));
            const avgJ = Number((list.reduce((acc, m) => acc + m.jainsFairness, 0) / list.length).toFixed(4));
            return [a.id, { avgSigma, maxSigma, avgH, avgJ }];
          }),
        );

        const hybridBeatsAStarDiv = benchmarkResults.filter(
          (s) => s.metricsByAlgo.hybrid.diversityEntropy > s.metricsByAlgo.astar.diversityEntropy,
        ).length;
        const hybridBeatsQLFair = benchmarkResults.filter(
          (s) => s.metricsByAlgo.hybrid.stdDevLoad < s.metricsByAlgo.qlearning.stdDevLoad,
        ).length;

        return (
          <div className="space-y-4">
            {/* 1. RINGKASAN BUKTI EMPIRIS LINTAS 4 SKENARIO */}
            <section className="rounded-xl border border-emerald-500/35 bg-gradient-to-b from-emerald-950/25 to-slate-950 p-4">
              <div className="mb-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Ringkasan Bukti Lintas {benchmarkResults.length} Skenario
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Perbandingan rata-rata performa untuk menjawab permasalahan pemerataan beban sekaligus variasi tugas:
                </p>
              </div>

              {/* 3 Poin Argumen Berbasis Data */}
              <div className="mb-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-slate-900/85 p-3 text-xs">
                  <div className="mb-1 font-semibold text-indigo-300">1. Keterbatasan A* &amp; Dijkstra</div>
                  <p className="leading-relaxed text-slate-300">
                    Beban kerja rata (<b className="text-white">σ = {summary.astar.avgSigma} pt</b>), tetapi variasi tugas lebih rendah (<b className="text-white">H′ = {summary.astar.avgH}</b>) karena kurang mempertimbangkan riwayat jenis tiket.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/85 p-3 text-xs">
                  <div className="mb-1 font-semibold text-amber-300">2. Keterbatasan Q-Learning</div>
                  <p className="leading-relaxed text-slate-300">
                    Variasi tugas tinggi (<b className="text-white">H′ = {summary.qlearning.avgH}</b>), namun ketimpangan beban bisa melonjak hingga <b className="text-rose-300">σ = {summary.qlearning.maxSigma} pt</b> pada tim kecil atau trafik padat.
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/30 p-3 text-xs">
                  <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-300">
                    <IconCheck size={14} stroke={2.2} /> 3. Mengapa Hybrid Unggul
                  </div>
                  <p className="leading-relaxed text-slate-200">
                    Menjaga rata-rata beban tetap rapat (<b className="text-emerald-300">σ = {summary.hybrid.avgSigma} pt</b>, lebih merata dari Q-Learning di {hybridBeatsQLFair}/{benchmarkResults.length} skenario) sekaligus lebih beragam dari A* di <b className="text-emerald-300">{hybridBeatsAStarDiv}/{benchmarkResults.length} skenario</b>.
                  </p>
                </div>
              </div>

              {/* 4 Kartu Rata-Rata Singkat */}
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {ALGOS.map((a) => {
                  const st = summary[a.id];
                  const info = ALGO_INFO[a.id];
                  const isHybrid = a.id === 'hybrid';
                  return (
                    <div
                      key={a.id}
                      className={`rounded-xl border p-3 ${
                        isHybrid
                          ? 'border-emerald-500/50 bg-emerald-950/20'
                          : 'border-slate-800 bg-slate-900/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-bold ${a.text}`}>{a.label}</span>
                      </div>
                      <span className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${info.tone}`}>
                        {info.badge}
                      </span>

                      <div className="mt-2.5 space-y-1 border-t border-slate-800/80 pt-2 text-[11px] tabular-nums">
                        <div className="flex justify-between text-slate-400">
                          <span>Rata-rata σ</span>
                          <b className="text-slate-200">{st.avgSigma} pt</b>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Lonjakan maks σ</span>
                          <b className={st.maxSigma > 50 ? 'text-rose-400' : 'text-slate-200'}>{st.maxSigma} pt</b>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Rata-rata H′</span>
                          <b className="text-slate-200">{st.avgH}</b>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. DETAIL PER SKENARIO (TAB + 1 TABEL VISUAL TERPADU) */}
            <section className="space-y-2.5">
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {benchmarkResults.map((s, i) => {
                  const active = i === scenarioIdx;
                  const { title, meta } = parseScenarioLabel(s.scenarioName, s.ticketCount);
                  return (
                    <button
                      key={s.scenarioId}
                      onClick={() => setScenarioIdx(i)}
                      className={`flex flex-col justify-between rounded-xl border p-3 text-left transition ${
                        active
                          ? 'border-indigo-500 bg-indigo-600/15 text-white shadow-sm'
                          : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      <span className="text-xs font-semibold leading-snug">{title}</span>
                      <span className={`mt-1 text-[11px] tabular-nums ${active ? 'text-indigo-300' : 'text-slate-500'}`}>
                        {meta}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-800 bg-slate-950/70 px-4 py-2.5 text-xs text-slate-300">
                <span>{scenario.description}</span>
                {scenario.dynamicEvents.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {scenario.dynamicEvents.map((ev) => (
                      <span
                        key={ev.atTicketIndex}
                        className="rounded-md border border-slate-700 bg-slate-800/80 px-2 py-0.5 text-[11px] tabular-nums text-slate-300"
                      >
                        Tiket #{ev.atTicketIndex} → K = {ev.targetStaffCount}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div className="overflow-hidden rounded-xl border border-slate-800 bg-slate-950">
                <div className="flex items-center justify-between border-b border-slate-800/80 bg-slate-900/50 px-4 py-2 text-[11px] text-slate-400">
                  <span>Detail Metrik Skenario Aktif</span>
                  <span>Panjang bar = kualitas relatif (makin penuh = makin baik)</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                        <th className="px-4 py-3 font-semibold">Algoritma</th>
                        {METRICS.map((m) => (
                          <th key={m.key} className="px-3.5 py-3 font-semibold">
                            <div>{METRIC_DISPLAY[m.key].title}</div>
                            <div className="mt-0.5 text-[10px] font-normal text-slate-500">
                              {METRIC_DISPLAY[m.key].sub}
                            </div>
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/70">
                      {ALGOS.map((a) => {
                        const isHybrid = a.id === 'hybrid';
                        return (
                          <tr
                            key={a.id}
                            className={isHybrid ? 'bg-emerald-950/20' : 'transition hover:bg-slate-900/40'}
                          >
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-2">
                                <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${a.bar}`} />
                                <div>
                                  <div className={`font-bold ${a.text}`}>{a.label}</div>
                                  <div className="text-[10px] text-slate-500">{ALGO_INFO[a.id].role}</div>
                                </div>
                              </div>
                            </td>

                            {METRICS.map((m) => {
                              const val = scenario.metricsByAlgo[a.id][m.key];
                              const best = bestOf(scenario, m);
                              const isBest = val === best;
                              const barWidth = qualityPercent(val, best, m.better);

                              return (
                                <td key={m.key} className="px-3.5 py-3">
                                  <div className="flex items-center justify-between gap-1.5 font-mono tabular-nums">
                                    <span className={isBest ? 'font-bold text-emerald-400' : 'text-slate-200'}>
                                      {val}
                                    </span>
                                    {isBest && (
                                      <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 font-sans text-[10px] font-semibold text-emerald-400">
                                        <IconStarFilled size={9} /> Terbaik
                                      </span>
                                    )}
                                  </div>
                                  <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                                    <div
                                      className={`h-full rounded-full transition-all ${
                                        isBest ? 'bg-emerald-500' : isHybrid ? 'bg-emerald-400/70' : `${a.bar} opacity-55`
                                      }`}
                                      style={{ width: `${barWidth}%` }}
                                    />
                                  </div>
                                </td>
                              );
                            })}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>
          </div>
        );
      })()}
    </Modal>
  );
}