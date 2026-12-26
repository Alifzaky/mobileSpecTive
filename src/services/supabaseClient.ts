import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type { ConnectionStatus, SupabaseConfig } from '../types/lapify';

const SUPABASE_CONFIG_STORAGE_KEY = '@spective/supabase_config_v1';

let cachedClient: SupabaseClient | null = null;
let cachedSignature = '';

const authStorage = {
  getItem: (key: string): Promise<string | null> => {
    if (Platform.OS === 'web') {
      return Promise.resolve(
        typeof localStorage === 'undefined' ? null : localStorage.getItem(key),
      );
    }
    return SecureStore.getItemAsync(key);
  },
  setItem: async (key: string, value: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem(key, value);
      }
      return;
    }
    await SecureStore.setItemAsync(key, value);
  },
  removeItem: async (key: string): Promise<void> => {
    if (Platform.OS === 'web') {
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem(key);
      }
      return;
    }
    await SecureStore.deleteItemAsync(key);
  },
};

function isPlaceholderUrl(url: string): boolean {
  return (
    !url ||
    url.includes('your-project-ref') ||
    !url.startsWith('http')
  );
}

function isPlaceholderKey(key: string): boolean {
  return !key || key === 'your-supabase-anon-key' || key.length < 16;
}

export function getEnvSupabaseConfig(): SupabaseConfig {
  const url = (process.env.EXPO_PUBLIC_SUPABASE_URL ?? '').trim();
  const anonKey = (process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '').trim();
  return {
    url: isPlaceholderUrl(url) ? '' : url,
    anonKey: isPlaceholderKey(anonKey) ? '' : anonKey,
  };
}

export function isSupabaseConfigValid(config: SupabaseConfig): boolean {
  return !isPlaceholderUrl(config.url.trim()) && !isPlaceholderKey(config.anonKey.trim());
}

export async function loadEffectiveSupabaseConfig(): Promise<SupabaseConfig> {
  const envConfig = getEnvSupabaseConfig();
  try {
    const raw = await AsyncStorage.getItem(SUPABASE_CONFIG_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SupabaseConfig>;
      const url = (parsed.url ?? '').trim();
      const anonKey = (parsed.anonKey ?? '').trim();
      if (!isPlaceholderUrl(url) && !isPlaceholderKey(anonKey)) {
        return { url, anonKey };
      }
    }
  } catch {
    // Fallback to env config
  }
  return envConfig;
}

export async function saveSupabaseConfigOverride(
  config: SupabaseConfig,
): Promise<void> {
  cachedClient = null;
  cachedSignature = '';
  const cleaned: SupabaseConfig = {
    url: config.url.trim(),
    anonKey: config.anonKey.trim(),
  };
  if (!cleaned.url && !cleaned.anonKey) {
    await AsyncStorage.removeItem(SUPABASE_CONFIG_STORAGE_KEY);
    return;
  }
  await AsyncStorage.setItem(
    SUPABASE_CONFIG_STORAGE_KEY,
    JSON.stringify(cleaned),
  );
}

export async function clearSupabaseConfigOverride(): Promise<void> {
  cachedClient = null;
  cachedSignature = '';
  await AsyncStorage.removeItem(SUPABASE_CONFIG_STORAGE_KEY);
}

function createRnSupabaseClient(url: string, anonKey: string): SupabaseClient {
  return createClient(url, anonKey, {
    auth: {
      storage: authStorage,
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: false,
    },
  });
}

export async function getSupabaseClient(): Promise<{
  client: SupabaseClient | null;
  config: SupabaseConfig;
}> {
  const config = await loadEffectiveSupabaseConfig();
  if (!isSupabaseConfigValid(config)) {
    cachedClient = null;
    cachedSignature = '';
    return { client: null, config };
  }

  const signature = `${config.url}::${config.anonKey}`;
  if (cachedClient && cachedSignature === signature) {
    return { client: cachedClient, config };
  }

  cachedClient = createRnSupabaseClient(config.url, config.anonKey);
  cachedSignature = signature;
  return { client: cachedClient, config };
}

export interface ConnectionTestResult {
  ok: boolean;
  status: ConnectionStatus;
  message: string;
}

export async function testSupabaseConnection(
  url: string,
  anonKey: string,
): Promise<ConnectionTestResult> {
  const cleanedUrl = url.trim();
  const cleanedKey = anonKey.trim();

  if (!isSupabaseConfigValid({ url: cleanedUrl, anonKey: cleanedKey })) {
    return {
      ok: false,
      status: 'unconfigured',
      message: 'Masukkan URL Supabase (https://...) dan Anon Key yang valid.',
    };
  }

  try {
    const testClient = createRnSupabaseClient(cleanedUrl, cleanedKey);
    const { error } = await testClient
      .from('laptops')
      .select('id', { count: 'exact', head: true });

    if (!error) {
      return {
        ok: true,
        status: 'connected',
        message: 'Terhubung ke Supabase! Skema tabel Spective siap digunakan.',
      };
    }

    const msg = error.message.toLowerCase();
    const code = (error as { code?: string }).code ?? '';
    if (
      code === '42P01' ||
      code === 'PGRST205' ||
      msg.includes('does not exist') ||
      msg.includes('schema cache')
    ) {
      return {
        ok: false,
        status: 'schema_missing',
        message:
          'Proyek Supabase terjangkau, tetapi tabel belum dibuat. Jalankan supabase/setup_all.sql di SQL Editor Supabase.',
      };
    }

    return {
      ok: false,
      status: 'offline_fallback',
      message: `Gagal verifikasi Supabase: ${error.message}`,
    };
  } catch (err) {
    const text = err instanceof Error ? err.message : 'Gagal menghubungi server';
    return {
      ok: false,
      status: 'offline_fallback',
      message: `Koneksi gagal: ${text}`,
    };
  }
}
