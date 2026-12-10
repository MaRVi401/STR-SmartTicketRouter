import { useState } from 'react';
import {
  IconAdjustments, IconPlayerPause, IconPlayerPlay, IconPlayerSkipForward,
  IconPlayerTrackNext, IconPlus, IconRotate, IconTicket,
} from '@tabler/icons-react';
import { MAX_STAFF, MIN_STAFF, TICKET_TIERS } from '../data/ticketTiers';

const btn = 'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';
const field = 'w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 text-xs text-slate-200';

export default function Sidebar({
  staffCount, updateDynamicStaffCount, queueCount, hasStarted, canDispatch,
  dispatchNextTicket, dispatchAllTickets, resetSimulation, syncInitialQueue, enqueueManualTicket,
  isPlaying, setIsPlaying,
}) {
  const [tier, setTier] = useState('T-08');
  const [urgent, setUrgent] = useState(false);
  const [dist, setDist] = useState('balanced');
  const [count, setCount] = useState(16);

  const handleDistChange = (nextDist) => {
    setDist(nextDist);
    if (!hasStarted) syncInitialQueue(nextDist, count);
  };

  const handleCountChange = (nextCount) => {
    setCount(nextCount);
    if (!hasStarted) syncInitialQueue(dist, nextCount);
  };

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between gap-6 overflow-y-auto border-slate-800 bg-slate-900 p-4 lg:w-64 lg:border-r">
      <div className="space-y-6">
        <section className="space-y-3">
          <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
            <IconAdjustments size={14} stroke={1.75} /> Skenario &amp; Tim
          </h2>

          <label className="block">
            <span className="mb-1.5 flex justify-between text-xs text-slate-300">
              <span>Jumlah staf</span>
              <b className="tabular-nums text-white">{staffCount} orang</b>
            </span>
            <input
              type="range" min={MIN_STAFF} max={MAX_STAFF} value={staffCount}
              onChange={(e) => updateDynamicStaffCount(e.target.value)}
              className="w-full accent-indigo-500"
            />
          </label>

          <label className="block">
            <span className="mb-1.5 flex justify-between text-xs text-slate-300">
              <span>Jumlah tiket</span>
              <b className="tabular-nums text-white">{count} tiket</b>
            </span>
            <input
              type="range" min={5} max={60} step={1} value={count}
              onChange={(e) => handleCountChange(Number(e.target.value))}
              className="w-full accent-indigo-500"
            />
          </label>

          <div>
            <span className="mb-1.5 block text-xs text-slate-300">Pola kerumitan tiket</span>
            <select value={dist} onChange={(e) => handleDistChange(e.target.value)} aria-label="Pola kerumitan tiket" className={field}>
              <option value="balanced">Campuran (T-01 – T-10)</option>
              <option value="heavy">Dominasi Sulit (T-07 – T-10)</option>
              <option value="light">Dominasi Mudah (T-01 – T-04)</option>
            </select>
          </div>
        </section>

        <section className="space-y-2.5 border-t border-slate-800 pt-5">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              <IconPlayerPlay size={14} stroke={1.75} /> Simulasi
            </h2>
            <span className="rounded bg-slate-800 px-2 py-0.5 text-[11px] font-medium tabular-nums text-slate-300">
              Sisa {queueCount}
            </span>
          </div>

          <button
            onClick={() => setIsPlaying(!isPlaying)} disabled={!canDispatch}
            className={`${btn} w-full text-white ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'}`}
          >
            {isPlaying ? <><IconPlayerPause size={16} stroke={1.75} /> Jeda</> : <><IconPlayerPlay size={16} stroke={1.75} /> Putar Simulasi</>}
          </button>

          <div className="grid grid-cols-3 gap-1.5">
            <button onClick={dispatchNextTicket} disabled={!canDispatch} title="Proses 1 tiket" className={`${btn} bg-slate-800 text-slate-200 hover:bg-slate-700`}>
              <IconPlayerTrackNext size={14} stroke={1.75} /> 1 Tiket
            </button>
            <button onClick={dispatchAllTickets} disabled={!canDispatch} title="Proses semua tiket" className={`${btn} bg-slate-800 text-slate-200 hover:bg-slate-700`}>
              <IconPlayerSkipForward size={14} stroke={1.75} /> Semua
            </button>
            <button onClick={() => resetSimulation(dist, count)} title="Ulangi dari awal" className={`${btn} border border-slate-700 text-slate-300 hover:bg-slate-800`}>
              <IconRotate size={14} stroke={1.75} /> Reset
            </button>
          </div>
        </section>
      </div>

      <section className="space-y-2.5 border-t border-slate-800 pt-4">
        <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          <IconTicket size={14} stroke={1.75} /> Tambah Tiket Cepat
        </h2>
        <div className="flex gap-1.5">
          <select value={tier} onChange={(e) => setTier(e.target.value)} aria-label="Pilih level tiket" className={field}>
            {TICKET_TIERS.map((t) => (
              <option key={t.id} value={t.id}>{t.id} ({t.baseWeight} pt)</option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => setUrgent(!urgent)}
            title="Tandai mendesak (bobot ×1,25)"
            className={`shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition ${
              urgent ? 'border-rose-500/60 bg-rose-500/15 text-rose-300' : 'border-slate-700 bg-slate-800 text-slate-400 hover:text-slate-200'
            }`}
          >
            Urgent
          </button>
        </div>
        <button onClick={() => enqueueManualTicket(tier, urgent)} className={`${btn} w-full bg-slate-800 text-slate-200 hover:bg-slate-700`}>
          <IconPlus size={15} stroke={1.75} /> Masukkan Antrean
        </button>
      </section>
    </aside>
  );
}