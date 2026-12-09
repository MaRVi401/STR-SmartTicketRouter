import React from 'react';
import { Download } from 'lucide-react';

export default function BenchmarkTable({ results, activeAlgo, onSelectAlgo }) {
  if (!results || results.length === 0) return null;

  const exportCSV = () => {
    const headers = [
      'Algoritma',
      'Std_Dev_Beban (Optimal: Rendah)',
      'Indeks_Diversitas (Optimal: Tinggi)',
      'Rata2_Turnaround_Menit (Optimal: Rendah)',
      'Waktu_Komputasi_ms (Optimal: Rendah)',
    ];
    const rows = results.map((r) => [
      `"${r.algorithm}"`,
      r.metrics.stdDev,
      r.metrics.diversityIndex,
      r.metrics.avgTurnaround,
      r.metrics.executionTimeMs,
    ]);
    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', 'hasil_benchmark_skripsi_ticketing.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-800/70 border border-slate-700 rounded-xl p-4">
      <div className="flex items-center justify-between mb-3">
        <h3 className="text-sm font-semibold text-white">
          Tabel Komparasi Performa Algoritma (Klik baris untuk melihat visualisasi staf)
        </h3>
        <button
          onClick={exportCSV}
          className="flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-medium px-3 py-1.5 rounded-lg transition"
        >
          <Download className="w-3.5 h-3.5" />
          Export CSV (BAB IV)
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-slate-700 text-slate-400">
              <th className="py-2.5 px-3">Algoritma</th>
              <th className="py-2.5 px-3">Std. Deviasi Beban (σ) ↓</th>
              <th className="py-2.5 px-3">Indeks Diversitas (H&apos;) ↑</th>
              <th className="py-2.5 px-3">Rata-rata SLA (Menit) ↓</th>
              <th className="py-2.5 px-3">Waktu Komputasi (ms) ↓</th>
            </tr>
          </thead>
          <tbody>
            {results.map((res) => {
              const isSelected = res.algorithm === activeAlgo;
              return (
                <tr
                  key={res.algorithm}
                  onClick={() => onSelectAlgo(res.algorithm)}
                  className={`border-b border-slate-700/60 cursor-pointer transition ${
                    isSelected ? 'bg-sky-500/20 text-white' : 'hover:bg-slate-700/40 text-slate-300'
                  }`}
                >
                  <td className="py-2.5 px-3 font-semibold">{res.algorithm}</td>
                  <td className="py-2.5 px-3">{res.metrics.stdDev}</td>
                  <td className="py-2.5 px-3">{res.metrics.diversityIndex}</td>
                  <td className="py-2.5 px-3">{res.metrics.avgTurnaround} m</td>
                  <td className="py-2.5 px-3">{res.metrics.executionTimeMs} ms</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}