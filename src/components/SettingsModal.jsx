import { useEffect, useState } from 'react';
import { IconBrain, IconPlayerPlay, IconRestore, IconSettings } from '@tabler/icons-react';
import Modal from './Modal';
import { DEFAULT_PARAMS } from '../algorithms/costModel';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';

const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

const RL_FIELDS = [
  { key: 'episodes', label: 'Episode', hint: 'Iterasi simulasi', min: 10, max: 5000, step: 50 },
  { key: 'alpha', label: 'Alpha (α)', hint: 'Laju belajar', min: 0.01, max: 1, step: 0.05 },
  { key: 'gamma', label: 'Gamma (γ)', hint: 'Faktor diskon', min: 0.1, max: 0.99, step: 0.05 },
  { key: 'epsilon', label: 'Epsilon (ε)', hint: 'Eksplorasi acak', min: 0.05, max: 0.8, step: 0.05 },
];

function RewardChart({ history }) {
  if (history.length === 0) return null;
  const W = 520;
  const H = 120;
  const P = 12;
  const values = history.map((h) => h.avgReward);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => P + (history.length === 1 ? (W - 2 * P) / 2 : (i / (history.length - 1)) * (W - 2 * P));
  const y = (v) => H - P - ((v - min) / span) * (H - 2 * P);
  const points = history.map((h, i) => `${x(i).toFixed(1)},${y(h.avgReward).toFixed(1)}`).join(' ');
  const delta = Number((values[values.length - 1] - values[0]).toFixed(2));

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-950 p-3.5">
      <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <span className="font-medium text-slate-300">
          Kurva Konvergensi Reward ({history[history.length - 1].episode} episode)
        </span>
        <div className="flex items-center gap-2 tabular-nums">
          <span className="text-slate-400">
            Awal <b className="text-slate-200">{values[0]}</b> → Akhir <b className="text-amber-300">{values[values.length - 1]}</b>
          </span>
          <span
            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
              delta >= 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-rose-500/15 text-rose-300'
            }`}
          >
            {delta >= 0 ? `+${delta}` : delta}
          </span>
        </div>
      </div>

      <svg viewBox={`0 0 ${W} ${H}`} className="h-24 w-full text-amber-400" role="img" aria-label="Kurva reward Q-Learning">
        <line x1={P} y1={P} x2={W - P} y2={P} stroke="#1e293b" strokeDasharray="3 3" />
        <line x1={P} y1={H / 2} x2={W - P} y2={H / 2} stroke="#1e293b" strokeDasharray="3 3" />
        <line x1={P} y1={H - P} x2={W - P} y2={H - P} stroke="#1e293b" strokeDasharray="3 3" />
        <polyline
          points={points}
          fill="none"
          stroke="currentColor"
          strokeWidth="2.25"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      </svg>

      <p className="mt-1.5 text-[10px] leading-relaxed text-slate-500">
        Kurva yang meningkat lalu melandai menandakan agen telah mempelajari kebijakan untuk meminimalkan penalti monoton dan ketimpangan beban.
      </p>
    </div>
  );
}

export default function SettingsModal({ isOpen, onClose, params, updateParams, onTrain, trainingHistory, qStatus }) {
  const [draft, setDraft] = useState({ episodes: '1500', alpha: '0.15', gamma: '0.3', epsilon: '0.3' });

  useEffect(() => {
    if (isOpen && qStatus?.config) {
      setDraft({
        episodes: String(qStatus.config.episodes),
        alpha: String(qStatus.config.alpha),
        gamma: String(qStatus.config.gamma),
        epsilon: String(qStatus.config.epsilon),
      });
    }
  }, [isOpen, qStatus?.config]);

  const handleTrain = () => {
    const safe = Object.fromEntries(RL_FIELDS.map((f) => [f.key, clamp(parseFloat(draft[f.key]), f.min, f.max)]));
    setDraft(Object.fromEntries(Object.entries(safe).map(([k, v]) => [k, String(v)])));
    onTrain({ ...safe, seed: DEFAULT_SEED });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      icon={IconSettings}
      title="Kalibrasi Parameter & Pelatihan Q-Learning"
      subtitle="Konfigurasi fungsi biaya penugasan dan kebijakan agen Reinforcement Learning"
      maxWidth="max-w-2xl"
    >
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300">Parameter Biaya &amp; Bobot Hybrid</h3>
            <p className="text-[11px] text-slate-500">Mengatur keseimbangan antara pemerataan beban dan variasi jenis tiket.</p>
          </div>
          <button
            onClick={() => updateParams(DEFAULT_PARAMS)}
            className="flex items-center gap-1 rounded-lg border border-slate-700 bg-slate-800/70 px-2.5 py-1 text-[11px] font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
          >
            <IconRestore size={13} stroke={1.75} /> Reset default
          </button>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-200">
              <span className="font-medium">Penalti monoton (α)</span>
              <b className="tabular-nums text-indigo-300">{params.monotonyPenaltyAlpha} pt</b>
            </span>
            <input
              type="range"
              min={0}
              max={100}
              step={5}
              value={params.monotonyPenaltyAlpha}
              onChange={(e) => updateParams({ monotonyPenaltyAlpha: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Tambahan biaya setiap kali staf menerima tier tiket yang sama berulang.
            </span>
          </label>

          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-200">
              <span className="font-medium">Batas kapasitas (C_max)</span>
              <b className="tabular-nums text-indigo-300">{params.maxCapacity} pt</b>
            </span>
            <input
              type="range"
              min={150}
              max={400}
              step={10}
              value={params.maxCapacity}
              onChange={(e) => updateParams({ maxCapacity: Number(e.target.value) })}
              className="w-full accent-indigo-500"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Ambang beban maksimum per staf sebelum penalti overload (3× selisih) aktif.
            </span>
          </label>

          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-200">
              <span className="font-medium">Bobot Heuristik A* (w₁)</span>
              <b className="tabular-nums text-emerald-300">{params.hybridWeightHeuristic}</b>
            </span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={params.hybridWeightHeuristic}
              onChange={(e) => updateParams({ hybridWeightHeuristic: Number(e.target.value) })}
              className="w-full accent-emerald-500"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Semakin besar w₁, Hybrid semakin ketat menekan selisih beban antarstaf.
            </span>
          </label>

          <label className="rounded-xl border border-slate-800 bg-slate-950/70 p-3 text-xs">
            <span className="mb-1 flex justify-between text-slate-200">
              <span className="font-medium">Bobot Kebijakan RL (w₂)</span>
              <b className="tabular-nums text-amber-300">{params.hybridWeightQL}</b>
            </span>
            <input
              type="range"
              min={0}
              max={1.5}
              step={0.05}
              value={params.hybridWeightQL}
              onChange={(e) => updateParams({ hybridWeightQL: Number(e.target.value) })}
              className="w-full accent-amber-500"
            />
            <span className="mt-1 block text-[10px] text-slate-500">
              Semakin besar w₂, Hybrid semakin memprioritaskan variasi tier tiket dari 1,6·ΔQ.
            </span>
          </label>
        </div>
      </section>

      <section className="space-y-3 border-t border-slate-800 pt-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-300">
              <IconBrain size={15} stroke={1.75} /> Agen Q-Learning Tabular
            </h3>
            <p className="text-[11px] text-slate-500">
              Ruang keadaan: 3 Tier (L/M/H) × 3 Beban Relatif (LOW/MID/HIGH) × 2 Riwayat (NEW/DUP).
            </p>
          </div>
          <div className="flex items-center gap-1.5 text-[11px] tabular-nums">
            <span className="rounded border border-slate-700 bg-slate-800 px-2 py-0.5 text-slate-300">
              State {qStatus.states}/{qStatus.totalStates ?? 18}
            </span>
            <span className="rounded bg-emerald-500/15 px-2 py-0.5 font-medium text-emerald-300">
              {qStatus.episodes} ep · Seed {DEFAULT_SEED}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4 text-xs">
          {RL_FIELDS.map((f) => (
            <label key={f.key} className="rounded-lg border border-slate-800 bg-slate-950/70 p-2.5">
              <span className="block font-medium text-slate-200">{f.label}</span>
              <span className="mb-1.5 block text-[10px] text-slate-500">{f.hint}</span>
              <input
                type="number"
                min={f.min}
                max={f.max}
                step={f.step}
                value={draft[f.key]}
                onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
                className="w-full rounded-md border border-slate-700 bg-slate-800 px-2 py-1 tabular-nums text-white"
              />
            </label>
          ))}
        </div>

        <button
          onClick={handleTrain}
          className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-amber-600 py-2 text-xs font-bold text-white transition hover:bg-amber-500"
        >
          <IconPlayerPlay size={15} stroke={1.75} /> Latih Ulang Kebijakan Q-Learning
        </button>

        <RewardChart history={trainingHistory} />
      </section>
    </Modal>
  );
}