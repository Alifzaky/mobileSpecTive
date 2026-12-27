import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { formatRupiah } from '../data/seedData';
import { loadLaptopUsdEstimate } from '../services/externalApiService';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type {
  AppNotification,
  LaptopCategory,
  LaptopSpec,
  MarketCurrencyInfo,
  QuizAnswers,
} from '../types/lapify';
import { BottomSheetModal } from './BottomSheetModal';
import { Icon } from './Icon';
import { LaptopThumb } from './LaptopThumb';

/* ---------------- Notifications Modal ---------------- */

interface NotificationsModalProps {
  visible: boolean;
  notifications: AppNotification[];
  onClose: () => void;
  onMarkAllRead: () => void;
}

export function NotificationsModal({
  visible,
  notifications,
  onClose,
  onMarkAllRead,
}: NotificationsModalProps) {
  const { colors } = useTheme();
  const unreadCount = notifications.filter((n) => !n.isRead).length;

  return (
    <BottomSheetModal
      visible={visible}
      title="Notifikasi"
      subtitle="PEMBARUAN SPECTIVE"
      onClose={onClose}
    >
      {unreadCount > 0 ? (
        <Pressable
          onPress={onMarkAllRead}
          style={[
            styles.inlineActionBtn,
            {
              borderColor: colors.borderAccent,
              backgroundColor: colors.accentSoftBg,
            },
          ]}
        >
          <Icon name="check" size={15} color={colors.accent} />
          <Text style={[styles.inlineActionText, { color: colors.accent }]}>
            Tandai Semua Dibaca ({unreadCount})
          </Text>
        </Pressable>
      ) : null}

      <View style={styles.stack}>
        {notifications.map((item) => {
          const dotColor =
            item.kind === 'warning'
              ? colors.amber
              : item.kind === 'success'
                ? colors.emerald
                : colors.accent;

          return (
            <View
              key={item.id}
              style={[
                styles.notifCard,
                {
                  backgroundColor: colors.surface,
                  borderColor: item.isRead ? colors.borderSoft : colors.borderAccent,
                },
              ]}
            >
              <View style={styles.notifHeader}>
                <View style={styles.notifTitleRow}>
                  <View
                    style={[
                      styles.notifDot,
                      {
                        backgroundColor: item.isRead
                          ? colors.textEyebrow
                          : dotColor,
                      },
                    ]}
                  />
                  <Text
                    style={[styles.notifTitle, { color: colors.textPrimary }]}
                  >
                    {item.title}
                  </Text>
                </View>
                <Text
                  style={[styles.notifTime, { color: colors.textEyebrow }]}
                >
                  {item.timeLabel}
                </Text>
              </View>
              <Text style={[styles.notifMessage, { color: colors.textMuted }]}>
                {item.message}
              </Text>
            </View>
          );
        })}
      </View>
    </BottomSheetModal>
  );
}

/* ---------------- Quiz Modal ---------------- */

interface QuizModalProps {
  visible: boolean;
  initialAnswers: QuizAnswers;
  onClose: () => void;
  onSubmit: (answers: QuizAnswers) => void;
}

export function QuizModal({
  visible,
  initialAnswers,
  onClose,
  onSubmit,
}: QuizModalProps) {
  const { colors } = useTheme();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<QuizAnswers>(initialAnswers);

  useEffect(() => {
    if (visible) {
      setAnswers(initialAnswers);
      setStep(0);
    }
  }, [visible, initialAnswers]);

  const categories: {
    value: Exclude<LaptopCategory, 'Semua'>;
    label: string;
    desc: string;
  }[] = [
    {
      value: 'Coding',
      label: 'Coding & Pengembangan',
      desc: 'IDE, Docker, compile cepat & keyboard nyaman',
    },
    {
      value: 'Gaming',
      label: 'Gaming & 3D',
      desc: 'GPU RTX kencang, layar refresh rate tinggi',
    },
    {
      value: 'Desain',
      label: 'Desain & Video Editing',
      desc: 'Layar akurasi warna tinggi OLED / DCI-P3',
    },
    {
      value: 'Kuliah',
      label: 'Kuliah & Mobilitas',
      desc: 'Ringan dibawa, baterai awet seharian',
    },
  ];

  const budgets: { value: QuizAnswers['budgetTier']; label: string; desc: string }[] = [
    { value: 'under-10', label: 'Di bawah Rp10 Juta', desc: 'Fokus value terbaik untuk harian' },
    { value: '10-15jt', label: 'Rp10 – Rp15 Juta', desc: 'Sweet spot ultrabook & mid-range' },
    { value: '15-22jt', label: 'Rp15 – Rp22 Juta', desc: 'Performa tinggi & layar premium' },
    { value: 'over-22', label: 'Di atas Rp22 Juta', desc: 'Flagship kreator & gaming tanpa kompromi' },
  ];

  const priorities: { value: QuizAnswers['priority']; label: string; desc: string }[] = [
    { value: 'portability', label: 'Ringan & Baterai Awet', desc: 'Bobot < 1.5 kg, nyaman mobilitas' },
    { value: 'performance', label: 'Performa CPU/GPU Maksimal', desc: 'Siap workload berat & rendering' },
    { value: 'display', label: 'Kualitas Layar OLED / Akurat', desc: 'Tajam, kontras tinggi, nyaman di mata' },
    { value: 'value', label: 'Harga Paling Worth It', desc: 'Spesifikasi optimal sesuai anggaran' },
  ];

  const screens: { value: QuizAnswers['screenPref']; label: string; desc: string }[] = [
    { value: 'compact', label: 'Ringkas 13" – 14"', desc: 'Mudah masuk tas kuliah & kerja' },
    { value: 'large', label: 'Lega 15" – 16"', desc: 'Nyaman untuk multitasking & gaming' },
    { value: 'any', label: 'Fleksibel / Bebas', desc: 'Sesuaikan yang paling cocok skornya' },
  ];

  const handleFinish = () => {
    onSubmit(answers);
    setStep(0);
    onClose();
  };

  const stepTitles = [
    '1. Fokus penggunaan utama?',
    '2. Rentang anggaran Anda?',
    '3. Prioritas paling penting?',
    '4. Preferensi ukuran layar?',
  ];

  return (
    <BottomSheetModal
      visible={visible}
      title="Quiz Rekomendasi"
      subtitle={`PERTANYAAN ${step + 1} DARI 4`}
      onClose={() => {
        setStep(0);
        onClose();
      }}
    >
      <View style={styles.progressTrack}>
        {[0, 1, 2, 3].map((idx) => (
          <View
            key={idx}
            style={[
              styles.progressSegment,
              {
                backgroundColor:
                  idx <= step ? colors.accent : colors.surfaceElevated,
              },
            ]}
          />
        ))}
      </View>

      <Text style={[styles.quizStepTitle, { color: colors.textPrimary }]}>
        {stepTitles[step]}
      </Text>

      <View style={styles.stack}>
        {step === 0 &&
          categories.map((opt) => {
            const selected = answers.category === opt.value;
            return (
              <QuizOptionCard
                key={opt.value}
                label={opt.label}
                desc={opt.desc}
                selected={selected}
                onPress={() => setAnswers((p) => ({ ...p, category: opt.value }))}
              />
            );
          })}

        {step === 1 &&
          budgets.map((opt) => {
            const selected = answers.budgetTier === opt.value;
            return (
              <QuizOptionCard
                key={opt.value}
                label={opt.label}
                desc={opt.desc}
                selected={selected}
                onPress={() =>
                  setAnswers((p) => ({ ...p, budgetTier: opt.value }))
                }
              />
            );
          })}

        {step === 2 &&
          priorities.map((opt) => {
            const selected = answers.priority === opt.value;
            return (
              <QuizOptionCard
                key={opt.value}
                label={opt.label}
                desc={opt.desc}
                selected={selected}
                onPress={() => setAnswers((p) => ({ ...p, priority: opt.value }))}
              />
            );
          })}

        {step === 3 &&
          screens.map((opt) => {
            const selected = answers.screenPref === opt.value;
            return (
              <QuizOptionCard
                key={opt.value}
                label={opt.label}
                desc={opt.desc}
                selected={selected}
                onPress={() =>
                  setAnswers((p) => ({ ...p, screenPref: opt.value }))
                }
              />
            );
          })}
      </View>

      <View style={styles.modalFooterRow}>
        {step > 0 ? (
          <Pressable
            onPress={() => setStep((s) => Math.max(0, s - 1))}
            style={[
              styles.secondaryBtn,
              {
                borderColor: colors.border,
                backgroundColor: colors.surface,
              },
            ]}
          >
            <Text style={[styles.secondaryBtnText, { color: colors.textSecondary }]}>
              Kembali
            </Text>
          </Pressable>
        ) : null}

        <Pressable
          onPress={() => {
            if (step < 3) {
              setStep((s) => s + 1);
            } else {
              handleFinish();
            }
          }}
          style={[
            styles.primaryBtn,
            { backgroundColor: colors.accentButtonBg, flex: 1 },
          ]}
        >
          <Text
            style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
          >
            {step < 3 ? 'Lanjut' : 'Lihat Hasil Rekomendasi'}
          </Text>
        </Pressable>
      </View>
    </BottomSheetModal>
  );
}

function QuizOptionCard({
  label,
  desc,
  selected,
  onPress,
}: {
  label: string;
  desc: string;
  selected: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.quizOption,
        {
          backgroundColor: selected ? colors.accentSoftBg : colors.surface,
          borderColor: selected ? colors.accent : colors.border,
        },
      ]}
    >
      <View style={styles.quizOptionText}>
        <Text style={[styles.quizOptionLabel, { color: colors.textPrimary }]}>
          {label}
        </Text>
        <Text style={[styles.quizOptionDesc, { color: colors.textMuted }]}>
          {desc}
        </Text>
      </View>
      <View
        style={[
          styles.radioCircle,
          {
            borderColor: selected ? colors.accent : colors.border,
            backgroundColor: selected ? colors.accent : 'transparent',
          },
        ]}
      >
        {selected ? (
          <Icon name="check" size={12} color={colors.accentButtonText} strokeWidth={2.8} />
        ) : null}
      </View>
    </Pressable>
  );
}

/* ---------------- Compare Modal ---------------- */

interface CompareModalProps {
  visible: boolean;
  laptops: (LaptopSpec & { computedMatch: number })[];
  onClose: () => void;
  onRemove: (laptopId: string) => void;
}

export function CompareModal({
  visible,
  laptops,
  onClose,
  onRemove,
}: CompareModalProps) {
  const { colors } = useTheme();

  const rows: {
    label: string;
    render: (item: LaptopSpec & { computedMatch: number }) => string;
  }[] = [
    { label: 'Kecocokan', render: (l) => `${l.computedMatch}% Cocok` },
    { label: 'Harga', render: (l) => formatRupiah(l.priceIdr) },
    { label: 'Prosesor', render: (l) => l.processor },
    { label: 'RAM', render: (l) => `${l.ramGb} GB` },
    { label: 'Storage', render: (l) => `${l.storageGb >= 1024 ? '1 TB' : `${l.storageGb} GB`} NVMe` },
    { label: 'Grafis', render: (l) => l.gpu },
    { label: 'Layar', render: (l) => l.display },
    { label: 'Baterai', render: (l) => `${l.batteryWh} Wh` },
    { label: 'Bobot', render: (l) => `${l.weightKg} kg` },
  ];

  return (
    <BottomSheetModal
      visible={visible}
      title={`Bandingkan (${laptops.length})`}
      subtitle="PERBANDINGAN SPESIFIKASI"
      onClose={onClose}
    >
      {laptops.length === 0 ? (
        <View
          style={[
            styles.emptyBox,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            Belum ada laptop dipilih
          </Text>
          <Text style={[styles.emptyDesc, { color: colors.textMuted }]}>
            Centang kotak perbandingan di kartu laptop pada tab Eksplorasi untuk membandingkan spesifikasi secara berdampingan.
          </Text>
        </View>
      ) : (
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          <View style={styles.compareTable}>
            <View style={styles.compareHeaderRow}>
              {laptops.map((item) => (
                <View
                  key={item.id}
                  style={[
                    styles.compareColCard,
                    {
                      backgroundColor: colors.surface,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.compareTop}>
                    <Text
                      style={[
                        styles.compareBrand,
                        { color: colors.textEyebrow },
                      ]}
                    >
                      {item.brand}
                    </Text>
                    <Pressable
                      onPress={() => onRemove(item.id)}
                      accessibilityLabel={`Hapus ${item.model}`}
                    >
                      <Icon name="close" size={14} color={colors.textMuted} />
                    </Pressable>
                  </View>
                  <Text
                    style={[styles.compareModel, { color: colors.textPrimary }]}
                    numberOfLines={2}
                  >
                    {item.model}
                  </Text>
                </View>
              ))}
            </View>

            {rows.map((row) => (
              <View
                key={row.label}
                style={[
                  styles.compareDataRow,
                  { borderBottomColor: colors.borderSoft },
                ]}
              >
                <Text
                  style={[
                    styles.compareRowLabel,
                    { color: colors.textEyebrow },
                  ]}
                >
                  {row.label}
                </Text>
                <View style={styles.compareValuesRow}>
                  {laptops.map((item) => (
                    <View key={item.id} style={styles.compareValueCell}>
                      <Text
                        style={[
                          styles.compareValueText,
                          {
                            color:
                              row.label === 'Kecocokan'
                                ? colors.emeraldText
                                : row.label === 'Harga'
                                  ? colors.accent
                                  : colors.textPrimary,
                          },
                        ]}
                      >
                        {row.render(item)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            ))}
          </View>
        </ScrollView>
      )}
    </BottomSheetModal>
  );
}

/* ---------------- Laptop Detail Modal ---------------- */

interface LaptopDetailModalProps {
  laptop: (LaptopSpec & { computedMatch: number }) | null;
  isBookmarked: boolean;
  isCompared: boolean;
  onClose: () => void;
  onToggleBookmark: (id: string) => void;
  onToggleCompare: (id: string) => void;
  onRegisterAsMine: (laptop: LaptopSpec) => void;
}

export function LaptopDetailModal({
  laptop,
  isBookmarked,
  isCompared,
  onClose,
  onToggleBookmark,
  onToggleCompare,
  onRegisterAsMine,
}: LaptopDetailModalProps) {
  const { colors } = useTheme();
  const [usdEstimate, setUsdEstimate] = useState<{
    market: MarketCurrencyInfo;
    estimatedUsd: number;
  } | null>(null);
  const [loadingUsd, setLoadingUsd] = useState(false);
  const [usdError, setUsdError] = useState<string | null>(null);

  const fetchEstimate = useCallback(
    (priceIdr: number, forceRefresh = false) => {
      let active = true;
      setLoadingUsd(true);
      setUsdError(null);

      loadLaptopUsdEstimate(priceIdr, forceRefresh)
        .then((result) => {
          if (!active) return;
          setUsdEstimate(result);
        })
        .catch((error: unknown) => {
          if (!active) return;
          setUsdEstimate(null);
          setUsdError(
            error instanceof Error
              ? error.message
              : 'Kurs eksternal tidak tersedia.',
          );
        })
        .finally(() => {
          if (active) setLoadingUsd(false);
        });

      return () => {
        active = false;
      };
    },
    [],
  );

  useEffect(() => {
    if (!laptop) {
      setUsdEstimate(null);
      setUsdError(null);
      setLoadingUsd(false);
      return;
    }
    return fetchEstimate(laptop.priceIdr, false);
  }, [laptop, fetchEstimate]);

  if (!laptop) return null;

  const specRows = [
    { label: 'Prosesor', value: laptop.processor },
    { label: 'Grafis (GPU)', value: laptop.gpu },
    { label: 'RAM', value: `${laptop.ramGb} GB` },
    { label: 'Penyimpanan', value: `${laptop.storageGb >= 1024 ? '1 TB' : `${laptop.storageGb} GB`} SSD` },
    { label: 'Layar', value: laptop.display },
    { label: 'Baterai & Bobot', value: `${laptop.batteryWh} Wh • ${laptop.weightKg} kg` },
  ];

  return (
    <BottomSheetModal
      visible={Boolean(laptop)}
      title={laptop.model}
      subtitle={`${laptop.brand} • ${laptop.category.toUpperCase()}`}
      onClose={onClose}
    >
      <View
        style={[
          styles.detailHero,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
          },
        ]}
      >
        <View style={styles.detailThumbWrap}>
          <LaptopThumb brand={laptop.brand} variant={laptop.accentVariant} />
        </View>
        <View style={styles.detailHeroBody}>
          <View
            style={[
              styles.matchBadge,
              {
                backgroundColor: colors.emeraldSoftBg,
                borderColor: colors.borderEmerald,
              },
            ]}
          >
            <Text style={[styles.matchBadgeText, { color: colors.emeraldText }]}>
              {laptop.computedMatch}% Cocok
            </Text>
          </View>
          <Text style={[styles.detailPrice, { color: colors.textPrimary }]}>
            {formatRupiah(laptop.priceIdr)}
          </Text>
          <View style={styles.usdRow}>
            {loadingUsd ? (
              <View style={styles.usdLoadingWrap}>
                <ActivityIndicator size="small" color={colors.accent} />
                <Text style={[styles.usdText, { color: colors.textMuted }]}>
                  Memuat kurs USD...
                </Text>
              </View>
            ) : usdEstimate ? (
              <Text style={[styles.usdText, { color: colors.accent }]}>
                ≈ US${usdEstimate.estimatedUsd.toLocaleString('en-US')} (Kurs{' '}
                {formatRupiah(usdEstimate.market.idrPerUsd)}/USD)
              </Text>
            ) : (
              <Text style={[styles.usdText, { color: colors.textEyebrow }]}>
                {usdError ? 'Kurs global offline' : ''}
              </Text>
            )}
            <Pressable
              onPress={() => fetchEstimate(laptop.priceIdr, true)}
              disabled={loadingUsd}
              hitSlop={6}
              accessibilityLabel="Muat ulang kurs USD"
              style={styles.usdRefreshBtn}
            >
              <Icon name="refresh" size={12} color={colors.accent} />
            </Pressable>
          </View>
          <Text style={[styles.detailDesc, { color: colors.textMuted }]}>
            {laptop.description}
          </Text>
        </View>
      </View>

      <View
        style={[
          styles.specBox,
          { backgroundColor: colors.surface, borderColor: colors.border },
        ]}
      >
        {specRows.map((row, idx) => (
          <View
            key={row.label}
            style={[
              styles.specRow,
              idx < specRows.length - 1 && {
                borderBottomWidth: 1,
                borderBottomColor: colors.borderSoft,
              },
            ]}
          >
            <Text style={[styles.specLabel, { color: colors.textEyebrow }]}>
              {row.label}
            </Text>
            <Text style={[styles.specValue, { color: colors.textPrimary }]}>
              {row.value}
            </Text>
          </View>
        ))}
      </View>

      {laptop.highlights.length > 0 ? (
        <View style={styles.highlightsWrap}>
          {laptop.highlights.map((item) => (
            <View
              key={item}
              style={[
                styles.highlightChip,
                {
                  backgroundColor: colors.accentSoftBg,
                  borderColor: colors.borderAccent,
                },
              ]}
            >
              <Icon name="check" size={12} color={colors.accent} strokeWidth={2.5} />
              <Text style={[styles.highlightText, { color: colors.accent }]}>
                {item}
              </Text>
            </View>
          ))}
        </View>
      ) : null}

      <View style={styles.detailActionRow}>
        <Pressable
          onPress={() => onToggleBookmark(laptop.id)}
          style={[
            styles.secondaryBtn,
            {
              flex: 1,
              borderColor: isBookmarked ? colors.accent : colors.border,
              backgroundColor: isBookmarked ? colors.accentSoftBg : colors.surface,
            },
          ]}
        >
          <Icon
            name="bookmark"
            size={16}
            color={isBookmarked ? colors.accent : colors.textSecondary}
            filled={isBookmarked}
          />
          <Text
            style={[
              styles.secondaryBtnText,
              { color: isBookmarked ? colors.accent : colors.textSecondary },
            ]}
          >
            {isBookmarked ? 'Tersimpan' : 'Simpan'}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => onToggleCompare(laptop.id)}
          style={[
            styles.secondaryBtn,
            {
              flex: 1,
              borderColor: isCompared ? colors.accent : colors.border,
              backgroundColor: isCompared ? colors.accentSoftBg : colors.surface,
            },
          ]}
        >
          <Icon
            name="sliders"
            size={16}
            color={isCompared ? colors.accent : colors.textSecondary}
          />
          <Text
            style={[
              styles.secondaryBtnText,
              { color: isCompared ? colors.accent : colors.textSecondary },
            ]}
          >
            {isCompared ? 'Dibandingkan' : 'Bandingkan'}
          </Text>
        </Pressable>
      </View>

      <Pressable
        onPress={() => {
          onRegisterAsMine(laptop);
          onClose();
        }}
        style={[
          styles.primaryBtn,
          { backgroundColor: colors.accentButtonBg, marginTop: 10 },
        ]}
      >
        <Icon name="laptop" size={16} color={colors.accentButtonText} />
        <Text
          style={[styles.primaryBtnText, { color: colors.accentButtonText }]}
        >
          Daftarkan ke Laptopku
        </Text>
      </Pressable>
    </BottomSheetModal>
  );
}

const styles = StyleSheet.create({
  stack: {
    gap: 10,
  },
  inlineActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 38,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  inlineActionText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  notifCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 13,
  },
  notifHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 6,
    gap: 8,
  },
  notifTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  notifDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
  },
  notifTitle: {
    fontFamily: fonts.bold,
    fontSize: 13,
    flex: 1,
  },
  notifTime: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
  },
  notifMessage: {
    fontFamily: fonts.regular,
    fontSize: 12,
    lineHeight: 18,
  },
  progressTrack: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 14,
  },
  progressSegment: {
    flex: 1,
    height: 4,
    borderRadius: 2,
  },
  quizStepTitle: {
    fontFamily: fonts.bold,
    fontSize: 15,
    marginBottom: 12,
  },
  quizOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 13,
    borderRadius: 14,
    borderWidth: 1,
    gap: 12,
  },
  quizOptionText: {
    flex: 1,
  },
  quizOptionLabel: {
    fontFamily: fonts.bold,
    fontSize: 13.5,
    marginBottom: 3,
  },
  quizOptionDesc: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
  },
  radioCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalFooterRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  primaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    height: 44,
    borderRadius: 13,
    paddingHorizontal: 16,
  },
  primaryBtnText: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
  },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  secondaryBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12.5,
  },
  emptyBox: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    marginBottom: 6,
  },
  emptyDesc: {
    fontFamily: fonts.regular,
    fontSize: 12.5,
    textAlign: 'center',
    lineHeight: 18,
  },
  compareTable: {
    minWidth: '100%',
  },
  compareHeaderRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },
  compareColCard: {
    width: 158,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
  },
  compareTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  compareBrand: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1.1,
  },
  compareModel: {
    fontFamily: fonts.bold,
    fontSize: 13,
    lineHeight: 17,
  },
  compareDataRow: {
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  compareRowLabel: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 5,
  },
  compareValuesRow: {
    flexDirection: 'row',
    gap: 10,
  },
  compareValueCell: {
    width: 158,
  },
  compareValueText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  detailHero: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 16,
    overflow: 'hidden',
    marginBottom: 14,
  },
  detailThumbWrap: {
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  detailHeroBody: {
    flex: 1,
    padding: 13,
  },
  matchBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    marginBottom: 6,
  },
  matchBadgeText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
  },
  detailPrice: {
    fontFamily: fonts.extrabold,
    fontSize: 16,
    marginBottom: 3,
  },
  usdRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    marginBottom: 6,
  },
  usdLoadingWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  usdText: {
    fontFamily: fonts.semibold,
    fontSize: 11,
    flex: 1,
  },
  usdRefreshBtn: {
    padding: 3,
  },
  detailDesc: {
    fontFamily: fonts.regular,
    fontSize: 11.5,
    lineHeight: 16.5,
  },
  specBox: {
    borderWidth: 1,
    borderRadius: 15,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  specRow: {
    paddingVertical: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
  },
  specLabel: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  specValue: {
    fontFamily: fonts.bold,
    fontSize: 12,
    flex: 1,
    textAlign: 'right',
  },
  highlightsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
    marginBottom: 14,
  },
  highlightChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  highlightText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  detailActionRow: {
    flexDirection: 'row',
    gap: 10,
  },
});
