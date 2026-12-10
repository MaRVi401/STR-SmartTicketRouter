import { IconAlertTriangle, IconCircleCheck, IconFlame, IconPower, IconUserOff } from '@tabler/icons-react';
import { formatDuration } from '../data/ticketTiers';

const LEGEND = [
  ['bg-emerald-500', 'T-01–03 Mudah'],
  ['bg-amber-500', 'T-04–06 Menengah'],
  ['bg-orange-500', 'T-07–08 Sulit'],
  ['bg-red-600', 'T-09–10 Ekstrem'],
];
const QUEUE_PREVIEW = 16;

export default function WorkloadBoard({ staffList, toggleStaffStatus, ticketQueue, lastAssignedId, capacity, hasActiveStaff }) {
  const maxLoad = Math.max(capacity, ...staffList.map((s) => s.activeLoad));
  const scale = maxLoad * 1.1;
  const preview = ticketQueue.slice(0, QUEUE_PREVIEW);
  const activeCount = staffList.filter((s) => s.status === 'ACTIVE').length;
  const totalTeamLoad = staffList.reduce((sum, s) => sum + s.activeLoad, 0);

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      {!hasActiveStaff && (
        <div role="alert" className="flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-200">
          <IconAlertTriangle size={16} stroke={1.75} className="shrink-0" />
          Semua staf sedang offline sehingga tiket tidak dapat didistribusikan. Aktifkan minimal satu staf menggunakan tombol power di bawah.
        </div>
      )}

      <section className="rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Antrean masuk <span className="font-normal normal-case text-slate-500">· {ticketQueue.length} menunggu · tiket paling kiri diproses lebih dulu</span>
          </h2>
          <div className="flex flex-wrap gap-3 text-[11px] text-slate-400">
            {LEGEND.map(([color, label]) => (
              <span key={label} className="flex items-center gap-1"><i className={`h-2.5 w-2.5 rounded-sm ${color}`} />{label}</span>
            ))}
          </div>
        </div>
        {ticketQueue.length === 0 ? (
          <div className="flex items-center gap-1.5 py-1.5 text-xs text-slate-500">
            <IconCircleCheck size={15} stroke={1.75} className="text-emerald-500" />
            Antrean kosong, semua tiket sudah terdistribusi. Tekan Reset untuk membuat antrean baru.
          </div>
        ) : (
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {preview.map((t, i) => (
              <div
                key={`${t.ticketId}-${i}`}
                title={`${t.ticketId} · ${t.tierName} · ~${formatDuration(t.estMinutes)}${t.isUrgent ? ' · mendesak' : ''}`}
                className={`flex shrink-0 items-center gap-1 rounded-md border px-2 py-1 text-[11px] ${i === 0 ? 'border-indigo-400 bg-indigo-500/15 text-white' : 'border-slate-700 bg-slate-800/60 text-slate-300'}`}
              >
                <i className={`h-2 w-2 rounded-full ${t.color}`} />
                <b>{t.tierId}</b>
                <span className="tabular-nums text-slate-400">{t.effectiveWeight}</span>
                {t.isUrgent && <IconFlame size={12} stroke={2} className="text-rose-400" />}
              </div>
            ))}
            {ticketQueue.length > preview.length && <span className="shrink-0 px-1 text-[11px] text-slate-500">+{ticketQueue.length - preview.length}</span>}
          </div>
        )}
      </section>

      <section className="flex min-h-0 flex-1 flex-col rounded-xl border border-slate-800 bg-slate-900 p-4">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-300">
            Beban kerja per staf
            <span className="font-normal normal-case text-slate-500"> · garis merah = batas kapasitas ({capacity} pt)</span>
          </h2>
          <div className="flex items-center gap-2 text-[11px] tabular-nums text-slate-400">
            <span className="rounded-md bg-slate-800 px-2 py-0.5">{activeCount}/{staffList.length} staf aktif</span>
            <span className="rounded-md bg-slate-800 px-2 py-0.5 text-slate-300">Total {totalTeamLoad} pt</span>
          </div>
        </div>

        <div className="flex min-h-[240px] flex-1 items-stretch gap-2.5 overflow-x-auto">
          {staffList.map((s) => {
            const offline = s.status === 'OFFLINE';
            const over = s.activeLoad > capacity;
            return (
              <div key={s.id} className={`flex min-w-[3.25rem] flex-1 flex-col items-center gap-1.5 ${offline ? 'opacity-50' : ''}`}>
                <div className={`flex items-center gap-0.5 text-[11px] font-bold tabular-nums ${over ? 'text-rose-400' : 'text-white'}`}>
                  {over && <IconAlertTriangle size={12} stroke={2} />}{s.activeLoad}
                </div>
                <div className={`relative w-full flex-1 overflow-hidden rounded-lg border bg-slate-950 ${s.id === lastAssignedId ? 'border-indigo-400 ring-2 ring-indigo-400/40' : over ? 'border-rose-500/60' : 'border-slate-800'}`}>
                  <div className="pointer-events-none absolute inset-x-0 border-t border-slate-800/70" style={{ bottom: `${(capacity * 0.5 / scale) * 100}%` }} />
                  <div className="absolute inset-0 flex flex-col-reverse">
                    {s.tickets.map((t, i) => {
                      const heightPct = (t.effectiveWeight / scale) * 100;
                      return (
                        <div
                          key={`${t.ticketId}-${i}`}
                          title={`${t.ticketId} · ${t.tierId} · ${t.effectiveWeight} pt${t.isUrgent ? ' (Mendesak)' : ''}`}
                          style={{ height: `${heightPct}%` }}
                          className={`${t.color} flex items-center justify-center overflow-hidden border-t border-slate-950/70 text-[9px] font-medium leading-none text-white/95 transition-all duration-300`}
                        >
                          {heightPct >= 6.5 ? t.tierId.replace('T-', '') : ''}
                        </div>
                      );
                    })}
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rose-400/75" style={{ bottom: `${(capacity / scale) * 100}%` }} />
                  {offline && <div className="absolute inset-0 flex items-center justify-center"><IconUserOff size={20} stroke={1.5} className="text-slate-500" /></div>}
                </div>
                <button
                  onClick={() => toggleStaffStatus(s.id)}
                  title={offline ? 'Aktifkan staf' : 'Set offline (tiketnya kembali ke antrean)'}
                  aria-label={`${offline ? 'Aktifkan' : 'Nonaktifkan'} ${s.name}`}
                  className={`rounded-md border p-1 transition ${offline ? 'border-rose-500/40 text-rose-400 hover:bg-rose-500/10' : 'border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10'}`}
                >
                  <IconPower size={14} stroke={2} />
                </button>
                <div className="w-full truncate text-center text-[10px] text-slate-400">{s.name} · {s.tickets.length}</div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}