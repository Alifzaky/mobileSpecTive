import React, { useMemo, useState } from 'react';
import {
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { Icon } from '../components/Icon';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { formatRupiah } from '../data/seedData';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { DiagnosisCatalogItem, UserDevice } from '../types/lapify';

interface DiagnosaScreenProps {
  catalog: DiagnosisCatalogItem[];
  activeDevice: UserDevice;
  hapticsEnabled: boolean;
  diagnosisPhotoUri: string | null;
  onOpenCamera: () => void;
  onRemoveDiagnosisPhoto: () => void;
  onSaveDiagnosis: (payload: {
    selectedSymptoms: string[];
    estimatedMinIdr: number;
    estimatedMaxIdr: number;
    summaryNote: string;
  }) => void;
}

export function DiagnosaScreen({
  catalog,
  activeDevice,
  hapticsEnabled,
  diagnosisPhotoUri,
  onOpenCamera,
  onRemoveDiagnosisPhoto,
  onSaveDiagnosis,
}: DiagnosaScreenProps) {
  const { colors, shadows } = useTheme();
  const [selectedSymptoms, setSelectedSymptoms] = useState<string[]>([
    'Cepat Panas',
  ]);
  const [savedToast, setSavedToast] = useState(false);

  const toggleSymptom = (symptomKey: string) => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    setSavedToast(false);
    setSelectedSymptoms((current) =>
      current.includes(symptomKey)
        ? current.filter((item) => item !== symptomKey)
        : [...current, symptomKey],
    );
  };

  const matchedEstimates = useMemo(() => {
    if (selectedSymptoms.length === 0) {
      return catalog.slice(0, 2);
    }
    return catalog.filter((item) =>
      selectedSymptoms.includes(item.symptomKey),
    );
  }, [catalog, selectedSymptoms]);

  const totalRange = useMemo(() => {
    if (selectedSymptoms.length === 0) return { min: 0, max: 0 };
    return matchedEstimates.reduce(
      (acc, item) => ({
        min: acc.min + item.minCostIdr,
        max: acc.max + item.maxCostIdr,
      }),
      { min: 0, max: 0 },
    );
  }, [matchedEstimates, selectedSymptoms.length]);

  const handleSave = () => {
    if (selectedSymptoms.length === 0) return;
    if (hapticsEnabled) {
      Haptics.notificationAsync(
        Haptics.NotificationFeedbackType.Success,
      ).catch(() => {});
    }
    const summaryNote = matchedEstimates
      .map((item) => `${item.symptomKey}: ${item.serviceTitle}`)
      .join(' • ');
    onSaveDiagnosis({
      selectedSymptoms,
      estimatedMinIdr: totalRange.min,
      estimatedMaxIdr: totalRange.max,
      summaryNote,
    });
    setSavedToast(true);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.eyebrow, { color: colors.textEyebrow }]}>
            BANTUAN PERANGKAT
          </Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            Diagnosa Kendala
          </Text>
          <Text style={[styles.headerSubtitle, { color: colors.textMuted }]}>
            Pilih gejala yang sedang dialami laptopmu
          </Text>
        </View>
        <View style={styles.headerActions}>
          <ThemeToggleButton hapticsEnabled={hapticsEnabled} />
          <View
            style={[
              styles.headerIconBadge,
              {
                backgroundColor: colors.accentSoftBg,
                borderColor: colors.borderAccent,
              },
            ]}
          >
            <Icon name="stethoscope" size={21} color={colors.accent} />
          </View>
        </View>
      </View>

      {/* Camera diagnosis entry point */}
      <Pressable
        onPress={onOpenCamera}
        style={({ pressed }) => [
          styles.cameraScanCard,
          {
            backgroundColor: colors.surface,
            borderColor: diagnosisPhotoUri ? colors.borderEmerald : colors.borderAccent,
            transform: [{ scale: pressed ? 0.99 : 1 }],
          },
          shadows.soft,
        ]}
      >
        <View
          style={[
            styles.cameraScanIcon,
            { backgroundColor: diagnosisPhotoUri ? colors.emeraldSoftBg : colors.accentSoftBg },
          ]}
        >
          <Icon
            name={diagnosisPhotoUri ? 'check' : 'camera'}
            size={21}
            color={diagnosisPhotoUri ? colors.emeraldText : colors.accent}
          />
        </View>
        <View style={styles.cameraScanCopy}>
          <Text style={[styles.cameraScanEyebrow, { color: colors.accent }]}>
            {diagnosisPhotoUri ? 'FOTO SUDAH DITAMBAHKAN' : 'FITUR KAMERA'}
          </Text>
          <Text style={[styles.cameraScanTitle, { color: colors.textPrimary }]}>
            {diagnosisPhotoUri ? 'Foto Kondisi Laptop' : 'Pindai Kondisi Laptop'}
          </Text>
          <Text style={[styles.cameraScanSubtitle, { color: colors.textMuted }]}>
            {diagnosisPhotoUri
              ? 'Ambil ulang foto atau lanjutkan memilih gejala.'
              : 'Ambil foto bagian laptop yang mengalami kendala.'}
          </Text>
        </View>
        <Icon name="chevron" size={19} color={colors.textEyebrow} />
      </Pressable>

      {diagnosisPhotoUri ? (
        <View
          style={[
            styles.photoReferenceCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Image source={{ uri: diagnosisPhotoUri }} style={styles.photoReference} />
          <View style={styles.photoReferenceCopy}>
            <Text style={[styles.photoReferenceTitle, { color: colors.textPrimary }]}>
              Foto referensi tersimpan di sesi ini
            </Text>
            <Text style={[styles.photoReferenceSubtitle, { color: colors.textMuted }]}>
              Pilih gejala di bawah untuk melihat analisa awal dan estimasi servis.
            </Text>
            <Pressable onPress={onRemoveDiagnosisPhoto}>
              <Text style={[styles.removePhotoText, { color: colors.danger }]}>Hapus foto</Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {/* Symptom Grid */}
      <View style={styles.symptomHeading}>
        <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
          Apa kendalanya?
        </Text>
        <Text style={[styles.selectedCounter, { color: colors.textEyebrow }]}>
          {selectedSymptoms.length} dipilih
        </Text>
      </View>

      <View style={styles.symptomGrid}>
        {catalog.map((symptom) => {
          const isSelected = selectedSymptoms.includes(symptom.symptomKey);
          return (
            <Pressable
              key={symptom.id}
              onPress={() => toggleSymptom(symptom.symptomKey)}
              accessibilityRole="checkbox"
              accessibilityState={{ checked: isSelected }}
              style={({ pressed }) => [
                styles.symptomCard,
                {
                  backgroundColor: isSelected
                    ? colors.accentSoftBg
                    : colors.surface,
                  borderColor: isSelected ? colors.accent : colors.border,
                  transform: [{ scale: pressed ? 0.98 : 1 }],
                },
                shadows.soft,
              ]}
            >
              <View
                style={[
                  styles.selectionMark,
                  {
                    borderColor: isSelected ? colors.accent : colors.border,
                    backgroundColor: isSelected
                      ? colors.accent
                      : 'transparent',
                  },
                ]}
              >
                <Icon
                  name={isSelected ? 'check' : 'plus'}
                  size={12}
                  color={
                    isSelected ? colors.accentButtonText : colors.textEyebrow
                  }
                  strokeWidth={2.6}
                />
              </View>

              <View
                style={[
                  styles.symptomIcon,
                  {
                    backgroundColor: isSelected
                      ? colors.accentSoftBg
                      : colors.surfaceMuted,
                    borderColor: isSelected
                      ? colors.borderAccent
                      : colors.border,
                  },
                ]}
              >
                <Icon
                  name={symptom.iconName}
                  size={22}
                  color={isSelected ? colors.accent : colors.textMuted}
                />
              </View>

              <Text
                style={[styles.symptomLabel, { color: colors.textPrimary }]}
                numberOfLines={2}
              >
                {symptom.symptomKey}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* Quick Diagnostic Advice */}
      {selectedSymptoms.length > 0 ? (
        <View
          style={[
            styles.adviceCard,
            {
              backgroundColor: colors.surface,
              borderColor: colors.borderAccent,
            },
          ]}
        >
          <View style={styles.adviceHeader}>
            <Text style={[styles.smallEyebrow, { color: colors.accent }]}>
              ANALISA AWAL • {activeDevice.model.toUpperCase()}
            </Text>
            <Text style={[styles.totalEstimate, { color: colors.textPrimary }]}>
              Total: {formatRupiah(totalRange.min)} –{' '}
              {formatRupiah(totalRange.max)}
            </Text>
          </View>
          {matchedEstimates.map((item) => (
            <View key={item.id} style={styles.adviceRow}>
              <Text style={[styles.adviceSymptom, { color: colors.textPrimary }]}>
                • {item.symptomKey}:{' '}
                <Text style={{ color: colors.textMuted, fontFamily: fonts.regular }}>
                  {item.possibleCause}
                </Text>
              </Text>
              <Text style={[styles.adviceTip, { color: colors.emeraldText }]}>
                Tips: {item.quickAction}
              </Text>
            </View>
          ))}

          <Pressable
            onPress={handleSave}
            style={[
              styles.saveDiagButton,
              {
                backgroundColor: savedToast
                  ? colors.emeraldSoftBg
                  : colors.accentButtonBg,
                borderWidth: savedToast ? 1 : 0,
                borderColor: colors.borderEmerald,
              },
            ]}
          >
            <Icon
              name={savedToast ? 'check' : 'database'}
              size={15}
              color={
                savedToast ? colors.emeraldText : colors.accentButtonText
              }
            />
            <Text
              style={[
                styles.saveDiagText,
                {
                  color: savedToast
                    ? colors.emeraldText
                    : colors.accentButtonText,
                },
              ]}
            >
              {savedToast
                ? 'Hasil Diagnosa Tersimpan ke Database'
                : 'Simpan Hasil Diagnosa'}
            </Text>
          </Pressable>
        </View>
      ) : null}

      {/* Cost Estimate Section */}
      <View style={styles.estimateSection}>
        <View style={styles.estimateHeading}>
          <View>
            <Text style={[styles.smallEyebrow, { color: colors.textEyebrow }]}>
              PERKIRAAN HARGA
            </Text>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
              Estimasi Biaya Servis
            </Text>
          </View>
          <Icon name="tools" size={18} color={colors.textEyebrow} />
        </View>

        <View style={styles.estimateList}>
          {matchedEstimates.map((item) => {
            const iconBg =
              item.accentColor === 'green'
                ? colors.emeraldSoftBg
                : item.accentColor === 'amber'
                  ? colors.amberSoftBg
                  : colors.accentSoftBg;
            const iconColor =
              item.accentColor === 'green'
                ? colors.emeraldText
                : item.accentColor === 'amber'
                  ? colors.amberText
                  : colors.accent;

            return (
              <View
                key={item.id}
                style={[
                  styles.estimateCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                  shadows.soft,
                ]}
              >
                <View
                  style={[styles.estimateIcon, { backgroundColor: iconBg }]}
                >
                  <Icon name={item.iconName} size={19} color={iconColor} />
                </View>

                <View style={{ flex: 1 }}>
                  <Text
                    style={[styles.estimateTitle, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {item.serviceTitle}
                  </Text>
                  <Text
                    style={[
                      styles.estimateSubtitle,
                      { color: colors.textEyebrow },
                    ]}
                    numberOfLines={1}
                  >
                    {item.serviceSubtitle}
                  </Text>
                </View>

                <View style={styles.estimatePriceCol}>
                  <Text
                    style={[styles.estimateMin, { color: colors.textPrimary }]}
                  >
                    {formatRupiah(item.minCostIdr)}
                  </Text>
                  <Text
                    style={[styles.estimateMax, { color: colors.textMuted }]}
                  >
                    – {formatRupiah(item.maxCostIdr)}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <Text style={[styles.estimateNote, { color: colors.textEyebrow }]}>
          Harga dapat berbeda berdasarkan model dan tingkat kerusakan.
        </Text>
      </View>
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 22,
  },
  headerTextWrap: {
    flex: 1,
    paddingRight: 10,
  },
  eyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1.4,
    marginBottom: 4,
  },
  pageTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 24,
    letterSpacing: -0.7,
    marginBottom: 4,
  },
  headerSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 12.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 2,
  },
  headerIconBadge: {
    width: 42,
    height: 42,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraScanCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 16,
    padding: 13,
    marginBottom: 20,
  },
  cameraScanIcon: {
    width: 43,
    height: 43,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cameraScanCopy: {
    flex: 1,
  },
  cameraScanEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 8.5,
    letterSpacing: 1.1,
    marginBottom: 3,
  },
  cameraScanTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    marginBottom: 3,
  },
  cameraScanSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 10,
    lineHeight: 14,
  },
  photoReferenceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    borderWidth: 1,
    borderRadius: 15,
    padding: 10,
    marginTop: -9,
    marginBottom: 18,
  },
  photoReference: {
    width: 66,
    height: 66,
    borderRadius: 10,
    backgroundColor: '#0f172a',
  },
  photoReferenceCopy: {
    flex: 1,
  },
  photoReferenceTitle: {
    fontFamily: fonts.bold,
    fontSize: 11,
    marginBottom: 3,
  },
  photoReferenceSubtitle: {
    fontFamily: fonts.regular,
    fontSize: 10,
    lineHeight: 14,
  },
  removePhotoText: {
    fontFamily: fonts.bold,
    fontSize: 10,
    marginTop: 5,
  },
  symptomHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    letterSpacing: -0.3,
  },
  selectedCounter: {
    fontFamily: fonts.bold,
    fontSize: 11.5,
  },
  symptomGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  symptomCard: {
    width: '48.4%',
    minHeight: 108,
    borderRadius: 15,
    borderWidth: 1,
    padding: 13,
    justifyContent: 'space-between',
    position: 'relative',
  },
  selectionMark: {
    position: 'absolute',
    top: 12,
    right: 12,
    width: 21,
    height: 21,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symptomIcon: {
    width: 40,
    height: 40,
    borderRadius: 11,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  symptomLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    marginTop: 10,
  },
  adviceCard: {
    marginTop: 16,
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
  },
  adviceHeader: {
    marginBottom: 8,
  },
  smallEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.2,
    marginBottom: 3,
  },
  totalEstimate: {
    fontFamily: fonts.extrabold,
    fontSize: 14,
  },
  adviceRow: {
    marginTop: 7,
    gap: 2,
  },
  adviceSymptom: {
    fontFamily: fonts.bold,
    fontSize: 12,
    lineHeight: 17,
  },
  adviceTip: {
    fontFamily: fonts.semibold,
    fontSize: 11.5,
    lineHeight: 16,
    paddingLeft: 10,
  },
  saveDiagButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 40,
    borderRadius: 11,
    marginTop: 14,
  },
  saveDiagText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  estimateSection: {
    marginTop: 22,
  },
  estimateHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 11,
  },
  estimateList: {
    gap: 9,
  },
  estimateCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 66,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  estimateIcon: {
    width: 39,
    height: 39,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  estimateTitle: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
    marginBottom: 3,
  },
  estimateSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  estimatePriceCol: {
    alignItems: 'flex-end',
  },
  estimateMin: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  estimateMax: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    marginTop: 2,
  },
  estimateNote: {
    fontFamily: fonts.medium,
    fontSize: 11,
    textAlign: 'center',
    marginTop: 12,
  },
});
