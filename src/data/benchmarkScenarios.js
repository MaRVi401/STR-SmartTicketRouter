import { TICKET_TIERS } from './ticketTiers';

// Deterministic PRNG (Mulberry32) untuk menjaga validitas eksperimen BAB IV
export function createSeededRandom(seed = 2305001) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const BENCHMARK_SCENARIOS = [
  {
    id: 'duet-anti-cherrypick',
    name: '1. Skenario Duet (K = 2 Staf)',
    description: '20 tiket campuran Tipe 1–10 untuk menguji pencegahan cherry-picking pada 2 staf aktif.',
    initialStaffCount: 2,
    ticketCount: 20,
    distribution: 'balanced',
    dynamicEvents: [],
  },
  {
    id: 'full-team-burst',
    name: '2. Tim Penuh Burst Traffic (K = 10 Staf)',
    description: '60 tiket masuk beruntun pada 10 staf aktif untuk menguji skalabilitas komputasi.',
    initialStaffCount: 10,
    ticketCount: 60,
    distribution: 'balanced',
    dynamicEvents: [],
  },
  {
    id: 'dynamic-workforce',
    name: '3. Fluktuasi Staf Dinamis (K: 2 → 6 → 3)',
    description: 'Jumlah staf bertambah di tiket ke-10 (jadi 6 staf) dan berkurang di tiket ke-25 (jadi 3 staf).',
    initialStaffCount: 2,
    ticketCount: 35,
    distribution: 'balanced',
    dynamicEvents: [
      { atTicketIndex: 10, targetStaffCount: 6, label: '4 Staf Tambahan Login' },
      { atTicketIndex: 25, targetStaffCount: 3, label: '3 Staf Shift Selesai (Offline)' },
    ],
  },
  {
    id: 'heavy-skewed',
    name: '4. Dominasi Tiket Rumit (Heavy-Skewed)',
    description: '30 tiket dengan dominasi tingkat kerumitan Tinggi–Ekstrem (T-07 s.d. T-10) pada 5 staf.',
    initialStaffCount: 5,
    ticketCount: 30,
    distribution: 'heavy',
    dynamicEvents: [],
  },
];

export function generateTicketStream(count = 20, distribution = 'balanced', seed = 2305001) {
  const rng = createSeededRandom(seed);
  const tickets = [];

  for (let i = 0; i < count; i++) {
    let tierIndex;
    const r = rng();

    if (distribution === 'heavy') {
      // 70% probabilitas tiket T-07 s.d. T-10
      tierIndex = r < 0.7 ? 6 + Math.floor(rng() * 4) : Math.floor(rng() * 6);
    } else if (distribution === 'light') {
      // 70% probabilitas tiket T-01 s.d. T-04
      tierIndex = r < 0.7 ? Math.floor(rng() * 4) : 4 + Math.floor(rng() * 6);
    } else {
      // Distribusi merata T-01 s.d. T-10
      tierIndex = Math.floor(rng() * TICKET_TIERS.length);
    }

    const tier = TICKET_TIERS[tierIndex];
    const isUrgent = rng() < 0.2; // 20% tiket prioritas mendesak
    const urgencyMultiplier = isUrgent ? 1.25 : 1.0;

    tickets.push({
      ticketId: `TCK-${String(i + 1).padStart(3, '0')}`,
      tierId: tier.id,
      level: tier.level,
      tierName: tier.name,
      category: tier.category,
      baseWeight: tier.baseWeight,
      effectiveWeight: Math.round(tier.baseWeight * urgencyMultiplier),
      isUrgent,
      estMinutes: tier.estMinutes,
      color: tier.color,
      badge: tier.badge,
    });
  }

  return tickets;
}