import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { Icon } from '../components/Icon';
import { LaptopThumb } from '../components/LaptopThumb';
import { ThemeToggleButton } from '../components/ThemeToggleButton';
import { calculateQuizMatchScore, formatRupiah } from '../data/seedData';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type {
  LaptopCategory,
  LaptopSpec,
  QuizAnswers,
} from '../types/lapify';

const PREVIEW_LIMIT = 4;

const FILTERS: LaptopCategory[] = [
  'Semua',
  'Coding',
  'Gaming',
  'Desain',
  'Kuliah',
];

interface EksplorasiScreenProps {
  laptops: LaptopSpec[];
  bookmarkedIds: string[];
  comparedIds: string[];
  unreadNotifications: number;
  activeFilter: LaptopCategory;
  quizAnswers: QuizAnswers;
  quizCompleted: boolean;
  hapticsEnabled: boolean;
  onChangeFilter: (filter: LaptopCategory) => void;
  onToggleCompare: (laptopId: string) => void;
  onToggleBookmark: (laptopId: string) => void;
  onOpenNotifications: () => void;
  onOpenQuiz: () => void;
  onOpenCompare: () => void;
  onOpenAllLaptops: (initialSearch?: string) => void;
  onSelectLaptop: (laptop: LaptopSpec & { computedMatch: number }) => void;
}

export function EksplorasiScreen({
  laptops,
  bookmarkedIds,
  comparedIds,
  unreadNotifications,
  activeFilter,
  quizAnswers,
  quizCompleted,
  hapticsEnabled,
  onChangeFilter,
  onToggleCompare,
  onToggleBookmark,
  onOpenNotifications,
  onOpenQuiz,
  onOpenCompare,
  onOpenAllLaptops,
  onSelectLaptop,
}: EksplorasiScreenProps) {
  const { colors, shadows } = useTheme();
  const [searchQuery, setSearchQuery] = useState('');

  const scoredLaptops = useMemo(() => {
    return laptops
      .map((laptop) => ({
        ...laptop,
        computedMatch: quizCompleted
          ? calculateQuizMatchScore(laptop, quizAnswers)
          : laptop.baseMatchScore,
      }))
      .sort((a, b) => b.computedMatch - a.computedMatch);
  }, [laptops, quizCompleted, quizAnswers]);

  const filteredLaptops = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return scoredLaptops.filter((item) => {
      const matchesFilter =
        activeFilter === 'Semua' ||
        item.category === activeFilter ||
        item.tags.includes(activeFilter);

      if (!matchesFilter) return false;
      if (!q) return true;

      return (
        item.brand.toLowerCase().includes(q) ||
        item.model.toLowerCase().includes(q) ||
        item.processor.toLowerCase().includes(q) ||
        item.compactSpecs.toLowerCase().includes(q) ||
        item.gpu.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [scoredLaptops, activeFilter, searchQuery]);

  const visibleLaptops = useMemo(
    () => filteredLaptops.slice(0, PREVIEW_LIMIT),
    [filteredLaptops],
  );
  const remainingCount = Math.max(0, filteredLaptops.length - visibleLaptops.length);

  const handleFilterPress = (filter: LaptopCategory) => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    onChangeFilter(filter);
  };

  const handleToggleComparePress = (id: string) => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
    onToggleCompare(id);
  };

  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={styles.scrollContent}
      keyboardShouldPersistTaps="handled"
    >
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTextWrap}>
          <Text style={[styles.eyebrow, { color: colors.textEyebrow }]}>
            EKSPLORASI
          </Text>
          <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
            Cari Laptop Idealmu
          </Text>
        </View>
        <View style={styles.headerActions}>
          <ThemeToggleButton hapticsEnabled={hapticsEnabled} />
          <Pressable
            onPress={onOpenNotifications}
            accessibilityLabel="Notifikasi"
            style={({ pressed }) => [
              styles.iconButton,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Icon name="bell" size={20} color={colors.textSecondary} />
            {unreadNotifications > 0 ? (
              <View
                style={[
                  styles.notificationDot,
                  {
                    backgroundColor: colors.accent,
                    borderColor: colors.surface,
                  },
                ]}
              />
            ) : null}
          </Pressable>
        </View>
      </View>

      {/* Search Field */}
      <View
        style={[
          styles.searchField,
          {
            backgroundColor: colors.surfaceInput,
            borderColor: colors.border,
          },
        ]}
      >
        <Icon name="search" size={19} color={colors.textEyebrow} />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Cari merek, seri, atau spesifikasi..."
          placeholderTextColor={colors.textEyebrow}
          returnKeyType="search"
          style={[styles.searchInput, { color: colors.textPrimary }]}
        />
        {searchQuery.length > 0 ? (
          <Pressable
            onPress={() => setSearchQuery('')}
            accessibilityLabel="Bersihkan pencarian"
            hitSlop={8}
          >
            <Icon name="close" size={16} color={colors.textMuted} />
          </Pressable>
        ) : null}
      </View>

      {/* Filter Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
        style={styles.filterScroll}
      >
        {FILTERS.map((filter) => {
          const active = activeFilter === filter;
          return (
            <Pressable
              key={filter}
              onPress={() => handleFilterPress(filter)}
              style={[
                styles.filterPill,
                {
                  backgroundColor: active
                    ? colors.accentButtonBg
                    : colors.surface,
                  borderColor: active ? colors.accent : colors.border,
                },
                active && shadows.accent,
              ]}
            >
              <Text
                style={[
                  styles.filterText,
                  {
                    color: active
                      ? colors.accentButtonText
                      : colors.textMuted,
                  },
                ]}
              >
                {filter}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Quiz Banner */}
      <LinearGradient
        colors={colors.quizGradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0.9 }}
        style={[
          styles.quizBanner,
          { borderColor: colors.quizBorder },
          shadows.card,
        ]}
      >
        <View
          style={[
            styles.quizDecorOne,
            { backgroundColor: colors.quizDecorOne },
          ]}
        />
        <View
          style={[
            styles.quizDecorTwo,
            { backgroundColor: colors.quizDecorTwo },
          ]}
        />
        <View style={styles.quizCopy}>
          <View
            style={[
              styles.quizIcon,
              {
                backgroundColor: colors.quizIconBg,
                borderColor: 'rgba(255,255,255,0.22)',
              },
            ]}
          >
            <Icon name="sparkles" size={18} color={colors.quizIconColor} />
          </View>
          <Text style={[styles.quizTitle, { color: colors.quizTitle }]}>
            Bingung pilih spesifikasi?
          </Text>
          <Text style={[styles.quizSubtitle, { color: colors.quizSubtitle }]}>
            {quizCompleted
              ? 'Skor kecocokan telah disesuaikan dengan preferensi quiz kamu'
              : 'Jawab 4 pertanyaan singkat untuk hasil akurat'}
          </Text>
          <Pressable
            onPress={onOpenQuiz}
            style={({ pressed }) => [
              styles.quizButton,
              {
                backgroundColor: colors.quizButtonBg,
                opacity: pressed ? 0.88 : 1,
              },
            ]}
          >
            <Text
              style={[styles.quizButtonText, { color: colors.quizButtonText }]}
            >
              {quizCompleted
                ? 'Ulangi Quiz Rekomendasi'
                : 'Mulai Quiz Rekomendasi'}
            </Text>
            <Icon
              name="chevron"
              size={15}
              color={colors.quizButtonText}
              strokeWidth={2.4}
            />
          </Pressable>
        </View>
      </LinearGradient>

      {/* Recommendation Heading */}
      <View style={styles.recommendationHeading}>
        <View>
          <Text style={[styles.smallEyebrow, { color: colors.textEyebrow }]}>
            PILIHAN TERBAIK
          </Text>
          <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>
            Rekomendasi Untukmu
          </Text>
        </View>
        <Pressable
          onPress={onOpenCompare}
          style={[
            styles.compareCountBtn,
            {
              backgroundColor: colors.accentSoftBg,
              borderColor: colors.borderAccent,
            },
          ]}
        >
          <Text style={[styles.compareCountText, { color: colors.accent }]}>
            Bandingkan ({comparedIds.length})
          </Text>
        </Pressable>
      </View>

      {/* Laptop List */}
      {filteredLaptops.length === 0 ? (
        <View
          style={[
            styles.emptyCard,
            { backgroundColor: colors.surface, borderColor: colors.border },
          ]}
        >
          <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
            Laptop tidak ditemukan
          </Text>
          <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
            Coba kata kunci lain atau ubah filter ke "Semua".
          </Text>
          <Pressable
            onPress={() => {
              setSearchQuery('');
              onChangeFilter('Semua');
            }}
            style={[
              styles.resetBtn,
              {
                backgroundColor: colors.accentSoftBg,
                borderColor: colors.borderAccent,
              },
            ]}
          >
            <Text style={[styles.resetBtnText, { color: colors.accent }]}>
              Reset Filter ke Semua
            </Text>
          </Pressable>
          <Pressable
            onPress={() => onOpenAllLaptops()}
            style={styles.emptyCatalogLink}
          >
            <Text style={[styles.emptyCatalogText, { color: colors.textMuted }]}>
              Buka Tampilkan Semua ({scoredLaptops.length} laptop)
            </Text>
          </Pressable>
        </View>
      ) : (
        <View style={styles.laptopList}>
          {visibleLaptops.map((laptop) => {
            const isCompared = comparedIds.includes(laptop.id);
            const isBookmarked = bookmarkedIds.includes(laptop.id);
            return (
              <Pressable
                key={laptop.id}
                onPress={() => onSelectLaptop(laptop)}
                style={({ pressed }) => [
                  styles.laptopCard,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                    transform: [{ scale: pressed ? 0.99 : 1 }],
                  },
                  shadows.soft,
                ]}
              >
                <LaptopThumb
                  brand={laptop.brand}
                  variant={laptop.accentVariant}
                />
                <View style={styles.laptopDetails}>
                  <View style={styles.cardTopline}>
                    <View
                      style={[
                        styles.matchPill,
                        {
                          backgroundColor: colors.emeraldSoftBg,
                          borderColor: colors.borderEmerald,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.matchPillText,
                          { color: colors.emeraldText },
                        ]}
                      >
                        {laptop.computedMatch}% Cocok
                      </Text>
                    </View>
                    <View style={styles.cardTopActions}>
                      <Pressable
                        onPress={() => onToggleBookmark(laptop.id)}
                        hitSlop={8}
                        accessibilityLabel="Simpan laptop"
                        style={styles.bookmarkBtn}
                      >
                        <Icon
                          name="bookmark"
                          size={15}
                          color={isBookmarked ? colors.accent : colors.textEyebrow}
                          filled={isBookmarked}
                        />
                      </Pressable>
                      <Pressable
                        onPress={() => handleToggleComparePress(laptop.id)}
                        hitSlop={8}
                        accessibilityLabel="Tambahkan ke perbandingan"
                        style={[
                          styles.compareCheck,
                          {
                            borderColor: isCompared
                              ? colors.accent
                              : colors.border,
                            backgroundColor: isCompared
                              ? colors.accent
                              : colors.surfaceMuted,
                          },
                        ]}
                      >
                        {isCompared ? (
                          <Icon
                            name="check"
                            size={12}
                            color={colors.accentButtonText}
                            strokeWidth={2.8}
                          />
                        ) : null}
                      </Pressable>
                    </View>
                  </View>

                  <Text
                    style={[styles.laptopModel, { color: colors.textPrimary }]}
                    numberOfLines={1}
                  >
                    {laptop.model}
                  </Text>
                  <Text
                    style={[styles.compactSpecs, { color: colors.textMuted }]}
                    numberOfLines={1}
                  >
                    {laptop.compactSpecs}
                  </Text>

                  <View style={styles.laptopPriceRow}>
                    <Text
                      style={[
                        styles.laptopPrice,
                        { color: colors.textPrimary },
                      ]}
                    >
                      {formatRupiah(laptop.priceIdr)}
                    </Text>
                    <View
                      style={[
                        styles.detailArrowBtn,
                        { backgroundColor: colors.accentSoftBg },
                      ]}
                    >
                      <Icon name="chevron" size={16} color={colors.accent} />
                    </View>
                  </View>
                </View>
              </Pressable>
            );
          })}

          {scoredLaptops.length > 0 ? (
            <Pressable
              onPress={() => {
                if (hapticsEnabled) {
                  Haptics.selectionAsync().catch(() => {});
                }
                onOpenAllLaptops(searchQuery.trim());
              }}
              style={({ pressed }) => [
                styles.showAllBtn,
                {
                  backgroundColor: colors.surface,
                  borderColor: colors.borderAccent,
                  opacity: pressed ? 0.85 : 1,
                },
                shadows.soft,
              ]}
            >
              <View style={styles.showAllCopy}>
                <Text
                  style={[styles.showAllTitle, { color: colors.accent }]}
                >
                  Tampilkan semua ({scoredLaptops.length} laptop)
                </Text>
                <Text
                  style={[styles.showAllSub, { color: colors.textMuted }]}
                >
                  {remainingCount > 0
                    ? `+${remainingCount} laptop lainnya pada filter ini • Filter brand, spek & sortir`
                    : 'Filter berdasarkan brand, spek, harga & sortir lengkap'}
                </Text>
              </View>
              <View
                style={[
                  styles.showAllIconBox,
                  { backgroundColor: colors.accentSoftBg },
                ]}
              >
                <Icon name="sliders" size={16} color={colors.accent} />
              </View>
            </Pressable>
          ) : null}
        </View>
      )}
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
    marginBottom: 16,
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
    position: 'relative',
  },
  notificationDot: {
    position: 'absolute',
    top: 9,
    right: 9,
    width: 7,
    height: 7,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    paddingVertical: 0,
  },
  filterScroll: {
    marginHorizontal: -20,
    marginTop: 13,
    marginBottom: 18,
  },
  filterRow: {
    paddingHorizontal: 20,
    gap: 8,
  },
  filterPill: {
    height: 35,
    paddingHorizontal: 15,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  quizBanner: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
    position: 'relative',
    minHeight: 160,
  },
  quizDecorOne: {
    position: 'absolute',
    right: -42,
    bottom: -74,
    width: 190,
    height: 190,
    borderRadius: 95,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  quizDecorTwo: {
    position: 'absolute',
    right: 26,
    top: -48,
    width: 104,
    height: 104,
    borderRadius: 52,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  quizCopy: {
    padding: 18,
    zIndex: 2,
  },
  quizIcon: {
    width: 34,
    height: 34,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  quizTitle: {
    fontFamily: fonts.bold,
    fontSize: 18,
    letterSpacing: -0.4,
    marginBottom: 4,
  },
  quizSubtitle: {
    fontFamily: fonts.medium,
    fontSize: 12,
    lineHeight: 17,
  },
  quizButton: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 36,
    paddingHorizontal: 13,
    borderRadius: 10,
    marginTop: 14,
  },
  quizButtonText: {
    fontFamily: fonts.extrabold,
    fontSize: 11.5,
  },
  recommendationHeading: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 22,
    marginBottom: 12,
  },
  smallEyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    marginBottom: 3,
  },
  sectionTitle: {
    fontFamily: fonts.bold,
    fontSize: 16,
    letterSpacing: -0.3,
  },
  compareCountBtn: {
    height: 30,
    paddingHorizontal: 11,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareCountText: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
  },
  laptopList: {
    gap: 11,
  },
  laptopCard: {
    flexDirection: 'row',
    minHeight: 122,
    borderRadius: 16,
    borderWidth: 1,
    overflow: 'hidden',
  },
  laptopDetails: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
    justifyContent: 'space-between',
  },
  cardTopline: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  matchPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  matchPillText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
  },
  cardTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  bookmarkBtn: {
    padding: 2,
  },
  compareCheck: {
    width: 22,
    height: 22,
    borderRadius: 6,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  laptopModel: {
    fontFamily: fonts.bold,
    fontSize: 14,
    marginTop: 6,
    letterSpacing: -0.2,
  },
  compactSpecs: {
    fontFamily: fonts.medium,
    fontSize: 11,
    marginTop: 3,
  },
  laptopPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 9,
  },
  laptopPrice: {
    fontFamily: fonts.extrabold,
    fontSize: 13.5,
  },
  detailArrowBtn: {
    width: 28,
    height: 28,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 14,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
  },
  resetBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  resetBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  emptyCatalogLink: {
    marginTop: 10,
    paddingVertical: 4,
  },
  emptyCatalogText: {
    fontFamily: fonts.semibold,
    fontSize: 12,
  },
  showAllBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    borderWidth: 1,
    borderRadius: 16,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginTop: 2,
  },
  showAllCopy: {
    flex: 1,
  },
  showAllTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 13.5,
    marginBottom: 2,
  },
  showAllSub: {
    fontFamily: fonts.medium,
    fontSize: 11,
  },
  showAllIconBox: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
