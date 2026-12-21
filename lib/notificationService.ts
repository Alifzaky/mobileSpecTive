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

  constructor(
    code: PushNotificationSetupErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'PushNotificationSetupError';
    this.code = code;
  }
}

/**
 * Membaca EAS project ID dari konfigurasi Expo.
 * Nilai ini dibuat ketika proyek dihubungkan ke EAS menggunakan `eas init`.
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
 * Memeriksa perangkat, menyiapkan channel Android, meminta izin,
 * lalu mengambil Expo Push Token untuk proyek EAS ini.
 */
export async function registerForPushNotificationsAsync(): Promise<string> {
  if (Platform.OS === 'web') {
    throw new PushNotificationSetupError(
      'WEB_NOT_SUPPORTED',
      'Pendaftaran Push Notification dilakukan melalui aplikasi Android atau iOS.',
    );
  }

  // Mengikuti materi Modul 6: token push didaftarkan dari perangkat fisik.
  if (!Device.isDevice) {
    throw new PushNotificationSetupError(
      'DEVICE_NOT_PHYSICAL',
      'Gunakan perangkat Android atau iPhone fisik. Emulator tidak digunakan pada alur praktikum ini.',
    );
  }

  // Android 8.0+ memerlukan notification channel.
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Notifikasi Spective',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#38BDF8',
      sound: 'default',
    });
  }

  // Periksa izin yang sudah ada sebelum menampilkan dialog sistem.
  const existingPermissions = await Notifications.getPermissionsAsync();
  let finalStatus = existingPermissions.status;

  if (finalStatus !== 'granted') {
    const requestedPermissions =
      await Notifications.requestPermissionsAsync();
    finalStatus = requestedPermissions.status;
  }

  if (finalStatus !== 'granted') {
    throw new PushNotificationSetupError(
      'PERMISSION_DENIED',
      'Izin notifikasi belum diberikan. Aktifkan izin notifikasi Spective melalui pengaturan perangkat, lalu coba kembali.',
    );
  }

  // Expo memerlukan projectId agar token terhubung ke proyek yang benar.
  const projectId = getExpoProjectId();

  if (!projectId) {
    throw new PushNotificationSetupError(
      'PROJECT_ID_MISSING',
      'EAS Project ID belum ditemukan. Jalankan `npx eas-cli@latest init` dari folder utama proyek, lalu coba kembali.',
    );
  }

  try {
    const pushToken = await Notifications.getExpoPushTokenAsync({
      projectId,
    });

    return pushToken.data;
  } catch (error) {
    const detail =
      error instanceof Error ? error.message : 'Terjadi kesalahan yang tidak diketahui.';

    throw new PushNotificationSetupError(
      'REGISTRATION_FAILED',
      `Expo gagal mengambil Push Token. Periksa koneksi internet dan konfigurasi kredensial push. Detail: ${detail}`,
    );
  }
}
