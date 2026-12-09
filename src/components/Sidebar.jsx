import React, { useState } from 'react';
import { Play, Pause, FastForward, StepForward, RotateCcw, PlusCircle, Users, ChevronDown } from 'lucide-react';
import { TICKET_TIERS } from '../data/ticketTiers';

const Slider = ({ label, value, unit = '', ...p }) => (
  <div>
    <div className="flex justify-between text-[11px] text-slate-400 mb-1"><span>{label}</span><span className="text-slate-200 font-semibold">{value}{unit}</span></div>
    <input type="range" value={value} className="w-full accent-indigo-500" {...p} />
  </div>
);

export default function Sidebar({
  staffCount, updateDynamicStaffCount, enqueueManualTicket, dispatchNextTicket, dispatchAllTickets,
  resetSimulation, ticketQueueCount, params, setParams, isPlaying, setIsPlaying, speedMs, setSpeedMs,
}) {
  const [tier, setTier] = useState('T-08');
  const [urgent, setUrgent] = useState(false);
  const [dist, setDist] = useState('balanced');
  const empty = ticketQueueCount === 0;
  const btn = 'flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-semibold transition disabled:opacity-40';

  return (
    <aside className="w-full lg:w-64 shrink-0 bg-slate-900 border-r border-slate-800 p-4 flex flex-col gap-4 overflow-y-auto">
      <section>
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5"><Users className="w-4 h-4 text-indigo-400" /> Staf aktif (K)</span>
          <span className="px-2 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded">{staffCount}</span>
        </div>
        <input type="range" min={1} max={10} value={staffCount} onChange={(e) => updateDynamicStaffCount(e.target.value)} className="w-full accent-indigo-500" />
        <p className="text-[10px] text-slate-500 mt-1">Ubah saat simulasi berjalan untuk melihat re-balancing.</p>
      </section>

      <section className="space-y-2">
        <div className="flex justify-between text-xs text-slate-400"><span>Antrean</span><b className="text-white">{ticketQueueCount} tiket</b></div>
        <button onClick={() => setIsPlaying(!isPlaying)} disabled={empty} className={`${btn} w-full ${isPlaying ? 'bg-amber-600 hover:bg-amber-500' : 'bg-emerald-600 hover:bg-emerald-500'} text-white`}>
          {isPlaying ? <><Pause className="w-4 h-4" /> Jeda animasi</> : <><Play className="w-4 h-4" /> Putar animasi</>}
        </button>
        <div className="grid grid-cols-2 gap-2">
          <button onClick={dispatchNextTicket} disabled={empty} className={`${btn} bg-slate-700 hover:bg-slate-600 text-white`}><StepForward className="w-3.5 h-3.5" /> Step</button>
          <button onClick={dispatchAllTickets} disabled={empty} className={`${btn} bg-slate-700 hover:bg-slate-600 text-white`}><FastForward className="w-3.5 h-3.5" /> Selesaikan</button>
        </div>
        <Slider label="Kecepatan" value={speedMs} unit=" ms" min={150} max={1500} step={50} onChange={(e) => setSpeedMs(Number(e.target.value))} />
      </section>

      <section className="space-y-2">
        <div className="text-xs font-semibold text-slate-200">Skenario antrean</div>
        <select value={dist} onChange={(e) => setDist(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200">
          <option value="balanced">Campuran (T1–T10)</option>
          <option value="heavy">Dominasi sulit (T7–T10)</option>
          <option value="light">Dominasi mudah (T1–T4)</option>
        </select>
        <button onClick={() => { setIsPlaying(false); resetSimulation(dist, 16); }} className={`${btn} w-full border border-rose-500/40 text-rose-300 hover:bg-rose-500/10`}><RotateCcw className="w-3.5 h-3.5" /> Reset & buat antrean baru</button>
      </section>

      <details className="group bg-slate-800/40 border border-slate-700/60 rounded-xl">
        <summary className="cursor-pointer list-none flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-200">Parameter model <ChevronDown className="w-4 h-4 text-slate-500 group-open:rotate-180 transition" /></summary>
        <div className="px-3 pb-3 space-y-3">
          <Slider label="Penalti monoton (α)" value={params.monotonyPenaltyAlpha} unit=" pt" min={0} max={100} step={5} onChange={(e) => setParams({ ...params, monotonyPenaltyAlpha: Number(e.target.value) })} />
          <Slider label="Kapasitas maks (C max)" value={params.maxCapacity} unit=" pt" min={150} max={400} step={10} onChange={(e) => setParams({ ...params, maxCapacity: Number(e.target.value) })} />
          <Slider label="Bobot heuristik (w1)" value={params.hybridWeightHeuristic} min={0} max={1} step={0.1} onChange={(e) => setParams({ ...params, hybridWeightHeuristic: Number(e.target.value) })} />
          <Slider label="Bobot Q-Learning (w2)" value={params.hybridWeightQL} min={0} max={1} step={0.1} onChange={(e) => setParams({ ...params, hybridWeightQL: Number(e.target.value) })} />
        </div>
      </details>

      <details className="group bg-slate-800/40 border border-slate-700/60 rounded-xl">
        <summary className="cursor-pointer list-none flex items-center justify-between px-3 py-2 text-xs font-semibold text-slate-200">Tambah tiket manual <ChevronDown className="w-4 h-4 text-slate-500 group-open:rotate-180 transition" /></summary>
        <div className="px-3 pb-3 space-y-2">
          <select value={tier} onChange={(e) => setTier(e.target.value)} className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200">
            {TICKET_TIERS.map((t) => <option key={t.id} value={t.id}>{t.id} • {t.baseWeight} pt</option>)}
          </select>
          <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer"><input type="checkbox" checked={urgent} onChange={(e) => setUrgent(e.target.checked)} className="accent-rose-500" /> Mendesak (×1.25)</label>
          <button onClick={() => enqueueManualTicket(tier, urgent)} className={`${btn} w-full bg-slate-700 hover:bg-slate-600 text-white`}><PlusCircle className="w-3.5 h-3.5" /> Masukkan ke antrean</button>
        </div>
      </details>
    </aside>
  );
}
