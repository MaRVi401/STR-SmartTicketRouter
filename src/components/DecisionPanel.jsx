import { useState } from 'react';
import { IconCircleCheck, IconFlame, IconHistory, IconInfoCircle, IconMathFunction } from '@tabler/icons-react';
import { ALGOS } from '../data/algorithms';

const Chip = ({ children, tone = 'text-slate-400' }) => (
  <span className={`rounded bg-slate-900/70 px-1.5 py-0.5 text-[10px] tabular-nums ${tone}`}>{children}</span>
);

export default function DecisionPanel({ lastDecision, routingLogs, selectedAlgorithm }) {
  const [tab, setTab] = useState('decision');
  const algo = ALGOS.find((a) => a.id === selectedAlgorithm) ?? ALGOS[0];

  const ranks = lastDecision?.rankings ?? [];
  const best = ranks[0]?.score ?? 0;
  const worst = ranks.length ? ranks[ranks.length - 1].score : 0;
  const span = worst - best;

  const tabClass = (id) => `flex flex-1 items-center justify-center gap-1.5 border-b-2 py-2.5 text-xs font-semibold transition ${tab === id ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`;

  return (
    <aside className="flex min-h-0 w-full shrink-0 flex-col border-slate-800 bg-slate-900 lg:w-80 lg:border-l">
      <div className="border-b border-slate-800 p-4">
        <div className="mb-1 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <IconMathFunction size={14} stroke={1.75} /> Algoritma aktif
        </div>
        <div className="text-sm font-bold text-indigo-300">{algo.label}</div>
        <p className="mt-0.5 text-xs leading-relaxed text-slate-400">{algo.desc}</p>
        <code className="mt-2 block rounded-lg bg-slate-950 px-2.5 py-1.5 text-[11px] text-slate-300">{algo.formula}</code>
      </div>

      <div className="flex border-b border-slate-800">
        <button className={tabClass('decision')} onClick={() => setTab('decision')}><IconInfoCircle size={15} stroke={1.75} /> Keputusan</button>
        <button className={tabClass('log')} onClick={() => setTab('log')}><IconHistory size={15} stroke={1.75} /> Riwayat ({routingLogs.length})</button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto p-4">
        {tab === 'decision' ? (
          !lastDecision ? (
            <p className="text-xs leading-relaxed text-slate-500">
              Tekan <b className="text-slate-300">Putar animasi</b> atau <b className="text-slate-300">Satu tiket</b> untuk melihat perbandingan skor kandidat dan alasan pemilihan staf dengan biaya terkecil.
            </p>
          ) : (
            <div className="space-y-3">
              <div className="text-xs leading-relaxed text-slate-300">
                <b className="text-white">{lastDecision.ticket.ticketId}</b>{' '}
                <span className="text-amber-300">({lastDecision.ticket.tierId} · {lastDecision.ticket.effectiveWeight} pt)</span>
                {lastDecision.ticket.isUrgent && <IconFlame size={12} stroke={2} className="ml-1 inline text-rose-400" />}
                {' '}dialokasikan ke <b className="text-emerald-300">{lastDecision.selected.staff.name}</b> oleh <b className="text-indigo-300">{lastDecision.algorithm}</b>.
              </div>
              <p className="text-[10px] text-slate-500">Bar lebih panjang = skor lebih baik (lebih kecil). Beban dicatat sebelum tiket masuk.</p>
              <div className="space-y-2">
                {ranks.map((r, i) => {
                  const widthPct = span === 0 ? 100 : 100 - ((r.score - best) / span) * 75;
                  return (
                    <div key={r.staff.id} title={r.reason} className={`rounded-lg border px-3 py-2 ${i === 0 ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-700/60 bg-slate-800/40'}`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="flex items-center gap-1.5 font-semibold text-slate-100">
                          {i === 0 && <IconCircleCheck size={14} stroke={2} className="text-emerald-400" />}{r.staff.name}
                        </span>
                        <span className="font-mono tabular-nums text-slate-300">{r.score.toFixed(1)}</span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-slate-800">
                        <div className={`h-full transition-all ${i === 0 ? 'bg-emerald-500' : 'bg-slate-500'}`} style={{ width: `${widthPct}%` }} />
                      </div>
                      <div className="mt-1.5 flex flex-wrap gap-1">
                        <Chip>beban {r.staff.activeLoad}</Chip>
                        <Chip>g {r.gScore.toFixed(0)}</Chip>
                        {r.hScore > 0 && <Chip>h {r.hScore.toFixed(0)}</Chip>}
                        {r.qScore !== 0 && <Chip tone="text-amber-300">Q {r.qScore.toFixed(0)}</Chip>}
                        {r.breakdown.monotonyPenalty > 0 && <Chip tone="text-orange-300">monoton +{r.breakdown.monotonyPenalty}</Chip>}
                        {r.breakdown.overloadPenalty > 0 && <Chip tone="text-rose-300">overload +{r.breakdown.overloadPenalty}</Chip>}
                        {r.breakdown.extremePenalty > 0 && <Chip tone="text-rose-300">ekstrem +{r.breakdown.extremePenalty}</Chip>}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )
        ) : routingLogs.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada riwayat penugasan.</p>
        ) : (
          <ol className="space-y-1.5">
            {routingLogs.map((l, i) => (
              <li key={`${l.ticketId}-${i}`} title={l.reason} className="flex items-center justify-between rounded border border-slate-800 bg-slate-800/40 px-2.5 py-1.5 text-xs">
                <span>
                  <b className="text-slate-200">{l.ticketId}</b> <span className="text-amber-400">{l.tierId}</span>
                  {l.isUrgent && <IconFlame size={11} stroke={2} className="ml-0.5 inline text-rose-400" />} → <span className="text-indigo-300">{l.assignedTo}</span>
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