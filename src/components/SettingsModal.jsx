import { useState } from 'react';
import { IconBrain, IconPlayerPlay, IconRestore, IconSettings } from '@tabler/icons-react';
import Modal from './Modal';
import { DEFAULT_PARAMS } from '../algorithms/costModel';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';

const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

const RL_FIELDS = [
  { key: 'episodes', label: 'Episode', min: 10, max: 5000, step: 50 },
  { key: 'alpha', label: 'Alpha (α)', min: 0.01, max: 1, step: 0.05 },
  { key: 'gamma', label: 'Gamma (γ)', min: 0.1, max: 0.99, step: 0.05 },
  { key: 'epsilon', label: 'Epsilon (ε)', min: 0.05, max: 0.8, step: 0.05 },
];

function RewardChart({ history }) {
  if (history.length === 0) return null;
  const W = 480, H = 110, P = 10;
  const values = history.map((h) => h.avgReward);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => P + (history.length === 1 ? (W - 2 * P) / 2 : (i / (history.length - 1)) * (W - 2 * P));
  const y = (v) => H - P - ((v - min) / span) * (H - 2 * P);
  const points = history.map((h, i) => `${x(i).toFixed(1)},${y(h.avgReward).toFixed(1)}`).join(' ');

  return (
    <div className="rounded-lg border border-slate-800 bg-slate-950 p-3">
      <div className="mb-1 flex justify-between text-[11px] text-slate-400">
        <span>Kurva Reward Q-Learning ({history[history.length - 1].episode} episode)</span>
        <span className="tabular-nums text-amber-300">{values[0]} → {values[values.length - 1]}</span>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full text-amber-400" role="img" aria-label="Kurva reward">
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
      </svg>
    </div>
  );
}

export default function SettingsModal({ isOpen, onClose, params, updateParams, onTrain, trainingHistory, qStatus }) {
  const [draft, setDraft] = useState({ episodes: '1500', alpha: '0.15', gamma: '0.3', epsilon: '0.3' });

  const handleTrain = () => {
    const safe = Object.fromEntries(RL_FIELDS.map((f) => [f.key, clamp(parseFloat(draft[f.key]), f.min, f.max)]));
    setDraft(Object.fromEntries(Object.entries(safe).map(([k, v]) => [k, String(v)])));
    onTrain({ ...safe, seed: DEFAULT_SEED });
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={IconSettings} title="Pengaturan & Kalibrasi Model" subtitle="Parameter biaya & pelatihan Q-Learning">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Parameter Biaya &amp; Kapasitas</h3>
          <button onClick={() => updateParams(DEFAULT_PARAMS)} className="flex items-center gap-1 text-[11px] text-slate-400 hover:text-white">
            <IconRestore size={13} stroke={1.75} /> Reset default
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-300">
              <span>Penalti monoton (α)</span>
              <b className="tabular-nums text-white">{params.monotonyPenaltyAlpha} pt</b>
            </span>
            <input type="range" min={0} max={100} step={5} value={params.monotonyPenaltyAlpha} onChange={(e) => updateParams({ monotonyPenaltyAlpha: Number(e.target.value) })} className="w-full accent-indigo-500" />
          </label>

          <label className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-300">
              <span>Batas kapasitas (C max)</span>
              <b className="tabular-nums text-white">{params.maxCapacity} pt</b>
            </span>
            <input type="range" min={150} max={400} step={10} value={params.maxCapacity} onChange={(e) => updateParams({ maxCapacity: Number(e.target.value) })} className="w-full accent-indigo-500" />
          </label>

          <label className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-300">
              <span>Bobot A* Hybrid (w1)</span>
              <b className="tabular-nums text-white">{params.hybridWeightHeuristic}</b>
            </span>
            <input type="range" min={0} max={1} step={0.1} value={params.hybridWeightHeuristic} onChange={(e) => updateParams({ hybridWeightHeuristic: Number(e.target.value) })} className="w-full accent-indigo-500" />
          </label>

          <label className="rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-300">
              <span>Bobot Q-Learning Hybrid (w2)</span>
              <b className="tabular-nums text-white">{params.hybridWeightQL}</b>
            </span>
            <input type="range" min={0} max={1} step={0.1} value={params.hybridWeightQL} onChange={(e) => updateParams({ hybridWeightQL: Number(e.target.value) })} className="w-full accent-indigo-500" />
          </label>
        </div>
      </section>

      <section className="space-y-3 border-t border-slate-800 pt-4">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
            <IconBrain size={15} stroke={1.75} /> Pelatihan Q-Learning
          </h3>
          <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
            Aktif ({qStatus.episodes} episode)
          </span>
        </div>

        <div className="grid grid-cols-4 gap-2 text-xs">
          {RL_FIELDS.map((f) => (
            <label key={f.key}>
              <span className="mb-1 block text-[11px] text-slate-400">{f.label}</span>
              <input
                type="number" min={f.min} max={f.max} step={f.step} value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-full rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-1.5 tabular-nums text-white"
              />
            </label>
          ))}
        </div>

        <button onClick={handleTrain} className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 py-2 text-xs font-bold text-white transition hover:bg-amber-500">
          <IconPlayerPlay size={15} stroke={1.75} /> Latih Ulang Agen
        </button>

        <RewardChart history={trainingHistory} />
      </section>
    </Modal>
  );
}