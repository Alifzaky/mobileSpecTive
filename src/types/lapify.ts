export type NavTab = 'Eksplorasi' | 'Laptopku' | 'Diagnosa' | 'Profil';

export type ThemePreference = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export type LaptopCategory = 'Semua' | 'Coding' | 'Gaming' | 'Desain' | 'Kuliah';

export type AccentVariant = 'blue' | 'purple' | 'emerald' | 'amber';

export type IconName =
  | 'arrow-left'
  | 'battery'
  | 'camera'
  | 'bell'
  | 'bookmark'
  | 'check'
  | 'chevron'
  | 'close'
  | 'cloud'
  | 'compass'
  | 'cpu'
  | 'database'
  | 'fan'
  | 'heart'
  | 'hourglass'
  | 'keyboard'
  | 'laptop'
  | 'logout'
  | 'monitor'
  | 'moon'
  | 'plus'
  | 'profile'
  | 'refresh'
  | 'search'
  | 'shield'
  | 'sliders'
  | 'sparkles'
  | 'stethoscope'
  | 'sun'
  | 'thermometer'
  | 'tools'
  | 'trash';

export interface LaptopSpec {
  id: string;
  brand: string;
  model: string;
  category: Exclude<LaptopCategory, 'Semua'>;
  tags: Exclude<LaptopCategory, 'Semua'>[];
  processor: string;
  ramGb: number;
  storageGb: number;
  gpu: string;
  display: string;
  batteryWh: number;
  weightKg: number;
  compactSpecs: string;
  priceIdr: number;
  baseMatchScore: number;
  accentVariant: AccentVariant;
  highlights: string[];
  description: string;
}

export interface QuizAnswers {
  category: Exclude<LaptopCategory, 'Semua'>;
  budgetTier: 'under-10' | '10-15jt' | '15-22jt' | 'over-22';
  priority: 'portability' | 'performance' | 'display' | 'value';
  screenPref: 'compact' | 'large' | 'any';
}

export interface UserProfile {
  clientId: string;
  authUserId?: string | null;
  fullName: string;
  email: string;
  themeMode: ThemePreference;
  preferredCategory: Exclude<LaptopCategory, 'Semua'>;
  budgetTier: QuizAnswers['budgetTier'];
  priority: QuizAnswers['priority'];
  screenPref: QuizAnswers['screenPref'];
  hapticsEnabled: boolean;
  remindersEnabled: boolean;
  updatedAt: string;
}

export interface UserDevice {
  id: string;
  brand: string;
  model: string;
  registeredSince: string;
  warrantyMonthsLeft: number;
  batteryHealth: number;
  lastServiceLabel: string;
  processor: string;
  ramLabel: string;
  storageLabel: string;
  serialNumber: string;
  isActive: boolean;
}

export interface MaintenanceTask {
  id: string;
  deviceId: string;
  title: string;
  subtitle: string;
  statusBadge?: string | null;
  completed: boolean;
  completedAt?: string | null;
  intervalMonths: number;
}

export interface ServiceLog {
  id: string;
  deviceId: string;
  title: string;
  provider: string;
  costIdr: number;
  serviceDate: string;
  notes: string;
}

export interface DiagnosisCatalogItem {
  id: string;
  symptomKey: string;
  iconName: IconName;
  serviceTitle: string;
  serviceSubtitle: string;
  minCostIdr: number;
  maxCostIdr: number;
  accentColor: 'cyan' | 'green' | 'amber';
  possibleCause: string;
  quickAction: string;
  sortOrder: number;
}

export interface DiagnosisHistoryEntry {
  id: string;
  deviceId: string | null;
  deviceName: string;
  selectedSymptoms: string[];
  estimatedMinIdr: number;
  estimatedMaxIdr: number;
  summaryNote: string;
  createdAt: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  timeLabel: string;
  isRead: boolean;
  kind: 'info' | 'warning' | 'success';
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
}

export type ConnectionStatus =
  | 'connected'
  | 'unconfigured'
  | 'schema_missing'
  | 'offline_fallback';

export interface SyncState {
  status: ConnectionStatus;
  lastSyncedLabel: string;
  errorMessage?: string;
}

export interface ExternalExchangeRateResponse {
  result: string;
  base_code: string;
  time_last_update_utc: string;
  rates: {
    IDR: number;
    [currency: string]: number | undefined;
  };
}

export interface MarketCurrencyInfo {
  baseCurrency: string;
  idrPerUsd: number;
  updatedAtLabel: string;
  source: string;
}
