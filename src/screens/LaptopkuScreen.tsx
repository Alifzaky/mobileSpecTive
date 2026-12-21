import React, { useEffect, useState } from 'react';
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon } from '../components/Icon';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { formatDateParts, formatRupiah } from '../data/seedData';
import { useTheme } from '../theme/ThemeContext';
import {
  cancelScheduledMaintenanceNotification,
  deleteScheduledMaintenanceTask,
  loadScheduledMaintenanceTasks,
  saveScheduledMaintenanceTask,
  updateScheduledMaintenanceTask,
  type MaintenanceRepeatMode,
} from '../services/maintenanceNotificationStore';
import { fonts } from '../theme/tokens';
import type {
  MaintenanceTask,
  ServiceLog,
  UserDevice,
} from '../types/lapify';
import { MaintenanceScheduleScreen } from './MaintenanceScheduleScreen';

interface LaptopkuScreenProps {
  activeDevice: UserDevice;
  tasks: MaintenanceTask[];
  serviceLogs: ServiceLog[];
  hapticsEnabled: boolean;
  remindersEnabled: boolean;
  onToggleTask: (taskId: string) => void;
  onDeleteTask: (taskId: string) => void;
  onDeleteServiceLog: (logId: string) => void;
  onOpenDeviceManager: () => void;
  onOpenAddTask?: () => void;
  onAddTask?: (task: MaintenanceTask) => void;
  onOpenAddServiceLog: () => void;
}

export function LaptopkuScreen({
  activeDevice,
  tasks,
  serviceLogs,
  hapticsEnabled,
  remindersEnabled,
  onToggleTask,
  onDeleteTask,
  onDeleteServiceLog,
  onOpenDeviceManager,
  onAddTask,
  onOpenAddServiceLog,
}: LaptopkuScreenProps) {
  const { colors, shadows } = useTheme();
  const [isScheduleOpen, setIsScheduleOpen] = useState(false);
  const [localTasks, setLocalTasks] = useState<MaintenanceTask[]>([]);
  const [localTasksLoaded, setLocalTasksLoaded] = useState(false);

  useEffect(() => {
    let isActive = true;

    loadScheduledMaintenanceTasks()
      .then((savedTasks) => {
        if (isActive) {
          setLocalTasks(savedTasks);
        }
      })
      .catch((error) => {
        console.error('Gagal memuat jadwal perawatan lokal:', error);
      })
      .finally(() => {
        if (isActive) {
          setLocalTasksLoaded(true);
        }
      });

    return () => {
      isActive = false;
    };
  }, []);

  if (isScheduleOpen) {
    return (
      <MaintenanceScheduleScreen
        deviceId={activeDevice.id}
        deviceName={activeDevice.model}
        hapticsEnabled={hapticsEnabled}
        onClose={() => setIsScheduleOpen(false)}
        onScheduleCreated={async (newTask, notifId, repeatMode) => {
          await saveScheduledMaintenanceTask(newTask, notifId, repeatMode);
          setLocalTasks((prev) => [
            newTask,
            ...prev.filter((task) => task.id !== newTask.id),
          ]);
          onAddTask?.(newTask);
        }}
      />
    );
  }

  const allTasks = [...localTasks, ...tasks];
  const deviceTasks = allTasks.filter((t) => t.deviceId === activeDevice.id);
  const deviceLogs = serviceLogs.filter((l) => l.deviceId === activeDevice.id);
  const completedCount = deviceTasks.filter((t) => t.completed).length;

  const handleToggleTask = async (id: string) => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }

    const target = localTasks.find((task) => task.id === id);

    if (target) {
      const willComplete = !target.completed;

      try {
        if (willComplete) {
          await cancelScheduledMaintenanceNotification(id);
        }

        const updatedTask: MaintenanceTask = {
          ...target,
          completed: willComplete,
          completedAt: willComplete ? new Date().toISOString() : null,
        };

        await updateScheduledMaintenanceTask(updatedTask);
        setLocalTasks((prev) =>
          prev.map((task) => (task.id === id ? updatedTask : task)),
        );

        if (!willComplete) {
          Alert.alert(
            'Jadwal Dibuka Kembali',
            'Status tugas kembali aktif, tetapi notifikasi yang sudah dibatalkan tidak otomatis dijadwalkan ulang. Buat jadwal baru untuk mengaktifkan pengingat kembali.',
          );
        }
      } catch (error) {
        console.error('Gagal memperbarui jadwal lokal:', error);
        Alert.alert(
          'Gagal Memperbarui Jadwal',
          'Perubahan tidak dapat disimpan. Silakan coba kembali.',
        );
      }

      return;
    }

    onToggleTask(id);
  };

  const confirmDeleteTask = (task: MaintenanceTask) => {
    Alert.alert(
      'Hapus Jadwal Perawatan?',
      `Hapus "${task.title}" dari pengingat ${activeDevice.model}?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            const isLocalTask = localTasks.some(
              (item) => item.id === task.id,
            );

            if (isLocalTask) {
              try {
                await deleteScheduledMaintenanceTask(task.id);
                setLocalTasks((prev) =>
                  prev.filter((item) => item.id !== task.id),
                );
              } catch (error) {
                console.error('Gagal menghapus jadwal lokal:', error);
                Alert.alert(
                  'Gagal Menghapus Jadwal',
                  'Notifikasi belum berhasil dibatalkan. Silakan coba kembali.',
                );
              }
            } else {
              onDeleteTask(task.id);
            }
          },
        },
      ],
    );
  };

  const confirmDeleteLog = (log: ServiceLog) => {
    Alert.alert(
      'Hapus Catatan Servis?',
      `Hapus catatan "${log.title}" dari riwayat?`,
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: () => onDeleteServiceLog(log.id),
        },
      ],
    );
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.eyebrow, { color: colors.textEyebrow }]}>
            PERANGKAT SAYA
          </Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            Laptopku
          </Text>
        </View>
        <View style={styles.headerActions}>
          <ThemeToggleButton hapticsEnabled={hapticsEnabled} />
          <Pressable
            onPress={onOpenDeviceManager}
            accessibilityLabel="Pengaturan perangkat"
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Icon name="tools" size={19} color={colors.textSecondary} />
          </Pressable>
        </View>
      </View>

      {/* Active Device Card */}
      <View
        style={[
          styles.activeDeviceCard,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
          shadows.card,
        ]}
      >
        <View
          style={[
            styles.activeCardGlow,
            { backgroundColor: colors.accentSoftBg },
          ]}
        />
        <View style={styles.activeDeviceTop}>
          <View style={{ flex: 1 }}>
            <View style={styles.deviceLabelRow}>
              <View
                style={[
                  styles.statusDotOuter,
                  { backgroundColor: colors.emeraldRing },
                ]}
              >
                <View
                  style={[
                    styles.statusDotInner,
                    { backgroundColor: colors.emerald },
                  ]}
                />
              </View>
              <Text style={[styles.deviceLabel, { color: colors.textMuted }]}>
                PERANGKAT AKTIF
              </Text>
            </View>

            <View style={styles.deviceIdentity}>
              <View
                style={[
                  styles.deviceIconBox,
                  {
                    backgroundColor: colors.accentSoftBg,
                    borderColor: colors.borderAccent,
                  },
                ]}
              >
                <Icon name="laptop" size={24} color={colors.accent} />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={[styles.deviceModel, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {activeDevice.model}
                </Text>
                <Text
                  style={[styles.deviceSince, { color: colors.textMuted }]}
                >
                  Terdaftar sejak {activeDevice.registeredSince}
                </Text>
              </View>
            </View>
          </View>

          <Pressable
            onPress={onOpenDeviceManager}
            accessibilityLabel="Lihat detail perangkat"
            style={[
              styles.cardChevronBtn,
              { backgroundColor: colors.surfaceMuted },
            ]}
          >
            <Icon name="chevron" size={18} color={colors.textEyebrow} />
          </Pressable>
        </View>

        <View
          style={[
            styles.warrantyPill,
            {
              backgroundColor:
                activeDevice.warrantyMonthsLeft > 0
                  ? colors.emeraldSoftBg
                  : colors.amberSoftBg,
              borderColor:
                activeDevice.warrantyMonthsLeft > 0
                  ? colors.borderEmerald
                  : colors.borderAmber,
            },
          ]}
        >
          <Icon
            name="shield"
            size={13}
            color={
              activeDevice.warrantyMonthsLeft > 0
                ? colors.emeraldText
                : colors.amberText
            }
          />
          <Text
            style={[
              styles.warrantyText,
              {
                color:
                  activeDevice.warrantyMonthsLeft > 0
                    ? colors.emeraldText
                    : colors.amberText,
              },
            ]}
          >
            {activeDevice.warrantyMonthsLeft > 0
              ? `Garansi Aktif  •  ${activeDevice.warrantyMonthsLeft} Bln`
              : 'Masa Garansi Berakhir'}
          </Text>
        </View>

        <View
          style={[
            styles.deviceStats,
            { borderTopColor: colors.borderSoft },
          ]}
        >
          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.emeraldSoftBg },
              ]}
            >
              <Text
                style={[styles.batteryMarkText, { color: colors.emeraldText }]}
              >
                {activeDevice.batteryHealth}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.statLabel, { color: colors.textEyebrow }]}>
                Kesehatan Baterai
              </Text>
              <Text style={[styles.statValue, { color: colors.textPrimary }]}>
                {activeDevice.batteryHealth}%
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statCard,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <View
              style={[
                styles.statIcon,
                { backgroundColor: colors.accentSoftBg },
              ]}
            >
              <Icon name="tools" size={15} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.statLabel, { color: colors.textEyebrow }]}>
                Servis Terakhir
              </Text>
              <Text
                style={[styles.statValue, { color: colors.textPrimary }]}
                numberOfLines={1}
              >
                {activeDevice.lastServiceLabel}
              </Text>
            </View>
          </View>
        </View>
      </View>

      {/* Maintenance Schedule Section */}
      <View style={styles.trackerHeading}>
        <View>
          <Text style={[styles.smallEyebrow, { color: colors.textEyebrow }]}>
            PENGINGAT
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Jadwal Perawatan Berkala
          </Text>
        </View>
        <View style={styles.trackerRight}>
          <Text style={[styles.taskCounter, { color: colors.textEyebrow }]}>
            {completedCount}/{deviceTasks.length}
          </Text>
          <Pressable
            onPress={() => setIsScheduleOpen(true)}
            disabled={!localTasksLoaded}
            style={[
              styles.addMiniBtn,
              {
                backgroundColor: colors.accentSoftBg,
                borderColor: colors.borderAccent,
                opacity: localTasksLoaded ? 1 : 0.45,
              },
            ]}
          >
            <Icon name="plus" size={12} color={colors.accent} strokeWidth={2.5} />
            <Text style={[styles.addMiniText, { color: colors.accent }]}>
              Jadwal
            </Text>
          </Pressable>
        </View>
      </View>

      <View style={styles.taskList}>
        {deviceTasks.map((task) => {
          const isUrgent =
            remindersEnabled && Boolean(task.statusBadge) && !task.completed;
          return (
            <Pressable
              key={task.id}
              onPress={() => handleToggleTask(task.id)}
              onLongPress={() => confirmDeleteTask(task)}
              style={({ pressed }) => [
                styles.taskCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: isUrgent ? colors.borderAmber : colors.border,
                  opacity: pressed ? 0.85 : 1,
                },
                shadows.soft,
              ]}
            >
              <View
                style={[
                  styles.taskCheck,
                  {
                    borderColor: task.completed
                      ? colors.emerald
                      : colors.border,
                    backgroundColor: task.completed
                      ? colors.emerald
                      : 'transparent',
                  },
                ]}
              >
                {task.completed ? (
                  <Icon
                    name="check"
                    size={13}
                    color="#ffffff"
                    strokeWidth={2.8}
                  />
                ) : null}
              </View>

              <View style={styles.taskCopy}>
                <Text
                  style={[
                    styles.taskTitle,
                    {
                      color: task.completed
                        ? colors.textMuted
                        : colors.textPrimary,
                      textDecorationLine: task.completed
                        ? 'line-through'
                        : 'none',
                    },
                  ]}
                  numberOfLines={1}
                >
                  {task.title}
                </Text>
                <Text
                  style={[styles.taskSubtitle, { color: colors.textEyebrow }]}
                  numberOfLines={1}
                >
                  {task.subtitle}
                </Text>
              </View>

              {isUrgent ? (
                <View
                  style={[
                    styles.urgentPill,
                    {
                      backgroundColor: colors.amberSoftBg,
                      borderColor: colors.borderAmber,
                    },
                  ]}
                >
                  <Text
                    style={[styles.urgentPillText, { color: colors.amberText }]}
                  >
                    {task.statusBadge}
                  </Text>
                </View>
              ) : (
                <Icon name="chevron" size={16} color={colors.textEyebrow} />
              )}
            </Pressable>
          );
        })}
      </View>

      {/* Service History Section */}
      <View style={[styles.trackerHeading, { marginTop: 22 }]}>
        <View>
          <Text style={[styles.smallEyebrow, { color: colors.textEyebrow }]}>
            RIWAYAT
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Log Servis & Upgrade
          </Text>
        </View>
        <Text style={[styles.taskCounter, { color: colors.textEyebrow }]}>
          {deviceLogs.length} catatan
        </Text>
      </View>

      <View style={styles.logList}>
        {deviceLogs.map((log) => {
          const { day, month } = formatDateParts(log.serviceDate);
          return (
            <Pressable
              key={log.id}
              onLongPress={() => confirmDeleteLog(log)}
              style={[
                styles.serviceCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                },
                shadows.soft,
              ]}
            >
              <View
                style={[
                  styles.timelineDate,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[styles.timelineDay, { color: colors.textPrimary }]}
                >
                  {day}
                </Text>
                <Text style={[styles.timelineMonth, { color: colors.accent }]}>
                  {month}
                </Text>
              </View>

              <View style={styles.serviceCopy}>
                <Text
                  style={[styles.serviceTitle, { color: colors.textPrimary }]}
                  numberOfLines={1}
                >
                  {log.title}
                </Text>
                <Text
                  style={[styles.serviceProvider, { color: colors.textEyebrow }]}
                  numberOfLines={1}
                >
                  {log.provider}
                </Text>
              </View>

              <Text
                style={[styles.servicePrice, { color: colors.textSecondary }]}
              >
                {formatRupiah(log.costIdr)}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <Pressable
        onPress={onOpenAddServiceLog}
        style={({ pressed }) => [
          styles.addServiceButton,
          {
            borderColor: colors.borderDashed,
            backgroundColor: colors.surfaceMuted,
            opacity: pressed ? 0.8 : 1,
          },
        ]}
      >
        <Icon name="plus" size={14} color={colors.accent} strokeWidth={2.4} />
        <Text style={[styles.addServiceText, { color: colors.accent }]}>
          Tambah Catatan Servis
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 28,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 17,
  },
  eyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  pageTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 23,
    letterSpacing: -0.6,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeDeviceCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 17,
    overflow: 'hidden',
    position: 'relative',
  },
  activeCardGlow: {
    position: 'absolute',
    right: -40,
    top: -40,
    width: 150,
    height: 150,
    borderRadius: 75,
  },
  activeDeviceTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  deviceLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  statusDotOuter: {
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statusDotInner: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  deviceLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 0.9,
  },
  deviceIdentity: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 12,
  },
  deviceIconBox: {
    width: 46,
    height: 46,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deviceModel: {
    fontFamily: fonts.bold,
    fontSize: 16,
    letterSpacing: -0.3,
    marginBottom: 3,
  },
  deviceSince: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  cardChevronBtn: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  warrantyPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    height: 29,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    marginTop: 14,
  },
  warrantyText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  deviceStats: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 1,
  },
  statCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 10,
    borderRadius: 12,
    borderWidth: 1,
  },
  statIcon: {
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  batteryMarkText: {
    fontFamily: fonts.extrabold,
    fontSize: 10.5,
  },
  statLabel: {
    fontFamily: fonts.medium,
    fontSize: 10,
    marginBottom: 2,
  },
  statValue: {
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  trackerHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 11,
  },
  smallEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    marginBottom: 3,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 15.5,
    letterSpacing: -0.25,
  },
  trackerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  taskCounter: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  addMiniBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
  },
  addMiniText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  taskList: {
    gap: 9,
  },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 60,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  taskCheck: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskCopy: {
    flex: 1,
  },
  taskTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 3,
  },
  taskSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  urgentPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  urgentPillText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
  },
  logList: {
    gap: 9,
  },
  serviceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 64,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  timelineDate: {
    width: 40,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timelineDay: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
    lineHeight: 15,
  },
  timelineMonth: {
    fontFamily: fonts.extrabold,
    fontSize: 8.5,
    letterSpacing: 0.8,
    marginTop: 2,
  },
  serviceCopy: {
    flex: 1,
  },
  serviceTitle: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    marginBottom: 3,
  },
  serviceProvider: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  servicePrice: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  addServiceButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 42,
    marginTop: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  addServiceText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
});