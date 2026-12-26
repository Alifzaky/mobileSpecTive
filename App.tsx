import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import * as Notifications from 'expo-notifications';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
  useFonts,
} from '@expo-google-fonts/inter';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { BottomNav } from './src/components/BottomNav';
import { AuthProvider, useAuth } from './src/context/AuthContext';
import {
  AddServiceLogModal,
  AddTaskModal,
  DeviceManagerModal,
  SupabaseConfigModal,
} from './src/components/DeviceModals';
import {
  CompareModal,
  LaptopDetailModal,
  NotificationsModal,
  QuizModal,
} from './src/components/ExploreModals';
import { HeaderGlow } from './src/components/HeaderGlow';
import {
  SEED_DEVICES,
  SEED_DIAGNOSIS_CATALOG,
  SEED_LAPTOPS,
  SEED_MAINTENANCE_TASKS,
  SEED_NOTIFICATIONS,
  SEED_SERVICE_LOGS,
  calculateQuizMatchScore,
  createInitialProfile,
} from './src/data/seedData';
import { CameraDiagnosisScreen } from './src/screens/CameraDiagnosisScreen';
import { AllLaptopsScreen } from './src/screens/AllLaptopsScreen';
import { AuthScreen } from './src/screens/AuthScreen';
import { DiagnosaScreen } from './src/screens/DiagnosaScreen';
import { EksplorasiScreen } from './src/screens/EksplorasiScreen';
import { LaptopkuScreen } from './src/screens/LaptopkuScreen';
import { ProfilScreen } from './src/screens/ProfilScreen';
import {
  deleteServiceLogFromSupabase,
  deleteTaskFromSupabase,
  loadLocalCache,
  pushDevicesToSupabase,
  pushDiagnosisHistoryToSupabase,
  pushNotificationsReadToSupabase,
  pushProfileToSupabase,
  pushSavedLaptopToSupabase,
  pushServiceLogToSupabase,
  pushTaskToSupabase,
  resetWorkspaceInSupabase,
  saveLocalCache,
  syncWithSupabase,
  type AppDatabaseState,
} from './src/services/databaseService';
import {
  loadEffectiveSupabaseConfig,
  saveSupabaseConfigOverride,
} from './src/services/supabaseClient';
import { ThemeProvider, useTheme } from './src/theme/ThemeContext';
import type {
  LaptopCategory,
  LaptopSpec,
  MaintenanceTask,
  NavTab,
  QuizAnswers,
  ServiceLog,
  SupabaseConfig,
  SyncState,
  ThemePreference,
  UserDevice,
  UserProfile,
} from './src/types/lapify';

// Mengatur perilaku notifikasi ketika aplikasi sedang berada di foreground.
// Handler harus didaftarkan pada scope module agar berlaku secara global.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

/**
 * Mengubah nilai screen dari payload push menjadi tab internal Spective.
 * Jika payload tidak dikenal/kosong, pengguna diarahkan ke tab Eksplorasi.
 */
function getDestinationFromNotification(
  data: Record<string, unknown> | undefined,
): NavTab {
  const requestedScreen = data?.screen;

  if (typeof requestedScreen !== 'string') {
    return 'Eksplorasi';
  }

  const normalizedScreen = requestedScreen
    .trim()
    .replace(/^\/+/, '')
    .toLowerCase();

  switch (normalizedScreen) {
    case 'laptopku':
    case 'my-laptop':
    case 'my_laptop':
      return 'Laptopku';
    case 'diagnosa':
    case 'diagnosis':
      return 'Diagnosa';
    case 'profil':
    case 'profile':
      return 'Profil';
    case 'eksplorasi':
    case 'explore':
    case 'home':
    default:
      return 'Eksplorasi';
  }
}

function LapifyAppShell({
  appState,
  setAppState,
  syncState,
  syncing,
  supabaseConfig,
  onSyncNow,
  onApplySupabaseConfig,
  onResetDemo,
  onSignOut,
}: {
  appState: AppDatabaseState;
  setAppState: React.Dispatch<React.SetStateAction<AppDatabaseState>>;
  syncState: SyncState;
  syncing: boolean;
  supabaseConfig: SupabaseConfig;
  onSyncNow: () => Promise<void>;
  onApplySupabaseConfig: (cfg: SupabaseConfig) => Promise<void>;
  onResetDemo: () => Promise<void>;
  onSignOut: () => Promise<void>;
}) {
  const { colors } = useTheme();
  const [activeNav, setActiveNav] = useState<NavTab>('Eksplorasi');
  const [exploreFilter, setExploreFilter] = useState<LaptopCategory>('Coding');
  const [quizCompleted, setQuizCompleted] = useState(false);
  const [showCameraDiagnosis, setShowCameraDiagnosis] = useState(false);
  const [showAllLaptops, setShowAllLaptops] = useState(false);
  const [allLaptopsInitialSearch, setAllLaptopsInitialSearch] = useState('');
  const [diagnosisPhotoUri, setDiagnosisPhotoUri] = useState<string | null>(null);

  // Modal state
  const [showNotifications, setShowNotifications] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [showCompare, setShowCompare] = useState(false);
  const [selectedLaptop, setSelectedLaptop] = useState<
    (LaptopSpec & { computedMatch: number }) | null
  >(null);
  const [showDeviceManager, setShowDeviceManager] = useState(false);
  const [showAddTask, setShowAddTask] = useState(false);
  const [showAddServiceLog, setShowAddServiceLog] = useState(false);
  const [showSupabaseConfig, setShowSupabaseConfig] = useState(false);

  const clientId = appState.profile.clientId;

  // Notification lifecycle: received (foreground), response (tap), dan cold-start.
  useEffect(() => {
    // Dipanggil saat notifikasi tiba ketika aplikasi sedang terbuka.
    const receivedSubscription =
      Notifications.addNotificationReceivedListener((notification) => {
        const data = notification.request.content.data;
        console.log('[Spective] Notifikasi diterima:', data);
      });

    // Dipanggil saat pengguna mengetuk notifikasi dari system tray.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const data = response.notification.request.content.data;
        const destination = getDestinationFromNotification(data);
        setActiveNav(destination);
        setShowNotifications(false);
        setShowCameraDiagnosis(false);
        setShowAllLaptops(false);
      });

    // Menangani notifikasi yang menjadi penyebab aplikasi dibuka (cold-start).
    Notifications.getLastNotificationResponseAsync()
      .then((lastResponse) => {
        if (!lastResponse) return;

        const data = lastResponse.notification.request.content.data;
        const destination = getDestinationFromNotification(data);
        setActiveNav(destination);
        setShowNotifications(false);
        setShowCameraDiagnosis(false);
        setShowAllLaptops(false);
      })
      .catch((error) => {
        console.warn('[Spective] Gagal membaca notifikasi saat cold-start:', error);
      });

    // Bersihkan listener saat komponen dilepas agar tidak terjadi memory leak.
    return () => {
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, []);

  const activeDevice = useMemo<UserDevice>(() => {
    return (
      appState.devices.find((d) => d.isActive) ??
      appState.devices[0] ??
      SEED_DEVICES[0]
    );
  }, [appState.devices]);

  const quizAnswers = useMemo<QuizAnswers>(
    () => ({
      category: appState.profile.preferredCategory,
      budgetTier: appState.profile.budgetTier,
      priority: appState.profile.priority,
      screenPref: appState.profile.screenPref,
    }),
    [appState.profile],
  );

  const scoredAllLaptops = useMemo(() => {
    return appState.laptops
      .map((l) => ({
        ...l,
        computedMatch: quizCompleted
          ? calculateQuizMatchScore(l, quizAnswers)
          : l.baseMatchScore,
      }))
      .sort((a, b) => b.computedMatch - a.computedMatch);
  }, [appState.laptops, quizCompleted, quizAnswers]);

  const scoredComparedLaptops = useMemo(() => {
    return appState.laptops
      .filter((l) => appState.comparedIds.includes(l.id))
      .map((l) => ({
        ...l,
        computedMatch: quizCompleted
          ? calculateQuizMatchScore(l, quizAnswers)
          : l.baseMatchScore,
      }));
  }, [appState.laptops, appState.comparedIds, quizCompleted, quizAnswers]);

  const bookmarkedLaptops = useMemo(() => {
    return appState.laptops.filter((l) =>
      appState.bookmarkedIds.includes(l.id),
    );
  }, [appState.laptops, appState.bookmarkedIds]);

  const unreadNotifications = useMemo(
    () => appState.notifications.filter((n) => !n.isRead).length,
    [appState.notifications],
  );

  const updateProfile = useCallback(
    (partial: Partial<UserProfile>) => {
      setAppState((prev) => {
        const nextProfile: UserProfile = {
          ...prev.profile,
          ...partial,
          updatedAt: new Date().toISOString(),
        };
        pushProfileToSupabase(nextProfile).catch(() => {});
        return { ...prev, profile: nextProfile };
      });
    },
    [setAppState],
  );

  const toggleBookmark = useCallback(
    (laptopId: string) => {
      setAppState((prev) => {
        const exists = prev.bookmarkedIds.includes(laptopId);
        const bookmarkedIds = exists
          ? prev.bookmarkedIds.filter((id) => id !== laptopId)
          : [...prev.bookmarkedIds, laptopId];
        const isCompared = prev.comparedIds.includes(laptopId);
        pushSavedLaptopToSupabase(
          prev.profile.clientId,
          laptopId,
          !exists,
          isCompared,
        ).catch(() => {});
        return { ...prev, bookmarkedIds };
      });
    },
    [setAppState],
  );

  const toggleCompare = useCallback(
    (laptopId: string) => {
      setAppState((prev) => {
        const exists = prev.comparedIds.includes(laptopId);
        const comparedIds = exists
          ? prev.comparedIds.filter((id) => id !== laptopId)
          : [...prev.comparedIds, laptopId];
        const isBookmarked = prev.bookmarkedIds.includes(laptopId);
        pushSavedLaptopToSupabase(
          prev.profile.clientId,
          laptopId,
          isBookmarked,
          !exists,
        ).catch(() => {});
        return { ...prev, comparedIds };
      });
    },
    [setAppState],
  );

  const handleSubmitQuiz = useCallback(
    (answers: QuizAnswers) => {
      setQuizCompleted(true);
      setExploreFilter(answers.category);
      updateProfile({
        preferredCategory: answers.category,
        budgetTier: answers.budgetTier,
        priority: answers.priority,
        screenPref: answers.screenPref,
      });
    },
    [updateProfile],
  );

  const handleMarkAllRead = useCallback(() => {
    setAppState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    pushNotificationsReadToSupabase(clientId).catch(() => {});
  }, [clientId, setAppState]);

  const handleRegisterLaptopAsMine = useCallback(
    (laptop: LaptopSpec) => {
      const now = new Date();
      const monthNames = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'Mei',
        'Jun',
        'Jul',
        'Agu',
        'Sep',
        'Okt',
        'Nov',
        'Des',
      ];
      const regLabel = `${monthNames[now.getMonth()]} ${now.getFullYear()}`;
      const newDeviceId = `device-${laptop.id}-${Date.now()}`;
      const newDevice: UserDevice = {
        id: newDeviceId,
        brand: laptop.brand,
        model: laptop.model,
        registeredSince: regLabel,
        warrantyMonthsLeft: 12,
        batteryHealth: 100,
        lastServiceLabel: 'Baru Terdaftar',
        processor: laptop.processor,
        ramLabel: `${laptop.ramGb}GB`,
        storageLabel: `${laptop.storageGb >= 1024 ? '1TB' : `${laptop.storageGb}GB`} SSD`,
        serialNumber: '',
        isActive: true,
      };
      const starterTask: MaintenanceTask = {
        id: `task-check-${Date.now()}`,
        deviceId: newDeviceId,
        title: 'Cek Kesehatan Awal & Update Driver',
        subtitle: 'Rekomendasi perangkat baru',
        statusBadge: 'Segera',
        completed: false,
        completedAt: null,
        intervalMonths: 3,
      };

      setAppState((prev) => {
        const updatedDevices = prev.devices
          .map((d) => ({ ...d, isActive: false }))
          .concat(newDevice);
        pushDevicesToSupabase(prev.profile.clientId, updatedDevices).catch(
          () => {},
        );
        pushTaskToSupabase(prev.profile.clientId, starterTask).catch(() => {});
        return {
          ...prev,
          devices: updatedDevices,
          tasks: [starterTask, ...prev.tasks],
        };
      });
      setActiveNav('Laptopku');
    },
    [setAppState],
  );

  const handleSelectActiveDevice = useCallback(
    (deviceId: string) => {
      setAppState((prev) => {
        const updated = prev.devices.map((d) => ({
          ...d,
          isActive: d.id === deviceId,
        }));
        pushDevicesToSupabase(prev.profile.clientId, updated).catch(() => {});
        return { ...prev, devices: updated };
      });
    },
    [setAppState],
  );

  const handleUpdateActiveDevice = useCallback(
    (partial: Partial<UserDevice>) => {
      setAppState((prev) => {
        const updated = prev.devices.map((d) =>
          d.id === activeDevice.id ? { ...d, ...partial } : d,
        );
        pushDevicesToSupabase(prev.profile.clientId, updated).catch(() => {});
        return { ...prev, devices: updated };
      });
    },
    [activeDevice.id, setAppState],
  );

  const handleAddDevice = useCallback(
    (payload: {
      brand: string;
      model: string;
      processor: string;
      ramLabel: string;
      storageLabel: string;
      warrantyMonthsLeft: number;
      batteryHealth: number;
    }) => {
      const now = new Date();
      const monthNames = [
        'Jan',
        'Feb',
        'Mar',
        'Apr',
        'Mei',
        'Jun',
        'Jul',
        'Agu',
        'Sep',
        'Okt',
        'Nov',
        'Des',
      ];
      const newDeviceId = `device-${Date.now()}`;
      const created: UserDevice = {
        id: newDeviceId,
        brand: payload.brand,
        model: payload.model,
        registeredSince: `${monthNames[now.getMonth()]} ${now.getFullYear()}`,
        warrantyMonthsLeft: payload.warrantyMonthsLeft,
        batteryHealth: payload.batteryHealth,
        lastServiceLabel: 'Baru Terdaftar',
        processor: payload.processor,
        ramLabel: payload.ramLabel,
        storageLabel: payload.storageLabel,
        serialNumber: '',
        isActive: true,
      };
      setAppState((prev) => {
        const updated = prev.devices
          .map((d) => ({ ...d, isActive: false }))
          .concat(created);
        pushDevicesToSupabase(prev.profile.clientId, updated).catch(() => {});
        return { ...prev, devices: updated };
      });
    },
    [setAppState],
  );

  const handleToggleTask = useCallback(
    (taskId: string) => {
      setAppState((prev) => {
        const nextTasks = prev.tasks.map((task) => {
          if (task.id !== taskId) return task;
          const completed = !task.completed;
          const updated: MaintenanceTask = {
            ...task,
            completed,
            completedAt: completed ? new Date().toISOString() : null,
          };
          pushTaskToSupabase(prev.profile.clientId, updated).catch(() => {});
          return updated;
        });
        return { ...prev, tasks: nextTasks };
      });
    },
    [setAppState],
  );

  const handleAddTask = useCallback(
    (payload: { title: string; subtitle: string; urgent: boolean }) => {
      const created: MaintenanceTask = {
        id: `task-${Date.now()}`,
        deviceId: activeDevice.id,
        title: payload.title,
        subtitle: payload.subtitle,
        statusBadge: payload.urgent ? 'Segera' : null,
        completed: false,
        completedAt: null,
        intervalMonths: 3,
      };
      setAppState((prev) => {
        pushTaskToSupabase(prev.profile.clientId, created).catch(() => {});
        return { ...prev, tasks: [created, ...prev.tasks] };
      });
    },
    [activeDevice.id, setAppState],
  );

  const handleDeleteTask = useCallback(
    (taskId: string) => {
      setAppState((prev) => {
        deleteTaskFromSupabase(prev.profile.clientId, taskId).catch(() => {});
        return {
          ...prev,
          tasks: prev.tasks.filter((t) => t.id !== taskId),
        };
      });
    },
    [setAppState],
  );

  const handleAddServiceLog = useCallback(
    (payload: {
      title: string;
      provider: string;
      costIdr: number;
      serviceDate: string;
      notes: string;
    }) => {
      const created: ServiceLog = {
        id: `log-${Date.now()}`,
        deviceId: activeDevice.id,
        title: payload.title,
        provider: payload.provider,
        costIdr: payload.costIdr,
        serviceDate: payload.serviceDate,
        notes: payload.notes,
      };
      setAppState((prev) => {
        const updatedDevices = prev.devices.map((d) =>
          d.id === activeDevice.id
            ? { ...d, lastServiceLabel: 'Baru Saja' }
            : d,
        );
        pushServiceLogToSupabase(prev.profile.clientId, created).catch(
          () => {},
        );
        pushDevicesToSupabase(prev.profile.clientId, updatedDevices).catch(
          () => {},
        );
        return {
          ...prev,
          devices: updatedDevices,
          serviceLogs: [created, ...prev.serviceLogs],
        };
      });
    },
    [activeDevice.id, setAppState],
  );

  const handleDeleteServiceLog = useCallback(
    (logId: string) => {
      setAppState((prev) => {
        deleteServiceLogFromSupabase(prev.profile.clientId, logId).catch(
          () => {},
        );
        return {
          ...prev,
          serviceLogs: prev.serviceLogs.filter((l) => l.id !== logId),
        };
      });
    },
    [setAppState],
  );

  const handleSaveDiagnosis = useCallback(
    (payload: {
      selectedSymptoms: string[];
      estimatedMinIdr: number;
      estimatedMaxIdr: number;
      summaryNote: string;
    }) => {
      const entry = {
        id: `diag-hist-${Date.now()}`,
        deviceId: activeDevice.id,
        deviceName: activeDevice.model,
        selectedSymptoms: payload.selectedSymptoms,
        estimatedMinIdr: payload.estimatedMinIdr,
        estimatedMaxIdr: payload.estimatedMaxIdr,
        summaryNote: payload.summaryNote,
        createdAt: new Date().toISOString(),
      };
      setAppState((prev) => {
        pushDiagnosisHistoryToSupabase(prev.profile.clientId, entry).catch(
          () => {},
        );
        return {
          ...prev,
          diagnosisHistory: [entry, ...prev.diagnosisHistory],
        };
      });
    },
    [activeDevice.id, activeDevice.model, setAppState],
  );

  return (
    <SafeAreaView
      style={[styles.root, { backgroundColor: colors.bg }]}
      edges={['top', 'left', 'right']}
    >
      <StatusBar style={colors.statusBarStyle} />
      <HeaderGlow />

      <View style={styles.content}>
        {showCameraDiagnosis ? (
          <CameraDiagnosisScreen
            deviceName={`${activeDevice.brand} ${activeDevice.model}`}
            onClose={() => setShowCameraDiagnosis(false)}
            onUsePhoto={(uri) => {
              setDiagnosisPhotoUri(uri);
              setShowCameraDiagnosis(false);
            }}
          />
        ) : showAllLaptops ? (
          <AllLaptopsScreen
            laptops={scoredAllLaptops}
            bookmarkedIds={appState.bookmarkedIds}
            comparedIds={appState.comparedIds}
            hapticsEnabled={appState.profile.hapticsEnabled}
            initialSearchQuery={allLaptopsInitialSearch}
            onClose={() => setShowAllLaptops(false)}
            onToggleCompare={toggleCompare}
            onToggleBookmark={toggleBookmark}
            onOpenCompare={() => setShowCompare(true)}
            onSelectLaptop={(laptop) => setSelectedLaptop(laptop)}
          />
        ) : (
          <>
            {activeNav === 'Eksplorasi' ? (
              <EksplorasiScreen
                laptops={appState.laptops}
                bookmarkedIds={appState.bookmarkedIds}
                comparedIds={appState.comparedIds}
                unreadNotifications={unreadNotifications}
                activeFilter={exploreFilter}
                quizAnswers={quizAnswers}
                quizCompleted={quizCompleted}
                hapticsEnabled={appState.profile.hapticsEnabled}
                onChangeFilter={setExploreFilter}
                onToggleCompare={toggleCompare}
                onToggleBookmark={toggleBookmark}
                onOpenNotifications={() => setShowNotifications(true)}
                onOpenQuiz={() => setShowQuiz(true)}
                onOpenCompare={() => setShowCompare(true)}
                onOpenAllLaptops={(initialSearch = '') => {
                  setAllLaptopsInitialSearch(initialSearch);
                  setShowAllLaptops(true);
                }}
                onSelectLaptop={(laptop) => setSelectedLaptop(laptop)}
              />
            ) : null}

            {activeNav === 'Laptopku' ? (
              <LaptopkuScreen
                activeDevice={activeDevice}
                tasks={appState.tasks}
                serviceLogs={appState.serviceLogs}
                hapticsEnabled={appState.profile.hapticsEnabled}
                remindersEnabled={appState.profile.remindersEnabled}
                onToggleTask={handleToggleTask}
                onDeleteTask={handleDeleteTask}
                onDeleteServiceLog={handleDeleteServiceLog}
                onOpenDeviceManager={() => setShowDeviceManager(true)}
                onOpenAddTask={() => setShowAddTask(true)}
                onOpenAddServiceLog={() => setShowAddServiceLog(true)}
              />
            ) : null}

            {activeNav === 'Diagnosa' ? (
              <DiagnosaScreen
                catalog={appState.diagnosisCatalog}
                activeDevice={activeDevice}
                hapticsEnabled={appState.profile.hapticsEnabled}
                diagnosisPhotoUri={diagnosisPhotoUri}
                onOpenCamera={() => setShowCameraDiagnosis(true)}
                onRemoveDiagnosisPhoto={() => setDiagnosisPhotoUri(null)}
                onSaveDiagnosis={handleSaveDiagnosis}
              />
            ) : null}

            {activeNav === 'Profil' ? (
              <ProfilScreen
                profile={appState.profile}
                syncState={syncState}
                syncing={syncing}
                bookmarkedLaptops={bookmarkedLaptops}
                diagnosisHistory={appState.diagnosisHistory}
                deviceCount={appState.devices.length}
                onUpdateProfile={updateProfile}
                onSyncNow={onSyncNow}
                onOpenSupabaseConfig={() => setShowSupabaseConfig(true)}
                onResetDemo={onResetDemo}
                onNavigateTab={(tab) => setActiveNav(tab)}
                onSignOut={onSignOut}
              />
            ) : null}
          </>
        )}
      </View>

      {!showCameraDiagnosis && !showAllLaptops ? (
        <BottomNav
          activeNav={activeNav}
          onSelect={setActiveNav}
          hapticsEnabled={appState.profile.hapticsEnabled}
        />
      ) : null}

      {/* Modals */}
      <NotificationsModal
        visible={showNotifications}
        notifications={appState.notifications}
        onClose={() => setShowNotifications(false)}
        onMarkAllRead={handleMarkAllRead}
      />

      <QuizModal
        visible={showQuiz}
        initialAnswers={quizAnswers}
        onClose={() => setShowQuiz(false)}
        onSubmit={handleSubmitQuiz}
      />

      <CompareModal
        visible={showCompare}
        laptops={scoredComparedLaptops}
        onClose={() => setShowCompare(false)}
        onRemove={toggleCompare}
      />

      <LaptopDetailModal
        laptop={selectedLaptop}
        isBookmarked={
          selectedLaptop
            ? appState.bookmarkedIds.includes(selectedLaptop.id)
            : false
        }
        isCompared={
          selectedLaptop
            ? appState.comparedIds.includes(selectedLaptop.id)
            : false
        }
        onClose={() => setSelectedLaptop(null)}
        onToggleBookmark={toggleBookmark}
        onToggleCompare={toggleCompare}
        onRegisterAsMine={handleRegisterLaptopAsMine}
      />

      <DeviceManagerModal
        visible={showDeviceManager}
        devices={appState.devices}
        activeDevice={activeDevice}
        onClose={() => setShowDeviceManager(false)}
        onSelectDevice={handleSelectActiveDevice}
        onUpdateActiveDevice={handleUpdateActiveDevice}
        onAddDevice={handleAddDevice}
      />

      <AddTaskModal
        visible={showAddTask}
        onClose={() => setShowAddTask(false)}
        onAdd={handleAddTask}
      />

      <AddServiceLogModal
        visible={showAddServiceLog}
        onClose={() => setShowAddServiceLog(false)}
        onAdd={handleAddServiceLog}
      />

      <SupabaseConfigModal
        visible={showSupabaseConfig}
        currentConfig={supabaseConfig}
        onClose={() => setShowSupabaseConfig(false)}
        onApplyConfig={onApplySupabaseConfig}
      />
    </SafeAreaView>
  );
}

const createBootState = (): AppDatabaseState => ({
  profile: createInitialProfile('client-booting'),
  laptops: SEED_LAPTOPS,
  diagnosisCatalog: SEED_DIAGNOSIS_CATALOG,
  bookmarkedIds: ['asus-zenbook-14-oled'],
  comparedIds: ['asus-zenbook-14-oled', 'lenovo-yoga-slim-7'],
  devices: SEED_DEVICES,
  tasks: SEED_MAINTENANCE_TASKS,
  serviceLogs: SEED_SERVICE_LOGS,
  diagnosisHistory: [],
  notifications: SEED_NOTIFICATIONS,
});

function AppContent() {
  const { isLoading: authLoading, session, refreshAuthClient, signOut } =
    useAuth();
  const authUserId = session?.user.id ?? null;
  const authEmail = session?.user.email ?? '';
  const rawCallsign = session?.user.user_metadata?.callsign;
  const authCallsign =
    typeof rawCallsign === 'string' && rawCallsign.trim()
      ? rawCallsign.trim()
      : authEmail.split('@')[0] || 'Pengguna Spective';
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
    Inter_800ExtraBold,
  });

  const [appState, setAppState] = useState<AppDatabaseState>(createBootState);
  const [hydrated, setHydrated] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [supabaseConfig, setSupabaseConfig] = useState<SupabaseConfig>({
    url: '',
    anonKey: '',
  });
  const [syncState, setSyncState] = useState<SyncState>({
    status: 'unconfigured',
    lastSyncedLabel: 'Memuat database...',
  });

  useEffect(() => {
    let active = true;
    void loadEffectiveSupabaseConfig().then((config) => {
      if (active) setSupabaseConfig(config);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (authLoading) return;

    if (!authUserId) {
      setHydrated(false);
      setSyncing(false);
      setAppState(createBootState());
      setSyncState({
        status: 'unconfigured',
        lastSyncedLabel: 'Memuat database...',
      });
      return;
    }

    let active = true;
    setHydrated(false);

    (async () => {
      const profileOverrides = {
        authUserId,
        fullName: authCallsign,
        email: authEmail,
      };
      const local = await loadLocalCache(authUserId, profileOverrides);
      if (!active) return;
      setAppState(local);
      setHydrated(true);

      setSyncing(true);
      const result = await syncWithSupabase(local);
      if (!active) return;
      setAppState(result.state);
      setSyncState(result.sync);
      setSyncing(false);
    })();

    return () => {
      active = false;
    };
  }, [authLoading, authUserId, authEmail, authCallsign]);

  useEffect(() => {
    if (!hydrated || !authUserId || appState.profile.clientId !== authUserId) {
      return;
    }
    saveLocalCache(appState);
  }, [hydrated, authUserId, appState]);

  const handleSyncNow = useCallback(async () => {
    setSyncing(true);
    const result = await syncWithSupabase(appState);
    setAppState(result.state);
    setSyncState(result.sync);
    setSyncing(false);
  }, [appState]);

  const handleApplySupabaseConfig = useCallback(
    async (cfg: SupabaseConfig) => {
      await saveSupabaseConfigOverride(cfg);
      setSupabaseConfig(cfg);
      refreshAuthClient();
      if (!authUserId) return;
      setSyncing(true);
      const result = await syncWithSupabase(appState);
      setAppState(result.state);
      setSyncState(result.sync);
      setSyncing(false);
    },
    [appState, authUserId, refreshAuthClient],
  );

  const handleResetDemo = useCallback(async () => {
    setSyncing(true);
    const fresh = await resetWorkspaceInSupabase(appState.profile.clientId, {
      authUserId,
      fullName: authCallsign,
      email: authEmail,
    });
    setAppState(fresh);
    const result = await syncWithSupabase(fresh);
    setAppState(result.state);
    setSyncState(result.sync);
    setSyncing(false);
  }, [appState.profile.clientId, authUserId, authCallsign, authEmail]);

  const handleChangeThemePreference = useCallback((next: ThemePreference) => {
    setAppState((prev) => {
      const nextProfile = {
        ...prev.profile,
        themeMode: next,
        updatedAt: new Date().toISOString(),
      };
      if (nextProfile.clientId && nextProfile.clientId !== 'client-booting') {
        pushProfileToSupabase(nextProfile).catch(() => {});
      }
      return { ...prev, profile: nextProfile };
    });
  }, []);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider
        preference={appState.profile.themeMode}
        onChangePreference={handleChangeThemePreference}
      >
        {authLoading || (session && !hydrated) ? (
          <AuthLoadingScreen />
        ) : session ? (
          <LapifyAppShell
            appState={appState}
            setAppState={setAppState}
            syncState={syncState}
            syncing={syncing}
            supabaseConfig={supabaseConfig}
            onSyncNow={handleSyncNow}
            onApplySupabaseConfig={handleApplySupabaseConfig}
            onResetDemo={handleResetDemo}
            onSignOut={signOut}
          />
        ) : (
          <AuthScreen
            supabaseConfig={supabaseConfig}
            onApplySupabaseConfig={handleApplySupabaseConfig}
          />
        )}
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function AuthLoadingScreen() {
  const { colors } = useTheme();
  return (
    <View style={[styles.authLoading, { backgroundColor: colors.bg }]}>
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={[styles.authLoadingText, { color: colors.textMuted }]}>
        Memulihkan sesi...
      </Text>
    </View>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    position: 'relative',
  },
  content: {
    flex: 1,
    zIndex: 1,
  },
  authLoading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  authLoadingText: {
    fontFamily: 'Inter_500Medium',
    fontSize: 14,
  },
});
