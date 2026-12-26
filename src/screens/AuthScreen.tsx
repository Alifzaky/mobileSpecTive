import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SupabaseConfigModal } from '../components/DeviceModals';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { SupabaseConfig } from '../types/lapify';

interface AuthScreenProps {
  supabaseConfig: SupabaseConfig;
  onApplySupabaseConfig: (config: SupabaseConfig) => Promise<void>;
}

export function AuthScreen({
  supabaseConfig,
  onApplySupabaseConfig,
}: AuthScreenProps) {
  const { colors, shadows } = useTheme();
  const { isConfigured, initializationError, signIn, signUp } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [callsign, setCallsign] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const submissionLock = useRef(false);
  const [showConfig, setShowConfig] = useState(false);
  const [feedback, setFeedback] = useState<{
    isError: boolean;
    message: string;
  } | null>(null);

  const handleAuth = async () => {
    if (submissionLock.current) return;

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setFeedback({ isError: true, message: 'Masukkan alamat email yang valid.' });
      return;
    }
    if (password.length < 6) {
      setFeedback({
        isError: true,
        message: 'Kata sandi harus terdiri dari minimal 6 karakter.',
      });
      return;
    }
    if (isRegistering && !callsign.trim()) {
      setFeedback({ isError: true, message: 'Nama wajib diisi.' });
      return;
    }
    if (!isConfigured) {
      setFeedback({
        isError: true,
        message: 'Konfigurasikan koneksi Supabase sebelum melanjutkan.',
      });
      return;
    }

    submissionLock.current = true;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      if (isRegistering) {
        const result = await signUp(cleanEmail, password, callsign);
        if (result.requiresEmailConfirmation) {
          setIsRegistering(false);
          setFeedback({
            isError: false,
            message:
              'Akun berhasil dibuat. Konfirmasi email Anda, lalu masuk dengan akun tersebut.',
          });
        }
      } else {
        await signIn(cleanEmail, password);
      }
    } catch (error) {
      setFeedback({
        isError: true,
        message:
          error instanceof Error
            ? error.message
            : 'Autentikasi gagal. Silakan coba kembali.',
      });
    } finally {
      submissionLock.current = false;
      setIsSubmitting(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={[styles.root, { backgroundColor: colors.bg }]}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View
          style={[
            styles.card,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.card,
          ]}
        >
          <Text style={[styles.eyebrow, { color: colors.accent }]}>
            SPECTIVE • AKUN
          </Text>
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            {isRegistering ? 'Buat Akun' : 'Selamat Datang'}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {isRegistering
              ? 'Daftar untuk menyimpan sesi dan melanjutkan ke aplikasi.'
              : 'Masuk untuk melanjutkan ke aplikasi Spective.'}
          </Text>

          {!isConfigured ? (
            <View
              style={[
                styles.notice,
                {
                  backgroundColor: colors.amberSoftBg,
                  borderColor: colors.borderAmber,
                },
              ]}
            >
              <Text style={[styles.noticeText, { color: colors.amberText }]}>
                Supabase belum dikonfigurasi.
              </Text>
              <Pressable
                onPress={() => setShowConfig(true)}
                style={[
                  styles.configButton,
                  { backgroundColor: colors.accentButtonBg },
                ]}
              >
                <Text
                  style={[
                    styles.configButtonText,
                    { color: colors.accentButtonText },
                  ]}
                >
                  Atur Koneksi Supabase
                </Text>
              </Pressable>
            </View>
          ) : null}

          {isRegistering ? (
            <TextInput
              value={callsign}
              onChangeText={setCallsign}
              placeholder="Nama"
              placeholderTextColor={colors.textEyebrow}
              autoCapitalize="words"
              autoCorrect={false}
              editable={!isSubmitting}
              returnKeyType="next"
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceInput,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
          ) : null}

          <TextInput
            value={email}
            onChangeText={setEmail}
            placeholder="Email"
            placeholderTextColor={colors.textEyebrow}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="email-address"
            textContentType="emailAddress"
            editable={!isSubmitting}
            returnKeyType="next"
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceInput,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Kata sandi (min. 6 karakter)"
            placeholderTextColor={colors.textEyebrow}
            secureTextEntry
            textContentType={isRegistering ? 'newPassword' : 'password'}
            editable={!isSubmitting}
            returnKeyType="done"
            onSubmitEditing={() => void handleAuth()}
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceInput,
                borderColor: colors.border,
                color: colors.textPrimary,
              },
            ]}
          />

          {initializationError ? (
            <Text style={[styles.feedback, { color: colors.danger }]}>
              Gagal memulihkan sesi: {initializationError}
            </Text>
          ) : null}
          {feedback ? (
            <Text
              style={[
                styles.feedback,
                {
                  color: feedback.isError ? colors.danger : colors.emeraldText,
                },
              ]}
            >
              {feedback.message}
            </Text>
          ) : null}

          <Pressable
            onPress={() => void handleAuth()}
            disabled={isSubmitting || !isConfigured}
            style={[
              styles.submitButton,
              {
                backgroundColor: colors.accentButtonBg,
                opacity: isSubmitting || !isConfigured ? 0.65 : 1,
              },
            ]}
          >
            {isSubmitting ? (
              <ActivityIndicator color={colors.accentButtonText} />
            ) : (
              <Text
                style={[
                  styles.submitButtonText,
                  { color: colors.accentButtonText },
                ]}
              >
                {isRegistering ? 'Daftar' : 'Masuk'}
              </Text>
            )}
          </Pressable>

          <Pressable
            onPress={() => {
              setIsRegistering((registering) => !registering);
              setFeedback(null);
            }}
            disabled={isSubmitting}
            style={styles.modeToggle}
          >
            <Text style={[styles.modeToggleText, { color: colors.textMuted }]}>
              {isRegistering
                ? 'Sudah punya akun? Masuk'
                : 'Belum punya akun? Daftar'}
            </Text>
          </Pressable>
        </View>
      </ScrollView>

      <SupabaseConfigModal
        visible={showConfig}
        currentConfig={supabaseConfig}
        onClose={() => setShowConfig(false)}
        onApplyConfig={onApplySupabaseConfig}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  card: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: 24,
    padding: 24,
    gap: 14,
  },
  eyebrow: {
    fontFamily: fonts.bold,
    fontSize: 11,
    letterSpacing: 1.4,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 28,
  },
  subtitle: {
    fontFamily: fonts.regular,
    fontSize: 14,
    lineHeight: 21,
    marginBottom: 4,
  },
  notice: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
    gap: 10,
    marginBottom: 2,
  },
  noticeText: {
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  configButton: {
    alignItems: 'center',
    borderRadius: 10,
    paddingVertical: 11,
  },
  configButtonText: {
    fontFamily: fonts.semibold,
    fontSize: 13,
  },
  input: {
    minHeight: 50,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  feedback: {
    fontFamily: fonts.medium,
    fontSize: 13,
    lineHeight: 19,
  },
  submitButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    marginTop: 4,
  },
  submitButtonText: {
    fontFamily: fonts.bold,
    fontSize: 15,
  },
  modeToggle: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  modeToggleText: {
    fontFamily: fonts.medium,
    fontSize: 13,
  },
});
