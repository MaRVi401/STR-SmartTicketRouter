import React from 'react';
import { Power } from 'lucide-react';

const LEGEND = [['bg-emerald-500', 'T1–T3 Mudah'], ['bg-amber-500', 'T4–T6 Menengah'], ['bg-orange-500', 'T7–T8 Sulit'], ['bg-red-600', 'T9–T10 Ekstrem']];

export default function WorkloadBoard({ staffList, toggleStaffStatus, ticketQueue, lastAssignedId, capacity }) {
  const maxLoad = Math.max(capacity, ...staffList.map((s) => s.activeLoad));
  const scale = maxLoad * 1.08;
  const shown = ticketQueue.slice(0, 14);

  return (
    <div className="flex-1 min-h-0 flex flex-col gap-3">
      <section className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-3">
        <div className="flex items-center justify-between mb-2 gap-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">Antrean masuk · {ticketQueue.length} menunggu</h2>
          <div className="hidden md:flex gap-3 text-[11px] text-slate-400">
            {LEGEND.map(([c, l]) => <span key={l} className="flex items-center gap-1"><i className={`w-2.5 h-2.5 rounded-sm ${c}`} />{l}</span>)}
          </div>
        </div>
        {ticketQueue.length === 0 ? (
          <div className="text-xs text-slate-500 py-1.5">Antrean kosong — semua tiket sudah terdistribusi. Tekan Reset untuk antrean baru.</div>
        ) : (
          <div className="flex gap-1.5 overflow-hidden items-center">
            {shown.map((t, i) => (
              <div key={`${t.ticketId}-${i}`} title={`${t.ticketId} • ${t.tierName}`} className={`shrink-0 px-2 py-1 rounded-md border text-[11px] ${i === 0 ? 'border-indigo-400 bg-indigo-500/15 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`}>
                <b>{t.tierId}</b> <span className="text-slate-400">{t.effectiveWeight}{t.isUrgent ? ' 🔥' : ''}</span>
              </div>
            ))}
            {ticketQueue.length > shown.length && <span className="text-[11px] text-slate-500 shrink-0">+{ticketQueue.length - shown.length}</span>}
          </div>
        )}
      </section>

      <section className="flex-1 min-h-0 bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
        <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">Beban kerja per staf <span className="font-normal normal-case text-slate-500">· garis putus-putus = kapasitas · klik ikon power untuk offline/online</span></h2>
        <div className="flex-1 min-h-[220px] flex items-stretch gap-2.5">
          {staffList.map((s) => {
            const off = s.status === 'OFFLINE';
            const over = s.activeLoad > capacity;
            return (
              <div key={s.id} className={`flex-1 min-w-0 flex flex-col items-center gap-1.5 ${off ? 'opacity-40' : ''}`}>
                <div className={`text-[11px] font-bold ${over ? 'text-rose-400' : 'text-white'}`}>{s.activeLoad}</div>
                <div className={`relative w-full flex-1 rounded-lg bg-slate-950 border overflow-hidden flex flex-col-reverse ${s.id === lastAssignedId ? 'border-indigo-400 ring-2 ring-indigo-400/40' : over ? 'border-rose-500/60' : 'border-slate-800'}`}>
                  {s.tickets.map((t, i) => (
                    <div key={`${t.ticketId}-${i}`} title={`${t.ticketId} • ${t.tierId} • ${t.effectiveWeight} pt`} style={{ height: `${(t.effectiveWeight / scale) * 100}%` }} className={`${t.color} border-t border-slate-950/70 text-[9px] leading-none text-white/90 flex items-center justify-center overflow-hidden transition-all duration-300`}>
                      {t.tierId.replace('T-', '')}
                    </div>
                  ))}
                  <div className="absolute inset-x-0 border-t border-dashed border-rose-400/70 pointer-events-none" style={{ bottom: `${(capacity / scale) * 100}%` }} />
                </div>
                <button onClick={() => toggleStaffStatus(s.id)} title={off ? 'Aktifkan' : 'Set offline'} className={`p-1 rounded-md border ${off ? 'border-rose-500/40 text-rose-400' : 'border-emerald-500/40 text-emerald-400'}`}><Power className="w-3 h-3" /></button>
                <div className="text-[10px] text-slate-400 truncate w-full text-center">{s.name} · {s.tickets.length}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
