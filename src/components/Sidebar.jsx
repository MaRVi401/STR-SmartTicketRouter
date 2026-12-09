import React, { useState } from 'react';
import { Play, FastForward, RotateCcw, PlusCircle, Users, Sliders } from 'lucide-react';
import { TICKET_TIERS } from '../data/ticketTiers';

export default function Sidebar({
  selectedAlgorithm,
  setSelectedAlgorithm,
  staffCount,
  updateDynamicStaffCount,
  enqueueManualTicket,
  dispatchNextTicket,
  dispatchAllTickets,
  resetSimulation,
  ticketQueueCount,
  params,
  setParams,
}) {
  const [selectedTier, setSelectedTier] = useState('T-08');
  const [isUrgent, setIsUrgent] = useState(false);
  const [batchDistribution, setBatchDistribution] = useState('balanced');

  return (
    <aside className="w-full lg:w-80 bg-slate-900 border-r border-slate-800 p-5 flex flex-col gap-5 overflow-y-auto">
      {/* 1. Pemilihan Algoritma */}
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
          Pilih Algoritma Routing
        </label>
        <div className="grid grid-cols-1 gap-2">
          {[
            { id: 'dijkstra', label: 'Run Dijkstra', desc: 'Blind Cost Search g(n)' },
            { id: 'astar', label: 'Run A-Star (A*)', desc: 'Heuristic Load Balance f(n)' },
            { id: 'qlearning', label: 'Run Q-Learning (ML)', desc: 'Adaptive Q-Table Policy' },
            { id: 'hybrid', label: 'Run Hybrid (A* + Q-Learning)', desc: 'Optimal Heuristic + Policy' },
          ].map((algo) => (
            <button
              key={algo.id}
              onClick={() => setSelectedAlgorithm(algo.id)}
              className={`text-left px-3 py-2.5 rounded-lg border transition ${
                selectedAlgorithm === algo.id
                  ? 'bg-indigo-600/20 border-indigo-500 text-white'
                  : 'bg-slate-800/50 border-slate-700/70 text-slate-300 hover:bg-slate-800'
              }`}
            >
              <div className="text-sm font-semibold">{algo.label}</div>
              <div className="text-[11px] text-slate-400">{algo.desc}</div>
            </button>
          ))}
        </div>
      </div>

      {/* 2. Kontrol Jumlah Staf Dinamis (1 - 10 Staf) */}
      <div className="bg-slate-800/50 border border-slate-700/70 p-3.5 rounded-xl">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
            <Users className="w-4 h-4 text-indigo-400" />
            Jumlah Staf Aktif (K)
          </span>
          <span className="px-2 py-0.5 text-xs font-bold bg-indigo-500/20 text-indigo-300 rounded">
            {staffCount} Staf
          </span>
        </div>
        <input
          type="range"
          min={1}
          max={10}
          value={staffCount}
          onChange={(e) => updateDynamicStaffCount(e.target.value)}
          className="w-full accent-indigo-500 cursor-pointer"
        />
        <div className="flex justify-between text-[10px] text-slate-400 mt-1">
          <span>1 (Solo)</span>
          <span>2 (Duet)</span>
          <span>5 (Tim)</span>
          <span>10 (Maks)</span>
        </div>
      </div>

      {/* 3. Eksekusi Antrean Tiket */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-xs text-slate-400">
          <span>Antrean Tiket Tersisa</span>
          <span className="font-bold text-white">{ticketQueueCount} Tiket</span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={dispatchNextTicket}
            disabled={ticketQueueCount === 0}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white text-xs font-semibold transition"
          >
            <Play className="w-3.5 h-3.5" />
            Step (1 Tiket)
          </button>
          <button
            onClick={dispatchAllTickets}
            disabled={ticketQueueCount === 0}
            className="flex items-center justify-center gap-1.5 py-2 px-3 rounded-lg bg-sky-600 hover:bg-sky-500 disabled:opacity-40 text-white text-xs font-semibold transition"
          >
            <FastForward className="w-3.5 h-3.5" />
            Run Semua
          </button>
        </div>
      </div>

      {/* 4. Tambah Tiket Manual (Tipe 1 - 10) */}
      <div className="bg-slate-800/50 border border-slate-700/70 p-3.5 rounded-xl space-y-2.5">
        <div className="text-xs font-semibold text-slate-200">Inject Tiket Manual (T-01 s.d. T-10)</div>
        <select
          value={selectedTier}
          onChange={(e) => setSelectedTier(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg px-2.5 py-1.5 text-xs text-slate-200"
        >
          {TICKET_TIERS.map((tier) => (
            <option key={tier.id} value={tier.id}>
              {tier.id} • {tier.name} ({tier.baseWeight} pt)
            </option>
          ))}
        </select>

        <label className="flex items-center gap-2 text-xs text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={isUrgent}
            onChange={(e) => setIsUrgent(e.target.checked)}
            className="rounded accent-rose-500"
          />
          Prioritas Mendesak (Bobot ×1.25)
        </label>

        <button
          onClick={() => enqueueManualTicket(selectedTier, isUrgent)}
          className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold transition"
        >
          <PlusCircle className="w-3.5 h-3.5" />
          Masukkan ke Antrean
        </button>
      </div>

      {/* 5. Parameter Model Biaya & Reset Skenario */}
      <div className="bg-slate-800/50 border border-slate-700/70 p-3.5 rounded-xl space-y-3">
        <div className="text-xs font-semibold text-slate-200 flex items-center gap-1.5">
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          Parameter Penalti & Reset
        </div>

        <div>
          <div className="flex justify-between text-[11px] text-slate-400 mb-1">
            <span>Penalti Monoton (α)</span>
            <span className="text-slate-200">{params.monotonyPenaltyAlpha} pt</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            step={5}
            value={params.monotonyPenaltyAlpha}
            onChange={(e) => setParams({ ...params, monotonyPenaltyAlpha: Number(e.target.value) })}
            className="w-full accent-amber-500"
          />
        </div>

        <div className="flex gap-2">
          <select
            value={batchDistribution}
            onChange={(e) => setBatchDistribution(e.target.value)}
            className="flex-1 bg-slate-900 border border-slate-700 rounded-lg px-2 py-1.5 text-xs text-slate-200"
          >
            <option value="balanced">Acak Seimbang (T1–T10)</option>
            <option value="heavy">Dominasi Sulit (T7–T10)</option>
            <option value="light">Dominasi Mudah (T1–T4)</option>
          </select>
          <button
            onClick={() => resetSimulation(batchDistribution, 16)}
            className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600/20 hover:bg-rose-600/30 text-rose-300 border border-rose-500/40 text-xs font-semibold"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </button>
        </div>
      </div>
    </aside>
  );
}