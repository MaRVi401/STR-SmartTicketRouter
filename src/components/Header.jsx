import { IconChartBar, IconHelpCircle, IconRoute, IconSettings } from '@tabler/icons-react';
import { ALGOS } from '../data/algorithms';

export default function Header({
  selectedAlgorithm,
  setSelectedAlgorithm,
  onOpenSettings,
  onOpenBenchmark,
  onOpenGuide,
}) {
  return (
    <header className="flex shrink-0 flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900 px-4 py-2.5 lg:px-5">
      <div className="flex items-center gap-2.5">
        <div className="rounded-lg bg-indigo-600 p-1.5 shadow-sm shadow-indigo-500/20">
          <IconRoute size={18} stroke={1.75} className="text-white" />
        </div>
        <div>
          <h1 className="text-sm font-bold leading-tight tracking-tight text-white">Smart Ticket Router</h1>
          <p className="hidden text-[11px] text-slate-400 sm:block">
            Simulasi Pembagian Tiket Otomatis &amp; Adil (10 Tingkat Kesulitan)
          </p>
        </div>
      </div>

      <nav
        aria-label="Pilih algoritma"
        className="order-last flex w-full items-center gap-1 rounded-lg border border-slate-800 bg-slate-950 p-1 lg:order-none lg:w-auto"
      >
        {ALGOS.map((a) => {
          const active = selectedAlgorithm === a.id;
          return (
            <button
              key={a.id}
              onClick={() => setSelectedAlgorithm(a.id)}
              title={a.desc}
              aria-pressed={active}
              className={`flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-md px-3.5 py-1.5 text-xs font-semibold transition lg:flex-none ${
                active ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-400 hover:bg-slate-900 hover:text-white'
              }`}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${active ? 'bg-white' : a.bar}`} />
              {a.label}
            </button>
          );
        })}
      </nav>

      <div className="flex items-center gap-2">
        <button
          onClick={onOpenGuide}
          title="Panduan cara kerja & penjelasan istilah untuk pemula"
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
        >
          <IconHelpCircle size={15} stroke={1.75} className="text-sky-400" />
          <span>Panduan</span>
        </button>
        <button
          onClick={onOpenSettings}
          title="Kalibrasi parameter model & pelatihan Q-Learning"
          className="flex items-center gap-1.5 rounded-lg border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
        >
          <IconSettings size={15} stroke={1.75} />
          <span className="hidden sm:inline">Kalibrasi &amp; RL</span>
        </button>
        <button
          onClick={onOpenBenchmark}
          className="flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white shadow-sm shadow-indigo-500/20 transition hover:bg-indigo-500"
        >
          <IconChartBar size={15} stroke={1.75} />
          <span>Benchmark</span>
        </button>
      </div>
    </header>
  );
}