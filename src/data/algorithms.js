export const ALGOS = [
  {
    id: "dijkstra",
    label: "Dijkstra",
    short: "g(n)",
    desc: "Biaya kumulatif minimum, tanpa heuristik",
    bar: "bg-slate-400",
    text: "text-slate-300",
  },
  {
    id: "astar",
    label: "A*",
    short: "g+h",
    desc: "Biaya + heuristik deviasi dari rata-rata ideal",
    bar: "bg-sky-500",
    text: "text-sky-300",
  },
  {
    id: "qlearning",
    label: "Q-Learning",
    short: "Q",
    desc: "Kebijakan hasil pelatihan (Q-Table)",
    bar: "bg-amber-500",
    text: "text-amber-300",
  },
  {
    id: "hybrid",
    label: "Hybrid",
    short: "A*+Q",
    desc: "A* dengan bobot kebijakan Q-Learning",
    bar: "bg-indigo-500",
    text: "text-indigo-300",
  },
];
export const METRICS = [
  {
    key: "stdDevLoad",
    label: "Std Dev Beban (σ)",
    hint: "Lebih kecil = lebih merata",
    better: "min",
  },
  {
    key: "jainsFairness",
    label: "Jain's Fairness (J)",
    hint: "Mendekati 1 = adil",
    better: "max",
  },
  {
    key: "diversityEntropy",
    label: "Diversitas (H′)",
    hint: "Lebih besar = tidak monoton",
    better: "max",
  },
  {
    key: "executionTimeMs",
    label: "Waktu (ms)",
    hint: "Lebih kecil = lebih cepat",
    better: "min",
  },
];
