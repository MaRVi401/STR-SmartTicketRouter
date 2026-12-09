import React from 'react';
import { BarChart3, BrainCircuit, Route } from 'lucide-react';
import { ALGOS } from '../data/algorithms';

export default function Header({ selectedAlgorithm, setSelectedAlgorithm, onOpenTraining, onOpenBenchmark }) {
  return (
    <header className="h-14 shrink-0 bg-slate-900 border-b border-slate-800 px-5 flex items-center justify-between gap-4">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className="p-1.5 rounded-lg bg-indigo-600"><Route className="w-4 h-4 text-white" /></div>
        <div className="leading-tight min-w-0">
          <h1 className="text-sm font-bold text-white truncate">Smart Ticket Router</h1>
          <p className="text-[11px] text-slate-400 truncate">Distribusi beban kerja 10-tier • 1–10 staf dinamis</p>
        </div>
      </div>

      <nav className="flex items-center bg-slate-800/70 border border-slate-700 rounded-lg p-0.5" aria-label="Algoritma">
        {ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelectedAlgorithm(a.id)}
            title={a.desc}
            className={`px-3.5 py-1.5 rounded-md text-xs font-semibold transition ${
              selectedAlgorithm === a.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white hover:bg-slate-700/60'
            }`}
          >
            {a.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button onClick={onOpenTraining} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 text-amber-300 hover:bg-amber-500/10 text-xs font-semibold transition">
          <BrainCircuit className="w-4 h-4" /> Latih Q-Learning
        </button>
        <button onClick={onOpenBenchmark} className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold transition">
          <BarChart3 className="w-4 h-4" /> Benchmark
        </button>
      </div>
    </header>
  );
}
