import { IconActivity, IconCategory, IconClock, IconScale } from '@tabler/icons-react';

export default function KpiStrip({ metrics }) {
  const j = metrics.jainsFairness;
  const fairnessTone = j >= 0.95 ? 'text-emerald-400' : j >= 0.85 ? 'text-amber-400' : 'text-rose-400';
  const fairnessBadge = j >= 0.95 ? 'Sangat Adil' : j >= 0.85 ? 'Cukup Adil' : 'Timpang';

  const spreadBadge = metrics.avgLoad === 0
    ? 'Belum ada beban'
    : metrics.stdDevLoad <= 15 ? 'Sangat Merata' : metrics.stdDevLoad <= 40 ? 'Cukup Merata' : 'Kurang Merata';

  const items = [
    {
      icon: IconScale,
      label: 'Std Dev Beban (σ)',
      value: metrics.stdDevLoad,
      badge: spreadBadge,
      tone: 'text-white',
      help: `Rata-rata ${metrics.avgLoad} pt (min ${metrics.minLoad}, maks ${metrics.maxLoad} pt). Semakin kecil, semakin merata.`,
    },
    {
      icon: IconActivity,
      label: "Jain's Fairness (J)",
      value: j,
      badge: fairnessBadge,
      tone: fairnessTone,
      help: 'Indeks keadilan distribusi beban skala 0–1 (mendekati 1 = adil sempurna).',
    },
    {
      icon: IconCategory,
      label: 'Diversitas (H′)',
      value: metrics.diversityEntropy,
      badge: metrics.diversityEntropy >= 2 ? 'Tugas Beragam' : 'Variasi Rendah',
      tone: 'text-white',
      help: 'Entropi Shannon variasi level tiket per staf. Semakin tinggi berarti tidak monoton.',
    },
    {
      icon: IconClock,
      label: 'Waktu Keputusan',
      value: `${metrics.executionTimeMs} ms`,
      badge: 'per tiket',
      tone: 'text-white',
      help: 'Waktu komputasi rata-rata per penugasan tiket.',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map(({ icon: Icon, label, value, badge, help, tone }) => (
        <div key={label} title={help} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-3">
          <Icon size={20} stroke={1.5} className="shrink-0 text-slate-500" />
          <div className="min-w-0">
            <div className="truncate text-[11px] text-slate-400">{label}</div>
            <div className="mt-0.5 flex items-baseline gap-2">
              <span className={`text-lg font-bold leading-none tabular-nums ${tone}`}>{value}</span>
              <span className="truncate text-[11px] text-slate-500">{badge}</span>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}