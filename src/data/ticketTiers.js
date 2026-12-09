export const TICKET_TIERS = [
  {
    id: "T-01",
    level: 1,
    name: "Level 1 (Sangat Mudah)",
    category: "Light",
    baseWeight: 10,
    estMinutes: 15,
    color: "bg-emerald-500",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  {
    id: "T-02",
    level: 2,
    name: "Level 2 (Mudah)",
    category: "Light",
    baseWeight: 20,
    estMinutes: 30,
    color: "bg-emerald-600",
    badge: "bg-emerald-500/20 text-emerald-300 border-emerald-500/40",
  },
  {
    id: "T-03",
    level: 3,
    name: "Level 3 (Cukup Mudah)",
    category: "Light-Medium",
    baseWeight: 30,
    estMinutes: 45,
    color: "bg-teal-500",
    badge: "bg-teal-500/20 text-teal-300 border-teal-500/40",
  },
  {
    id: "T-04",
    level: 4,
    name: "Level 4 (Menengah Bawah)",
    category: "Medium",
    baseWeight: 40,
    estMinutes: 60,
    color: "bg-amber-400",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
  {
    id: "T-05",
    level: 5,
    name: "Level 5 (Menengah)",
    category: "Medium",
    baseWeight: 50,
    estMinutes: 90,
    color: "bg-amber-500",
    badge: "bg-amber-500/20 text-amber-300 border-amber-500/40",
  },
  {
    id: "T-06",
    level: 6,
    name: "Level 6 (Menengah Atas)",
    category: "Medium",
    baseWeight: 60,
    estMinutes: 120,
    color: "bg-yellow-600",
    badge: "bg-yellow-500/20 text-yellow-300 border-yellow-500/40",
  },
  {
    id: "T-07",
    level: 7,
    name: "Level 7 (Cukup Sulit)",
    category: "Medium-Heavy",
    baseWeight: 75,
    estMinutes: 180,
    color: "bg-orange-500",
    badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
  },
  {
    id: "T-08",
    level: 8,
    name: "Level 8 (Sulit)",
    category: "Heavy",
    baseWeight: 90,
    estMinutes: 240,
    color: "bg-orange-600",
    badge: "bg-orange-500/20 text-orange-300 border-orange-500/40",
  },
  {
    id: "T-09",
    level: 9,
    name: "Level 9 (Sangat Sulit)",
    category: "Heavy",
    baseWeight: 110,
    estMinutes: 360,
    color: "bg-rose-500",
    badge: "bg-rose-500/20 text-rose-300 border-rose-500/40",
  },
  {
    id: "T-10",
    level: 10,
    name: "Level 10 (Kompleks / Kritis)",
    category: "Extreme",
    baseWeight: 130,
    estMinutes: 480,
    color: "bg-red-600",
    badge: "bg-red-500/20 text-red-300 border-red-500/40",
  },
];

export const getTierById = (tierId) => {
  return TICKET_TIERS.find((t) => t.id === tierId) || TICKET_TIERS[0];
};

export const createStaffPool = (count = 4, maxCapacity = 250) => {
  const safeCount = Math.max(1, Math.min(10, count));
  return Array.from({ length: safeCount }, (_, idx) => ({
    id: `STF-${String(idx + 1).padStart(2, "0")}`,
    name: `Staf ${idx + 1}`,
    status: "ACTIVE", // 'ACTIVE' | 'OFFLINE'
    activeLoad: 0,
    maxCapacity,
    tickets: [],
  }));
};
