import React from 'react';
import { Power, AlertTriangle, CheckCircle2, Info } from 'lucide-react';

export default function WorkloadBoard({
  staffList,
  toggleStaffStatus,
  ticketQueue,
  lastDecision,
  routingLogs,
}) {
  return (
    <main className="flex-1 p-6 overflow-y-auto space-y-6 bg-slate-950">
      {/* Antrean Tiket Masuk (Incoming Stream) */}
      <section className="bg-slate-900 border border-slate-800 rounded-xl p-4">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Antrean Tiket Masuk ({ticketQueue.length} Menunggu Distribusi)
          </h2>
          <div className="flex items-center gap-3 text-[11px] text-slate-400">
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-emerald-500 inline-block" /> T1–T3 Mudah</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-amber-500 inline-block" /> T4–T6 Menengah</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-orange-500 inline-block" /> T7–T8 Sulit</span>
            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded-sm bg-red-600 inline-block" /> T9–T10 Ekstrem</span>
          </div>
        </div>

        {ticketQueue.length === 0 ? (
          <div className="text-xs text-slate-500 py-3 text-center border border-dashed border-slate-800 rounded-lg">
            Semua tiket pada antrean telah terdistribusi ke staf aktif.
          </div>
        ) : (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {ticketQueue.map((ticket, index) => (
              <div
                key={`${ticket.ticketId}-${index}`}
                className={`shrink-0 w-28 p-2.5 rounded-lg border ${
                  index === 0
                    ? 'bg-slate-800 border-indigo-500 ring-1 ring-indigo-500/40'
                    : 'bg-slate-800/50 border-slate-700/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${ticket.badge}`}>
                    {ticket.tierId}
                  </span>
                  <span className="text-[11px] font-bold text-white">{ticket.effectiveWeight} pt</span>
                </div>
                <div className="text-[11px] text-slate-300 font-medium mt-1.5 truncate">
                  {ticket.ticketId}
                </div>
                <div className="text-[10px] text-slate-400 truncate">
                  {ticket.isUrgent ? '🔥 Mendesak' : `~${ticket.estMinutes} mnt`}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Papan Distribusi Beban Staf (1 - 10 Kolom Staf) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Matriks Beban Kerja Staf Aktif (Klik Ikon Power untuk Simulasi Staf Offline/Online)
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {staffList.map((staff) => {
            const isOffline = staff.status === 'OFFLINE';
            const loadRatio = Math.min(100, Math.round((staff.activeLoad / staff.maxCapacity) * 100));
            const isOverloaded = staff.activeLoad > staff.maxCapacity;

            return (
              <div
                key={staff.id}
                className={`rounded-xl border p-4 flex flex-col justify-between transition ${
                  isOffline
                    ? 'bg-slate-900/40 border-slate-800 opacity-55'
                    : isOverloaded
                    ? 'bg-slate-900 border-rose-500/60'
                    : 'bg-slate-900 border-slate-800'
                }`}
              >
                <div>
                  {/* Header Kartu Staf */}
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <div className="text-sm font-bold text-white">{staff.name}</div>
                      <div className="text-[10px] text-slate-400">
                        {staff.tickets.length} tiket • {isOffline ? 'OFFLINE' : 'ACTIVE'}
                      </div>
                    </div>
                    <button
                      onClick={() => toggleStaffStatus(staff.id)}
                      title="Toggle Status Active/Offline"
                      className={`p-1.5 rounded-lg border transition ${
                        isOffline
                          ? 'bg-rose-500/20 border-rose-500/40 text-rose-400'
                          : 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400'
                      }`}
                    >
                      <Power className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Progress Bar Beban Poin */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-400">Total Beban</span>
                      <span className={`font-bold ${isOverloaded ? 'text-rose-400' : 'text-white'}`}>
                        {staff.activeLoad} / {staff.maxCapacity} pt
                      </span>
                    </div>
                    <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full transition-all duration-300 ${
                          isOverloaded
                            ? 'bg-rose-500'
                            : loadRatio > 75
                            ? 'bg-amber-500'
                            : 'bg-indigo-500'
                        }`}
                        style={{ width: `${loadRatio}%` }}
                      />
                    </div>
                  </div>

                  {/* Tumpukan Blok Tiket yang Diterima */}
                  <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                    {staff.tickets.length === 0 ? (
                      <div className="text-[11px] text-slate-600 italic py-4 text-center">
                        Belum ada tiket
                      </div>
                    ) : (
                      staff.tickets.map((t, idx) => (
                        <div
                          key={`${t.ticketId}-${idx}`}
                          className="flex items-center justify-between bg-slate-800/80 border border-slate-700/60 px-2.5 py-1.5 rounded-md text-xs"
                        >
                          <div className="flex items-center gap-1.5">
                            <span className={`w-2 h-2 rounded-full ${t.color}`} />
                            <span className="font-semibold text-slate-200">{t.tierId}</span>
                            <span className="text-[10px] text-slate-400">{t.ticketId}</span>
                          </div>
                          <span className="font-bold text-slate-300">{t.effectiveWeight}pt</span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Explainable Routing & Log Keputusan */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 flex items-center gap-1.5 mb-3">
            <Info className="w-4 h-4 text-indigo-400" />
            Transparansi Keputusan Terakhir (Explainable Routing)
          </h3>
          {!lastDecision ? (
            <p className="text-xs text-slate-500">
              Jalankan &quot;Step&quot; atau &quot;Run Semua&quot; untuk melihat perbandingan skor kandidat staf.
            </p>
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-slate-300">
                Tiket <span className="font-bold text-white">{lastDecision.ticket.ticketId}</span> (
                <span className="text-amber-300">{lastDecision.ticket.tierId} • {lastDecision.ticket.effectiveWeight} pt</span>)
                dialokasikan menggunakan <span className="text-indigo-400 font-semibold">{lastDecision.algorithm}</span>:
              </div>
              <div className="space-y-1.5 max-h-40 overflow-y-auto">
                {lastDecision.rankings.map((rank, i) => (
                  <div
                    key={rank.staff.id}
                    className={`text-xs px-3 py-2 rounded-lg border flex items-center justify-between ${
                      i === 0
                        ? 'bg-emerald-500/10 border-emerald-500/40 text-emerald-200'
                        : 'bg-slate-800/50 border-slate-700/60 text-slate-400'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {i === 0 ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      ) : (
                        <AlertTriangle className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                      )}
                      <span className="font-semibold">{rank.staff.name}</span>
                    </div>
                    <span className="text-[11px] font-mono">{rank.reason}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3">
            Riwayat Distribusi Tiket
          </h3>
          <div className="space-y-1.5 max-h-48 overflow-y-auto text-xs">
            {routingLogs.length === 0 ? (
              <p className="text-slate-500">Belum ada riwayat penugasan.</p>
            ) : (
              routingLogs.map((log, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between bg-slate-800/40 px-3 py-1.5 rounded border border-slate-800"
                >
                  <div>
                    <span className="font-bold text-slate-200">{log.ticketId}</span>{' '}
                    <span className="text-amber-400">[{log.tierId} • {log.weight}pt]</span> →{' '}
                    <span className="font-semibold text-indigo-300">{log.assignedTo}</span>
                  </div>
                  <span className="text-[10px] text-slate-500">{log.algorithm}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </section>
    </main>
  );
}