import { useState } from 'react';
import { IconBrain, IconPlayerPlay } from '@tabler/icons-react';
import Modal from './Modal';
import { DEFAULT_SEED } from '../data/benchmarkScenarios';

const clamp = (v, min, max) => Math.min(max, Math.max(min, Number.isFinite(v) ? v : min));

const FIELDS = [
  { key: 'episodes', label: 'Jumlah episode', help: 'Banyaknya simulasi pelatihan (10–5000)', min: 10, max: 5000, step: 50 },
  { key: 'alpha', label: 'Learning rate (α)', help: 'Seberapa cepat Q-Table diperbarui (0,01–1)', min: 0.01, max: 1, step: 0.05 },
  { key: 'gamma', label: 'Discount factor (γ)', help: 'Bobot reward di masa depan (0,1–0,99)', min: 0.1, max: 0.99, step: 0.05 },
  { key: 'epsilon', label: 'Exploration rate (ε)', help: 'Peluang memilih staf secara acak (0,05–0,8)', min: 0.05, max: 0.8, step: 0.05 },
];

const INITIAL_DRAFT = { episodes: '1500', alpha: '0.15', gamma: '0.3', epsilon: '0.3' };

function RewardChart({ history }) {
  const W = 480, H = 140, P = 12;
  const values = history.map((h) => h.avgReward);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i) => P + (history.length === 1 ? (W - 2 * P) / 2 : (i / (history.length - 1)) * (W - 2 * P));
  const y = (v) => H - P - ((v - min) / span) * (H - 2 * P);
  const points = history.map((h, i) => `${x(i).toFixed(1)},${y(h.avgReward).toFixed(1)}`).join(' ');
  const areaPoints = `${x(0).toFixed(1)},${H - P} ${points} ${x(history.length - 1).toFixed(1)},${H - P}`;

  return (
    <div>
      <div className="mb-1 flex justify-between text-[10px] tabular-nums text-slate-500"><span>maks {max}</span><span>min {min}</span></div>
      <svg viewBox={`0 0 ${W} ${H}`} className="h-36 w-full text-amber-400" role="img" aria-label="Kurva konvergensi reward">
        <defs>
          <linearGradient id="rewardFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.22" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((ratio) => (
          <line key={ratio} x1={P} y1={P + ratio * (H - 2 * P)} x2={W - P} y2={P + ratio * (H - 2 * P)} stroke="#1e293b" strokeWidth="1" />
        ))}
        <polygon points={areaPoints} fill="url(#rewardFill)" />
        <polyline points={points} fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" />
        {history.map((h, i) => (
          <circle key={h.episode} cx={x(i)} cy={y(h.avgReward)} r="3" fill="currentColor">
            <title>{`Episode ${h.episode}: reward ${h.avgReward}`}</title>
          </circle>
        ))}
      </svg>
      <div className="flex justify-between text-[10px] tabular-nums text-slate-500">
        <span>Episode {history[0].episode}</span>
        <span>Episode {history[history.length - 1].episode}</span>
      </div>
    </div>
  );
}

export default function TrainingModal({ isOpen, onClose, onTrain, trainingHistory, qStatus }) {
  const [draft, setDraft] = useState(INITIAL_DRAFT);

  const normalizeConfig = () =>
    Object.fromEntries(FIELDS.map((f) => [f.key, clamp(parseFloat(draft[f.key]), f.min, f.max)]));

  const handleBlur = (field) => {
    const clamped = clamp(parseFloat(draft[field.key]), field.min, field.max);
    setDraft((prev) => ({ ...prev, [field.key]: String(clamped) }));
  };

  const handleTrain = () => {
    const safe = normalizeConfig();
    setDraft(Object.fromEntries(Object.entries(safe).map(([k, v]) => [k, String(v)])));
    onTrain({ ...safe, seed: DEFAULT_SEED });
  };

  const previewEpisodes = clamp(parseFloat(draft.episodes), 10, 5000);
  const first = trainingHistory[0]?.avgReward;
  const last = trainingHistory[trainingHistory.length - 1]?.avgReward;

  return (
    <Modal isOpen={isOpen} onClose={onClose} icon={IconBrain} iconClass="text-amber-400" title="Pelatihan agen Q-Learning" subtitle="Staf acak 2–10 dan tiket acak T-01 s.d. T-10">
      <div className={`rounded-lg border px-3 py-2 text-xs ${qStatus.isTrained ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-slate-700 bg-slate-800/50 text-slate-300'}`}>
        {qStatus.isTrained
          ? `Q-Table terlatih: ${qStatus.episodes} episode, ${qStatus.states} state. Kebijakan ini dipakai oleh Q-Learning dan Hybrid.`
          : 'Belum dilatih: Q-Learning dan Hybrid memakai kebijakan default. Latih agen untuk hasil yang adaptif.'}
      </div>

      <div className="grid grid-cols-2 gap-4 text-xs">
        {FIELDS.map((f) => (
          <label key={f.key} className="block">
            <span className="mb-1 block text-slate-300">{f.label}</span>
            <input
              type="number" min={f.min} max={f.max} step={f.step} value={draft[f.key]}
              onChange={(e) => setDraft({ ...draft, [f.key]: e.target.value })}
              onBlur={() => handleBlur(f)}
              className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 tabular-nums text-white"
            />
            <span className="mt-1 block text-[10px] text-slate-500">{f.help}</span>
          </label>
        ))}
      </div>

      <button onClick={handleTrain} className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-600 py-2.5 text-xs font-bold text-white transition hover:bg-amber-500">
        <IconPlayerPlay size={16} stroke={1.75} />
        {qStatus.isTrained ? 'Latih ulang' : 'Mulai pelatihan'} ({previewEpisodes} episode)
      </button>

      <div className="rounded-xl border border-slate-800 bg-slate-950 p-4">
        <div className="mb-2 flex items-baseline justify-between gap-2">
          <h3 className="text-xs font-semibold text-slate-300">Konvergensi rata-rata reward per episode</h3>
          {first !== undefined && <span className="text-[11px] tabular-nums text-slate-400">{first} → <b className="text-amber-300">{last}</b></span>}
        </div>
        {trainingHistory.length === 0
          ? <p className="py-8 text-center text-xs text-slate-500">Jalankan pelatihan untuk melihat grafik. Kurva yang naik lalu mendatar menandakan kebijakan Q-Table telah konvergen.</p>
          : <RewardChart history={trainingHistory} />}
      </div>
    </Modal>
  );
}