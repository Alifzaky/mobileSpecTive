import React, { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon } from '../components/Icon';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { PushTokenCard } from '../components/PushTokenCard';
import { useAuth } from '../context/AuthContext';
import { formatRupiah } from '../data/seedData';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type {
  DiagnosisHistoryEntry,
  LaptopCategory,
  LaptopSpec,
  SyncState,
  ThemePreference,
  UserProfile,
} from '../types/lapify';

interface ProfilScreenProps {
  profile: UserProfile;
  syncState: SyncState;
  syncing: boolean;
  bookmarkedLaptops: LaptopSpec[];
  diagnosisHistory: DiagnosisHistoryEntry[];
  deviceCount: number;
  onUpdateProfile: (partial: Partial<UserProfile>) => void;
  onSyncNow: () => Promise<void>;
  onOpenSupabaseConfig: () => void;
  onResetDemo: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onNavigateTab: (tab: 'Eksplorasi' | 'Laptopku' | 'Diagnosa') => void;
}

export function ProfilScreen({
  profile,
  syncState,
  syncing,
  bookmarkedLaptops,
  diagnosisHistory,
  deviceCount,
  onUpdateProfile,
  onSyncNow,
  onOpenSupabaseConfig,
  onResetDemo,
  onSignOut,
  onNavigateTab,
}: ProfilScreenProps) {
  const { colors, shadows, preference, setPreference } = useTheme();
  const { user, session } = useAuth();
  const [editingProfile, setEditingProfile] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const [nameDraft, setNameDraft] = useState(profile.fullName);
  const [emailDraft, setEmailDraft] = useState(profile.email);
  const sessionCallsign =
    typeof user?.user_metadata?.callsign === 'string'
      ? user.user_metadata.callsign.trim()
      : '';
  const displayName =
    profile.fullName?.trim() || sessionCallsign || 'Pengguna Spective';
  const displayEmail = profile.email?.trim() || user?.email || '';

  const themeOptions: {
    value: ThemePreference;
    label: string;
    icon: 'moon' | 'sun' | 'sparkles';
  }[] = [
    { value: 'dark', label: 'Gelap', icon: 'moon' },
    { value: 'light', label: 'Terang', icon: 'sun' },
    { value: 'system', label: 'Sistem', icon: 'sparkles' },
  ];

  const categories: Exclude<LaptopCategory, 'Semua'>[] = [
    'Coding',
    'Gaming',
    'Desain',
    'Kuliah',
  ];

  const statusMeta = {
    connected: {
      label: 'Terhubung ke Supabase',
      color: colors.emeraldText,
      bg: colors.emeraldSoftBg,
      border: colors.borderEmerald,
    },
    schema_missing: {
      label: 'Tabel Belum Dibuat',
      color: colors.amberText,
      bg: colors.amberSoftBg,
      border: colors.borderAmber,
    },
    unconfigured: {
      label: 'Mode Lokal (Belum Setup)',
      color: colors.amberText,
      bg: colors.amberSoftBg,
      border: colors.borderAmber,
    },
    offline_fallback: {
      label: 'Offline (Cache Lokal)',
      color: colors.danger,
      bg: colors.dangerSoftBg,
      border: colors.borderAmber,
    },
  }[syncState.status];

  const handleThemeChange = (mode: ThemePreference) => {
    if (profile.hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    setPreference(mode);
    onUpdateProfile({ themeMode: mode });
  };

  const handleSaveProfile = () => {
    onUpdateProfile({
      fullName: nameDraft.trim() || profile.fullName,
      email: emailDraft.trim() || profile.email,
    });
    setEditingProfile(false);
  };

  const confirmReset = () => {
    Alert.alert(
      'Reset Data Demo?',
      'Data perangkat, jadwal perawatan, log servis, dan preferensi akan dikembalikan ke awal.',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Reset',
          style: 'destructive',
          onPress: () => {
            onResetDemo().catch(() => {});
          },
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
            SPECTIVE • PENGATURAN
          </Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            Profil
          </Text>
        </View>
        <ThemeToggleButton hapticsEnabled={profile.hapticsEnabled} />
      </View>

      {/* Profile Identity Card */}
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          shadows.card,
        ]}
      >
        <View style={styles.profileRow}>
          <View
            style={[
              styles.avatar,
              {
                backgroundColor: colors.accentSoftBg,
                borderColor: colors.borderAccent,
              },
            ]}
          >
            <Icon name="profile" size={24} color={colors.accent} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={[styles.profileName, { color: colors.textPrimary }]}>
              {displayName}
            </Text>
            <Text style={[styles.profileEmail, { color: colors.textMuted }]}>
              {displayEmail || 'Belum ada email'}
            </Text>
            {session ? (
              <Text
                style={[styles.sessionMeta, { color: colors.emeraldText }]}
                numberOfLines={1}
              >
                Sesi Aktif • UID: {session.user.id.slice(0, 8)}...
              </Text>
            ) : null}
          </View>
          <Pressable
            onPress={() => {
              setNameDraft(displayName);
              setEmailDraft(displayEmail);
              setEditingProfile((v) => !v);
            }}
            style={[
              styles.editPill,
              {
                backgroundColor: colors.surfaceMuted,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={[styles.editPillText, { color: colors.accent }]}>
              {editingProfile ? 'Batal' : 'Edit'}
            </Text>
          </Pressable>
        </View>

        {editingProfile ? (
          <View style={[styles.editForm, { borderTopColor: colors.borderSoft }]}>
            <TextInput
              value={nameDraft}
              onChangeText={setNameDraft}
              placeholder="Nama lengkap"
              placeholderTextColor={colors.textEyebrow}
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
              value={emailDraft}
              onChangeText={setEmailDraft}
              placeholder="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              placeholderTextColor={colors.textEyebrow}
              style={[
                styles.input,
                {
                  backgroundColor: colors.surfaceInput,
                  borderColor: colors.border,
                  color: colors.textPrimary,
                },
              ]}
            />
            <Pressable
              onPress={handleSaveProfile}
              style={[styles.saveBtn, { backgroundColor: colors.accentButtonBg }]}
            >
              <Text
                style={[styles.saveBtnText, { color: colors.accentButtonText }]}
              >
                Simpan Profil
              </Text>
            </Pressable>
          </View>
        ) : (
          <View style={[styles.summaryStats, { borderTopColor: colors.borderSoft }]}>
            <Pressable
              onPress={() => onNavigateTab('Laptopku')}
              style={styles.summaryStatItem}
            >
              <Text style={[styles.statNum, { color: colors.textPrimary }]}>
                {deviceCount}
              </Text>
              <Text style={[styles.statCaption, { color: colors.textEyebrow }]}>
                Perangkat
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onNavigateTab('Eksplorasi')}
              style={styles.summaryStatItem}
            >
              <Text style={[styles.statNum, { color: colors.textPrimary }]}>
                {bookmarkedLaptops.length}
              </Text>
              <Text style={[styles.statCaption, { color: colors.textEyebrow }]}>
                Disimpan
              </Text>
            </Pressable>
            <Pressable
              onPress={() => onNavigateTab('Diagnosa')}
              style={styles.summaryStatItem}
            >
              <Text style={[styles.statNum, { color: colors.textPrimary }]}>
                {diagnosisHistory.length}
              </Text>
              <Text style={[styles.statCaption, { color: colors.textEyebrow }]}>
                Diagnosa
              </Text>
            </Pressable>
          </View>
        )}
      </View>

      {/* Theme Selector */}
      <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
        TAMPILAN & TEMA
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          shadows.soft,
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Mode Tema Aplikasi
        </Text>
        <Text style={[styles.cardSub, { color: colors.textMuted }]}>
          Pilih tema gelap, tema terang, atau ikuti pengaturan sistem perangkat.
        </Text>
        <View
          style={[
            styles.themeSegment,
            {
              backgroundColor: colors.surfaceMuted,
              borderColor: colors.border,
            },
          ]}
        >
          {themeOptions.map((opt) => {
            const active = preference === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => handleThemeChange(opt.value)}
                style={[
                  styles.themeSegmentBtn,
                  active && {
                    backgroundColor: colors.accentButtonBg,
                  },
                ]}
              >
                <Icon
                  name={opt.icon}
                  size={15}
                  color={active ? colors.accentButtonText : colors.textMuted}
                />
                <Text
                  style={[
                    styles.themeSegmentLabel,
                    {
                      color: active
                        ? colors.accentButtonText
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>
      </View>

      {/* Expo Push Notification */}
      <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
        NOTIFIKASI PERANGKAT
      </Text>
      <PushTokenCard />

      {/* Supabase Database Integration */}
      <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
        INTEGRASI DATABASE
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          shadows.soft,
        ]}
      >
        <View style={styles.dbHeaderRow}>
          <View style={styles.dbTitleWrap}>
            <View
              style={[
                styles.dbIconBox,
                {
                  backgroundColor: colors.accentSoftBg,
                  borderColor: colors.borderAccent,
                },
              ]}
            >
              <Icon name="database" size={18} color={colors.accent} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
                Supabase PostgreSQL
              </Text>
              <Text style={[styles.dbSyncLabel, { color: colors.textMuted }]}>
                {syncState.lastSyncedLabel}
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.statusPill,
              {
                backgroundColor: statusMeta.bg,
                borderColor: statusMeta.border,
              },
            ]}
          >
            <Text style={[styles.statusPillText, { color: statusMeta.color }]}>
              {statusMeta.label}
            </Text>
          </View>
        </View>

        <Text style={[styles.clientIdText, { color: colors.textEyebrow }]}>
          {session ? `Session UID: ${session.user.id}` : `Client ID: ${profile.clientId}`}
        </Text>

        {syncState.errorMessage ? (
          <Text style={[styles.errorText, { color: colors.amberText }]}>
            {syncState.errorMessage}
          </Text>
        ) : null}

        <View style={styles.dbActionsRow}>
          <Pressable
            onPress={() => {
              onSyncNow().catch(() => {});
            }}
            disabled={syncing}
            style={[
              styles.secondaryBtn,
              {
                flex: 1,
                borderColor: colors.border,
                backgroundColor: colors.surfaceMuted,
              },
            ]}
          >
            {syncing ? (
              <ActivityIndicator size="small" color={colors.accent} />
            ) : (
              <Icon name="refresh" size={15} color={colors.accent} />
            )}
            <Text style={[styles.secondaryBtnText, { color: colors.accent }]}>
              {syncing ? 'Menyinkronkan...' : 'Sinkronkan'}
            </Text>
          </Pressable>

          <Pressable
            onPress={onOpenSupabaseConfig}
            style={[
              styles.primaryBtn,
              { flex: 1, backgroundColor: colors.accentButtonBg },
            ]}
          >
            <Icon name="sliders" size={15} color={colors.accentButtonText} />
            <Text
              style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
            >
              Konfigurasi
            </Text>
          </Pressable>
        </View>
      </View>

      {/* Preferences */}
      <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
        PREFERENSI KOMPUTASI
      </Text>
      <View
        style={[
          styles.card,
          { backgroundColor: colors.surface, borderColor: colors.border },
          shadows.soft,
        ]}
      >
        <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>
          Fokus Penggunaan Utama
        </Text>
        <View style={styles.categoryWrap}>
          {categories.map((cat) => {
            const active = profile.preferredCategory === cat;
            return (
              <Pressable
                key={cat}
                onPress={() => onUpdateProfile({ preferredCategory: cat })}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor: active
                      ? colors.accentSoftBg
                      : colors.surfaceMuted,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryChipText,
                    { color: active ? colors.accent : colors.textMuted },
                  ]}
                >
                  {cat}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View style={[styles.switchRow, { borderTopColor: colors.borderSoft }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.switchTitle, { color: colors.textPrimary }]}>
              Umpan Balik Haptik
            </Text>
            <Text style={[styles.switchSub, { color: colors.textMuted }]}>
              Getaran halus saat menekan tombol & checklist
            </Text>
          </View>
          <Switch
            value={profile.hapticsEnabled}
            onValueChange={(val) => onUpdateProfile({ hapticsEnabled: val })}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#ffffff"
          />
        </View>

        <View style={[styles.switchRow, { borderTopColor: colors.borderSoft }]}>
          <View style={{ flex: 1 }}>
            <Text style={[styles.switchTitle, { color: colors.textPrimary }]}>
              Pengingat Perawatan Berkala
            </Text>
            <Text style={[styles.switchSub, { color: colors.textMuted }]}>
              Tampilkan badge prioritas untuk servis jatuh tempo
            </Text>
          </View>
          <Switch
            value={profile.remindersEnabled}
            onValueChange={(val) => onUpdateProfile({ remindersEnabled: val })}
            trackColor={{ false: colors.border, true: colors.accent }}
            thumbColor="#ffffff"
          />
        </View>
      </View>

      {/* Saved Laptops Preview */}
      {bookmarkedLaptops.length > 0 ? (
        <>
          <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
            LAPTOP TERSIMPAN ({bookmarkedLaptops.length})
          </Text>
          <View style={styles.listGap}>
            {bookmarkedLaptops.map((item) => (
              <Pressable
                key={item.id}
                onPress={() => onNavigateTab('Eksplorasi')}
                style={[
                  styles.savedRow,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Icon
                  name="bookmark"
                  size={16}
                  color={colors.accent}
                  filled
                />
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.savedTitle, { color: colors.textPrimary }]}
                  >
                    {item.model}
                  </Text>
                  <Text
                    style={[styles.savedSub, { color: colors.textMuted }]}
                  >
                    {item.compactSpecs} • {formatRupiah(item.priceIdr)}
                  </Text>
                </View>
                <Icon name="chevron" size={16} color={colors.textEyebrow} />
              </Pressable>
            ))}
          </View>
        </>
      ) : null}

      {/* Diagnosis History Preview */}
      {diagnosisHistory.length > 0 ? (
        <>
          <Text style={[styles.sectionEyebrow, { color: colors.textEyebrow }]}>
            RIWAYAT DIAGNOSA ({diagnosisHistory.length})
          </Text>
          <View style={styles.listGap}>
            {diagnosisHistory.slice(0, 3).map((entry) => (
              <View
                key={entry.id}
                style={[
                  styles.historyCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
              >
                <View style={styles.historyTop}>
                  <Text
                    style={[styles.historyDevice, { color: colors.textPrimary }]}
                  >
                    {entry.deviceName}
                  </Text>
                  <Text style={[styles.historyCost, { color: colors.accent }]}>
                    {formatRupiah(entry.estimatedMinIdr)} –{' '}
                    {formatRupiah(entry.estimatedMaxIdr)}
                  </Text>
                </View>
                <Text
                  style={[styles.historySymptoms, { color: colors.textMuted }]}
                >
                  {entry.selectedSymptoms.join(', ')}
                </Text>
              </View>
            ))}
          </View>
        </>
      ) : null}

      <Pressable
        onPress={confirmReset}
        style={[
          styles.resetBtn,
          {
            borderColor: colors.border,
            backgroundColor: colors.surface,
          },
        ]}
      >
        <Icon name="trash" size={15} color={colors.danger} />
        <Text style={[styles.resetText, { color: colors.danger }]}>
          Reset Data Demo
        </Text>
      </Pressable>

      <Pressable
        disabled={signingOut}
        onPress={() => {
          if (signingOut) return;
          setSigningOut(true);
          onSignOut()
            .catch((error: unknown) => {
              Alert.alert(
                'Gagal Keluar',
                error instanceof Error
                  ? error.message
                  : 'Sesi tidak dapat diakhiri. Silakan coba kembali.',
              );
            })
            .finally(() => {
              setSigningOut(false);
            });
        }}
        style={[
          styles.signOutButton,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: signingOut ? 0.65 : 1,
          },
        ]}
      >
        {signingOut ? (
          <ActivityIndicator size="small" color={colors.danger} />
        ) : (
          <Icon name="logout" size={15} color={colors.danger} />
        )}
        <Text style={[styles.signOutText, { color: colors.danger }]}>
          {signingOut ? 'Mengakhiri Sesi...' : 'Keluar dari Akun'}
        </Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 30,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 16,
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
  card: {
    borderRadius: 17,
    borderWidth: 1,
    padding: 15,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileName: {
    fontFamily: fonts.bold,
    fontSize: 16,
    marginBottom: 2,
  },
  profileEmail: {
    fontFamily: fonts.medium,
    fontSize: 12,
  },
  sessionMeta: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    marginTop: 3,
  },
  editPill: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 9,
    borderWidth: 1,
  },
  editPillText: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  editForm: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    gap: 10,
  },
  input: {
    height: 42,
    borderRadius: 11,
    borderWidth: 1,
    paddingHorizontal: 12,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  saveBtn: {
    height: 40,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnText: {
    fontFamily: fonts.extrabold,
    fontSize: 12.5,
  },
  summaryStats: {
    flexDirection: 'row',
    marginTop: 15,
    paddingTop: 13,
    borderTopWidth: 1,
  },
  summaryStatItem: {
    flex: 1,
    alignItems: 'center',
  },
  statNum: {
    fontFamily: fonts.extrabold,
    fontSize: 17,
  },
  statCaption: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    marginTop: 2,
  },
  sectionEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1.3,
    marginTop: 20,
    marginBottom: 9,
    marginLeft: 2,
  },
  cardTitle: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    marginBottom: 3,
  },
  cardSub: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
  },
  themeSegment: {
    flexDirection: 'row',
    borderRadius: 12,
    borderWidth: 1,
    padding: 4,
    gap: 4,
  },
  themeSegmentBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 36,
    borderRadius: 9,
  },
  themeSegmentLabel: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  dbHeaderRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 8,
  },
  dbTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  dbIconBox: {
    width: 38,
    height: 38,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dbSyncLabel: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  statusPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusPillText: {
    fontFamily: fonts.bold,
    fontSize: 10,
  },
  clientIdText: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    marginTop: 10,
  },
  errorText: {
    fontFamily: fonts.medium,
    fontSize: 11,
    marginTop: 6,
  },
  dbActionsRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 13,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 11,
  },
  primaryBtnText: {
    fontFamily: fonts.extrabold,
    fontSize: 12,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
  },
  secondaryBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  categoryWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 8,
    marginBottom: 14,
  },
  categoryChip: {
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  categoryChipText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    marginTop: 4,
    borderTopWidth: 1,
  },
  switchTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 2,
  },
  switchSub: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
  },
  listGap: {
    gap: 8,
  },
  savedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  savedTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 2,
  },
  savedSub: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  historyCard: {
    padding: 12,
    borderRadius: 13,
    borderWidth: 1,
  },
  historyTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
    gap: 8,
  },
  historyDevice: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    flex: 1,
  },
  historyCost: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  historySymptoms: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  resetBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    marginTop: 22,
  },
  resetText: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
  },
  signOutButton: {
    flexDirection: 'row',
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderWidth: 1,
    borderRadius: 13,
    marginTop: 10,
  },
  signOutText: {
    fontFamily: fonts.bold,
    fontSize: 13,
  },
});
