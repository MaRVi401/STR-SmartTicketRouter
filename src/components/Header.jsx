import { IconChartBar, IconRoute, IconSettings } from '@tabler/icons-react';
import { ALGOS } from '../data/algorithms';

export default function Header({ selectedAlgorithm, setSelectedAlgorithm, onOpenSettings, onOpenBenchmark }) {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5 lg:px-5">
      <div className="flex items-center gap-2.5">
        <div className="rounded-lg bg-indigo-600 p-1.5">
          <IconRoute size={18} stroke={1.75} className="text-white" />
        </div>
        <h1 className="text-sm font-bold tracking-tight text-white">Smart Ticket Router</h1>
      </div>

      <nav aria-label="Pilih algoritma" className="order-last flex w-full items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 lg:order-none lg:w-auto">
        {ALGOS.map((a) => (
          <button
            key={a.id}
            onClick={() => setSelectedAlgorithm(a.id)}
            title={a.desc}
            aria-pressed={selectedAlgorithm === a.id}
            className={`flex-1 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition lg:flex-none ${
              selectedAlgorithm === a.id ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:text-white'
            }`}
          >
            {a.label}
          </button>
        ))}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenSettings}
          title="Kalibrasi parameter model & pelatihan Q-Learning"
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/70 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:bg-slate-800"
        >
          <IconSettings size={15} stroke={1.75} /> Pengaturan
        </button>
        <button
          onClick={onOpenBenchmark}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-indigo-500"
        >
          <IconChartBar size={15} stroke={1.75} /> Benchmark
        </button>
      </div>
    </header>
  );
}