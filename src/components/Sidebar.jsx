import { useState } from 'react';
import {
  IconAdjustments, IconChevronDown, IconPlayerPause, IconPlayerPlay, IconPlayerSkipForward,
  IconPlayerTrackNext, IconPlus, IconRestore, IconRotate, IconTicket, IconUsers,
} from '@tabler/icons-react';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';
import { DEFAULT_PARAMS } from '../algorithms/costModel';
import { MAX_STAFF, MIN_STAFF, TICKET_TIERS, formatDuration } from '../data/ticketTiers';

const btn = 'flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-40';
const field = 'w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 text-xs text-slate-200';

const Section = ({ icon: Icon, title, children }) => (
  <section className="space-y-2.5">
    <h2 className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
      <Icon size={14} stroke={1.75} /> {title}
    </h2>
    {children}
  </section>
);

const Slider = ({ label, value, unit = '', hint, ...props }) => (
  <label className="block">
    <span className="mb-1 flex justify-between text-[11px] text-slate-400">
      <span>{label}</span>
      <span className="font-semibold tabular-nums text-slate-100">{value}{unit}</span>
    </span>
    <input type="range" value={value} className="w-full accent-indigo-500" {...props} />
    {hint && <span className="mt-0.5 block text-[10px] leading-snug text-slate-500">{hint}</span>}
  </label>
);

const Collapsible = ({ icon: Icon, title, children }) => (
  <details className="group rounded-xl border border-slate-700/60 bg-slate-800/40">
    <summary className="flex cursor-pointer list-none items-center justify-between px-3 py-2 text-xs font-semibold text-slate-200 [&::-webkit-details-marker]:hidden">
      <span className="flex items-center gap-1.5"><Icon size={14} stroke={1.75} className="text-indigo-400" /> {title}</span>
      <IconChevronDown size={14} className="text-slate-500 transition group-open:rotate-180" />
    </summary>
    <div className="space-y-3 px-3 pb-3">{children}</div>
  </details>
);

export default function Sidebar({
  staffCount, updateDynamicStaffCount, queueCount, hasStarted, canDispatch,
  dispatchNextTicket, dispatchAllTickets, resetSimulation, syncInitialQueue, enqueueManualTicket,
  params, updateParams, isPlaying, setIsPlaying, speedMs, setSpeedMs,
}) {
  const [tier, setTier] = useState('T-08');
  const [urgent, setUrgent] = useState(false);
  const [dist, setDist] = useState('balanced');
  const [count, setCount] = useState(16);
  const [fixedSeed, setFixedSeed] = useState(true);

  const resolveSeed = (useFixed) => (useFixed ? DEFAULT_SEED : Date.now());

  const handleDistChange = (nextDist) => {
    setDist(nextDist);
    if (!hasStarted) syncInitialQueue(nextDist, count, resolveSeed(fixedSeed));
  };

  const handleCountChange = (nextCount) => {
    setCount(nextCount);
    if (!hasStarted) syncInitialQueue(dist, nextCount, resolveSeed(fixedSeed));
  };

  const handleSeedToggle = (nextFixed) => {
    setFixedSeed(nextFixed);
    if (!hasStarted) syncInitialQueue(dist, count, resolveSeed(nextFixed));
  };

  return (
    <aside className="flex w-full shrink-0 flex-col gap-5 overflow-y-auto border-slate-800 bg-slate-900 p-4 lg:w-64 lg:border-r">
      <Section icon={IconUsers} title="Tim staf">
        <Slider
          label="Jumlah staf (K)" value={staffCount} min={MIN_STAFF} max={MAX_STAFF}
          onChange={(e) => updateDynamicStaffCount(e.target.value)}
          hint="Dapat diubah kapan saja. Tiket milik staf yang dikurangi otomatis kembali ke antrean."
        />
      </Section>

      <Section icon={IconPlayerPlay} title="Jalankan simulasi">
        <div className="flex items-center justify-between text-xs text-slate-400">
          <span>Antrean menunggu</span><b className="tabular-nums text-white">{queueCount} tiket</b>
        </div>
        <button
          onClick={() => setIsPlaying(!isPlaying)} disabled={!canDispatch}
          className={`${btn} w-full text-white ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'}`}
        >
          {isPlaying ? <><IconPlayerPause size={16} stroke={1.75} /> Jeda animasi</> : <><IconPlayerPlay size={16} stroke={1.75} /> Putar animasi</>}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={dispatchNextTicket} disabled={!canDispatch} title="Proses 1 tiket berikutnya" className={`${btn} bg-slate-700 text-white hover:bg-slate-600`}>
            <IconPlayerTrackNext size={15} stroke={1.75} /> Satu tiket
          </button>
          <button onClick={dispatchAllTickets} disabled={!canDispatch} title="Proses seluruh antrean sekaligus" className={`${btn} bg-slate-700 text-white hover:bg-slate-600`}>
            <IconPlayerSkipForward size={15} stroke={1.75} /> Selesaikan
          </button>
        </div>
        <Slider label="Jeda antar tiket" value={speedMs} unit=" ms" min={150} max={1500} step={50} onChange={(e) => setSpeedMs(Number(e.target.value))} hint="Makin kecil = animasi makin cepat." />
      </Section>

      <Section icon={IconTicket} title="Antrean tiket">
        <select value={dist} onChange={(e) => handleDistChange(e.target.value)} aria-label="Skenario antrean" className={field}>
          <option value="balanced">Campuran (T-01 s.d. T-10)</option>
          <option value="heavy">Dominasi sulit (T-07 s.d. T-10)</option>
          <option value="light">Dominasi mudah (T-01 s.d. T-04)</option>
        </select>
        <Slider label="Jumlah tiket" value={count} min={5} max={60} step={1} onChange={(e) => handleCountChange(Number(e.target.value))} />
        <label className="flex cursor-pointer items-center gap-2 text-[11px] text-slate-300">
          <input type="checkbox" checked={fixedSeed} onChange={(e) => handleSeedToggle(e.target.checked)} className="accent-indigo-500" />
          Seed tetap ({DEFAULT_SEED}) agar hasil bisa diulang
        </label>
        <button
          onClick={() => resetSimulation(dist, count, resolveSeed(fixedSeed))}
          className={`${btn} w-full border border-rose-500/40 text-rose-300 hover:bg-rose-500/10`}
        >
          <IconRotate size={15} stroke={1.75} /> Reset &amp; buat antrean baru
        </button>
      </Section>

      <Collapsible icon={IconPlus} title="Tambah tiket manual">
        <select value={tier} onChange={(e) => setTier(e.target.value)} aria-label="Tipe tiket" className={field}>
          {TICKET_TIERS.map((t) => <option key={t.id} value={t.id}>{t.id} · {t.baseWeight} pt · ~{formatDuration(t.estMinutes)}</option>)}
        </select>
        <label className="flex cursor-pointer items-center gap-2 text-xs text-slate-300">
          <input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="accent-rose-500" /> Mendesak (bobot ×1,25)
        </label>
        <button onClick={() => enqueueManualTicket(tier, urgent)} className={`${btn} w-full bg-slate-700 text-white hover:bg-slate-600`}>
          <IconPlus size={15} stroke={1.75} /> Masukkan ke antrean
        </button>
      </Collapsible>

      <Collapsible icon={IconAdjustments} title="Parameter model">
        <Slider label="Penalti monoton (α)" value={params.monotonyPenaltyAlpha} unit=" pt" min={0} max={100} step={5} onChange={(e) => updateParams({ monotonyPenaltyAlpha: Number(e.target.value) })} hint="Biaya tambahan jika staf menerima tipe tiket yang sama lagi." />
        <Slider label="Kapasitas maks (C max)" value={params.maxCapacity} unit=" pt" min={150} max={400} step={10} onChange={(e) => updateParams({ maxCapacity: Number(e.target.value) })} hint="Batas beban per staf; melewatinya dikenai penalti besar." />
        <Slider label="Bobot heuristik (w1)" value={params.hybridWeightHeuristic} min={0} max={1} step={0.1} onChange={(e) => updateParams({ hybridWeightHeuristic: Number(e.target.value) })} hint="Hanya berlaku untuk algoritma Hybrid." />
        <Slider label="Bobot Q-Learning (w2)" value={params.hybridWeightQL} min={0} max={1} step={0.1} onChange={(e) => updateParams({ hybridWeightQL: Number(e.target.value) })} hint="Hanya berlaku untuk algoritma Hybrid." />
        <button onClick={() => updateParams(DEFAULT_PARAMS)} className="flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-white">
          <IconRestore size={13} stroke={1.75} /> Kembalikan ke default
        </button>
      </Collapsible>
    </aside>
  );
}