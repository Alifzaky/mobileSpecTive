import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { testSupabaseConnection } from '../services/supabaseClient';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { SupabaseConfig, UserDevice } from '../types/lapify';
import { BottomSheetModal } from './BottomSheetModal';
import { Icon } from './Icon';

/* ---------------- Device Manager Modal ---------------- */

interface DeviceManagerModalProps {
  visible: boolean;
  devices: UserDevice[];
  activeDevice: UserDevice;
  onClose: () => void;
  onSelectDevice: (id: string) => void;
  onUpdateActiveDevice: (partial: Partial<UserDevice>) => void;
  onAddDevice: (payload: {
    brand: string;
    model: string;
    processor: string;
    ramLabel: string;
    storageLabel: string;
    warrantyMonthsLeft: number;
    batteryHealth: number;
  }) => void;
}

export function DeviceManagerModal({
  visible,
  devices,
  activeDevice,
  onClose,
  onSelectDevice,
  onUpdateActiveDevice,
  onAddDevice,
}: DeviceManagerModalProps) {
  const { colors } = useTheme();
  const [tab, setTab] = useState<'list' | 'edit' | 'add'>('list');

  const [batteryText, setBatteryText] = useState(
    String(activeDevice.batteryHealth),
  );
  const [warrantyText, setWarrantyText] = useState(
    String(activeDevice.warrantyMonthsLeft),
  );
  const [lastServiceText, setLastServiceText] = useState(
    activeDevice.lastServiceLabel,
  );

  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [processor, setProcessor] = useState('');
  const [ramLabel, setRamLabel] = useState('16GB DDR5');
  const [storageLabel, setStorageLabel] = useState('512GB NVMe');

  useEffect(() => {
    setBatteryText(String(activeDevice.batteryHealth));
    setWarrantyText(String(activeDevice.warrantyMonthsLeft));
    setLastServiceText(activeDevice.lastServiceLabel);
  }, [activeDevice, visible]);

  const handleSaveEdit = () => {
    const battery = Math.min(
      100,
      Math.max(10, Number.parseInt(batteryText, 10) || activeDevice.batteryHealth),
    );
    const warranty = Math.max(
      0,
      Number.parseInt(warrantyText, 10) || 0,
    );
    onUpdateActiveDevice({
      batteryHealth: battery,
      warrantyMonthsLeft: warranty,
      lastServiceLabel: lastServiceText.trim() || activeDevice.lastServiceLabel,
    });
    onClose();
  };

  const handleAdd = () => {
    if (!model.trim()) return;
    onAddDevice({
      brand: (brand.trim() || 'LAPTOP').toUpperCase(),
      model: model.trim(),
      processor: processor.trim() || 'Intel / AMD',
      ramLabel: ramLabel.trim() || '16GB',
      storageLabel: storageLabel.trim() || '512GB SSD',
      warrantyMonthsLeft: 12,
      batteryHealth: 100,
    });
    setBrand('');
    setModel('');
    setProcessor('');
    setTab('list');
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      title="Kelola Perangkat"
      subtitle="LAPTOPKU"
      onClose={onClose}
    >
      <View
        style={[
          styles.segmentWrap,
          { backgroundColor: colors.surfaceMuted, borderColor: colors.border },
        ]}
      >
        {(
          [
            { key: 'list', label: `Daftar (${devices.length})` },
            { key: 'edit', label: 'Edit Aktif' },
            { key: 'add', label: '+ Tambah' },
          ] as const
        ).map((item) => {
          const active = tab === item.key;
          return (
            <Pressable
              key={item.key}
              onPress={() => setTab(item.key)}
              style={[
                styles.segmentItem,
                active && { backgroundColor: colors.accentButtonBg },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  {
                    color: active ? colors.accentButtonText : colors.textMuted,
                  },
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {tab === 'list' ? (
        <View style={styles.stack}>
          {devices.map((dev) => {
            const selected = dev.id === activeDevice.id;
            return (
              <Pressable
                key={dev.id}
                onPress={() => {
                  onSelectDevice(dev.id);
                  onClose();
                }}
                style={[
                  styles.deviceOption,
                  {
                    backgroundColor: selected
                      ? colors.accentSoftBg
                      : colors.surface,
                    borderColor: selected ? colors.accent : colors.border,
                  },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.deviceBrand, { color: colors.textEyebrow }]}
                  >
                    {dev.brand} • {dev.registeredSince}
                  </Text>
                  <Text
                    style={[styles.deviceName, { color: colors.textPrimary }]}
                  >
                    {dev.model}
                  </Text>
                  <Text style={[styles.deviceMeta, { color: colors.textMuted }]}>
                    Baterai {dev.batteryHealth}% • Garansi {dev.warrantyMonthsLeft} Bln
                  </Text>
                </View>
                {selected ? (
                  <View
                    style={[
                      styles.activeBadge,
                      {
                        backgroundColor: colors.emeraldSoftBg,
                        borderColor: colors.borderEmerald,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.activeBadgeText,
                        { color: colors.emeraldText },
                      ]}
                    >
                      Aktif
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {tab === 'edit' ? (
        <View style={styles.stack}>
          <FieldLabel label={`Kesehatan Baterai (%) — ${activeDevice.model}`} />
          <TextInput
            value={batteryText}
            onChangeText={setBatteryText}
            keyboardType="number-pad"
            placeholder="91"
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

          <FieldLabel label="Sisa Garansi (Bulan)" />
          <TextInput
            value={warrantyText}
            onChangeText={setWarrantyText}
            keyboardType="number-pad"
            placeholder="8"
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

          <FieldLabel label="Label Servis Terakhir" />
          <TextInput
            value={lastServiceText}
            onChangeText={setLastServiceText}
            placeholder="3 Bln Lalu"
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
            onPress={handleSaveEdit}
            style={[styles.primaryBtn, { backgroundColor: colors.accentButtonBg }]}
          >
            <Text
              style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
            >
              Simpan Perubahan
            </Text>
          </Pressable>
        </View>
      ) : null}

      {tab === 'add' ? (
        <View style={styles.stack}>
          <FieldLabel label="Merek (contoh: ASUS, LENOVO, APPLE)" />
          <TextInput
            value={brand}
            onChangeText={setBrand}
            placeholder="ASUS"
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

          <FieldLabel label="Nama Model Laptop *" />
          <TextInput
            value={model}
            onChangeText={setModel}
            placeholder="ASUS Vivobook Pro 14"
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

          <FieldLabel label="Prosesor" />
          <TextInput
            value={processor}
            onChangeText={setProcessor}
            placeholder="AMD Ryzen 7 7840HS"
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

          <View style={styles.rowInputs}>
            <View style={{ flex: 1 }}>
              <FieldLabel label="RAM" />
              <TextInput
                value={ramLabel}
                onChangeText={setRamLabel}
                placeholder="16GB DDR5"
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
            </View>
            <View style={{ flex: 1 }}>
              <FieldLabel label="Storage" />
              <TextInput
                value={storageLabel}
                onChangeText={setStorageLabel}
                placeholder="512GB NVMe"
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
            </View>
          </View>

          <Pressable
            onPress={handleAdd}
            style={[
              styles.primaryBtn,
              {
                backgroundColor: colors.accentButtonBg,
                opacity: model.trim() ? 1 : 0.5,
              },
            ]}
          >
            <Icon name="plus" size={16} color={colors.accentButtonText} />
            <Text
              style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
            >
              Tambahkan Perangkat
            </Text>
          </Pressable>
        </View>
      ) : null}
    </BottomSheetModal>
  );
}

/* ---------------- Add Service Log Modal ---------------- */

interface AddServiceLogModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (payload: {
    title: string;
    provider: string;
    costIdr: number;
    serviceDate: string;
    notes: string;
  }) => void;
}

export function AddServiceLogModal({
  visible,
  onClose,
  onAdd,
}: AddServiceLogModalProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [provider, setProvider] = useState('');
  const [costText, setCostText] = useState('');
  const [serviceDate, setServiceDate] = useState(() =>
    new Date().toISOString().slice(0, 10),
  );
  const [notes, setNotes] = useState('');

  const handleSave = () => {
    if (!title.trim()) return;
    const costIdr = Number.parseInt(costText.replace(/[^0-9]/g, ''), 10) || 0;
    onAdd({
      title: title.trim(),
      provider: provider.trim() || 'Service Center Resmi',
      costIdr,
      serviceDate: /^\d{4}-\d{2}-\d{2}$/.test(serviceDate.trim())
        ? serviceDate.trim()
        : new Date().toISOString().slice(0, 10),
      notes: notes.trim(),
    });
    setTitle('');
    setProvider('');
    setCostText('');
    setNotes('');
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      title="Tambah Catatan Servis"
      subtitle="RIWAYAT PERAWATAN & UPGRADE"
      onClose={onClose}
    >
      <View style={styles.stack}>
        <FieldLabel label="Judul Servis / Upgrade *" />
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Contoh: Deep Cleaning & Repaste PTM7950"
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

        <FieldLabel label="Tempat Servis / Teknisi" />
        <TextInput
          value={provider}
          onChangeText={setProvider}
          placeholder="Lenovo Service Center"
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

        <View style={styles.rowInputs}>
          <View style={{ flex: 1 }}>
            <FieldLabel label="Biaya (Rp)" />
            <TextInput
              value={costText}
              onChangeText={setCostText}
              keyboardType="number-pad"
              placeholder="250000"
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
          </View>
          <View style={{ flex: 1 }}>
            <FieldLabel label="Tanggal (YYYY-MM-DD)" />
            <TextInput
              value={serviceDate}
              onChangeText={setServiceDate}
              placeholder="2026-11-29"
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
          </View>
        </View>

        <FieldLabel label="Catatan Tambahan" />
        <TextInput
          value={notes}
          onChangeText={setNotes}
          placeholder="Detail komponen atau garansi servis..."
          placeholderTextColor={colors.textEyebrow}
          multiline
          style={[
            styles.input,
            styles.textArea,
            {
              backgroundColor: colors.surfaceInput,
              borderColor: colors.border,
              color: colors.textPrimary,
            },
          ]}
        />

        <Pressable
          onPress={handleSave}
          style={[
            styles.primaryBtn,
            {
              backgroundColor: colors.accentButtonBg,
              opacity: title.trim() ? 1 : 0.5,
            },
          ]}
        >
          <Icon name="check" size={16} color={colors.accentButtonText} />
          <Text
            style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
          >
            Simpan ke Riwayat
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

/* ---------------- Add Maintenance Task Modal ---------------- */

interface AddTaskModalProps {
  visible: boolean;
  onClose: () => void;
  onAdd: (payload: {
    title: string;
    subtitle: string;
    urgent: boolean;
  }) => void;
}

export function AddTaskModal({ visible, onClose, onAdd }: AddTaskModalProps) {
  const { colors } = useTheme();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('Jadwal berikutnya: 3 bulan lagi');
  const [urgent, setUrgent] = useState(false);

  const handleSave = () => {
    if (!title.trim()) return;
    onAdd({
      title: title.trim(),
      subtitle: subtitle.trim() || 'Jadwal perawatan berkala',
      urgent,
    });
    setTitle('');
    setUrgent(false);
    onClose();
  };

  return (
    <BottomSheetModal
      visible={visible}
      title="Tambah Pengingat Perawatan"
      subtitle="JADWAL BERKALA"
      onClose={onClose}
    >
      <View style={styles.stack}>
        <FieldLabel label="Nama Perawatan *" />
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Contoh: Update BIOS & Driver GPU"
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

        <FieldLabel label="Keterangan Jadwal" />
        <TextInput
          value={subtitle}
          onChangeText={setSubtitle}
          placeholder="Jatuh tempo 7 hari lagi"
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
          onPress={() => setUrgent((v) => !v)}
          style={[
            styles.toggleRow,
            {
              backgroundColor: urgent ? colors.amberSoftBg : colors.surface,
              borderColor: urgent ? colors.borderAmber : colors.border,
            },
          ]}
        >
          <Text style={[styles.toggleLabel, { color: colors.textPrimary }]}>
            Tandai sebagai prioritas "Segera"
          </Text>
          <View
            style={[
              styles.checkBox,
              {
                borderColor: urgent ? colors.amber : colors.border,
                backgroundColor: urgent ? colors.amber : 'transparent',
              },
            ]}
          >
            {urgent ? (
              <Icon name="check" size={12} color="#0b1120" strokeWidth={2.8} />
            ) : null}
          </View>
        </Pressable>

        <Pressable
          onPress={handleSave}
          style={[
            styles.primaryBtn,
            {
              backgroundColor: colors.accentButtonBg,
              opacity: title.trim() ? 1 : 0.5,
            },
          ]}
        >
          <Icon name="plus" size={16} color={colors.accentButtonText} />
          <Text
            style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
          >
            Tambah Jadwal
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

/* ---------------- Supabase Config Modal ---------------- */

interface SupabaseConfigModalProps {
  visible: boolean;
  currentConfig: SupabaseConfig;
  onClose: () => void;
  onApplyConfig: (config: SupabaseConfig) => Promise<void>;
}

export function SupabaseConfigModal({
  visible,
  currentConfig,
  onClose,
  onApplyConfig,
}: SupabaseConfigModalProps) {
  const { colors } = useTheme();
  const [url, setUrl] = useState(currentConfig.url);
  const [anonKey, setAnonKey] = useState(currentConfig.anonKey);
  const [testing, setTesting] = useState(false);
  const [feedback, setFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  useEffect(() => {
    setUrl(currentConfig.url);
    setAnonKey(currentConfig.anonKey);
    setFeedback(null);
  }, [currentConfig, visible]);

  const handleTestAndSave = async () => {
    setTesting(true);
    setFeedback(null);
    const result = await testSupabaseConnection(url, anonKey);
    setFeedback({ ok: result.ok, message: result.message });
    if (result.ok || result.status === 'schema_missing') {
      await onApplyConfig({ url: url.trim(), anonKey: anonKey.trim() });
    }
    setTesting(false);
  };

  return (
    <BottomSheetModal
      visible={visible}
      title="Konfigurasi Supabase"
      subtitle="INTEGRASI POSTGRESQL CLOUD"
      onClose={onClose}
    >
      <View style={styles.stack}>
        <View
          style={[
            styles.infoBanner,
            {
              backgroundColor: colors.accentSoftBg,
              borderColor: colors.borderAccent,
            },
          ]}
        >
          <Text style={[styles.infoBannerTitle, { color: colors.accent }]}>
            Langkah Cepat Integrasi
          </Text>
          <Text style={[styles.infoBannerText, { color: colors.textSecondary }]}>
            1. Jalankan file supabase/setup_all.sql di SQL Editor Supabase Anda.
            {'\n'}2. Salin Project URL & Anon Key di bawah (atau isi file .env).
            {'\n'}3. Tekan "Tes & Hubungkan".
          </Text>
        </View>

        <FieldLabel label="Supabase Project URL" />
        <TextInput
          value={url}
          onChangeText={setUrl}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="https://xxxxx.supabase.co"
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

        <FieldLabel label="Supabase Anon / Publishable Key" />
        <TextInput
          value={anonKey}
          onChangeText={setAnonKey}
          autoCapitalize="none"
          autoCorrect={false}
          placeholder="eyJhbGciOi..."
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

        {feedback ? (
          <View
            style={[
              styles.feedbackBox,
              {
                backgroundColor: feedback.ok
                  ? colors.emeraldSoftBg
                  : colors.amberSoftBg,
                borderColor: feedback.ok
                  ? colors.borderEmerald
                  : colors.borderAmber,
              },
            ]}
          >
            <Text
              style={[
                styles.feedbackText,
                { color: feedback.ok ? colors.emeraldText : colors.amberText },
              ]}
            >
              {feedback.message}
            </Text>
          </View>
        ) : null}

        <Pressable
          onPress={handleTestAndSave}
          disabled={testing}
          style={[styles.primaryBtn, { backgroundColor: colors.accentButtonBg }]}
        >
          {testing ? (
            <ActivityIndicator size="small" color={colors.accentButtonText} />
          ) : (
            <Icon name="database" size={16} color={colors.accentButtonText} />
          )}
          <Text
            style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
          >
            {testing ? 'Menguji Koneksi...' : 'Tes & Hubungkan'}
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

function FieldLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.fieldLabel, { color: colors.textMuted }]}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 10,
  },
  segmentWrap: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 4,
    marginBottom: 14,
    gap: 4,
  },
  segmentItem: {
    flex: 1,
    height: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  segmentText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  deviceOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
  },
  deviceBrand: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1,
    marginBottom: 2,
  },
  deviceName: {
    fontFamily: fonts.bold,
    fontSize: 14,
    marginBottom: 2,
  },
  deviceMeta: {
    fontFamily: fonts.medium,
    fontSize: 11.5,
  },
  activeBadge: {
    borderWidth: 1,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  activeBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
  },
  fieldLabel: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    marginBottom: -4,
    marginTop: 2,
  },
  input: {
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontFamily: fonts.medium,
    fontSize: 13,
  },
  textArea: {
    height: 76,
    paddingTop: 11,
    textAlignVertical: 'top',
  },
  rowInputs: {
    flexDirection: 'row',
    gap: 10,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  toggleLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  checkBox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 13,
    marginTop: 4,
  },
  primaryBtnText: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
  },
  infoBanner: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 12,
  },
  infoBannerTitle: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    marginBottom: 4,
  },
  infoBannerText: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 17.5,
  },
  feedbackBox: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 11,
  },
  feedbackText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 17,
  },
});
