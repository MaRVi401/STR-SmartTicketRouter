export const SERVICE_TYPES = {
  APP_NEW: {
    code: 'APP_NEW',
    name: 'Pembuatan Aplikasi Baru',
    tier: 'Heavy',
    baseWeight: 120,
    color: '#ef4444', // Merah
  },
  APP_DEV: {
    code: 'APP_DEV',
    name: 'Pengembangan Fitur App',
    tier: 'Medium-High',
    baseWeight: 75,
    color: '#f97316', // Oranye
  },
  SUBDOMAIN: {
    code: 'SUBDOMAIN',
    name: 'Subdomain & Hosting',
    tier: 'Medium',
    baseWeight: 30,
    color: '#eab308', // Kuning
  },
  COMPLAINT: {
    code: 'COMPLAINT',
    name: 'Pengaduan Elektronik',
    tier: 'Light',
    baseWeight: 15,
    color: '#3b82f6', // Biru
  },
  EMAIL_GOV: {
    code: 'EMAIL_GOV',
    name: 'Layanan Email Gov',
    tier: 'Light',
    baseWeight: 10,
    color: '#10b981', // Hijau
  },
};

export const INITIAL_OPERATORS = [
  { id: 'OP-1', name: 'Staf Andi (Fullstack)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'APP_NEW' },
  { id: 'OP-2', name: 'Staf Budi (Backend)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'APP_DEV' },
  { id: 'OP-3', name: 'Staf Citra (Infra/DNS)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'SUBDOMAIN' },
  { id: 'OP-4', name: 'Staf Dedi (SysAdmin)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'EMAIL_GOV' },
  { id: 'OP-5', name: 'Staf Eka (Helpdesk)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'COMPLAINT' },
  { id: 'OP-6', name: 'Staf Fajar (Support)', maxCapacity: 300, activeLoad: 0, online: true, tickets: [], specialty: 'SUBDOMAIN' },
];

// Pseudo-random generator berbasis seed agar eksperimen antar algoritma adil
function seededRandom(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return function () {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function generateScenarioTickets(scenarioType = 'NORMAL', seed = 42) {
  const rand = seededRandom(seed);
  const keys = Object.keys(SERVICE_TYPES);
  let count = 20;

  if (scenarioType === 'BURST') count = 50;
  if (scenarioType === 'FAILOVER') count = 30;
  if (scenarioType === 'DAILY_PEAK') count = 40;

  const tickets = [];
  for (let i = 1; i <= count; i++) {
    let typeKey;
    const r = rand();

    if (scenarioType === 'BURST') {
      // Dominasi tiket berat (50% APP_NEW / APP_DEV)
      if (r < 0.35) typeKey = 'APP_NEW';
      else if (r < 0.60) typeKey = 'APP_DEV';
      else if (r < 0.80) typeKey = 'SUBDOMAIN';
      else typeKey = 'EMAIL_GOV';
    } else if (scenarioType === 'DAILY_PEAK') {
      // Pagi ringan, pertengahan berat, sore sedang
      if (i < count * 0.3) typeKey = r < 0.7 ? 'EMAIL_GOV' : 'COMPLAINT';
      else if (i < count * 0.75) typeKey = r < 0.6 ? 'APP_NEW' : 'APP_DEV';
      else typeKey = 'SUBDOMAIN';
    } else {
      typeKey = keys[Math.floor(r * keys.length)];
    }

    const service = SERVICE_TYPES[typeKey];
    const isUrgent = rand() < 0.2; // 20% tiket prioritas Kadis

    tickets.push({
      id: `TKT-${String(i).padStart(3, '0')}`,
      serviceCode: service.code,
      serviceName: service.name,
      tier: service.tier,
      baseWeight: service.baseWeight,
      priorityMultiplier: isUrgent ? 1.5 : 1.0,
      isUrgent,
      color: service.color,
    });
  }
  return tickets;
}