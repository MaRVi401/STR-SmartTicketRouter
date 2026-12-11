import { IconActivity, IconCategory, IconClock, IconScale } from '@tabler/icons-react';

export default function KpiStrip({ metrics }) {
  const j = metrics.jainsFairness;
  const fairnessTone = j >= 0.95 ? 'text-emerald-400' : j >= 0.85 ? 'text-amber-400' : 'text-rose-400';
  const fairnessBadge = j >= 0.95 ? 'Sangat Adil' : j >= 0.85 ? 'Cukup Adil' : 'Timpang';
  const fairnessPill =
    j >= 0.95
      ? 'bg-emerald-500/15 text-emerald-300'
      : j >= 0.85
        ? 'bg-amber-500/15 text-amber-300'
        : 'bg-rose-500/15 text-rose-300';

  const spreadBadge =
    metrics.avgLoad === 0
      ? 'Belum ada beban'
      : metrics.stdDevLoad <= 15
        ? 'Sangat Merata'
        : metrics.stdDevLoad <= 40
          ? 'Cukup Merata'
          : 'Kurang Merata';

  const items = [
    {
      icon: IconScale,
      label: 'Pemerataan Beban (σ)',
      value: `${metrics.stdDevLoad} pt`,
      badge: spreadBadge,
      pillClass: 'bg-slate-800 text-slate-300',
      sub: `Rata-rata ${metrics.avgLoad} pt (min ${metrics.minLoad} · maks ${metrics.maxLoad})`,
      tone: 'text-white',
    },
    {
      icon: IconActivity,
      label: 'Tingkat Keadilan (J)',
      value: j.toFixed(4),
      badge: fairnessBadge,
      pillClass: fairnessPill,
      sub: `Skor kelayakan keseluruhan: ${metrics.compositeScore}%`,
      tone: fairnessTone,
    },
    {
      icon: IconCategory,
      label: 'Variasi Jenis Tugas (H′)',
      value: metrics.diversityEntropy.toFixed(3),
      badge: metrics.diversityEntropy >= 2 ? 'Beragam' : 'Variasi Rendah',
      pillClass:
        metrics.diversityEntropy >= 2
          ? 'bg-emerald-500/15 text-emerald-300'
          : 'bg-amber-500/15 text-amber-300',
      sub: 'Makin tinggi berarti staf tidak mendapat tugas monoton',
      tone: 'text-white',
    },
    {
      icon: IconClock,
      label: 'Kecepatan Keputusan',
      value: `${metrics.executionTimeMs} ms`,
      badge: 'per tiket',
      pillClass: 'bg-slate-800 text-slate-300',
      sub: 'Waktu rata-rata memilih staf untuk 1 tiket',
      tone: 'text-white',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 2xl:grid-cols-4">
      {items.map(({ icon: Icon, label, value, badge, pillClass, sub, tone }) => (
        <div
          key={label}
          className="flex flex-col justify-between gap-2 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-400">{label}</span>
            <div className="rounded-lg border border-slate-800 bg-slate-950 p-1.5">
              <Icon size={15} stroke={1.7} className="text-slate-400" />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
            <span className={`whitespace-nowrap text-xl font-bold leading-none tracking-tight tabular-nums ${tone}`}>
              {value}
            </span>
            <span className={`whitespace-nowrap rounded-md px-2 py-0.5 text-[11px] font-medium ${pillClass}`}>
              {badge}
            </span>
          </div>

          <p className="text-[11px] leading-snug text-slate-400">{sub}</p>
        </div>
      ))}
    </div>
  );
}