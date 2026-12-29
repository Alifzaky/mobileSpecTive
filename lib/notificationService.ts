
import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Device from 'expo-device';
import * as Notifications from 'expo-notifications';

export type PushNotificationSetupErrorCode =
  | 'WEB_NOT_SUPPORTED'
  | 'DEVICE_NOT_PHYSICAL'
  | 'PERMISSION_DENIED'
  | 'PROJECT_ID_MISSING'
  | 'REGISTRATION_FAILED';

export class PushNotificationSetupError extends Error {
  readonly code: PushNotificationSetupErrorCode;

  constructor(code: PushNotificationSetupErrorCode, message: string) {
    super(message);
    this.name = 'PushNotificationSetupError';
    this.code = code;
  }
}

// Struktur payload yang akan dikirim melalui HTTP.
export interface ExpoPushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, string | number | boolean>;
}

// Struktur respons dari Expo Push API.
interface ExpoPushTicket {
  status: 'ok' | 'error';
  id?: string;
  message?: string;
  details?: {
    error?: string;
  };
}

interface ExpoPushApiResponse {
  data?: ExpoPushTicket | ExpoPushTicket[];
  errors?: Array<{
    code?: string;
    message?: string;
  }>;
}

const EXPO_PUSH_API_URL =
  'https://exp.host/--/api/v2/push/send';

/**
 * Mengambil EAS Project ID dari konfigurasi Expo.
 */
export function getExpoProjectId(): string | null {
  const projectId =
    Constants.expoConfig?.extra?.eas?.projectId ??
    Constants.easConfig?.projectId;

  return typeof projectId === 'string' && projectId.trim().length > 0
    ? projectId
    : null;
}

/**
 * Mendaftarkan perangkat untuk mendapatkan Expo Push Token.
 */
export async function registerForPushNotificationsAsync(): Promise<string> {
  if (Platform.OS === 'web') {
    throw new PushNotificationSetupError(
      'WEB_NOT_SUPPORTED',
      'Pendaftaran Push Notification dilakukan melalui Android atau iOS.',
    );
  }

  if (!Device.isDevice) {
    throw new PushNotificationSetupError(
      'DEVICE_NOT_PHYSICAL',
      'Gunakan perangkat Android atau iPhone fisik.',
    );
  }

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Notifikasi Spective',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#38BDF8',
      sound: 'default',
    });
  }

  const existingPermissions =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingPermissions.status;

  if (finalStatus !== 'granted') {
    const requestedPermissions =
      await Notifications.requestPermissionsAsync();

    finalStatus = requestedPermissions.status;
  }

  if (finalStatus !== 'granted') {
    throw new PushNotificationSetupError(
      'PERMISSION_DENIED',
      'Izin notifikasi belum diberikan. Aktifkan izin notifikasi Spective melalui pengaturan perangkat.',
    );
  }

  const projectId = getExpoProjectId();

  if (!projectId) {
    throw new PushNotificationSetupError(
      'PROJECT_ID_MISSING',
      'EAS Project ID belum ditemukan.',
    );
  }

  try {
    const pushToken =
      await Notifications.getExpoPushTokenAsync({
        projectId,
      });

    return pushToken.data;
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : 'Kesalahan tidak diketahui.';

    throw new PushNotificationSetupError(
      'REGISTRATION_FAILED',
      `Gagal mengambil Expo Push Token. ${detail}`,
    );
  }
}

export async function sendExpoPushNotification(
  expoPushToken: string,
  payload: ExpoPushNotificationPayload,
): Promise<string> {
  const token = expoPushToken.trim();

  if (!/^(Expo|Exponent)PushToken\[[^\]]+\]$/.test(token)) {
    throw new Error(
      'Format Expo Push Token tidak valid. Daftarkan ulang perangkat.',
    );
  }

  const message = {
    to: token,
    sound: 'default',
    title: payload.title,
    body: payload.body,
    priority: 'high',
    channelId: 'default',
    data: payload.data ?? {},
  };

  let response: Response;

  try {
    response = await fetch(EXPO_PUSH_API_URL, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(message),
    });
  } catch (error) {
    const detail =
      error instanceof Error
        ? error.message
        : 'Koneksi internet tidak tersedia.';

    throw new Error(
      `Gagal menghubungi Expo Push API: ${detail}`,
    );
  }

  let result: ExpoPushApiResponse;

  try {
    result = (await response.json()) as ExpoPushApiResponse;
  } catch {
    throw new Error(
      'Expo Push API memberikan respons yang tidak dapat dibaca.',
    );
  }

  if (!response.ok) {
    const apiMessage = result.errors
      ?.map((item) => item.message)
      .filter(Boolean)
      .join(', ');

    throw new Error(
      apiMessage ||
        `Permintaan HTTP gagal dengan status ${response.status}.`,
    );
  }

  const ticket = Array.isArray(result.data)
    ? result.data[0]
    : result.data;


  if (!ticket || ticket.status !== 'ok') {
    throw new Error(
      ticket?.message ||
        'Expo gagal menerima permintaan notifikasi.',
    );
  }

 
  return ticket.id ?? 'Ticket ID tidak tersedia';
}
