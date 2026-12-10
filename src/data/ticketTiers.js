export const MIN_STAFF = 1;
export const MAX_STAFF = 10;
export const URGENT_MULTIPLIER = 1.25;

export const TICKET_TIERS = [
  { id: 'T-01', level: 1, name: 'Level 1 (Sangat Mudah)', baseWeight: 10, estMinutes: 15, color: 'bg-emerald-500' },
  { id: 'T-02', level: 2, name: 'Level 2 (Mudah)', baseWeight: 20, estMinutes: 30, color: 'bg-emerald-600' },
  { id: 'T-03', level: 3, name: 'Level 3 (Cukup Mudah)', baseWeight: 30, estMinutes: 45, color: 'bg-teal-500' },
  { id: 'T-04', level: 4, name: 'Level 4 (Menengah Bawah)', baseWeight: 40, estMinutes: 60, color: 'bg-amber-400' },
  { id: 'T-05', level: 5, name: 'Level 5 (Menengah)', baseWeight: 50, estMinutes: 90, color: 'bg-amber-500' },
  { id: 'T-06', level: 6, name: 'Level 6 (Menengah Atas)', baseWeight: 60, estMinutes: 120, color: 'bg-yellow-600' },
  { id: 'T-07', level: 7, name: 'Level 7 (Cukup Sulit)', baseWeight: 75, estMinutes: 180, color: 'bg-orange-500' },
  { id: 'T-08', level: 8, name: 'Level 8 (Sulit)', baseWeight: 90, estMinutes: 240, color: 'bg-orange-600' },
  { id: 'T-09', level: 9, name: 'Level 9 (Sangat Sulit)', baseWeight: 110, estMinutes: 360, color: 'bg-rose-500' },
  { id: 'T-10', level: 10, name: 'Level 10 (Kompleks / Kritis)', baseWeight: 130, estMinutes: 480, color: 'bg-red-600' },
];

/** Satu-satunya tempat objek tiket dibuat (dipakai generator, input manual, dan pelatihan). */
export function createTicket(tier, { ticketId, isUrgent = false }) {
  return {
    ticketId,
    tierId: tier.id,
    level: tier.level,
    tierName: tier.name,
    baseWeight: tier.baseWeight,
    effectiveWeight: Math.round(tier.baseWeight * (isUrgent ? URGENT_MULTIPLIER : 1)),
    isUrgent,
    estMinutes: tier.estMinutes,
    color: tier.color,
  };
}

export function createStaffPool(count = 4) {
  const safeCount = Math.max(MIN_STAFF, Math.min(MAX_STAFF, count));
  return Array.from({ length: safeCount }, (_, idx) => ({
    id: `STF-${String(idx + 1).padStart(2, '0')}`,
    name: `Staf ${idx + 1}`,
    status: 'ACTIVE', // 'ACTIVE' | 'OFFLINE'
    activeLoad: 0,
    tickets: [],
  }));
}

export function formatDuration(minutes) {
  if (minutes < 60) return `${minutes} mnt`;
  const hours = minutes / 60;
  return `${Number.isInteger(hours) ? hours : hours.toFixed(1)} jam`;
}