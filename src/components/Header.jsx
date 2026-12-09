import React from 'react';
import { Activity, BarChart3, BrainCircuit, Scale, Clock, Layers } from 'lucide-react';

export default function Header({ metrics, selectedAlgorithm, onOpenTraining, onOpenBenchmark }) {
  return (
    <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
      <div>
        <div className="flex items-center gap-2.5">
          <span className="px-2.5 py-0.5 text-xs font-semibold rounded bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
            D4 RPL • Skripsi Benchmark
          </span>
          <h1 className="text-lg font-bold text-white tracking-tight">
            Smart Ticket Router (10-Tier Complexity)
          </h1>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Komparasi Dijkstra, A*, Q-Learning, & Hybrid (A* + Q-Learning) • Algoritma Aktif:{' '}
          <span className="text-indigo-400 font-semibold uppercase">{selectedAlgorithm}</span>
        </p>
      </div>

      {/* Ringkasan 4 Metrik Evaluasi BAB IV */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <Scale className="w-4 h-4 text-emerald-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Std Dev Beban (σ)</div>
            <div className="text-sm font-bold text-white">{metrics.stdDevLoad}</div>
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <Activity className="w-4 h-4 text-sky-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Jain&apos;s Fairness</div>
            <div className="text-sm font-bold text-white">{metrics.jainsFairness}</div>
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <Layers className="w-4 h-4 text-amber-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Diversitas (H)</div>
            <div className="text-sm font-bold text-white">{metrics.diversityEntropy}</div>
          </div>
        </div>

        <div className="bg-slate-800/80 border border-slate-700 px-3 py-1.5 rounded-lg flex items-center gap-2">
          <Clock className="w-4 h-4 text-purple-400" />
          <div>
            <div className="text-[10px] text-slate-400 uppercase">Waktu (ms)</div>
            <div className="text-sm font-bold text-white">{metrics.executionTimeMs} ms</div>
          </div>
        </div>

        <button
          onClick={onOpenTraining}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-600/20 hover:bg-amber-600/30 text-amber-300 border border-amber-500/40 text-xs font-semibold transition"
        >
          <BrainCircuit className="w-4 h-4" />
          Train Q-Learning
        </button>

        <button
          onClick={onOpenBenchmark}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-semibold shadow-sm transition"
        >
          <BarChart3 className="w-4 h-4" />
          Benchmark 4 Algoritma
        </button>
      </div>
    </header>
  );
}