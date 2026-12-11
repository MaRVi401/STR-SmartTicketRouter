import { TICKET_TIERS, createTicket } from './ticketTiers';

export const DEFAULT_SEED = 2305001;

// PRNG deterministik (Mulberry32) agar hasil eksperimen BAB IV dapat direproduksi
export function createSeededRandom(seed = DEFAULT_SEED) {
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
    description: '20 tiket campuran T-01 s.d. T-10 untuk menguji pencegahan pilih-pilih tiket (cherry-picking) pada 2 staf aktif.',
    initialStaffCount: 2,
    ticketCount: 20,
    distribution: 'balanced',
    dynamicEvents: [],
  },
  {
    id: 'full-team-burst',
    name: '2. Tim Penuh Lonjakan Tiket (K = 10 Staf)',
    description: '60 tiket masuk beruntun pada 10 staf aktif untuk menguji keadilan dan kecepatan komputasi.',
    initialStaffCount: 10,
    ticketCount: 60,
    distribution: 'balanced',
    dynamicEvents: [],
  },
  {
    id: 'dynamic-workforce',
    name: '3. Fluktuasi Staf Dinamis (K: 2 → 6 → 3)',
    description:
      'Staf bertambah menjadi 6 pada tiket ke-10, lalu berkurang menjadi 3 pada tiket ke-25. Tiket milik staf yang keluar dikembalikan ke antrean dan dibagi ulang.',
    initialStaffCount: 2,
    ticketCount: 35,
    distribution: 'balanced',
    dynamicEvents: [
      { atTicketIndex: 10, targetStaffCount: 6, label: '4 staf tambahan masuk' },
      { atTicketIndex: 25, targetStaffCount: 3, label: '3 staf selesai shift' },
    ],
  },
  {
    id: 'heavy-skewed',
    name: '4. Dominasi Tiket Rumit (Heavy-Skewed)',
    description: '30 tiket dengan dominasi tingkat kesulitan tinggi–ekstrem (T-07 s.d. T-10) pada 5 staf.',
    initialStaffCount: 5,
    ticketCount: 30,
    distribution: 'heavy',
    dynamicEvents: [],
  },
];

export function generateTicketStream(count = 20, distribution = 'balanced', seed = DEFAULT_SEED) {
  const rng = createSeededRandom(seed);
  const tickets = [];

  for (let i = 0; i < count; i++) {
    let tierIndex;
    const r = rng();

    if (distribution === 'heavy') {
      tierIndex = r < 0.7 ? 6 + Math.floor(rng() * 4) : Math.floor(rng() * 6); // 70% T-07..T-10
    } else if (distribution === 'light') {
      tierIndex = r < 0.7 ? Math.floor(rng() * 4) : 4 + Math.floor(rng() * 6); // 70% T-01..T-04
    } else {
      tierIndex = Math.floor(rng() * TICKET_TIERS.length); // merata T-01..T-10
    }

    const isUrgent = rng() < 0.2; // 20% tiket mendesak
    tickets.push(createTicket(TICKET_TIERS[tierIndex], { ticketId: `TCK-${String(i + 1).padStart(3, '0')}`, isUrgent }));
  }

  return tickets;
}