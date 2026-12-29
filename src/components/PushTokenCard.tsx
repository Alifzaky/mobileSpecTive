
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
  sendExpoPushNotification,
} from '../../lib/notificationService';

const PUSH_TOKEN_STORAGE_KEY =
  '@spective/expo-push-token-v1';

type RegistrationState =
  | 'idle'
  | 'loading'
  | 'success'
  | 'error';

type SendState =
  | 'idle'
  | 'sending'
  | 'success'
  | 'error';

function getErrorMessage(error: unknown): string {
  if (error instanceof PushNotificationSetupError) {
    return error.message;
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'Terjadi kesalahan pada proses notifikasi.';
}

export function PushTokenCard() {
  const { colors, shadows } = useTheme();

  const [expoPushToken, setExpoPushToken] =
    useState<string | null>(null);

  const [registrationState, setRegistrationState] =
    useState<RegistrationState>('idle');

  const [sendState, setSendState] =
    useState<SendState>('idle');

  const [errorMessage, setErrorMessage] =
    useState('');

  const [sendMessage, setSendMessage] =
    useState('');

  const [ticketId, setTicketId] =
    useState<string | null>(null);

  const [copied, setCopied] =
    useState(false);

  const [loadingSavedToken, setLoadingSavedToken] =
    useState(true);

  const projectId = getExpoProjectId();

  // Membaca Push Token yang pernah disimpan.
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
        console.error(
          'Gagal membaca Push Token:',
          error,
        );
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

  // Mendaftarkan perangkat untuk memperoleh Push Token.
  const handleRegister = useCallback(async () => {
    if (
      registrationState === 'loading' ||
      sendState === 'sending'
    ) {
      return;
    }

    setRegistrationState('loading');
    setErrorMessage('');
    setSendMessage('');
    setTicketId(null);
    setCopied(false);

    try {
      const token =
        await registerForPushNotificationsAsync();

      await AsyncStorage.setItem(
        PUSH_TOKEN_STORAGE_KEY,
        token,
      );

      setExpoPushToken(token);
      setRegistrationState('success');
      setSendState('idle');
    } catch (error) {
      setRegistrationState('error');
      setErrorMessage(getErrorMessage(error));
    }
  }, [registrationState, sendState]);

  // Menyalin Expo Push Token.
  const handleCopyToken = useCallback(async () => {
    if (!expoPushToken) {
      return;
    }

    try {
      await Clipboard.setStringAsync(expoPushToken);
      setCopied(true);
    } catch (error) {
      console.error('Gagal menyalin token:', error);

      setErrorMessage(
        'Token tidak dapat disalin. Coba kembali.',
      );

      setCopied(false);
    }
  }, [expoPushToken]);

  // Mengirim pengingat perawatan melalui HTTP POST.
  const handleSendReminder = useCallback(async () => {
    if (!expoPushToken || sendState === 'sending') {
      return;
    }

    setSendState('sending');
    setSendMessage('');
    setErrorMessage('');
    setTicketId(null);

    try {
      const result = await sendExpoPushNotification(
        expoPushToken,
        {
          title: 'Pengingat Perawatan Laptop',

          body:
            'Saatnya memeriksa jadwal perawatan laptop Anda di aplikasi Spective.',

          // Data tambahan untuk navigasi aplikasi.
          data: {
            screen: 'Laptopku',
            type: 'maintenance_reminder',
            source: 'profile',
          },
        },
      );

      setTicketId(result);

      setSendState('success');

      setSendMessage(
        'Request HTTP berhasil diterima Expo. Notifikasi sedang diteruskan ke perangkat.',
      );
    } catch (error) {
      setSendState('error');
      setSendMessage(getErrorMessage(error));
    }
  }, [expoPushToken, sendState]);

  const statusLabel = loadingSavedToken
    ? 'Memeriksa token tersimpan...'
    : registrationState === 'loading'
      ? 'Mendaftarkan perangkat...'
      : registrationState === 'success'
        ? 'Perangkat berhasil didaftarkan'
        : registrationState === 'error'
          ? 'Pendaftaran belum berhasil'
          : 'Perangkat belum didaftarkan';

  const statusColor =
    registrationState === 'success'
      ? colors.emeraldText
      : registrationState === 'error'
        ? colors.danger
        : colors.textMuted;

  const sendMessageColor =
    sendState === 'success'
      ? colors.emeraldText
      : sendState === 'error'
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
      {/* Header */}
      <View style={styles.headingRow}>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.title,
              { color: colors.textPrimary },
            ]}
          >
            Push Notification via HTTP
          </Text>

          <Text
            style={[
              styles.description,
              { color: colors.textMuted },
            ]}
          >
            Daftarkan perangkat dan kirim pengingat
            perawatan laptop melalui HTTP POST ke
            Expo Push API.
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

      {/* Status registrasi perangkat */}
      <View
        style={[
          styles.statusBox,
          {
            backgroundColor: colors.surfaceMuted,
            borderColor: colors.border,
          },
        ]}
      >
        <Text
          style={[
            styles.statusLabel,
            { color: statusColor },
          ]}
        >
          {statusLabel}
        </Text>

        <Text
          style={[
            styles.projectId,
            { color: colors.textMuted },
          ]}
        >
          EAS Project ID: {projectId ?? 'Belum dikonfigurasi'}
        </Text>
      </View>

      {/* Menampilkan Expo Push Token */}
      {expoPushToken ? (
        <View style={styles.tokenSection}>
          <Text
            style={[
              styles.tokenHeading,
              { color: colors.textSecondary },
            ]}
          >
            EXPO PUSH TOKEN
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
              style={[
                styles.tokenText,
                { color: colors.textPrimary },
              ]}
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
            <Text
              style={[
                styles.secondaryButtonText,
                { color: colors.accent },
              ]}
            >
              {copied ? 'Token Tersalin' : 'Salin Token'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Error registrasi */}
      {errorMessage ? (
        <Text
          style={[
            styles.errorText,
            { color: colors.danger },
          ]}
        >
          {errorMessage}
        </Text>
      ) : null}

      {/* Tombol registrasi perangkat */}
      <Pressable
        onPress={handleRegister}
        disabled={
          registrationState === 'loading' ||
          sendState === 'sending' ||
          loadingSavedToken
        }
        style={({ pressed }) => [
          styles.primaryButton,
          {
            backgroundColor: colors.accentButtonBg,
            opacity:
              registrationState === 'loading' ||
              sendState === 'sending' ||
              loadingSavedToken
                ? 0.65
                : pressed
                  ? 0.8
                  : 1,
          },
        ]}
      >
        {registrationState === 'loading' ? (
          <ActivityIndicator
            size="small"
            color={colors.accentButtonText}
          />
        ) : null}

        <Text
          style={[
            styles.primaryButtonText,
            { color: colors.accentButtonText },
          ]}
        >
          {registrationState === 'success'
            ? 'Daftarkan Ulang Perangkat'
            : 'Daftarkan Push Token'}
        </Text>
      </Pressable>

      {/* Tombol HTTP Push Notification */}
      {expoPushToken ? (
        <View style={styles.sendSection}>
          <View style={styles.sendHeading}>
            <Text
              style={[
                styles.sendTitle,
                { color: colors.textPrimary },
              ]}
            >
              Uji Pengiriman Notifikasi
            </Text>

            <Text
              style={[
                styles.description,
                { color: colors.textMuted },
              ]}
            >
              Kirim pengingat perawatan laptop ke
              perangkat ini menggunakan HTTP POST.
            </Text>
          </View>

          <Pressable
            onPress={handleSendReminder}
            disabled={sendState === 'sending'}
            style={({ pressed }) => [
              styles.sendButton,
              {
                backgroundColor: colors.accent,
                opacity:
                  sendState === 'sending'
                    ? 0.65
                    : pressed
                      ? 0.8
                      : 1,
              },
            ]}
          >
            {sendState === 'sending' ? (
              <ActivityIndicator
                size="small"
                color="#FFFFFF"
              />
            ) : null}

            <Text style={styles.sendButtonText}>
              {sendState === 'sending'
                ? 'Mengirim HTTP Request...'
                : 'Kirim Pengingat Perawatan'}
            </Text>
          </Pressable>

          {/* Hasil request HTTP */}
          {sendMessage ? (
            <View
              style={[
                styles.feedbackBox,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.feedbackText,
                  { color: sendMessageColor },
                ]}
              >
                {sendMessage}
              </Text>

              {ticketId ? (
                <Text
                  selectable
                  style={[
                    styles.ticketText,
                    { color: colors.textMuted },
                  ]}
                >
                  Expo Push Ticket ID:
                  {'\n'}
                  {ticketId}
                </Text>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}

      <Text
        style={[
          styles.note,
          { color: colors.textMuted },
        ]}
      >
        Gunakan perangkat Android atau iOS fisik
        dengan development build dan kredensial push
        yang telah dikonfigurasi. Pengiriman ini
        menggunakan Expo Push API melalui HTTPS POST.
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

  sendSection: {
    gap: 10,
    marginTop: 2,
  },

  sendHeading: {
    gap: 4,
  },

  sendTitle: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
  },

  sendButton: {
    minHeight: 44,
    borderRadius: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 12,
  },

  sendButtonText: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
    color: '#FFFFFF',
  },

  feedbackBox: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 8,
  },

  feedbackText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    lineHeight: 17,
  },

  ticketText: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 15,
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
