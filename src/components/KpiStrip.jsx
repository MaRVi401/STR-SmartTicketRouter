import { IconActivity, IconCategory, IconClock, IconScale } from '@tabler/icons-react';

export default function KpiStrip({ metrics }) {
  const j = metrics.jainsFairness;
  const fairnessTone = j >= 0.95 ? 'text-emerald-400' : j >= 0.85 ? 'text-amber-400' : 'text-rose-400';

  const items = [
    {
      icon: IconScale, label: 'Std Dev Beban (σ)', value: metrics.stdDevLoad, tone: 'text-white',
      hint: `Rata-rata ${metrics.avgLoad} · maks ${metrics.maxLoad} · min ${metrics.minLoad} pt`,
      help: 'Sebaran beban antar staf aktif. Semakin kecil, semakin merata.',
    },
    {
      icon: IconActivity, label: "Jain's Fairness (J)", value: j, tone: fairnessTone,
      hint: 'Skala 0–1, mendekati 1 = adil',
      help: "Indeks keadilan Jain. Hijau ≥ 0,95 · kuning ≥ 0,85 · merah di bawahnya.",
    },
    {
      icon: IconCategory, label: 'Diversitas (H′)', value: metrics.diversityEntropy, tone: 'text-white',
      hint: 'Semakin besar = tugas semakin beragam',
      help: 'Rata-rata entropi Shannon tipe tiket per staf. Rendah berarti tugas monoton.',
    },
    {
      icon: IconClock, label: 'Waktu keputusan', value: `${metrics.executionTimeMs} ms`, tone: 'text-white',
      hint: 'Rata-rata per tiket yang diproses',
      help: 'Waktu eksekusi algoritma di CPU (performance.now). Semakin kecil, semakin cepat.',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
      {items.map(({ icon: Icon, label, value, hint, help, tone }) => (
        <div key={label} title={help} className="flex items-center gap-3 rounded-xl border border-slate-800 bg-slate-900 px-4 py-2.5">
          <Icon size={22} stroke={1.5} className="shrink-0 text-slate-500" />
          <div className="min-w-0">
            <div className="truncate text-[11px] text-slate-400">{label}</div>
            <div className={`text-xl font-bold leading-tight tabular-nums ${tone}`}>{value}</div>
            <div className="truncate text-[10px] text-slate-500">{hint}</div>
          </div>
        </div>
      ))}
    </div>
  );
}