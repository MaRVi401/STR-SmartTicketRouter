import React, { useState } from 'react';
import { CheckCircle2, Info, History } from 'lucide-react';

export default function DecisionPanel({ lastDecision, routingLogs }) {
  const [tab, setTab] = useState('decision');
  const tabCls = (id) => `flex-1 flex items-center justify-center gap-1.5 py-2 text-xs font-semibold border-b-2 transition ${tab === id ? 'border-indigo-500 text-white' : 'border-transparent text-slate-400 hover:text-slate-200'}`;
  const ranks = lastDecision?.rankings ?? [];
  const best = ranks[0]?.score ?? 0;
  const worst = ranks.length ? ranks[ranks.length - 1].score : 1;
  const span = Math.max(1, worst - best);

  return (
    <aside className="w-full lg:w-80 shrink-0 bg-slate-900 border-l border-slate-800 flex flex-col min-h-0">
      <div className="flex border-b border-slate-800">
        <button className={tabCls('decision')} onClick={() => setTab('decision')}><Info className="w-3.5 h-3.5" /> Keputusan</button>
        <button className={tabCls('log')} onClick={() => setTab('log')}><History className="w-3.5 h-3.5" /> Riwayat ({routingLogs.length})</button>
      </div>
      <div className="flex-1 overflow-y-auto p-4">
        {tab === 'decision' ? (
          !lastDecision ? (
            <p className="text-xs text-slate-500 leading-relaxed">Tekan <b className="text-slate-300">Putar animasi</b> atau <b className="text-slate-300">Step</b>. Di sini muncul alasan setiap tiket dialokasikan: skor biaya ke seluruh staf aktif (skor terkecil dipilih).</p>
          ) : (
            <div className="space-y-3">
              <div className="text-xs text-slate-300 leading-relaxed">
                <b className="text-white">{lastDecision.ticket.ticketId}</b> <span className="text-amber-300">({lastDecision.ticket.tierId} · {lastDecision.ticket.effectiveWeight} pt)</span> dialokasikan oleh <b className="text-indigo-300">{lastDecision.algorithm}</b>
              </div>
              <div className="space-y-2">
                {ranks.map((r, i) => (
                  <div key={r.staff.id} title={r.reason} className={`rounded-lg border px-3 py-2 ${i === 0 ? 'border-emerald-500/50 bg-emerald-500/10' : 'border-slate-700/60 bg-slate-800/40'}`}>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center gap-1.5 font-semibold text-slate-100">{i === 0 && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />}{r.staff.name}</span>
                      <span className="font-mono text-slate-300">{r.score.toFixed(1)}</span>
                    </div>
                    <div className="h-1.5 mt-1.5 rounded-full bg-slate-800 overflow-hidden">
                      <div className={`h-full ${i === 0 ? 'bg-emerald-500' : 'bg-slate-500'}`} style={{ width: `${100 - ((r.score - best) / span) * 80}%` }} />
                    </div>
                    <div className="mt-1 text-[10px] text-slate-500">beban {r.staff.activeLoad} · g {r.gScore.toFixed(0)}{r.hScore ? ` · h ${r.hScore.toFixed(0)}` : ''}{r.qScore ? ` · Q ${r.qScore.toFixed(0)}` : ''}{r.breakdown.monotonyPenalty ? ` · monoton +${r.breakdown.monotonyPenalty}` : ''}</div>
                  </div>
                ))}
              </div>
            </div>
          )
        ) : routingLogs.length === 0 ? (
          <p className="text-xs text-slate-500">Belum ada riwayat penugasan.</p>
        ) : (
          <div className="space-y-1.5">
            {routingLogs.map((l, i) => (
              <div key={i} className="flex items-center justify-between text-xs bg-slate-800/40 border border-slate-800 rounded px-2.5 py-1.5">
                <span><b className="text-slate-200">{l.ticketId}</b> <span className="text-amber-400">{l.tierId}</span> → <span className="text-indigo-300">{l.assignedTo}</span></span>
                <span className="text-[10px] text-slate-500">{l.weight}pt</span>
              </div>
            ))}
          </div>
        )}
      </div>
    </aside>
  );
}
