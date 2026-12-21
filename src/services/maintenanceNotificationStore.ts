import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Notifications from 'expo-notifications';
import type { MaintenanceTask } from '../types/lapify';

const STORAGE_KEY = '@spective/scheduled-maintenance-v1';

export type MaintenanceRepeatMode = 'once' | 'daily';

interface StoredMaintenanceTask {
  task: MaintenanceTask;
  notificationId: string | null;
  repeatMode: MaintenanceRepeatMode;
}

type MaintenanceStore = Record<string, StoredMaintenanceTask>;

async function readStore(): Promise<MaintenanceStore> {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);

  if (!raw) {
    return {};
  }

  try {
    const parsed: unknown = JSON.parse(raw);

    if (
      parsed &&
      typeof parsed === 'object' &&
      !Array.isArray(parsed)
    ) {
      return parsed as MaintenanceStore;
    }
  } catch (error) {
    console.warn('Data pengingat lokal tidak dapat dibaca:', error);
  }

  return {};
}

async function writeStore(store: MaintenanceStore): Promise<void> {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(store));
}

export async function loadScheduledMaintenanceTasks(): Promise<MaintenanceTask[]> {
  const store = await readStore();
  return Object.values(store).map((record) => record.task);
}

export async function saveScheduledMaintenanceTask(
  task: MaintenanceTask,
  notificationId: string,
  repeatMode: MaintenanceRepeatMode,
): Promise<void> {
  const store = await readStore();

  store[task.id] = {
    task,
    notificationId,
    repeatMode,
  };

  await writeStore(store);
}

export async function updateScheduledMaintenanceTask(
  task: MaintenanceTask,
): Promise<void> {
  const store = await readStore();
  const existing = store[task.id];

  if (!existing) {
    return;
  }

  store[task.id] = {
    ...existing,
    task,
  };

  await writeStore(store);
}

export async function cancelScheduledMaintenanceNotification(
  taskId: string,
): Promise<boolean> {
  const store = await readStore();
  const record = store[taskId];

  if (!record || !record.notificationId) {
    return false;
  }

  await Notifications.cancelScheduledNotificationAsync(
    record.notificationId,
  );

  store[taskId] = {
    ...record,
    notificationId: null,
  };

  await writeStore(store);
  return true;
}

export async function deleteScheduledMaintenanceTask(
  taskId: string,
): Promise<void> {
  const store = await readStore();
  const record = store[taskId];

  if (!record) {
    return;
  }

  if (record.notificationId) {
    await Notifications.cancelScheduledNotificationAsync(
      record.notificationId,
    );
  }

  delete store[taskId];
  await writeStore(store);
}
