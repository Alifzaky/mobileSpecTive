import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  AppState,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import * as Notifications from 'expo-notifications';
import { Icon } from '../components/Icon';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { MaintenanceTask } from '../types/lapify';
import type { MaintenanceRepeatMode } from '../services/maintenanceNotificationStore';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export const MAINTENANCE_CHANNEL_ID = 'maintenance-reminders';

interface MaintenanceScheduleScreenProps {
  deviceId: string;
  deviceName: string;
  hapticsEnabled?: boolean;
  onClose: () => void;
  onScheduleCreated: (
    task: MaintenanceTask,
    notificationId: string,
    repeatMode: MaintenanceRepeatMode,
  ) => Promise<void> | void;
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

function formatDateInput(date: Date): string {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function formatTimeDisplay(date: Date): string {
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
    'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
  ];
  return `${pad2(date.getDate())} ${months[date.getMonth()]} ${date.getFullYear()} • ${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function MaintenanceScheduleScreen({
  deviceId,
  deviceName,
  hapticsEnabled = true,
  onClose,
  onScheduleCreated,
}: MaintenanceScheduleScreenProps) {
  const { colors, shadows } = useTheme();
  const [permission, setPermission] =
    useState<Notifications.NotificationPermissionsStatus | null>(null);

  const [taskTitle, setTaskTitle] = useState('Pembersihan Kipas & Ganti Thermal Paste');
  const [dateStr, setDateStr] = useState(() => formatDateInput(new Date()));
  const [hourStr, setHourStr] = useState(() => pad2(new Date().getHours()));
  const [minuteStr, setMinuteStr] = useState(() => pad2(new Date().getMinutes()));
  const [secondStr, setSecondStr] = useState(() => pad2(new Date().getSeconds()));
  const [isScheduling, setIsScheduling] = useState(false);
  const [repeatDaily, setRepeatDaily] = useState(false);

  const checkPermission = useCallback(async () => {
    try {
      const status = await Notifications.getPermissionsAsync();
      setPermission(status);
    } catch {
      setPermission(null);
    }
  }, []);

  const applyQuickOffsetSeconds = useCallback((offsetSeconds: number) => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    const target = new Date(Date.now() + offsetSeconds * 1000);
    setDateStr(formatDateInput(target));
    setHourStr(pad2(target.getHours()));
    setMinuteStr(pad2(target.getMinutes()));
    setSecondStr(pad2(target.getSeconds()));
  }, [hapticsEnabled]);

  useEffect(() => {
    checkPermission();
    applyQuickOffsetSeconds(15);

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync(MAINTENANCE_CHANNEL_ID, {
        name: 'Pengingat Perawatan Laptop',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        sound: 'default',
      }).catch(() => {});
    }

    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'active') {
        checkPermission();
      }
    });

    return () => subscription.remove();
  }, [checkPermission, applyQuickOffsetSeconds]);

  const handleRequestPermission = async () => {
    try {
      const result = await Notifications.requestPermissionsAsync();
      setPermission(result);
      if (!result.granted && !result.canAskAgain) {
        Alert.alert(
          'Izin Notifikasi Ditolak',
          'Aktifkan izin notifikasi Spective melalui pengaturan perangkat.',
        );
      }
    } catch {
      Alert.alert('Gagal Meminta Izin', 'Coba buka kembali halaman penjadwalan.');
    }
  };

  const handleOpenSettings = async () => {
    try {
      await Linking.openSettings();
    } catch {
      Alert.alert(
        'Pengaturan Tidak Tersedia',
        'Buka pengaturan aplikasi dari menu pengaturan perangkat.',
      );
    }
  };

  const parseTargetDate = (daily: boolean): Date | null => {
    const hour = Number(hourStr);
    const minute = Number(minuteStr);
    const second = daily ? 0 : Number(secondStr);

    if (
      !Number.isInteger(hour) || hour < 0 || hour > 23 ||
      !Number.isInteger(minute) || minute < 0 || minute > 59 ||
      !Number.isInteger(second) || second < 0 || second > 59
    ) {
      return null;
    }

    if (daily) {
      const now = new Date();
      return new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate(),
        hour,
        minute,
        0,
        0,
      );
    }

    const dateParts = dateStr.trim().split('-').map(Number);

    if (
      dateParts.length !== 3 ||
      dateParts.some((part) => !Number.isInteger(part))
    ) {
      return null;
    }

    const [year, month, day] = dateParts;
    const parsed = new Date(year, month - 1, day, hour, minute, second, 0);

    if (
      parsed.getFullYear() !== year ||
      parsed.getMonth() !== month - 1 ||
      parsed.getDate() !== day
    ) {
      return null;
    }

    return parsed;
  };

  const handleSaveSchedule = async () => {
    if (isScheduling) return;

    const cleanTitle = taskTitle.trim();

    if (!cleanTitle) {
      Alert.alert(
        'Judul Kosong',
        'Masukkan nama jadwal perawatan terlebih dahulu.',
      );
      return;
    }

    if (!permission?.granted) {
      Alert.alert(
        'Izin Belum Diberikan',
        'Aktifkan izin notifikasi Spective terlebih dahulu.',
      );
      return;
    }

    const targetDate = parseTargetDate(repeatDaily);

    if (!targetDate) {
      Alert.alert(
        'Format Waktu Tidak Valid',
        'Periksa kembali tanggal, jam, menit, dan detik.',
      );
      return;
    }

    const diffMs = targetDate.getTime() - Date.now();

    if (!repeatDaily && diffMs <= 1000) {
      Alert.alert(
        'Waktu Sudah Terlewat',
        'Pilih waktu minimal beberapa detik ke depan dari sekarang.',
      );
      return;
    }

    setIsScheduling(true);
    let scheduledNotificationId: string | null = null;

    try {
      const taskId = `local-task-${Date.now()}`;
      const repeatMode: MaintenanceRepeatMode = repeatDaily ? 'daily' : 'once';

      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: `Waktunya Perawatan: ${deviceName}`,
          body: repeatDaily
            ? `${cleanTitle}. Pengingat harian pukul ${pad2(targetDate.getHours())}:${pad2(targetDate.getMinutes())}.`
            : `${cleanTitle} (${formatTimeDisplay(targetDate)})`,
          sound: 'default',
          data: {
            screen: 'Laptopku',
            deviceId,
            taskId,
            notificationType: 'maintenance',
          },
        },
        trigger: repeatDaily
          ? {
              type: Notifications.SchedulableTriggerInputTypes.DAILY,
              hour: targetDate.getHours(),
              minute: targetDate.getMinutes(),
              channelId: MAINTENANCE_CHANNEL_ID,
            }
          : diffMs <= 60_000
            ? {
                type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
                seconds: Math.max(1, Math.ceil(diffMs / 1000)),
                channelId: MAINTENANCE_CHANNEL_ID,
              }
            : {
                type: Notifications.SchedulableTriggerInputTypes.DATE,
                date: targetDate,
                channelId: MAINTENANCE_CHANNEL_ID,
              },
      });

      scheduledNotificationId = notificationId;

      const newTask: MaintenanceTask = {
        id: taskId,
        deviceId,
        title: cleanTitle,
        subtitle: repeatDaily
          ? `Pengingat harian • ${pad2(targetDate.getHours())}:${pad2(targetDate.getMinutes())}`
          : `Notifikasi: ${formatTimeDisplay(targetDate)}`,
        statusBadge: repeatDaily
          ? 'Harian'
          : `${pad2(targetDate.getHours())}:${pad2(targetDate.getMinutes())}:${pad2(targetDate.getSeconds())}`,
        completed: false,
        completedAt: null,
        intervalMonths: 0,
      };

      await onScheduleCreated(newTask, notificationId, repeatMode);

      if (hapticsEnabled) {
        Haptics.notificationAsync(
          Haptics.NotificationFeedbackType.Success,
        ).catch(() => {});
      }

      const successMessage = repeatDaily
        ? `Pengingat "${cleanTitle}" akan muncul setiap hari pukul ${pad2(targetDate.getHours())}:${pad2(targetDate.getMinutes())}.`
        : `Pengingat "${cleanTitle}" akan muncul dalam ±${Math.round(diffMs / 1000)} detik.`;

      Alert.alert('Jadwal Notifikasi Aktif', successMessage);
      onClose();
    } catch (error) {
      console.error('Gagal menjadwalkan notifikasi:', error);

      if (scheduledNotificationId) {
        await Notifications.cancelScheduledNotificationAsync(
          scheduledNotificationId,
        ).catch(() => {});
      }

      Alert.alert(
        'Gagal Menjadwalkan',
        'Pastikan izin notifikasi aktif dan penyimpanan perangkat tersedia, lalu coba kembali.',
      );
    } finally {
      setIsScheduling(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      {/* Header (Identik dengan CameraDiagnosisScreen) */}
      <View style={styles.header}>
        <Pressable
          onPress={onClose}
          accessibilityRole="button"
          accessibilityLabel="Kembali ke halaman Laptopku"
          style={[
            styles.backButton,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <View style={styles.backChevron}>
            <Icon name="chevron" size={18} color={colors.textPrimary} />
          </View>
          <Text style={[styles.backText, { color: colors.textPrimary }]}>Laptopku</Text>
        </Pressable>
        <View
          style={[
            styles.headerIcon,
            { backgroundColor: colors.accentSoftBg, borderColor: colors.borderAccent },
          ]}
        >
          <Icon name="bell" size={19} color={colors.accent} />
        </View>
      </View>

      <View style={styles.titleBlock}>
        <Text style={[styles.eyebrow, { color: colors.accent }]}>SPECTIVE REMINDER</Text>
        <Text style={[styles.title, { color: colors.textPrimary }]}>
          Jadwal Perawatan Berkala
        </Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Perangkat: {deviceName}
        </Text>
      </View>

      {/* Permission Gate (Identik dengan CameraDiagnosisScreen) */}
      {!permission ? (
        <View
          style={[
            styles.permissionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <ActivityIndicator color={colors.accent} size="large" />
          <Text style={[styles.permissionTitle, { color: colors.textPrimary }]}>
            Memeriksa izin notifikasi...
          </Text>
        </View>
      ) : !permission.granted ? (
        <View
          style={[
            styles.permissionCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
            shadows.soft,
          ]}
        >
          <View style={[styles.permissionIcon, { backgroundColor: colors.accentSoftBg }]}>
            <Icon name="bell" size={30} color={colors.accent} />
          </View>
          <Text style={[styles.permissionTitle, { color: colors.textPrimary }]}>
            Izinkan Akses Notifikasi
          </Text>
          <Text style={[styles.permissionDescription, { color: colors.textMuted }]}>
            Spective membutuhkan akses notifikasi untuk mengirimkan pengingat jadwal perawatan laptop tepat waktu.
          </Text>
          <Pressable
            onPress={permission.canAskAgain ? handleRequestPermission : handleOpenSettings}
            style={[styles.primaryButton, { backgroundColor: colors.accentButtonBg }]}
          >
            <Icon name="bell" size={17} color={colors.accentButtonText} />
            <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
              {permission.canAskAgain ? 'Izinkan Notifikasi' : 'Buka Pengaturan'}
            </Text>
          </Pressable>
          <Text style={[styles.permissionFootnote, { color: colors.textEyebrow }]}>
            Pengingat disimpan secara lokal di perangkat tanpa memerlukan database.
          </Text>
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.formScroll}
        >
          <View
            style={[
              styles.formCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
              shadows.soft,
            ]}
          >
            <Text style={[styles.inputLabel, { color: colors.textMuted }]}>
              Nama Perawatan
            </Text>
            <TextInput
              value={taskTitle}
              onChangeText={setTaskTitle}
              placeholder="Contoh: Bersihkan Debu Kipas"
              placeholderTextColor={colors.textEyebrow}
              style={[
                styles.textInput,
                {
                  backgroundColor: colors.surfaceInput,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />

            <View style={styles.presetRow}>
              {[
                { label: '+10 Detik', sec: 10 },
                { label: '+30 Detik', sec: 30 },
                { label: '+1 Menit', sec: 60 },
              ].map((preset) => (
                <Pressable
                  key={preset.sec}
                  onPress={() => applyQuickOffsetSeconds(preset.sec)}
                  style={[
                    styles.presetChip,
                    {
                      backgroundColor: colors.accentSoftBg,
                      borderColor: colors.borderAccent,
                    },
                  ]}
                >
                  <Text style={[styles.presetChipText, { color: colors.accent }]}>
                    {preset.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <View
              style={[
                styles.repeatOption,
                {
                  backgroundColor: colors.surfaceMuted,
                  borderColor: colors.border,
                },
              ]}
            >
              <View style={styles.repeatCopy}>
                <Text style={[styles.repeatTitle, { color: colors.textPrimary }]}>
                  Ulangi setiap hari
                </Text>
                <Text
                  style={[
                    styles.repeatDescription,
                    { color: colors.textMuted },
                  ]}
                >
                  Aktifkan untuk mengirim pengingat setiap hari pada jam dan menit yang sama.
                </Text>
              </View>
              <Switch
                value={repeatDaily}
                onValueChange={setRepeatDaily}
                trackColor={{
                  false: colors.border,
                  true: colors.accent,
                }}
                thumbColor="#ffffff"
              />
            </View>

            {!repeatDaily ? (
              <>
                <Text style={[styles.inputLabel, { color: colors.textMuted }]}>
                  Tanggal (YYYY-MM-DD)
                </Text>
                <TextInput
                  value={dateStr}
                  onChangeText={setDateStr}
                  placeholder="2026-12-21"
                  placeholderTextColor={colors.textEyebrow}
                  style={[
                    styles.textInput,
                    {
                      backgroundColor: colors.surfaceInput,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                />
              </>
            ) : null}

            <Text style={[styles.inputLabel, { color: colors.textMuted }]}>
              {repeatDaily
                ? 'Waktu Pengingat Harian (Jam : Menit)'
                : 'Waktu Akurat (Jam : Menit : Detik)'}
            </Text>
            <View style={styles.timeRow}>
              <View style={styles.timeCol}>
                <TextInput
                  value={hourStr}
                  onChangeText={setHourStr}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="HH"
                  placeholderTextColor={colors.textEyebrow}
                  style={[
                    styles.timeInput,
                    {
                      backgroundColor: colors.surfaceInput,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                />
                <Text style={[styles.timeUnit, { color: colors.textEyebrow }]}>JAM</Text>
              </View>

              <Text style={[styles.timeColon, { color: colors.textPrimary }]}>:</Text>

              <View style={styles.timeCol}>
                <TextInput
                  value={minuteStr}
                  onChangeText={setMinuteStr}
                  keyboardType="number-pad"
                  maxLength={2}
                  placeholder="MM"
                  placeholderTextColor={colors.textEyebrow}
                  style={[
                    styles.timeInput,
                    {
                      backgroundColor: colors.surfaceInput,
                      borderColor: colors.border,
                      color: colors.textPrimary,
                    },
                  ]}
                />
                <Text style={[styles.timeUnit, { color: colors.textEyebrow }]}>MENIT</Text>
              </View>

              {!repeatDaily ? (
                <>
                  <Text style={[styles.timeColon, { color: colors.textPrimary }]}>:</Text>
                  <View style={styles.timeCol}>
                    <TextInput
                      value={secondStr}
                      onChangeText={setSecondStr}
                      keyboardType="number-pad"
                      maxLength={2}
                      placeholder="SS"
                      placeholderTextColor={colors.textEyebrow}
                      style={[
                        styles.timeInput,
                        {
                          backgroundColor: colors.surfaceInput,
                          borderColor: colors.borderAccent,
                          color: colors.accent,
                        },
                      ]}
                    />
                    <Text style={[styles.timeUnit, { color: colors.accent }]}>DETIK</Text>
                  </View>
                </>
              ) : null}
            </View>
          </View>

          
          <View style={styles.actionRow}>
            <Pressable
              onPress={onClose}
              style={[
                styles.secondaryButton,
                { backgroundColor: colors.surface, borderColor: colors.border },
              ]}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.textPrimary }]}>
                Batal
              </Text>
            </Pressable>
            <Pressable
              onPress={handleSaveSchedule}
              disabled={isScheduling}
              style={[
                styles.primaryButton,
                styles.saveScheduleButton,
                {
                  backgroundColor: colors.accentButtonBg,
                  opacity: isScheduling ? 0.55 : 1,
                },
              ]}
            >
              {isScheduling ? (
                <ActivityIndicator color={colors.accentButtonText} size="small" />
              ) : (
                <Icon name="bell" size={17} color={colors.accentButtonText} />
              )}
              <Text style={[styles.primaryButtonText, { color: colors.accentButtonText }]}>
                {isScheduling ? 'Menjadwalkan...' : 'Simpan Jadwal'}
              </Text>
            </Pressable>
          </View>

          <Text style={[styles.disclaimer, { color: colors.textEyebrow }]}>
            Notifikasi dijadwalkan secara lokal di perangkat dan otomatis dibatalkan jika tugas ditandai selesai.
          </Text>
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 18,
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  backChevron: {
    transform: [{ rotate: '180deg' }],
  },
  backText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  headerIcon: {
    width: 39,
    height: 39,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    marginBottom: 16,
  },
  eyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 23,
    letterSpacing: -0.6,
  },
  subtitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    marginTop: 4,
  },
  permissionCard: {
    flex: 1,
    minHeight: 280,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderRadius: 20,
    padding: 24,
  },
  permissionIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  permissionTitle: {
    fontFamily: fonts.bold,
    fontSize: 17,
    textAlign: 'center',
    marginTop: 12,
  },
  permissionDescription: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 18,
  },
  permissionFootnote: {
    fontFamily: fonts.medium,
    fontSize: 10,
    marginTop: 13,
    textAlign: 'center',
  },
  formScroll: {
    paddingBottom: 16,
  },
  formCard: {
    borderWidth: 1,
    borderRadius: 20,
    padding: 16,
    gap: 8,
  },
  inputLabel: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
    marginTop: 4,
  },
  textInput: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  presetRow: {
    flexDirection: 'row',
    gap: 8,
  },
  presetChip: {
    flex: 1,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  presetChipText: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  repeatOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 12,
    marginTop: 8,
  },
  repeatCopy: {
    flex: 1,
    gap: 4,
  },
  repeatTitle: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  repeatDescription: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 15,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeCol: {
    flex: 1,
    alignItems: 'center',
  },
  timeInput: {
    width: '100%',
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    textAlign: 'center',
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  timeUnit: {
    fontFamily: fonts.extrabold,
    fontSize: 9,
    letterSpacing: 1,
    marginTop: 4,
  },
  timeColon: {
    fontFamily: fonts.extrabold,
    fontSize: 18,
    marginBottom: 16,
  },
  instructionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 15,
    padding: 12,
    marginTop: 13,
  },
  instructionIcon: {
    width: 38,
    height: 38,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  instructionCopy: {
    flex: 1,
  },
  instructionTitle: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
    marginBottom: 3,
  },
  instructionText: {
    fontFamily: fonts.regular,
    fontSize: 10.5,
    lineHeight: 15,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 13,
  },
  primaryButton: {
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    borderRadius: 13,
  },
  primaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  secondaryButton: {
    flex: 0.85,
    minHeight: 46,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    borderWidth: 1,
    borderRadius: 13,
    paddingHorizontal: 8,
  },
  secondaryButtonText: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  saveScheduleButton: {
    flex: 1.25,
  },
  disclaimer: {
    fontFamily: fonts.medium,
    fontSize: 9.5,
    lineHeight: 14,
    textAlign: 'center',
    marginTop: 12,
  },
});