import React, { useState } from 'react';
import { X, BrainCircuit, Play } from 'lucide-react';

export default function TrainingModal({ isOpen, onClose, onTrain, trainingHistory }) {
  const [episodes, setEpisodes] = useState(300);
  const [alpha, setAlpha] = useState(0.15);
  const [gamma, setGamma] = useState(0.9);
  const [epsilon, setEpsilon] = useState(0.2);

  if (!isOpen) return null;

  const handleStartTraining = () => {
    onTrain({ episodes, alpha, gamma, epsilon, seed: 2305001 });
  };

  const maxReward =
    trainingHistory.length > 0 ? Math.max(...trainingHistory.map((h) => h.avgReward), 1) : 100;

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl max-w-xl w-full p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <BrainCircuit className="w-5 h-5 text-amber-400" />
            <h2 className="text-base font-bold text-white">
              Pelatihan Agen Q-Learning (Skala Staf 1–10 & Tiket 10-Tier)
            </h2>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 text-xs">
          <div>
            <label className="block text-slate-400 mb-1">Jumlah Episodes</label>
            <input
              type="number"
              min={50}
              max={2000}
              step={50}
              value={episodes}
              onChange={(e) => setEpisodes(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Learning Rate (α)</label>
            <input
              type="number"
              min={0.01}
              max={1}
              step={0.05}
              value={alpha}
              onChange={(e) => setAlpha(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Discount Factor (γ)</label>
            <input
              type="number"
              min={0.1}
              max={0.99}
              step={0.05}
              value={gamma}
              onChange={(e) => setGamma(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
          <div>
            <label className="block text-slate-400 mb-1">Exploration Rate (ε)</label>
            <input
              type="number"
              min={0.05}
              max={0.8}
              step={0.05}
              value={epsilon}
              onChange={(e) => setEpsilon(Number(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-white"
            />
          </div>
        </div>

        <button
          onClick={handleStartTraining}
          className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition"
        >
          <Play className="w-4 h-4" />
          Mulai Training Q-Table ({episodes} Episodes)
        </button>

        {/* Visualisasi Konvergensi Reward */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-4">
          <div className="text-xs font-semibold text-slate-300 mb-3">
            Kurva Konvergensi Rata-Rata Reward per Episode
          </div>
          {trainingHistory.length === 0 ? (
            <div className="text-xs text-slate-500 text-center py-8">
              Klik tombol di atas untuk melatih Q-Table dan melihat grafik konvergensi.
            </div>
          ) : (
            <div className="flex items-end gap-1.5 h-32 pt-4">
              {trainingHistory.map((item) => {
                const heightPct = Math.max(10, Math.min(100, (item.avgReward / maxReward) * 100));
                return (
                  <div key={item.episode} className="flex-1 flex flex-col items-center gap-1">
                    <div
                      title={`Ep ${item.episode}: Reward ${item.avgReward}`}
                      className="w-full bg-amber-500/80 hover:bg-amber-400 rounded-t transition-all"
                      style={{ height: `${heightPct}%` }}
                    />
                    <span className="text-[9px] text-slate-500">{item.episode}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}