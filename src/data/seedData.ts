import type {
  AppNotification,
  DiagnosisCatalogItem,
  DiagnosisHistoryEntry,
  LaptopSpec,
  MaintenanceTask,
  QuizAnswers,
  ServiceLog,
  UserDevice,
  UserProfile,
} from '../types/lapify';

export const SEED_LAPTOPS: LaptopSpec[] = [
  {
    id: 'asus-zenbook-14-oled',
    brand: 'ASUS',
    model: 'ASUS Zenbook 14 OLED',
    category: 'Coding',
    tags: ['Coding', 'Kuliah', 'Desain'],
    processor: 'AMD Ryzen 7 8840HS',
    ramGb: 16,
    storageGb: 512,
    gpu: 'AMD Radeon 780M',
    display: '14" 3K OLED 120Hz 100% DCI-P3',
    batteryWh: 75,
    weightKg: 1.2,
    compactSpecs: 'Ryzen 7 • 16GB • 512GB',
    priceIdr: 14499000,
    baseMatchScore: 96,
    accentVariant: 'blue',
    highlights: [
      'Layar OLED 120Hz tajam',
      'Bobot super ringan 1.2 kg',
      'Baterai 75Wh tahan seharian',
    ],
    description:
      'Ultrabook ramping dengan layar OLED akurat dan performa tinggi untuk compile kode, multitasking berat, hingga UI/UX.',
  },
  {
    id: 'lenovo-yoga-slim-7',
    brand: 'LENOVO',
    model: 'Lenovo Yoga Slim 7',
    category: 'Coding',
    tags: ['Coding', 'Kuliah', 'Desain'],
    processor: 'Intel Core Ultra 5 125H',
    ramGb: 16,
    storageGb: 1024,
    gpu: 'Intel Arc Graphics',
    display: '14" WUXGA OLED 100% DCI-P3',
    batteryWh: 65,
    weightKg: 1.39,
    compactSpecs: 'Core Ultra 5 • 16GB • 1TB',
    priceIdr: 15299000,
    baseMatchScore: 92,
    accentVariant: 'purple',
    highlights: [
      'SSD lega 1TB PCIe Gen 4',
      'Keyboard ergonomis nyaman',
      'NPU AI efisien daya',
    ],
    description:
      'Keseimbangan ideal antara kapasitas SSD besar 1TB, kualitas keyboard khas Lenovo, dan efisiensi prosesor Intel Core Ultra.',
  },
  {
    id: 'macbook-air-m3-13',
    brand: 'APPLE',
    model: 'MacBook Air 13" M3',
    category: 'Coding',
    tags: ['Coding', 'Desain', 'Kuliah'],
    processor: 'Apple M3 8-Core',
    ramGb: 16,
    storageGb: 512,
    gpu: 'Apple 10-Core GPU',
    display: '13.6" Liquid Retina IPS',
    batteryWh: 53,
    weightKg: 1.24,
    compactSpecs: 'Apple M3 • 16GB • 512GB',
    priceIdr: 18999000,
    baseMatchScore: 94,
    accentVariant: 'blue',
    highlights: [
      'Hening tanpa kipas',
      'Daya tahan baterai hingga 18 jam',
      'Build quality aluminium unibody',
    ],
    description:
      'Pilihan favorit developer mobile & web dengan efisiensi baterai luar biasa serta performa single-core sangat kencang.',
  },
  {
    id: 'lenovo-legion-slim-5',
    brand: 'LENOVO',
    model: 'Lenovo Legion Slim 5',
    category: 'Gaming',
    tags: ['Gaming', 'Desain', 'Coding'],
    processor: 'AMD Ryzen 7 8845HS',
    ramGb: 16,
    storageGb: 1024,
    gpu: 'NVIDIA RTX 4060 8GB',
    display: '16" WQXGA 165Hz 100% sRGB',
    batteryWh: 80,
    weightKg: 2.3,
    compactSpecs: 'Ryzen 7 • RTX 4060 • 1TB',
    priceIdr: 21499000,
    baseMatchScore: 95,
    accentVariant: 'purple',
    highlights: [
      'RTX 4060 TGP penuh 140W',
      'Sistem pendingin ColdFront',
      'Layar 165Hz akurasi tinggi',
    ],
    description:
      'Laptop gaming & kreator serba bisa dengan sistem termal solid dan GPU RTX 4060 untuk gaming AAA maupun rendering 3D.',
  },
  {
    id: 'asus-rog-zephyrus-g14',
    brand: 'ASUS',
    model: 'ASUS ROG Zephyrus G14',
    category: 'Desain',
    tags: ['Desain', 'Gaming', 'Coding'],
    processor: 'AMD Ryzen 9 8945HS',
    ramGb: 32,
    storageGb: 1024,
    gpu: 'NVIDIA RTX 4060 8GB',
    display: '14" 3K ROG Nebula OLED 120Hz',
    batteryWh: 73,
    weightKg: 1.5,
    compactSpecs: 'Ryzen 9 • 32GB • RTX 4060',
    priceIdr: 26999000,
    baseMatchScore: 93,
    accentVariant: 'emerald',
    highlights: [
      'RAM 32GB siap render 4K',
      'Layar Nebula OLED kalibrasi Pantone',
      'Sasis CNC aluminium ringkas',
    ],
    description:
      'Workstation kreatif dan gaming premium paling ringkas di kelas 14 inci untuk video editing, Blender, dan AI lokal.',
  },
  {
    id: 'acer-swift-go-14',
    brand: 'ACER',
    model: 'Acer Swift Go 14 AI',
    category: 'Kuliah',
    tags: ['Kuliah', 'Coding'],
    processor: 'Intel Core Ultra 5 125H',
    ramGb: 16,
    storageGb: 512,
    gpu: 'Intel Arc Graphics',
    display: '14" 2.8K OLED 90Hz',
    batteryWh: 65,
    weightKg: 1.32,
    compactSpecs: 'Core Ultra 5 • 16GB • 512GB',
    priceIdr: 12499000,
    baseMatchScore: 91,
    accentVariant: 'blue',
    highlights: [
      'Harga terbaik untuk layar OLED',
      'Port lengkap + Thunderbolt 4',
      'Kamera QHD 1440p untuk kelas online',
    ],
    description:
      'Laptop mahasiswa & pekerja remote dengan value terbaik di kelas Rp12 jutaan, sudah dibekali layar OLED tajam.',
  },
  {
    id: 'hp-victus-16-rtx4050',
    brand: 'HP',
    model: 'HP Victus 16 Gaming',
    category: 'Gaming',
    tags: ['Gaming', 'Desain'],
    processor: 'Intel Core i5-14450HX',
    ramGb: 16,
    storageGb: 512,
    gpu: 'NVIDIA RTX 4050 6GB',
    display: '16.1" FHD IPS 144Hz',
    batteryWh: 70,
    weightKg: 2.33,
    compactSpecs: 'i5-14450HX • RTX 4050 • 512GB',
    priceIdr: 15799000,
    baseMatchScore: 89,
    accentVariant: 'amber',
    highlights: [
      'Desain kalem cocok ke kampus',
      'Slot RAM & SSD dual upgradeable',
      'Layar lega 16.1 inci 144Hz',
    ],
    description:
      'Laptop gaming bertenaga dengan harga terjangkau dan tampilan minimalis yang tetap pantas dibawa ke ruang kuliah.',
  },
  {
    id: 'axioo-hype-5-amd',
    brand: 'AXIOO',
    model: 'Axioo Hype 5 AMD X6',
    category: 'Kuliah',
    tags: ['Kuliah', 'Coding'],
    processor: 'AMD Ryzen 5 6600H',
    ramGb: 16,
    storageGb: 512,
    gpu: 'AMD Radeon 660M',
    display: '14" FHD+ IPS 16:10',
    batteryWh: 58,
    weightKg: 1.38,
    compactSpecs: 'Ryzen 5 • 16GB • 512GB',
    priceIdr: 7499000,
    baseMatchScore: 88,
    accentVariant: 'emerald',
    highlights: [
      'Budget ramah mahasiswa',
      'RAM DDR5 dual-channel upgradeable',
      'Engsel 180 derajat praktis',
    ],
    description:
      'Pilihan hemat terbaik di bawah Rp8 juta dengan prosesor seri H kencang dan RAM 16GB bawaan untuk tugas & coding pemula.',
  },
];

export const SEED_DIAGNOSIS_CATALOG: DiagnosisCatalogItem[] = [
  {
    id: 'diag-panas',
    symptomKey: 'Cepat Panas',
    iconName: 'thermometer',
    serviceTitle: 'Deep Cleaning & Repaste',
    serviceSubtitle: 'Termasuk pembersihan menyeluruh',
    minCostIdr: 150000,
    maxCostIdr: 300000,
    accentColor: 'cyan',
    possibleCause:
      'Debu menumpuk di heatsink dan thermal paste CPU/GPU sudah mengering.',
    quickAction:
      'Gunakan laptop di permukaan datar keras & jadwalkan repaste tiap 12 bulan.',
    sortOrder: 1,
  },
  {
    id: 'diag-baterai',
    symptomKey: 'Baterai Boros',
    iconName: 'battery',
    serviceTitle: 'Ganti Baterai Original',
    serviceSubtitle: 'Termasuk pemasangan & garansi',
    minCostIdr: 550000,
    maxCostIdr: 950000,
    accentColor: 'green',
    possibleCause:
      'Battery wear level tinggi (>25%) atau aplikasi latar belakang menguras daya.',
    quickAction:
      'Aktifkan mode penghemat daya, cek health baterai, & batasi charge maksimal 80%.',
    sortOrder: 2,
  },
  {
    id: 'diag-kipas',
    symptomKey: 'Kipas Berisik',
    iconName: 'fan',
    serviceTitle: 'Servis & Ganti Fan Bearing',
    serviceSubtitle: 'Pembersihan bilah kipas & pelumasan',
    minCostIdr: 200000,
    maxCostIdr: 450000,
    accentColor: 'cyan',
    possibleCause:
      'Bearing kipas aus, bilah kotor tidak seimbang, atau kurva kipas agresif akibat suhu tinggi.',
    quickAction:
      'Bersihkan ventilasi udara dengan kuas halus dan periksa putaran kipas.',
    sortOrder: 3,
  },
  {
    id: 'diag-booting',
    symptomKey: 'Booting Lambat',
    iconName: 'hourglass',
    serviceTitle: 'Upgrade SSD NVMe & Optimasi OS',
    serviceSubtitle: 'Migrasi sistem tanpa hapus data',
    minCostIdr: 350000,
    maxCostIdr: 850000,
    accentColor: 'amber',
    possibleCause:
      'Kesehatan SSD/HDD menurun, kapasitas hampir penuh (<10% sisa), atau startup app menumpuk.',
    quickAction:
      'Sisakan minimal 15% ruang kosong SSD dan matikan aplikasi startup yang tidak perlu.',
    sortOrder: 4,
  },
  {
    id: 'diag-layar',
    symptomKey: 'Layar Bermasalah',
    iconName: 'monitor',
    serviceTitle: 'Servis Flex Cable / Panel LCD',
    serviceSubtitle: 'Pengecekan konektor eDP & panel',
    minCostIdr: 250000,
    maxCostIdr: 1650000,
    accentColor: 'amber',
    possibleCause:
      'Kabel fleksibel engsel longgar atau kerusakan panel akibat tekanan pada tutup layar.',
    quickAction:
      'Sambungkan ke monitor eksternal untuk memastikan sumber masalah di panel atau GPU.',
    sortOrder: 5,
  },
  {
    id: 'diag-keyboard',
    symptomKey: 'Keyboard Error',
    iconName: 'keyboard',
    serviceTitle: 'Pembersihan / Ganti Keyboard',
    serviceSubtitle: 'Pengujian matriks tombol & ganti modul',
    minCostIdr: 250000,
    maxCostIdr: 650000,
    accentColor: 'cyan',
    possibleCause:
      'Debu di bawah switch, oksidasi akibat kelembapan, atau kabel ribbon kendor.',
    quickAction:
      'Segera bersihkan sela tombol dengan blower kering dan hindari uap lembap.',
    sortOrder: 6,
  },
];

export interface ProfileSeedOverrides {
  authUserId?: string | null;
  fullName?: string;
  email?: string;
}

export const createInitialProfile = (
  clientId: string,
  overrides?: ProfileSeedOverrides,
): UserProfile => ({
  clientId,
  authUserId: overrides?.authUserId ?? null,
  fullName:
    overrides?.fullName?.trim() ||
    (overrides ? 'Pengguna Spective' : 'Reyhan Aditya'),
  email: overrides?.email?.trim() || (overrides ? '' : 'reyhan@spective.id'),
  themeMode: 'dark',
  preferredCategory: 'Coding',
  budgetTier: '10-15jt',
  priority: 'portability',
  screenPref: 'compact',
  hapticsEnabled: true,
  remindersEnabled: true,
  updatedAt: new Date().toISOString(),
});

export const SEED_DEVICES: UserDevice[] = [
  {
    id: 'device-legion-5-pro',
    brand: 'LENOVO',
    model: 'Lenovo Legion 5 Pro',
    registeredSince: 'Jan 2026',
    warrantyMonthsLeft: 8,
    batteryHealth: 91,
    lastServiceLabel: '3 Bln Lalu',
    processor: 'AMD Ryzen 7 7745HX',
    ramLabel: '32GB DDR5',
    storageLabel: '1TB NVMe SSD',
    serialNumber: 'PF4L-9821-ID',
    isActive: true,
  },
];

export const SEED_MAINTENANCE_TASKS: MaintenanceTask[] = [
  {
    id: 'task-clean-fan',
    deviceId: 'device-legion-5-pro',
    title: 'Bersihkan Debu Kipas',
    subtitle: 'Jatuh tempo 4 hari lagi',
    statusBadge: 'Segera',
    completed: false,
    completedAt: null,
    intervalMonths: 3,
  },
  {
    id: 'task-repaste',
    deviceId: 'device-legion-5-pro',
    title: 'Ganti Thermal Paste',
    subtitle: 'Jadwal berikutnya: 8 bulan lagi',
    statusBadge: null,
    completed: false,
    completedAt: null,
    intervalMonths: 12,
  },
  {
    id: 'task-battery-cal',
    deviceId: 'device-legion-5-pro',
    title: 'Kalibrasi Baterai',
    subtitle: 'Selesai 12 Nov 2026',
    statusBadge: null,
    completed: true,
    completedAt: '2026-11-12T08:00:00.000Z',
    intervalMonths: 6,
  },
];

export const SEED_SERVICE_LOGS: ServiceLog[] = [
  {
    id: 'log-ram-ddr5',
    deviceId: 'device-legion-5-pro',
    title: 'Upgrade RAM 16GB DDR5',
    provider: 'Lenovo Service Center',
    costIdr: 750000,
    serviceDate: '2026-11-12',
    notes: 'Penambahan modul 16GB DDR5 5600MHz dual-channel.',
  },
];

export const SEED_DIAGNOSIS_HISTORY: DiagnosisHistoryEntry[] = [];

export const SEED_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-fan-due',
    title: 'Jadwal Bersihkan Kipas Mendekat',
    message:
      'Lenovo Legion 5 Pro jatuh tempo pembersihan debu kipas dalam 4 hari lagi.',
    timeLabel: '2 jam lalu',
    isRead: false,
    kind: 'warning',
  },
  {
    id: 'notif-match-ready',
    title: '2 Laptop Baru Cocok Untukmu',
    message:
      'ASUS Zenbook 14 OLED (96% Cocok) dan Lenovo Yoga Slim 7 sesuai filter Coding.',
    timeLabel: 'Hari ini',
    isRead: false,
    kind: 'info',
  },
];

export const INITIAL_COMPARED_IDS = [
  'asus-zenbook-14-oled',
  'lenovo-yoga-slim-7',
];

export const INITIAL_BOOKMARKED_IDS = ['asus-zenbook-14-oled'];

export function createScopedSeedWorkspace(clientId: string): {
  devices: UserDevice[];
  tasks: MaintenanceTask[];
  serviceLogs: ServiceLog[];
  notifications: AppNotification[];
} {
  const prefix = clientId.replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 12);
  const scopeId = (id: string) => (prefix ? `${prefix}-${id}` : id);

  const devices = SEED_DEVICES.map((device) => ({
    ...device,
    id: scopeId(device.id),
  }));

  const tasks = SEED_MAINTENANCE_TASKS.map((task) => ({
    ...task,
    id: scopeId(task.id),
    deviceId: scopeId(task.deviceId),
  }));

  const serviceLogs = SEED_SERVICE_LOGS.map((log) => ({
    ...log,
    id: scopeId(log.id),
    deviceId: scopeId(log.deviceId),
  }));

  const notifications = SEED_NOTIFICATIONS.map((notif) => ({
    ...notif,
    id: scopeId(notif.id),
  }));

  return { devices, tasks, serviceLogs, notifications };
}

export function formatRupiah(amount: number): string {
  const rounded = Math.round(amount);
  const formatted = rounded
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `Rp${formatted}`;
}

const SHORT_MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MEI',
  'JUN',
  'JUL',
  'AGU',
  'SEP',
  'OKT',
  'NOV',
  'DES',
];

export function formatDateParts(isoDate: string): {
  day: string;
  month: string;
} {
  const parts = isoDate.split('-');
  if (parts.length === 3) {
    const monthIndex = Number(parts[1]) - 1;
    const day = String(Number(parts[2])).padStart(2, '0');
    return {
      day: day === 'NaN' ? '01' : day,
      month: SHORT_MONTHS[monthIndex] ?? 'JAN',
    };
  }
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return { day: '12', month: 'NOV' };
  }
  return {
    day: String(date.getDate()).padStart(2, '0'),
    month: SHORT_MONTHS[date.getMonth()] ?? 'NOV',
  };
}

export function calculateQuizMatchScore(
  laptop: LaptopSpec,
  answers: QuizAnswers,
): number {
  let score = 68;

  if (laptop.category === answers.category) {
    score += 18;
  } else if (laptop.tags.includes(answers.category)) {
    score += 11;
  }

  const price = laptop.priceIdr;
  const inBudget =
    (answers.budgetTier === 'under-10' && price <= 10500000) ||
    (answers.budgetTier === '10-15jt' &&
      price >= 9500000 &&
      price <= 16000000) ||
    (answers.budgetTier === '15-22jt' &&
      price >= 14500000 &&
      price <= 23000000) ||
    (answers.budgetTier === 'over-22' && price >= 20000000);

  if (inBudget) {
    score += 10;
  } else if (
    (answers.budgetTier === 'under-10' && price <= 13000000) ||
    (answers.budgetTier === '10-15jt' && price <= 19000000)
  ) {
    score += 4;
  }

  if (answers.priority === 'portability' && laptop.weightKg <= 1.45) {
    score += 4;
  } else if (
    answers.priority === 'performance' &&
    (laptop.gpu.includes('RTX') || laptop.ramGb >= 16)
  ) {
    score += 4;
  } else if (
    answers.priority === 'display' &&
    laptop.display.toLowerCase().includes('oled')
  ) {
    score += 4;
  } else if (answers.priority === 'value' && price <= 15500000) {
    score += 4;
  }

  const isLarge = laptop.display.startsWith('16');
  if (
    answers.screenPref === 'any' ||
    (answers.screenPref === 'compact' && !isLarge) ||
    (answers.screenPref === 'large' && isLarge)
  ) {
    score += 2;
  }

  return Math.min(99, Math.max(72, score));
}
