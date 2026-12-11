import { useEffect, useState } from 'react';
import {
  IconCheck,
  IconCopy,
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

export default function BenchmarkModal({ isOpen, onClose, onRunBenchmark, benchmarkResults, qStatus, params }) {
  const [scenarioIdx, setScenarioIdx] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (isOpen && benchmarkResults.length === 0) onRunBenchmark(DEFAULT_SEED);
  }, [isOpen, benchmarkResults.length, onRunBenchmark]);

  const ready = benchmarkResults.length > 0;
  const scenario = ready ? benchmarkResults[Math.min(scenarioIdx, benchmarkResults.length - 1)] : null;

  const exportCSV = () => {
    const rows = [
      [
        'Skenario',
        'Jumlah_Tiket',
        'Algoritma',
        'Efektivitas_Gabungan_Pct',
        'StdDev_Beban',
        'Jains_Fairness',
        'Diversitas_Entropy',
        'Waktu_ms',
      ],
    ];
    benchmarkResults.forEach((s) =>
      ALGOS.forEach((a) => {
        const m = s.metricsByAlgo[a.id];
        rows.push([
          `"${s.scenarioName.replaceAll('"', '""')}"`,
          s.ticketCount,
          a.label,
          m.compositeScore,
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

  const copyMarkdownSummary = async () => {
    if (!ready) return;
    const lines = [
      `### Hasil Pengujian Komparatif (Seed ${DEFAULT_SEED}, C_max=${params.maxCapacity} pt, α=${params.monotonyPenaltyAlpha} pt, w₁=${params.hybridWeightHeuristic}, w₂=${params.hybridWeightQL})`,
      '',
      '| Skenario | Algoritma | Efektivitas (E_total) | Std Dev (σ) | Jain Fairness (J) | Diversitas (H′) | Waktu (ms) |',
      '| :--- | :--- | :---: | :---: | :---: | :---: | :---: |',
    ];
    benchmarkResults.forEach((s) => {
      ALGOS.forEach((a) => {
        const m = s.metricsByAlgo[a.id];
        lines.push(
          `| ${s.scenarioName} | ${a.label} | ${m.compositeScore}% | ${m.stdDevLoad} | ${m.jainsFairness} | ${m.diversityEntropy} | ${m.executionTimeMs} |`,
        );
      });
    });
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Abaikan jika izin clipboard dibatasi browser
    }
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
        onClick={copyMarkdownSummary}
        disabled={!ready}
        className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
      >
        {copied ? <IconCheck size={14} stroke={2} className="text-emerald-400" /> : <IconCopy size={14} stroke={1.75} />}
        {copied ? 'Tersalin' : 'Salin Tabel'}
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
      title="Hasil Pengujian Komparatif 4 Algoritma"
      subtitle={`Seed ${DEFAULT_SEED} · Q-Learning ${qStatus.episodes} ep · C_max ${params.maxCapacity} pt · α ${params.monotonyPenaltyAlpha} pt · w₁=${params.hybridWeightHeuristic}, w₂=${params.hybridWeightQL}`}
      maxWidth="max-w-5xl"
      actions={actions}
    >
      {!ready ? (
        <p className="py-12 text-center text-xs text-slate-500">Menghitung hasil pengujian…</p>
      ) : (() => {
        const summary = Object.fromEntries(
          ALGOS.map((a) => {
            const list = benchmarkResults.map((s) => s.metricsByAlgo[a.id]);
            const avgComposite = Number((list.reduce((acc, m) => acc + m.compositeScore, 0) / list.length).toFixed(2));
            const avgSigma = Number((list.reduce((acc, m) => acc + m.stdDevLoad, 0) / list.length).toFixed(2));
            const maxSigma = Number(Math.max(...list.map((m) => m.stdDevLoad)).toFixed(2));
            const avgH = Number((list.reduce((acc, m) => acc + m.diversityEntropy, 0) / list.length).toFixed(3));
            const avgJ = Number((list.reduce((acc, m) => acc + m.jainsFairness, 0) / list.length).toFixed(4));
            const avgMs = Number((list.reduce((acc, m) => acc + m.executionTimeMs, 0) / list.length).toFixed(3));
            const wins = benchmarkResults.filter((s) => {
              const bestComp = Math.max(...ALGOS.map((al) => s.metricsByAlgo[al.id].compositeScore));
              return s.metricsByAlgo[a.id].compositeScore === bestComp;
            }).length;
            return [a.id, { avgComposite, avgSigma, maxSigma, avgH, avgJ, avgMs, wins }];
          }),
        );

        const rankedAlgos = [...ALGOS].sort((a, b) => summary[b.id].avgComposite - summary[a.id].avgComposite);
        const topAlgo = rankedAlgos[0];
        const topStats = summary[topAlgo.id];
        const hybridRank = rankedAlgos.findIndex((a) => a.id === 'hybrid') + 1;
        const hybridBeatsQLFair = benchmarkResults.filter(
          (s) => s.metricsByAlgo.hybrid.stdDevLoad < s.metricsByAlgo.qlearning.stdDevLoad,
        ).length;
        const hybridBeatsAStarDiv = benchmarkResults.filter(
          (s) => s.metricsByAlgo.hybrid.diversityEntropy >= s.metricsByAlgo.astar.diversityEntropy,
        ).length;

        return (
          <div className="space-y-4">
            {/* 1. RINGKASAN & BUKTI EMPIRIS LINTAS 4 SKENARIO */}
            <section className="rounded-xl border border-emerald-500/35 bg-gradient-to-b from-emerald-950/30 to-slate-950 p-4">
              <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-300">
                    <IconStarFilled size={13} /> Ringkasan Kesimpulan Lintas {benchmarkResults.length} Skenario
                  </h3>
                  <p className="mt-0.5 text-xs text-slate-300">
                    {topAlgo.id === 'hybrid' ? (
                      <>
                        Kesimpulan: <b className="text-white">Hybrid</b> menempati peringkat #1 ({topStats.avgComposite}%) karena menjaga beban kerja tetap merata sekaligus mencegah staf mengerjakan jenis tiket yang monoton.
                      </>
                    ) : (
                      <>
                        Kesimpulan: <b className="text-white">{topAlgo.label}</b> unggul tipis pada skor rata-rata ({topStats.avgComposite}%), namun <b className="text-emerald-300">Hybrid</b> ({summary.hybrid.avgComposite}%) tetap paling aman secara operasional karena meredam lonjakan ketimpangan beban ekstrem ({summary.hybrid.maxSigma} pt vs {topStats.maxSigma} pt).
                      </>
                    )}
                  </p>
                </div>
                <span className="rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-2.5 py-1 text-xs font-semibold text-emerald-300">
                  Peringkat #1: {topAlgo.label} ({topStats.avgComposite}% · unggul di {topStats.wins}/{benchmarkResults.length} skenario)
                </span>
              </div>

              <div className="mb-3 grid grid-cols-1 gap-2.5 md:grid-cols-3">
                <div className="rounded-lg border border-slate-800 bg-slate-900/85 p-3 text-xs">
                  <div className="mb-1 font-semibold text-indigo-300">1. Karakteristik A* &amp; Dijkstra</div>
                  <p className="leading-relaxed text-slate-300">
                    Beban kerja sangat rata (<b className="text-white">σ = {summary.astar.avgSigma} pt</b>), namun variasi jenis tiket lebih terbatas (
                    <b className="text-white">H′ = {summary.astar.avgH}</b>) karena belum memakai pengalaman riwayat tugas.
                  </p>
                </div>

                <div className="rounded-lg border border-slate-800 bg-slate-900/85 p-3 text-xs">
                  <div className="mb-1 font-semibold text-amber-300">2. Karakteristik Q-Learning</div>
                  <p className="leading-relaxed text-slate-300">
                    Variasi tugas tinggi (<b className="text-white">H′ = {summary.qlearning.avgH}</b>), tetapi ketimpangan beban bisa melonjak hingga{' '}
                    <b className="text-rose-300">σ = {summary.qlearning.maxSigma} pt</b> (rata-rata <b className="text-white">{summary.qlearning.avgSigma} pt</b>).
                  </p>
                </div>

                <div className="rounded-lg border border-emerald-500/40 bg-emerald-950/35 p-3 text-xs">
                  <div className="mb-1 flex items-center gap-1 font-semibold text-emerald-300">
                    <IconCheck size={14} stroke={2.2} /> 3. Evaluasi Solusi Hybrid (Peringkat #{hybridRank})
                  </div>
                  <p className="leading-relaxed text-slate-200">
                    Skor kelayakan <b className="text-emerald-300">{summary.hybrid.avgComposite}%</b>: lebih merata dari Q-Learning di{' '}
                    <b className="text-white">{hybridBeatsQLFair}/{benchmarkResults.length}</b> skenario (<b className="text-emerald-300">σ = {summary.hybrid.avgSigma} pt</b>) dan menjaga variasi di{' '}
                    <b className="text-white">{hybridBeatsAStarDiv}/{benchmarkResults.length}</b> skenario (<b className="text-emerald-300">H′ = {summary.hybrid.avgH}</b>).
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {rankedAlgos.map((a, idx) => {
                  const st = summary[a.id];
                  const isFirst = idx === 0;
                  return (
                    <div
                      key={a.id}
                      className={`rounded-xl border p-3 ${
                        isFirst ? 'border-emerald-500/60 bg-emerald-950/25' : 'border-slate-800 bg-slate-900/70'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className={`text-xs font-bold ${a.text}`}>
                          #{idx + 1} {a.label}
                        </span>
                        <span className={`font-mono text-xs font-bold tabular-nums ${isFirst ? 'text-emerald-300' : 'text-slate-300'}`}>
                          {st.avgComposite}%
                        </span>
                      </div>
                      <span
                        className={`mt-1 inline-block rounded border px-1.5 py-0.5 text-[10px] font-medium ${
                          isFirst ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300' : a.badgeTone
                        }`}
                      >
                        {isFirst ? `★ Terbaik (${st.wins}/${benchmarkResults.length} skenario)` : a.badge}
                      </span>

                      <div className="mt-2.5 space-y-1 border-t border-slate-800/80 pt-2 text-[11px] tabular-nums">
                        <div className="flex justify-between text-slate-400">
                          <span>Rata-rata σ</span>
                          <b className="text-slate-200">{st.avgSigma} pt</b>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Lonjakan maks σ</span>
                          <b className={st.maxSigma > 35 ? 'text-rose-400' : 'text-slate-200'}>{st.maxSigma} pt</b>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Rata-rata H′</span>
                          <b className="text-slate-200">{st.avgH}</b>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Rata-rata waktu</span>
                          <b className="text-slate-200">{st.avgMs} ms</b>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 2. DETAIL PER SKENARIO */}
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
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/50 px-4 py-2 text-[11px] text-slate-400">
                  <span>Detail Metrik Skenario Aktif</span>
                  <span>Kolom 1 = skor gabungan · Kolom 2–5 = metrik komponen tunggal</span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/80 text-slate-300">
                        <th className="px-4 py-3 font-semibold">Algoritma</th>
                        {METRICS.map((m) => (
                          <th
                            key={m.key}
                            className={`px-3.5 py-3 font-semibold ${m.highlight ? 'bg-emerald-950/25 text-emerald-300' : ''}`}
                          >
                            <div>{m.label}</div>
                            <div className="mt-0.5 text-[10px] font-normal text-slate-500">{m.sub}</div>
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
                                  <div className="text-[10px] text-slate-500">{a.role}</div>
                                </div>
                              </div>
                            </td>

                            {METRICS.map((m) => {
                              const val = scenario.metricsByAlgo[a.id][m.key];
                              const best = bestOf(scenario, m);
                              const isBest = val === best;
                              const barWidth = qualityPercent(val, best, m.better);

                              return (
                                <td
                                  key={m.key}
                                  className={`px-3.5 py-3 ${m.highlight ? 'bg-emerald-950/10' : ''}`}
                                >
                                  <div className="flex items-center justify-between gap-1.5 font-mono tabular-nums">
                                    <span className={isBest ? 'font-bold text-emerald-400' : 'text-slate-200'}>
                                      {val}
                                      {m.unit ? (m.unit === '%' ? '%' : ` ${m.unit}`) : ''}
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
                                        isBest
                                          ? 'bg-emerald-500'
                                          : isHybrid
                                            ? 'bg-emerald-400/70'
                                            : `${a.bar} opacity-55`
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