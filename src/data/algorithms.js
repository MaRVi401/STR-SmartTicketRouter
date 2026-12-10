export const ALGOS = [
  {
    id: 'dijkstra',
    label: 'Dijkstra',
    desc: 'Memilih staf dengan biaya kumulatif terkecil, tanpa heuristik.',
    formula: 'g(n) = L + W + P_monoton + P_overload + P_ekstrem',
    bar: 'bg-slate-400',
    text: 'text-slate-300',
  },
  {
    id: 'astar',
    label: 'A*',
    desc: 'Biaya g(n) ditambah heuristik h(n): seberapa jauh beban staf melampaui rata-rata ideal tim.',
    formula: 'f(n) = g(n) + h(n),  h = 1,35 × max(0, L_proyeksi − L_ideal)',
    bar: 'bg-sky-500',
    text: 'text-sky-300',
  },
  {
    id: 'qlearning',
    label: 'Q-Learning',
    desc: 'Memilih staf dengan nilai Q tertinggi dari Q-Table hasil pelatihan.',
    formula: 'skor = −Q(s, a)',
    bar: 'bg-amber-500',
    text: 'text-amber-300',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    desc: 'A* yang diarahkan oleh kebijakan Q-Learning; bobot w1 dan w2 dapat diatur.',
    formula: 'f = g(n) + w1·h(n) − w2·Q(s, a)',
    bar: 'bg-indigo-500',
    text: 'text-indigo-300',
  },
];

export const METRICS = [
  { key: 'stdDevLoad', label: 'Std Dev Beban (σ)', hint: 'Lebih kecil = lebih merata', better: 'min' },
  { key: 'jainsFairness', label: "Jain's Fairness (J)", hint: 'Mendekati 1 = adil', better: 'max' },
  { key: 'diversityEntropy', label: 'Diversitas (H′)', hint: 'Lebih besar = tidak monoton', better: 'max' },
  { key: 'executionTimeMs', label: 'Waktu total (ms)', hint: 'Median 15× eksekusi satu skenario; lebih kecil = lebih cepat', better: 'min' },
];