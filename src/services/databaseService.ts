import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  INITIAL_BOOKMARKED_IDS,
  INITIAL_COMPARED_IDS,
  SEED_DIAGNOSIS_CATALOG,
  SEED_DIAGNOSIS_HISTORY,
  SEED_LAPTOPS,
  createInitialProfile,
  createScopedSeedWorkspace,
  type ProfileSeedOverrides,
} from '../data/seedData';
import type {
  AppNotification,
  ConnectionStatus,
  DiagnosisCatalogItem,
  DiagnosisHistoryEntry,
  IconName,
  LaptopCategory,
  LaptopSpec,
  MaintenanceTask,
  QuizAnswers,
  ServiceLog,
  SyncState,
  UserDevice,
  UserProfile,
} from '../types/lapify';
import { getSupabaseClient } from './supabaseClient';

const CLIENT_ID_STORAGE_KEY = '@spective/client_id_v1';
const APP_CACHE_STORAGE_PREFIX = '@spective/app_cache_v1';
const REMOTE_SEEDED_PREFIX = '@spective/remote_seeded_v1';

function getCacheStorageKey(clientId: string): string {
  return `${APP_CACHE_STORAGE_PREFIX}:${clientId}`;
}

function getRemoteSeededKey(clientId: string): string {
  return `${REMOTE_SEEDED_PREFIX}:${clientId}`;
}

export interface AppDatabaseState {
  profile: UserProfile;
  laptops: LaptopSpec[];
  diagnosisCatalog: DiagnosisCatalogItem[];
  bookmarkedIds: string[];
  comparedIds: string[];
  devices: UserDevice[];
  tasks: MaintenanceTask[];
  serviceLogs: ServiceLog[];
  diagnosisHistory: DiagnosisHistoryEntry[];
  notifications: AppNotification[];
}

function generateUuidLike(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = Math.floor(Math.random() * 16);
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

export async function getOrCreateClientId(): Promise<string> {
  try {
    const existing = await AsyncStorage.getItem(CLIENT_ID_STORAGE_KEY);
    if (existing) return existing;
    const created = `client-${generateUuidLike()}`;
    await AsyncStorage.setItem(CLIENT_ID_STORAGE_KEY, created);
    return created;
  } catch {
    return 'client-local-default';
  }
}

export function createSeedState(
  clientId: string,
  profileOverrides?: ProfileSeedOverrides,
): AppDatabaseState {
  const scoped = createScopedSeedWorkspace(clientId);
  return {
    profile: createInitialProfile(clientId, profileOverrides),
    laptops: SEED_LAPTOPS,
    diagnosisCatalog: SEED_DIAGNOSIS_CATALOG,
    bookmarkedIds: INITIAL_BOOKMARKED_IDS,
    comparedIds: INITIAL_COMPARED_IDS,
    devices: scoped.devices,
    tasks: scoped.tasks,
    serviceLogs: scoped.serviceLogs,
    diagnosisHistory: SEED_DIAGNOSIS_HISTORY,
    notifications: scoped.notifications,
  };
}

export async function loadLocalCache(
  clientId: string,
  profileOverrides?: ProfileSeedOverrides,
): Promise<AppDatabaseState> {
  const fallback = createSeedState(clientId, profileOverrides);
  try {
    const raw = await AsyncStorage.getItem(getCacheStorageKey(clientId));
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<AppDatabaseState>;
    const parsedProfile = parsed.profile;
    return {
      profile: parsedProfile
        ? {
            ...fallback.profile,
            ...parsedProfile,
            clientId,
            authUserId:
              parsedProfile.authUserId ?? profileOverrides?.authUserId ?? null,
            fullName:
              parsedProfile.fullName?.trim() || fallback.profile.fullName,
            email: parsedProfile.email?.trim() || fallback.profile.email,
          }
        : fallback.profile,
      laptops: parsed.laptops?.length ? parsed.laptops : fallback.laptops,
      diagnosisCatalog: parsed.diagnosisCatalog?.length
        ? parsed.diagnosisCatalog
        : fallback.diagnosisCatalog,
      bookmarkedIds: parsed.bookmarkedIds ?? fallback.bookmarkedIds,
      comparedIds: parsed.comparedIds ?? fallback.comparedIds,
      devices: parsed.devices?.length ? parsed.devices : fallback.devices,
      tasks: parsed.tasks ?? fallback.tasks,
      serviceLogs: parsed.serviceLogs ?? fallback.serviceLogs,
      diagnosisHistory: parsed.diagnosisHistory ?? fallback.diagnosisHistory,
      notifications: parsed.notifications ?? fallback.notifications,
    };
  } catch {
    return fallback;
  }
}

export async function saveLocalCache(state: AppDatabaseState): Promise<void> {
  try {
    await AsyncStorage.setItem(
      getCacheStorageKey(state.profile.clientId),
      JSON.stringify(state),
    );
  } catch {
    // Ignore storage quota errors
  }
}

function nowTimeLabel(): string {
  const d = new Date();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');
  return `Tersinkron pukul ${hh}:${mm}`;
}

interface DbLaptopRow {
  id: string;
  brand: string;
  model: string;
  category: Exclude<LaptopCategory, 'Semua'>;
  tags: Exclude<LaptopCategory, 'Semua'>[] | null;
  processor: string;
  ram_gb: number;
  storage_gb: number;
  gpu: string;
  display: string;
  battery_wh: number;
  weight_kg: number;
  compact_specs: string;
  price_idr: number;
  base_match_score: number;
  accent_variant: LaptopSpec['accentVariant'];
  highlights: string[] | null;
  description: string | null;
}

interface DbDiagnosisRow {
  id: string;
  symptom_key: string;
  icon_name: IconName;
  service_title: string;
  service_subtitle: string;
  min_cost_idr: number;
  max_cost_idr: number;
  accent_color: 'cyan' | 'green' | 'amber';
  possible_cause: string;
  quick_action: string;
  sort_order: number;
}

interface DbProfileRow {
  client_id: string;
  auth_user_id?: string | null;
  full_name: string;
  email: string;
  theme_mode: UserProfile['themeMode'];
  preferred_category: UserProfile['preferredCategory'];
  budget_tier: QuizAnswers['budgetTier'];
  priority: QuizAnswers['priority'];
  screen_pref: QuizAnswers['screenPref'];
  haptics_enabled: boolean;
  reminders_enabled: boolean;
  updated_at: string;
}

interface DbSavedLaptopRow {
  laptop_id: string;
  is_bookmarked: boolean;
  is_compared: boolean;
}

interface DbDeviceRow {
  id: string;
  brand: string;
  model: string;
  registered_since: string;
  warranty_months_left: number;
  battery_health: number;
  last_service_label: string;
  processor: string;
  ram_label: string;
  storage_label: string;
  serial_number: string;
  is_active: boolean;
}

interface DbTaskRow {
  id: string;
  device_id: string;
  title: string;
  subtitle: string;
  status_badge: string | null;
  completed: boolean;
  completed_at: string | null;
  interval_months: number;
}

interface DbServiceLogRow {
  id: string;
  device_id: string;
  title: string;
  provider: string;
  cost_idr: number;
  service_date: string;
  notes: string;
}

interface DbDiagnosisHistoryRow {
  id: string;
  device_id: string | null;
  device_name: string;
  selected_symptoms: string[];
  estimated_min_idr: number;
  estimated_max_idr: number;
  summary_note: string;
  created_at: string;
}

interface DbNotificationRow {
  id: string;
  title: string;
  message: string;
  time_label: string;
  is_read: boolean;
  kind: AppNotification['kind'];
}

function classifySupabaseError(message: string, code?: string): ConnectionStatus {
  const lower = message.toLowerCase();
  if (
    code === '42P01' ||
    code === 'PGRST205' ||
    lower.includes('does not exist') ||
    lower.includes('schema cache')
  ) {
    return 'schema_missing';
  }
  return 'offline_fallback';
}

export async function syncWithSupabase(
  currentLocal: AppDatabaseState,
): Promise<{ state: AppDatabaseState; sync: SyncState }> {
  const { client } = await getSupabaseClient();
  if (!client) {
    return {
      state: currentLocal,
      sync: {
        status: 'unconfigured',
        lastSyncedLabel: 'Mode Lokal (Supabase belum dikonfigurasi)',
      },
    };
  }

  const clientId = currentLocal.profile.clientId;

  try {
    const [
      laptopsRes,
      diagCatalogRes,
      profileRes,
      savedRes,
      devicesRes,
      tasksRes,
      logsRes,
      historyRes,
      notifRes,
    ] = await Promise.all([
      client
        .from('laptops')
        .select('*')
        .order('base_match_score', { ascending: false }),
      client
        .from('diagnosis_catalog')
        .select('*')
        .order('sort_order', { ascending: true }),
      client
        .from('user_profiles')
        .select('*')
        .eq('client_id', clientId)
        .maybeSingle(),
      client.from('saved_laptops').select('*').eq('client_id', clientId),
      client
        .from('user_devices')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: true }),
      client
        .from('maintenance_tasks')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: true }),
      client
        .from('service_logs')
        .select('*')
        .eq('client_id', clientId)
        .order('service_date', { ascending: false }),
      client
        .from('diagnosis_history')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false }),
      client
        .from('app_notifications')
        .select('*')
        .eq('client_id', clientId)
        .order('created_at', { ascending: false }),
    ]);

    const firstErr =
      laptopsRes.error ||
      diagCatalogRes.error ||
      profileRes.error ||
      savedRes.error ||
      devicesRes.error ||
      tasksRes.error ||
      logsRes.error ||
      historyRes.error ||
      notifRes.error;

    if (firstErr) {
      const status = classifySupabaseError(
        firstErr.message,
        (firstErr as { code?: string }).code,
      );
      return {
        state: currentLocal,
        sync: {
          status,
          lastSyncedLabel:
            status === 'schema_missing'
              ? 'Tabel Supabase belum dibuat'
              : 'Mode offline (cache lokal aktif)',
          errorMessage: firstErr.message,
        },
      };
    }

    const laptops: LaptopSpec[] =
      (laptopsRes.data as DbLaptopRow[] | null)?.length
        ? (laptopsRes.data as DbLaptopRow[]).map((row) => ({
            id: row.id,
            brand: row.brand,
            model: row.model,
            category: row.category,
            tags: row.tags ?? [row.category],
            processor: row.processor,
            ramGb: row.ram_gb,
            storageGb: row.storage_gb,
            gpu: row.gpu,
            display: row.display,
            batteryWh: row.battery_wh,
            weightKg: Number(row.weight_kg),
            compactSpecs: row.compact_specs,
            priceIdr: row.price_idr,
            baseMatchScore: row.base_match_score,
            accentVariant: row.accent_variant ?? 'blue',
            highlights: row.highlights ?? [],
            description: row.description ?? '',
          }))
        : currentLocal.laptops;

    const diagnosisCatalog: DiagnosisCatalogItem[] =
      (diagCatalogRes.data as DbDiagnosisRow[] | null)?.length
        ? (diagCatalogRes.data as DbDiagnosisRow[]).map((row) => ({
            id: row.id,
            symptomKey: row.symptom_key,
            iconName: row.icon_name,
            serviceTitle: row.service_title,
            serviceSubtitle: row.service_subtitle,
            minCostIdr: row.min_cost_idr,
            maxCostIdr: row.max_cost_idr,
            accentColor: row.accent_color,
            possibleCause: row.possible_cause,
            quickAction: row.quick_action,
            sortOrder: row.sort_order,
          }))
        : currentLocal.diagnosisCatalog;

    let profile = currentLocal.profile;
    if (profileRes.data) {
      const p = profileRes.data as DbProfileRow;
      profile = {
        clientId: p.client_id,
        authUserId: p.auth_user_id ?? currentLocal.profile.authUserId ?? null,
        fullName: p.full_name?.trim() || currentLocal.profile.fullName,
        email: p.email?.trim() || currentLocal.profile.email,
        themeMode: p.theme_mode,
        preferredCategory: p.preferred_category,
        budgetTier: p.budget_tier,
        priority: p.priority,
        screenPref: p.screen_pref,
        hapticsEnabled: p.haptics_enabled,
        remindersEnabled: p.reminders_enabled,
        updatedAt: p.updated_at,
      };
    } else {
      await pushProfileToSupabase(profile);
    }

    const remoteSaved = (savedRes.data as DbSavedLaptopRow[] | null) ?? [];
    const seededStorageKey = getRemoteSeededKey(clientId);
    const alreadySeededRemote = await AsyncStorage.getItem(seededStorageKey);
    const remoteDevices = (devicesRes.data as DbDeviceRow[] | null) ?? [];

    let bookmarkedIds = currentLocal.bookmarkedIds;
    let comparedIds = currentLocal.comparedIds;
    let devices = currentLocal.devices;
    let tasks = currentLocal.tasks;
    let serviceLogs = currentLocal.serviceLogs;
    let notifications = currentLocal.notifications;

    if (remoteDevices.length === 0 && !alreadySeededRemote) {
      await seedUserWorkspaceToSupabase(currentLocal);
      await AsyncStorage.setItem(seededStorageKey, '1');
    } else {
      if (remoteSaved.length > 0) {
        bookmarkedIds = remoteSaved
          .filter((r) => r.is_bookmarked)
          .map((r) => r.laptop_id);
        comparedIds = remoteSaved
          .filter((r) => r.is_compared)
          .map((r) => r.laptop_id);
      }

      if (remoteDevices.length > 0) {
        devices = remoteDevices.map((d) => ({
          id: d.id,
          brand: d.brand,
          model: d.model,
          registeredSince: d.registered_since,
          warrantyMonthsLeft: d.warranty_months_left,
          batteryHealth: d.battery_health,
          lastServiceLabel: d.last_service_label,
          processor: d.processor,
          ramLabel: d.ram_label,
          storageLabel: d.storage_label,
          serialNumber: d.serial_number,
          isActive: d.is_active,
        }));
      }

      const remoteTasks = (tasksRes.data as DbTaskRow[] | null) ?? [];
      tasks = remoteTasks.map((t) => ({
        id: t.id,
        deviceId: t.device_id,
        title: t.title,
        subtitle: t.subtitle,
        statusBadge: t.status_badge,
        completed: t.completed,
        completedAt: t.completed_at,
        intervalMonths: t.interval_months,
      }));

      const remoteLogs = (logsRes.data as DbServiceLogRow[] | null) ?? [];
      serviceLogs = remoteLogs.map((l) => ({
        id: l.id,
        deviceId: l.device_id,
        title: l.title,
        provider: l.provider,
        costIdr: l.cost_idr,
        serviceDate: l.service_date,
        notes: l.notes,
      }));

      const remoteNotifs = (notifRes.data as DbNotificationRow[] | null) ?? [];
      if (remoteNotifs.length > 0) {
        notifications = remoteNotifs.map((n) => ({
          id: n.id,
          title: n.title,
          message: n.message,
          timeLabel: n.time_label,
          isRead: n.is_read,
          kind: n.kind,
        }));
      }
    }

    const remoteHistory =
      (historyRes.data as DbDiagnosisHistoryRow[] | null) ?? [];
    const diagnosisHistory: DiagnosisHistoryEntry[] = remoteHistory.map(
      (h) => ({
        id: h.id,
        deviceId: h.device_id,
        deviceName: h.device_name,
        selectedSymptoms: h.selected_symptoms ?? [],
        estimatedMinIdr: h.estimated_min_idr,
        estimatedMaxIdr: h.estimated_max_idr,
        summaryNote: h.summary_note,
        createdAt: h.created_at,
      }),
    );

    const nextState: AppDatabaseState = {
      profile,
      laptops,
      diagnosisCatalog,
      bookmarkedIds,
      comparedIds,
      devices,
      tasks,
      serviceLogs,
      diagnosisHistory,
      notifications,
    };

    await saveLocalCache(nextState);

    return {
      state: nextState,
      sync: {
        status: 'connected',
        lastSyncedLabel: nowTimeLabel(),
      },
    };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'Network error';
    return {
      state: currentLocal,
      sync: {
        status: 'offline_fallback',
        lastSyncedLabel: 'Mode offline (cache lokal aktif)',
        errorMessage: msg,
      },
    };
  }
}

async function seedUserWorkspaceToSupabase(
  state: AppDatabaseState,
): Promise<void> {
  const { client } = await getSupabaseClient();
  if (!client) return;
  const clientId = state.profile.clientId;

  await pushProfileToSupabase(state.profile);

  if (state.devices.length > 0) {
    await client.from('user_devices').upsert(
      state.devices.map((d) => ({
        id: d.id,
        client_id: clientId,
        brand: d.brand,
        model: d.model,
        registered_since: d.registeredSince,
        warranty_months_left: d.warrantyMonthsLeft,
        battery_health: d.batteryHealth,
        last_service_label: d.lastServiceLabel,
        processor: d.processor,
        ram_label: d.ramLabel,
        storage_label: d.storageLabel,
        serial_number: d.serialNumber,
        is_active: d.isActive,
      })),
    );
  }

  if (state.tasks.length > 0) {
    await client.from('maintenance_tasks').upsert(
      state.tasks.map((t) => ({
        id: t.id,
        client_id: clientId,
        device_id: t.deviceId,
        title: t.title,
        subtitle: t.subtitle,
        status_badge: t.statusBadge ?? null,
        completed: t.completed,
        completed_at: t.completedAt ?? null,
        interval_months: t.intervalMonths,
      })),
    );
  }

  if (state.serviceLogs.length > 0) {
    await client.from('service_logs').upsert(
      state.serviceLogs.map((l) => ({
        id: l.id,
        client_id: clientId,
        device_id: l.deviceId,
        title: l.title,
        provider: l.provider,
        cost_idr: l.costIdr,
        service_date: l.serviceDate,
        notes: l.notes,
      })),
    );
  }

  const allLaptopIds = Array.from(
    new Set([...state.bookmarkedIds, ...state.comparedIds]),
  );
  if (allLaptopIds.length > 0) {
    await client.from('saved_laptops').upsert(
      allLaptopIds.map((laptopId) => ({
        client_id: clientId,
        laptop_id: laptopId,
        is_bookmarked: state.bookmarkedIds.includes(laptopId),
        is_compared: state.comparedIds.includes(laptopId),
      })),
      { onConflict: 'client_id,laptop_id' },
    );
  }

  if (state.notifications.length > 0) {
    await client.from('app_notifications').upsert(
      state.notifications.map((n) => ({
        id: n.id,
        client_id: clientId,
        title: n.title,
        message: n.message,
        time_label: n.timeLabel,
        is_read: n.isRead,
        kind: n.kind,
      })),
    );
  }
}

export async function pushProfileToSupabase(
  profile: UserProfile,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from('user_profiles').upsert({
    client_id: profile.clientId,
    auth_user_id: profile.authUserId ?? null,
    full_name: profile.fullName,
    email: profile.email,
    theme_mode: profile.themeMode,
    preferred_category: profile.preferredCategory,
    budget_tier: profile.budgetTier,
    priority: profile.priority,
    screen_pref: profile.screenPref,
    haptics_enabled: profile.hapticsEnabled,
    reminders_enabled: profile.remindersEnabled,
    updated_at: profile.updatedAt,
  });
  return !error;
}

export async function pushSavedLaptopToSupabase(
  clientId: string,
  laptopId: string,
  isBookmarked: boolean,
  isCompared: boolean,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  if (!isBookmarked && !isCompared) {
    const { error } = await client
      .from('saved_laptops')
      .delete()
      .eq('client_id', clientId)
      .eq('laptop_id', laptopId);
    return !error;
  }
  const { error } = await client.from('saved_laptops').upsert(
    {
      client_id: clientId,
      laptop_id: laptopId,
      is_bookmarked: isBookmarked,
      is_compared: isCompared,
    },
    { onConflict: 'client_id,laptop_id' },
  );
  return !error;
}

export async function pushDevicesToSupabase(
  clientId: string,
  devices: UserDevice[],
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client || devices.length === 0) return false;
  const { error } = await client.from('user_devices').upsert(
    devices.map((d) => ({
      id: d.id,
      client_id: clientId,
      brand: d.brand,
      model: d.model,
      registered_since: d.registeredSince,
      warranty_months_left: d.warrantyMonthsLeft,
      battery_health: d.batteryHealth,
      last_service_label: d.lastServiceLabel,
      processor: d.processor,
      ram_label: d.ramLabel,
      storage_label: d.storageLabel,
      serial_number: d.serialNumber,
      is_active: d.isActive,
    })),
  );
  return !error;
}

export async function pushTaskToSupabase(
  clientId: string,
  task: MaintenanceTask,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from('maintenance_tasks').upsert({
    id: task.id,
    client_id: clientId,
    device_id: task.deviceId,
    title: task.title,
    subtitle: task.subtitle,
    status_badge: task.statusBadge ?? null,
    completed: task.completed,
    completed_at: task.completedAt ?? null,
    interval_months: task.intervalMonths,
  });
  return !error;
}

export async function deleteTaskFromSupabase(
  clientId: string,
  taskId: string,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client
    .from('maintenance_tasks')
    .delete()
    .eq('client_id', clientId)
    .eq('id', taskId);
  return !error;
}

export async function pushServiceLogToSupabase(
  clientId: string,
  log: ServiceLog,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from('service_logs').upsert({
    id: log.id,
    client_id: clientId,
    device_id: log.deviceId,
    title: log.title,
    provider: log.provider,
    cost_idr: log.costIdr,
    service_date: log.serviceDate,
    notes: log.notes,
  });
  return !error;
}

export async function deleteServiceLogFromSupabase(
  clientId: string,
  logId: string,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client
    .from('service_logs')
    .delete()
    .eq('client_id', clientId)
    .eq('id', logId);
  return !error;
}

export async function pushDiagnosisHistoryToSupabase(
  clientId: string,
  entry: DiagnosisHistoryEntry,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client.from('diagnosis_history').upsert({
    id: entry.id,
    client_id: clientId,
    device_id: entry.deviceId,
    device_name: entry.deviceName,
    selected_symptoms: entry.selectedSymptoms,
    estimated_min_idr: entry.estimatedMinIdr,
    estimated_max_idr: entry.estimatedMaxIdr,
    summary_note: entry.summaryNote,
    created_at: entry.createdAt,
  });
  return !error;
}

export async function pushNotificationsReadToSupabase(
  clientId: string,
): Promise<boolean> {
  const { client } = await getSupabaseClient();
  if (!client) return false;
  const { error } = await client
    .from('app_notifications')
    .update({ is_read: true })
    .eq('client_id', clientId);
  return !error;
}

export async function resetWorkspaceInSupabase(
  clientId: string,
  profileOverrides?: ProfileSeedOverrides,
): Promise<AppDatabaseState> {
  const fresh = createSeedState(clientId, profileOverrides);
  await saveLocalCache(fresh);
  const seededStorageKey = getRemoteSeededKey(clientId);
  await AsyncStorage.removeItem(seededStorageKey);

  const { client } = await getSupabaseClient();
  if (client) {
    await Promise.all([
      client.from('saved_laptops').delete().eq('client_id', clientId),
      client.from('maintenance_tasks').delete().eq('client_id', clientId),
      client.from('service_logs').delete().eq('client_id', clientId),
      client.from('diagnosis_history').delete().eq('client_id', clientId),
      client.from('app_notifications').delete().eq('client_id', clientId),
      client.from('user_devices').delete().eq('client_id', clientId),
    ]);
    await seedUserWorkspaceToSupabase(fresh);
    await AsyncStorage.setItem(seededStorageKey, '1');
  }
  return fresh;
}
