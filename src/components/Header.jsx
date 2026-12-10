import { IconBrain, IconChartBar, IconRoute } from '@tabler/icons-react';
import { ALGOS } from '../data/algorithms';

export default function Header({ selectedAlgorithm, setSelectedAlgorithm, onOpenTraining, onOpenBenchmark, qStatus }) {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b border-slate-800 bg-slate-900 px-4 py-2.5 lg:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <div className="rounded-lg bg-indigo-600 p-1.5"><IconRoute size={18} stroke={1.75} className="text-white" /></div>
        <div className="min-w-0 leading-tight">
          <h1 className="truncate text-sm font-bold text-white">Smart Ticket Router</h1>
          <p className="truncate text-[11px] text-slate-400">Simulasi distribusi tiket 10 tingkat kerumitan ke 1–10 staf</p>
        </div>
      </div>

      <nav aria-label="Pilih algoritma" className="order-last flex w-full items-center gap-0.5 overflow-x-auto rounded-lg border border-slate-700 bg-slate-800/70 p-0.5 lg:order-none lg:w-auto">
        <span className="hidden px-2.5 text-[11px] font-medium text-slate-500 xl:block">Algoritma</span>
        {ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelectedAlgorithm(a.id)}
            title={a.desc}
            aria-pressed={selectedAlgorithm === a.id}
            className={`flex-1 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition lg:flex-none ${
              selectedAlgorithm === a.id ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:bg-slate-700/60 hover:text-white'
            }`}
          >
            {a.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenTraining}
          title="Latih agen Q-Learning agar kebijakan routing-nya adaptif"
          className="flex items-center gap-1.5 rounded-lg border border-amber-500/40 px-3 py-1.5 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/10"
        >
          <IconBrain size={16} stroke={1.75} /> Latih Q-Learning
          <span className={`rounded px-1.5 py-0.5 text-[10px] font-bold ${qStatus.isTrained ? 'bg-emerald-500/20 text-emerald-300' : 'bg-slate-700 text-slate-300'}`}>
            {qStatus.isTrained ? 'Terlatih' : 'Default'}
          </span>
        </button>
        <button onClick={onOpenBenchmark} className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500">
          <IconChartBar size={16} stroke={1.75} /> Benchmark
        </button>
      </div>
    </header>
  );
}