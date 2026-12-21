import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Clipboard from 'expo-clipboard';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import {
  getExpoProjectId,
  PushNotificationSetupError,
  registerForPushNotificationsAsync,
} from '../../lib/notificationService';

const PUSH_TOKEN_STORAGE_KEY = '@spective/expo-push-token-v1';

type RegistrationState = 'idle' | 'loading' | 'success' | 'error';

function getErrorMessage(error: unknown): string {
  if (error instanceof PushNotificationSetupError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Terjadi kesalahan saat mendaftarkan perangkat.';
}

export function PushTokenCard() {
  const { colors, shadows } = useTheme();
  const [expoPushToken, setExpoPushToken] = useState<string | null>(null);
  const [registrationState, setRegistrationState] =
    useState<RegistrationState>('idle');
  const [errorMessage, setErrorMessage] = useState('');
  const [copied, setCopied] = useState(false);
  const [loadingSavedToken, setLoadingSavedToken] = useState(true);

  const projectId = getExpoProjectId();

  useEffect(() => {
    let isMounted = true;

    AsyncStorage.getItem(PUSH_TOKEN_STORAGE_KEY)
      .then((savedToken) => {
        if (isMounted && savedToken) {
          setExpoPushToken(savedToken);
          setRegistrationState('success');
        }
      })
      .catch((error) => {
        console.error('Gagal membaca Push Token tersimpan:', error);
      })
      .finally(() => {
        if (isMounted) {
          setLoadingSavedToken(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleRegister = useCallback(async () => {
    if (registrationState === 'loading') {
      return;
    }

    setRegistrationState('loading');
    setErrorMessage('');
    setCopied(false);

    try {
      const token = await registerForPushNotificationsAsync();

      await AsyncStorage.setItem(PUSH_TOKEN_STORAGE_KEY, token);

      setExpoPushToken(token);
      setRegistrationState('success');
    } catch (error) {
      setRegistrationState('error');
      setErrorMessage(getErrorMessage(error));
    }
  }, [registrationState]);

  const handleCopyToken = useCallback(async () => {
    if (!expoPushToken) {
      return;
    }

    try {
      await Clipboard.setStringAsync(expoPushToken);
      setCopied(true);
    } catch (error) {
      console.error('Gagal menyalin Push Token:', error);
      setErrorMessage('Token tidak dapat disalin. Coba kembali.');
      setCopied(false);
    }
  }, [expoPushToken]);

  const statusLabel = loadingSavedToken
    ? 'Memeriksa token tersimpan...'
    : registrationState === 'loading'
      ? 'Mendaftarkan perangkat...'
      : registrationState === 'success'
        ? 'Token berhasil didaftarkan'
        : registrationState === 'error'
          ? 'Pendaftaran belum berhasil'
          : 'Perangkat belum didaftarkan';

  const statusColor = registrationState === 'success'
    ? colors.emeraldText
    : registrationState === 'error'
      ? colors.danger
      : colors.textMuted;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
        shadows.soft,
      ]}
    >
      <View style={styles.headingRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            Expo Push Notification
          </Text>
          <Text style={[styles.description, { color: colors.textMuted }]}>
            Daftarkan perangkat untuk memperoleh ExponentPushToken yang dapat
            digunakan saat menguji notifikasi jarak jauh.
          </Text>
        </View>
        <View
          style={[
            styles.statusDot,
            {
              backgroundColor:
                registrationState === 'success'
                  ? colors.emeraldText
                  : registrationState === 'error'
                    ? colors.danger
                    : colors.textEyebrow,
            },
          ]}
        />
      </View>

      <View
        style={[
          styles.statusBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
          },
        ]}
      >
        <Text style={[styles.statusLabel, { color: statusColor }]}>
          {statusLabel}
        </Text>
        <Text style={[styles.projectId, { color: colors.textMuted }]}>
          EAS Project ID: {projectId ?? 'Belum dikonfigurasi'}
        </Text>
      </View>

      {expoPushToken ? (
        <View style={styles.tokenSection}>
          <Text style={[styles.tokenHeading, { color: colors.textSecondary }]}>
            ExponentPushToken
          </Text>
          <View
            style={[
              styles.tokenBox,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <Text
              selectable
              style={[styles.tokenText, { color: colors.textPrimary }]}
            >
              {expoPushToken}
            </Text>
          </View>

          <Pressable
            onPress={handleCopyToken}
            style={({ pressed }) => [
              styles.secondaryButton,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
                opacity: pressed ? 0.75 : 1,
              },
            ]}
          >
            <Text style={[styles.secondaryButtonText, { color: colors.accent }]}>
              {copied ? 'Token Tersalin' : 'Salin Token'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {errorMessage ? (
        <Text style={[styles.errorText, { color: colors.danger }]}>
          {errorMessage}
        </Text>
      ) : null}

      <Pressable
        onPress={handleRegister}
        disabled={registrationState === 'loading' || loadingSavedToken}
        style={({ pressed }) => [
          styles.primaryButton,
          {
            backgroundColor: colors.accentButtonBg,
            opacity:
              registrationState === 'loading' || loadingSavedToken
                ? 0.65
                : pressed
                  ? 0.8
                  : 1,
          },
        ]}
      >
        {registrationState === 'loading' ? (
          <ActivityIndicator size="small" color={colors.accentButtonText} />
        ) : null}
        <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
          {registrationState === 'success'
            ? 'Daftarkan Ulang Perangkat'
            : 'Daftarkan Push Token'}
        </Text>
      </Pressable>

      <Text style={[styles.note, { color: colors.textMuted }]}>
        Gunakan perangkat fisik untuk praktikum ini. Pada Android SDK 58,
        pengujian push jarak jauh memerlukan development build dan kredensial
        Firebase yang dikonfigurasi pada tahap berikutnya.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 15,
    padding: 14,
    gap: 12,
  },
  headingRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  title: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    marginBottom: 4,
  },
  description: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 17,
  },
  statusDot: {
    width: 9,
    height: 9,
    borderRadius: 99,
    marginTop: 5,
  },
  statusBox: {
    borderWidth: 1,
    borderRadius: 11,
    padding: 10,
    gap: 4,
  },
  statusLabel: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  projectId: {
    fontFamily: fonts.medium,
    fontSize: 10,
  },
  tokenSection: {
    gap: 8,
  },
  tokenHeading: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  tokenBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
  },
  tokenText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    lineHeight: 16,
  },
  primaryButton: {
    minHeight: 42,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },
  primaryButtonText: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
  },
  secondaryButton: {
    minHeight: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 16,
  },
  note: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 15,
  },
});
