import { useState } from 'react';
import { IconBulb, IconCircleCheck, IconFlame, IconHistory, IconInfoCircle } from '@tabler/icons-react';
import { ALGOS } from '../data/algorithms';

const Tag = ({ children, tone = 'text-slate-400' }) => (
  <span className={`rounded bg-slate-900/90 px-1.5 py-0.5 text-[10px] tabular-nums ${tone}`}>{children}</span>
);

export default function DecisionPanel({ lastDecision, routingLogs, selectedAlgorithm }) {
  const [tab, setTab] = useState('decision');
  const [showFormula, setShowFormula] = useState(false);
  const algo = ALGOS.find((a) => a.id === selectedAlgorithm) ?? ALGOS[0];

  const ranks = lastDecision?.rankings ?? [];
  const validScores = ranks.map((r) => r.score).filter((v) => Number.isFinite(v));
  const best = validScores.length ? Math.min(...validScores) : 0;
  const worst = validScores.length ? Math.max(...validScores) : 0;
  const span = worst - best;

  const tabClass = (id) =>
    `flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold transition ${
      tab === id ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'
    }`;

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col border-slate-800 bg-slate-900 lg:w-80 lg:border-l">
      <div className="border-b border-slate-800 p-4">
        <div className="flex items-center justify-between">
          <span className={`text-sm font-bold ${algo.text}`}>{algo.label}</span>
          <button
            type="button"
            onClick={() => setShowFormula(!showFormula)}
            className="text-[11px] text-slate-400 underline-offset-2 hover:text-slate-200 hover:underline"
          >
            {showFormula ? 'Sembunyikan rumus' : 'Lihat rumus'}
          </button>
        </div>
        <p className="mt-1 text-xs leading-relaxed text-slate-300">{algo.desc}</p>
        {showFormula && (
          <code className="mt-2 block rounded-lg border border-slate-800 bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-300">
            {algo.formula}
          </code>
        )}
      </div>

      <div className="flex border-b border-slate-800">
        <button className={tabClass('decision')} onClick={() => setTab('decision')}>
          <IconInfoCircle size={15} stroke={1.75} /> Keputusan
        </button>
        <button className={tabClass('log')} onClick={() => setTab('log')}>
          <IconHistory size={15} stroke={1.75} /> Riwayat ({routingLogs.length})
        </button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === 'decision' ? (
          !lastDecision ? (
            <p className="text-xs leading-relaxed text-slate-500">
              Jalankan simulasi untuk melihat alasan pemilihan staf dan perbandingan skor setiap kandidat.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="space-y-2 rounded-xl border border-emerald-500/35 bg-emerald-950/25 p-3 text-xs">
                <div className="text-slate-200">
                  <b className="text-white">{lastDecision.ticket.ticketId}</b>{' '}
                  <span className="text-amber-300">
                    ({lastDecision.ticket.tierId} · {lastDecision.ticket.effectiveWeight} pt)
                  </span>
                  {lastDecision.ticket.isUrgent && <IconFlame size={12} stroke={2} className="ml-1 inline text-rose-400" />}{' '}
                  diberikan ke <b className="text-emerald-300">{lastDecision.selected.staff.name}</b>
                </div>
                {lastDecision.selected.plainReason && (
                  <p className="flex items-start gap-1.5 border-t border-emerald-500/20 pt-2 text-[11px] leading-relaxed text-slate-300">
                    <IconBulb size={14} stroke={1.8} className="mt-0.5 shrink-0 text-amber-300" />
                    <span>{lastDecision.selected.plainReason}</span>
                  </p>
                )}
              </div>

              <div className="space-y-2">
                {ranks.map((r, i) => {
                  const scoreValid = Number.isFinite(r.score);
                  const widthPct = !scoreValid || span === 0 ? 100 : 100 - ((r.score - best) / span) * 75;
                  return (
                    <div
                      key={r.staff.id}
                      title={r.reason}
                      className={`rounded-lg border px-3 py-2 ${
                        i === 0 ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-800 bg-slate-800/30'
                      }`}
                    >
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-100">
                          {i === 0 && <IconCircleCheck size={14} stroke={2} className="text-emerald-400" />}
                          {r.staff.name}
                        </span>
                        <span className="font-mono text-[11px] tabular-nums text-slate-300">
                          biaya {scoreValid ? r.score.toFixed(1) : '—'}
                        </span>
                      </div>

                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full transition-all ${i === 0 ? 'bg-emerald-500' : 'bg-slate-600'}`}
                          style={{ width: `${Math.max(15, Math.min(100, widthPct))}%` }}
                        />
                      </div>

                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <Tag>awal {r.staff.activeLoad} pt</Tag>
                        <Tag>g {r.gScore.toFixed(0)}</Tag>
                        {r.hScore > 0 && <Tag tone="text-indigo-300">h +{r.hScore.toFixed(1)}</Tag>}
                        {r.qMode === 'value' && <Tag tone="text-amber-300">Q {r.qScore.toFixed(1)}</Tag>}
                        {r.qMode === 'advantage' && (
                          <Tag tone={r.qScore >= 0 ? 'text-emerald-300' : 'text-amber-300'}>
                            ΔQ {r.qScore >= 0 ? `+${r.qScore.toFixed(1)}` : r.qScore.toFixed(1)}
                          </Tag>
                        )}
                        {r.breakdown.monotonyPenalty > 0 && (
                          <Tag tone="text-orange-300">monoton +{r.breakdown.monotonyPenalty}</Tag>
                        )}
                        {r.breakdown.overloadPenalty > 0 && (
                          <Tag tone="text-rose-300">overload +{r.breakdown.overloadPenalty}</Tag>
                        )}
                        {r.breakdown.extremePenalty > 0 && (
                          <Tag tone="text-rose-300">ekstrem +{r.breakdown.extremePenalty}</Tag>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : routingLogs.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada tiket yang diproses.</p>
        ) : (
          <ol className="space-y-1.5">
            {routingLogs.map((l, i) => (
              <li
                key={`${l.ticketId}-${i}`}
                title={l.plainReason || l.reason}
                className="flex items-center justify-between rounded border border-slate-800/80 bg-slate-800/30 px-2.5 py-1.5 text-xs"
              >
                <span>
                  <b className="text-slate-200">{l.ticketId}</b> <span className="text-amber-400">{l.tierId}</span>
                  {l.isUrgent && <IconFlame size={11} stroke={2} className="ml-0.5 inline text-rose-400" />} →{' '}
                  <span className="text-indigo-300">{l.assignedTo}</span>
                </span>
                <span className="text-[10px] tabular-nums text-slate-500">{l.weight} pt</span>
              </li>
            ))}
          </ol>
        )}
      </div>
    </aside>
  );
}