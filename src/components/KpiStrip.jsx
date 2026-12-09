import React from 'react';
import { Scale, Activity, Layers, Clock } from 'lucide-react';

export default function KpiStrip({ metrics }) {
  const j = metrics.jainsFairness;
  const jTone = j >= 0.95 ? 'text-emerald-400' : j >= 0.85 ? 'text-amber-400' : 'text-rose-400';
  const items = [
    { icon: Scale, label: 'Std Dev Beban (σ)', value: metrics.stdDevLoad, hint: 'lebih kecil = lebih merata', tone: 'text-white' },
    { icon: Activity, label: "Jain's Fairness", value: j, hint: 'mendekati 1 = adil', tone: jTone },
    { icon: Layers, label: 'Diversitas (H′)', value: metrics.diversityEntropy, hint: 'lebih besar = tidak monoton', tone: 'text-white' },
    { icon: Clock, label: 'Waktu Keputusan', value: `${metrics.executionTimeMs} ms`, hint: 'lebih kecil = lebih cepat', tone: 'text-white' },
  ];
  return (
    <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
      {items.map(({ icon: Icon, label, value, hint, tone }) => (
        <div key={label} className="bg-slate-900 border border-slate-800 rounded-xl px-4 py-2.5 flex items-center gap-3">
          <Icon className="w-5 h-5 text-slate-500 shrink-0" />
          <div className="min-w-0">
            <div className="text-[11px] text-slate-400 truncate">{label}</div>
            <div className={`text-xl font-bold leading-tight ${tone}`}>{value}</div>
            <div className="text-[10px] text-slate-500 truncate">{hint}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
