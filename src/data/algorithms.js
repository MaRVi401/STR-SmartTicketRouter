export const ALGOS = [
  {
    id: 'dijkstra',
    label: 'Dijkstra',
    desc: 'Memilih staf dengan total biaya penugasan g(n) terendah secara deterministik tanpa prediksi beban tim.',
    formula: 'f(n) = g(n) = L_proyeksi + Penalti_Monoton + Penalti_Overload',
    bar: 'bg-sky-500',
    text: 'text-sky-400',
  },
  {
    id: 'astar',
    label: 'A*',
    desc: 'Biaya g(n) ditambah heuristik h(n): seberapa jauh beban staf melampaui rata-rata ideal tim.',
    formula: 'f(n) = g(n) + h(n),  h = 1,35 × max(0, L_proyeksi − L_ideal)',
    bar: 'bg-indigo-500',
    text: 'text-indigo-400',
  },
  {
    id: 'qlearning',
    label: 'Q-Learning',
    desc: 'Memilih staf berdasarkan nilai kebijakan Q(s, a) hasil pelatihan untuk mencegah tugas monoton.',
    formula: 'skor(s, a) = −Q(s, a) + Penalti_Overload + Penalti_Ekstrem',
    bar: 'bg-amber-500',
    text: 'text-amber-400',
  },
  {
    id: 'hybrid',
    label: 'Hybrid',
    desc: 'Menggabungkan heuristik dispersi beban A* dengan keunggulan kebijakan adaptif ΔQ dari Q-Learning.',
    formula: 'f(n) = g(n) + w1·h_dispersi(n) − w2·ΔQ(s, a)',
    bar: 'bg-emerald-500',
    text: 'text-emerald-400',
  },
];

export const METRICS = [
  { key: 'stdDevLoad', label: 'Std Dev Beban (σ)', better: 'min', hint: 'Lebih kecil = lebih merata' },
  { key: 'jainsFairness', label: "Jain's Fairness (J)", better: 'max', hint: 'Mendekati 1 = lebih adil' },
  { key: 'diversityEntropy', label: 'Diversitas (H′)', better: 'max', hint: 'Lebih besar = tidak monoton' },
  { key: 'executionTimeMs', label: 'Waktu total (ms)', better: 'min', hint: 'Lebih kecil = lebih cepat' },
];