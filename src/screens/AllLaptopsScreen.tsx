import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import * as Haptics from 'expo-haptics';
import { BottomSheetModal } from '../components/BottomSheetModal';
import { Icon } from '../components/Icon';
import { LaptopThumb } from '../components/LaptopThumb';
import { formatRupiah } from '../data/seedData';
import { useTheme } from '../theme/ThemeContext';
import { fonts } from '../theme/tokens';
import type { LaptopCategory } from '../types/lapify';
import {
  DEFAULT_LAPTOP_FILTERS,
  SORT_OPTIONS,
  countActiveFilters,
  extractAvailableBrands,
  filterAndSortLaptops,
  type CpuFamily,
  type DisplaySpecFilter,
  type GpuTier,
  type LaptopFilterCriteria,
  type LaptopSortOption,
  type PriceTier,
  type ScoredLaptop,
  type WeightFilter,
} from '../utils/laptopFilters';

interface AllLaptopsScreenProps {
  laptops: ScoredLaptop[];
  bookmarkedIds: string[];
  comparedIds: string[];
  hapticsEnabled: boolean;
  initialSearchQuery?: string;
  onClose: () => void;
  onToggleCompare: (laptopId: string) => void;
  onToggleBookmark: (laptopId: string) => void;
  onOpenCompare: () => void;
  onSelectLaptop: (laptop: ScoredLaptop) => void;
}

const CATEGORIES: Exclude<LaptopCategory, 'Semua'>[] = [
  'Coding',
  'Gaming',
  'Desain',
  'Kuliah',
];

const CPU_FAMILIES: CpuFamily[] = ['Intel', 'AMD Ryzen', 'Apple Silicon'];

const RAM_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Semua', value: null },
  { label: '≥ 8 GB', value: 8 },
  { label: '≥ 16 GB', value: 16 },
  { label: '≥ 32 GB', value: 32 },
];

const STORAGE_OPTIONS: { label: string; value: number | null }[] = [
  { label: 'Semua', value: null },
  { label: '≥ 256 GB', value: 256 },
  { label: '≥ 512 GB', value: 512 },
  { label: '≥ 1 TB', value: 1024 },
];

const GPU_OPTIONS: { label: string; value: GpuTier }[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Dedicated (RTX / RX)', value: 'dedicated' },
  { label: 'Integrated / Apple', value: 'integrated' },
];

const DISPLAY_OPTIONS: { label: string; value: DisplaySpecFilter }[] = [
  { label: 'Panel OLED', value: 'oled' },
  { label: 'Refresh ≥ 120Hz', value: 'high_refresh' },
  { label: 'Ringkas ≤ 14"', value: 'compact' },
  { label: 'Lega ≥ 15"', value: 'large' },
];

const PRICE_OPTIONS: { label: string; value: PriceTier }[] = [
  { label: 'Semua Harga', value: 'all' },
  { label: '< Rp10 Juta', value: 'under-10' },
  { label: 'Rp10 – 15 Juta', value: '10-15' },
  { label: 'Rp15 – 22 Juta', value: '15-22' },
  { label: '> Rp22 Juta', value: 'over-22' },
];

const WEIGHT_OPTIONS: { label: string; value: WeightFilter }[] = [
  { label: 'Semua', value: 'all' },
  { label: 'Ultra Ringan ≤ 1.3 kg', value: 'ultra-light' },
  { label: 'Ringan ≤ 1.5 kg', value: 'light' },
];

function toggleArrayItem<T>(list: T[], value: T): T[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

export function AllLaptopsScreen({
  laptops,
  bookmarkedIds,
  comparedIds,
  hapticsEnabled,
  initialSearchQuery = '',
  onClose,
  onToggleCompare,
  onToggleBookmark,
  onOpenCompare,
  onSelectLaptop,
}: AllLaptopsScreenProps) {
  const { colors, shadows } = useTheme();
  const [filters, setFilters] = useState<LaptopFilterCriteria>(() => ({
    ...DEFAULT_LAPTOP_FILTERS,
    searchQuery: initialSearchQuery,
  }));
  const [sortBy, setSortBy] = useState<LaptopSortOption>('match_desc');
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showSortModal, setShowSortModal] = useState(false);

  const availableBrands = useMemo(
    () => extractAvailableBrands(laptops),
    [laptops],
  );

  const filteredLaptops = useMemo(
    () => filterAndSortLaptops(laptops, filters, sortBy, bookmarkedIds),
    [laptops, filters, sortBy, bookmarkedIds],
  );

  const activeFilterCount = useMemo(
    () => countActiveFilters(filters),
    [filters],
  );

  const currentSortMeta = useMemo(
    () =>
      SORT_OPTIONS.find((opt) => opt.value === sortBy) ?? SORT_OPTIONS[0],
    [sortBy],
  );

  const triggerHaptic = () => {
    if (hapticsEnabled) {
      Haptics.selectionAsync().catch(() => {});
    }
  };

  const resetAllFilters = () => {
    triggerHaptic();
    setFilters(DEFAULT_LAPTOP_FILTERS);
  };

  const activeChips = useMemo(() => {
    const chips: { key: string; label: string; onRemove: () => void }[] = [];

    for (const brand of filters.brands) {
      chips.push({
        key: `brand-${brand}`,
        label: `Brand: ${brand}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            brands: prev.brands.filter((b) => b !== brand),
          })),
      });
    }

    for (const cpu of filters.cpuFamilies) {
      chips.push({
        key: `cpu-${cpu}`,
        label: `CPU: ${cpu}`,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            cpuFamilies: prev.cpuFamilies.filter((c) => c !== cpu),
          })),
      });
    }

    if (filters.minRamGb !== null) {
      chips.push({
        key: 'ram',
        label: `RAM ≥ ${filters.minRamGb}GB`,
        onRemove: () => setFilters((prev) => ({ ...prev, minRamGb: null })),
      });
    }

    if (filters.minStorageGb !== null) {
      chips.push({
        key: 'storage',
        label:
          filters.minStorageGb >= 1024
            ? 'SSD ≥ 1TB'
            : `SSD ≥ ${filters.minStorageGb}GB`,
        onRemove: () =>
          setFilters((prev) => ({ ...prev, minStorageGb: null })),
      });
    }

    if (filters.gpuTier !== 'all') {
      chips.push({
        key: 'gpu',
        label:
          filters.gpuTier === 'dedicated'
            ? 'GPU Dedicated'
            : 'GPU Integrated',
        onRemove: () => setFilters((prev) => ({ ...prev, gpuTier: 'all' })),
      });
    }

    for (const disp of filters.displaySpecs) {
      const meta = DISPLAY_OPTIONS.find((d) => d.value === disp);
      chips.push({
        key: `disp-${disp}`,
        label: meta?.label ?? disp,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            displaySpecs: prev.displaySpecs.filter((d) => d !== disp),
          })),
      });
    }

    for (const cat of filters.categories) {
      chips.push({
        key: `cat-${cat}`,
        label: cat,
        onRemove: () =>
          setFilters((prev) => ({
            ...prev,
            categories: prev.categories.filter((c) => c !== cat),
          })),
      });
    }

    if (filters.priceTier !== 'all') {
      const meta = PRICE_OPTIONS.find((p) => p.value === filters.priceTier);
      chips.push({
        key: 'price',
        label: meta?.label ?? filters.priceTier,
        onRemove: () => setFilters((prev) => ({ ...prev, priceTier: 'all' })),
      });
    }

    if (filters.weightFilter !== 'all') {
      chips.push({
        key: 'weight',
        label:
          filters.weightFilter === 'ultra-light'
            ? 'Bobot ≤ 1.3 kg'
            : 'Bobot ≤ 1.5 kg',
        onRemove: () =>
          setFilters((prev) => ({ ...prev, weightFilter: 'all' })),
      });
    }

    if (filters.onlyBookmarked) {
      chips.push({
        key: 'bookmarked',
        label: 'Tersimpan',
        onRemove: () =>
          setFilters((prev) => ({ ...prev, onlyBookmarked: false })),
      });
    }

    return chips;
  }, [filters]);

  const renderLaptopCard = ({ item: laptop }: { item: ScoredLaptop }) => {
    const isCompared = comparedIds.includes(laptop.id);
    const isBookmarked = bookmarkedIds.includes(laptop.id);

    return (
      <Pressable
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
        <LaptopThumb brand={laptop.brand} variant={laptop.accentVariant} />
        <View style={styles.laptopDetails}>
          <View style={styles.cardTopline}>
            <View style={styles.badgeRow}>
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
                  style={[styles.matchPillText, { color: colors.emeraldText }]}
                >
                  {laptop.computedMatch}% Cocok
                </Text>
              </View>
              <View
                style={[
                  styles.catBadge,
                  {
                    backgroundColor: colors.surfaceMuted,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text
                  style={[styles.catBadgeText, { color: colors.textMuted }]}
                >
                  {laptop.category}
                </Text>
              </View>
            </View>

            <View style={styles.cardTopActions}>
              <Pressable
                onPress={() => {
                  triggerHaptic();
                  onToggleBookmark(laptop.id);
                }}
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
                onPress={() => {
                  triggerHaptic();
                  onToggleCompare(laptop.id);
                }}
                hitSlop={8}
                accessibilityLabel="Tambahkan ke perbandingan"
                style={[
                  styles.compareCheck,
                  {
                    borderColor: isCompared ? colors.accent : colors.border,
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
          <Text
            style={[styles.extraSpecs, { color: colors.textEyebrow }]}
            numberOfLines={1}
          >
            {laptop.gpu} • {laptop.weightKg} kg • {laptop.batteryWh} Wh
          </Text>

          <View style={styles.laptopPriceRow}>
            <Text style={[styles.laptopPrice, { color: colors.textPrimary }]}>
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
  };

  return (
    <View style={[styles.root, { backgroundColor: colors.bg }]}>
      {/* Sticky Header & Controls */}
      <View style={styles.topSection}>
        <View style={styles.header}>
          <Pressable
            onPress={onClose}
            accessibilityLabel="Kembali ke Eksplorasi"
            style={({ pressed }) => [
              styles.backBtn,
              {
                backgroundColor: colors.surface,
                borderColor: colors.border,
                opacity: pressed ? 0.78 : 1,
              },
            ]}
          >
            <Icon name="arrow-left" size={18} color={colors.textPrimary} />
          </Pressable>

          <View style={styles.headerCopy}>
            <Text style={[styles.eyebrow, { color: colors.textEyebrow }]}>
              KATALOG LENGKAP • {filteredLaptops.length} DARI {laptops.length}
            </Text>
            <Text style={[styles.pageTitle, { color: colors.textPrimary }]}>
              Semua Laptop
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
              Banding ({comparedIds.length})
            </Text>
          </Pressable>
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
          <Icon name="search" size={18} color={colors.textEyebrow} />
          <TextInput
            value={filters.searchQuery}
            onChangeText={(text) =>
              setFilters((prev) => ({ ...prev, searchQuery: text }))
            }
            placeholder="Cari merek, seri, CPU, GPU, RAM..."
            placeholderTextColor={colors.textEyebrow}
            returnKeyType="search"
            style={[styles.searchInput, { color: colors.textPrimary }]}
          />
          {filters.searchQuery.length > 0 ? (
            <Pressable
              onPress={() =>
                setFilters((prev) => ({ ...prev, searchQuery: '' }))
              }
              accessibilityLabel="Bersihkan pencarian"
              hitSlop={8}
            >
              <Icon name="close" size={16} color={colors.textMuted} />
            </Pressable>
          ) : null}
        </View>

        {/* Primary Filter + Sort Controls */}
        <View style={styles.toolbarRow}>
          <Pressable
            onPress={() => {
              triggerHaptic();
              setShowFilterModal(true);
            }}
            style={[
              styles.toolbarBtn,
              {
                backgroundColor:
                  activeFilterCount > 0
                    ? colors.accentSoftBg
                    : colors.surface,
                borderColor:
                  activeFilterCount > 0 ? colors.accent : colors.border,
              },
            ]}
          >
            <Icon
              name="sliders"
              size={15}
              color={
                activeFilterCount > 0 ? colors.accent : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.toolbarBtnText,
                {
                  color:
                    activeFilterCount > 0
                      ? colors.accent
                      : colors.textPrimary,
                },
              ]}
            >
              Filter{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerHaptic();
              setShowSortModal(true);
            }}
            style={[
              styles.toolbarBtn,
              {
                flex: 1,
                backgroundColor:
                  sortBy !== 'match_desc'
                    ? colors.accentSoftBg
                    : colors.surface,
                borderColor:
                  sortBy !== 'match_desc' ? colors.accent : colors.border,
              },
            ]}
          >
            <Icon
              name="sparkles"
              size={14}
              color={
                sortBy !== 'match_desc' ? colors.accent : colors.textSecondary
              }
            />
            <Text
              style={[
                styles.toolbarBtnText,
                {
                  color:
                    sortBy !== 'match_desc'
                      ? colors.accent
                      : colors.textPrimary,
                },
              ]}
              numberOfLines={1}
            >
              Urut: {currentSortMeta.shortLabel}
            </Text>
          </Pressable>
        </View>

        {/* Quick Brand & Spec Shortcuts */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickStrip}
          style={styles.quickStripScroll}
        >
          {availableBrands.map(({ brand }) => {
            const active = filters.brands.includes(brand);
            return (
              <Pressable
                key={brand}
                onPress={() => {
                  triggerHaptic();
                  setFilters((prev) => ({
                    ...prev,
                    brands: toggleArrayItem(prev.brands, brand),
                  }));
                }}
                style={[
                  styles.quickChip,
                  {
                    backgroundColor: active
                      ? colors.accentButtonBg
                      : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.quickChipText,
                    {
                      color: active
                        ? colors.accentButtonText
                        : colors.textSecondary,
                    },
                  ]}
                >
                  {brand}
                </Text>
              </Pressable>
            );
          })}

          <Pressable
            onPress={() => {
              triggerHaptic();
              setFilters((prev) => ({
                ...prev,
                minRamGb: prev.minRamGb === 16 ? null : 16,
              }));
            }}
            style={[
              styles.quickChip,
              {
                backgroundColor:
                  filters.minRamGb === 16
                    ? colors.accentButtonBg
                    : colors.surface,
                borderColor:
                  filters.minRamGb === 16 ? colors.accent : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.quickChipText,
                {
                  color:
                    filters.minRamGb === 16
                      ? colors.accentButtonText
                      : colors.textSecondary,
                },
              ]}
            >
              RAM ≥ 16GB
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerHaptic();
              setFilters((prev) => ({
                ...prev,
                gpuTier: prev.gpuTier === 'dedicated' ? 'all' : 'dedicated',
              }));
            }}
            style={[
              styles.quickChip,
              {
                backgroundColor:
                  filters.gpuTier === 'dedicated'
                    ? colors.accentButtonBg
                    : colors.surface,
                borderColor:
                  filters.gpuTier === 'dedicated'
                    ? colors.accent
                    : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.quickChipText,
                {
                  color:
                    filters.gpuTier === 'dedicated'
                      ? colors.accentButtonText
                      : colors.textSecondary,
                },
              ]}
            >
              GPU RTX/RX
            </Text>
          </Pressable>

          <Pressable
            onPress={() => {
              triggerHaptic();
              setFilters((prev) => ({
                ...prev,
                displaySpecs: toggleArrayItem(prev.displaySpecs, 'oled'),
              }));
            }}
            style={[
              styles.quickChip,
              {
                backgroundColor: filters.displaySpecs.includes('oled')
                  ? colors.accentButtonBg
                  : colors.surface,
                borderColor: filters.displaySpecs.includes('oled')
                  ? colors.accent
                  : colors.border,
              },
            ]}
          >
            <Text
              style={[
                styles.quickChipText,
                {
                  color: filters.displaySpecs.includes('oled')
                    ? colors.accentButtonText
                    : colors.textSecondary,
                },
              ]}
            >
              Layar OLED
            </Text>
          </Pressable>
        </ScrollView>

        {/* Active Filter Summary Chips */}
        {activeChips.length > 0 ? (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.activeChipsRow}
            style={styles.activeChipsScroll}
          >
            {activeChips.map((chip) => (
              <Pressable
                key={chip.key}
                onPress={() => {
                  triggerHaptic();
                  chip.onRemove();
                }}
                style={[
                  styles.activeChip,
                  {
                    backgroundColor: colors.accentSoftBg,
                    borderColor: colors.borderAccent,
                  },
                ]}
              >
                <Text style={[styles.activeChipText, { color: colors.accent }]}>
                  {chip.label}
                </Text>
                <Icon name="close" size={12} color={colors.accent} />
              </Pressable>
            ))}
            <Pressable
              onPress={resetAllFilters}
              style={[
                styles.clearChip,
                {
                  backgroundColor: colors.dangerSoftBg,
                  borderColor: colors.borderAmber,
                },
              ]}
            >
              <Text style={[styles.clearChipText, { color: colors.danger }]}>
                Reset Semua
              </Text>
            </Pressable>
          </ScrollView>
        ) : null}
      </View>

      {/* Virtualized Laptop List */}
      <FlatList
        data={filteredLaptops}
        keyExtractor={(item) => item.id}
        renderItem={renderLaptopCard}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={7}
        removeClippedSubviews={Platform.OS !== 'web'}
        ItemSeparatorComponent={() => <View style={{ height: 11 }} />}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              { backgroundColor: colors.surface, borderColor: colors.border },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>
              Tidak ada laptop yang cocok
            </Text>
            <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
              Kombinasi filter brand dan spesifikasi terlalu spesifik. Coba
              kurangi atau reset beberapa filter.
            </Text>
            <Pressable
              onPress={resetAllFilters}
              style={[
                styles.resetBtn,
                {
                  backgroundColor: colors.accentSoftBg,
                  borderColor: colors.borderAccent,
                },
              ]}
            >
              <Text style={[styles.resetBtnText, { color: colors.accent }]}>
                Reset Semua Filter
              </Text>
            </Pressable>
          </View>
        }
      />

      {/* Comprehensive Filter Modal */}
      <BottomSheetModal
        visible={showFilterModal}
        title="Filter Brand & Spesifikasi"
        subtitle="KOMBINASIKAN BEBAS SESUAI KEBUTUHAN"
        onClose={() => setShowFilterModal(false)}
      >
        <View style={styles.filterSheetBody}>
          {/* Brand */}
          <FilterSectionLabel label="BRAND / MEREK (MULTI-PILIH)" />
          <View style={styles.chipWrap}>
            {availableBrands.map(({ brand, count }) => {
              const active = filters.brands.includes(brand);
              return (
                <FilterOptionChip
                  key={brand}
                  label={`${brand} (${count})`}
                  active={active}
                  onPress={() =>
                    setFilters((prev) => ({
                      ...prev,
                      brands: toggleArrayItem(prev.brands, brand),
                    }))
                  }
                />
              );
            })}
          </View>

          {/* CPU */}
          <FilterSectionLabel label="PROSESOR / CPU (MULTI-PILIH)" />
          <View style={styles.chipWrap}>
            {CPU_FAMILIES.map((cpu) => (
              <FilterOptionChip
                key={cpu}
                label={cpu}
                active={filters.cpuFamilies.includes(cpu)}
                onPress={() =>
                  setFilters((prev) => ({
                    ...prev,
                    cpuFamilies: toggleArrayItem(prev.cpuFamilies, cpu),
                  }))
                }
              />
            ))}
          </View>

          {/* RAM */}
          <FilterSectionLabel label="KAPASITAS RAM MINIMAL" />
          <View style={styles.chipWrap}>
            {RAM_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.label}
                label={opt.label}
                active={filters.minRamGb === opt.value}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, minRamGb: opt.value }))
                }
              />
            ))}
          </View>

          {/* Storage */}
          <FilterSectionLabel label="PENYIMPANAN (SSD) MINIMAL" />
          <View style={styles.chipWrap}>
            {STORAGE_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.label}
                label={opt.label}
                active={filters.minStorageGb === opt.value}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, minStorageGb: opt.value }))
                }
              />
            ))}
          </View>

          {/* GPU */}
          <FilterSectionLabel label="KARTU GRAFIS (GPU)" />
          <View style={styles.chipWrap}>
            {GPU_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.value}
                label={opt.label}
                active={filters.gpuTier === opt.value}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, gpuTier: opt.value }))
                }
              />
            ))}
          </View>

          {/* Display */}
          <FilterSectionLabel label="LAYAR & UKURAN (MULTI-PILIH)" />
          <View style={styles.chipWrap}>
            {DISPLAY_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.value}
                label={opt.label}
                active={filters.displaySpecs.includes(opt.value)}
                onPress={() =>
                  setFilters((prev) => ({
                    ...prev,
                    displaySpecs: toggleArrayItem(
                      prev.displaySpecs,
                      opt.value,
                    ),
                  }))
                }
              />
            ))}
          </View>

          {/* Category */}
          <FilterSectionLabel label="KATEGORI PENGGUNAAN (MULTI-PILIH)" />
          <View style={styles.chipWrap}>
            {CATEGORIES.map((cat) => (
              <FilterOptionChip
                key={cat}
                label={cat}
                active={filters.categories.includes(cat)}
                onPress={() =>
                  setFilters((prev) => ({
                    ...prev,
                    categories: toggleArrayItem(prev.categories, cat),
                  }))
                }
              />
            ))}
          </View>

          {/* Price */}
          <FilterSectionLabel label="RENTANG HARGA" />
          <View style={styles.chipWrap}>
            {PRICE_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.value}
                label={opt.label}
                active={filters.priceTier === opt.value}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, priceTier: opt.value }))
                }
              />
            ))}
          </View>

          {/* Weight */}
          <FilterSectionLabel label="PORTABILITAS & BOBOT" />
          <View style={styles.chipWrap}>
            {WEIGHT_OPTIONS.map((opt) => (
              <FilterOptionChip
                key={opt.value}
                label={opt.label}
                active={filters.weightFilter === opt.value}
                onPress={() =>
                  setFilters((prev) => ({ ...prev, weightFilter: opt.value }))
                }
              />
            ))}
          </View>

          {/* Bookmarked Only */}
          <FilterSectionLabel label="LAINNYA" />
          <Pressable
            onPress={() =>
              setFilters((prev) => ({
                ...prev,
                onlyBookmarked: !prev.onlyBookmarked,
              }))
            }
            style={[
              styles.bookmarkToggleRow,
              {
                backgroundColor: filters.onlyBookmarked
                  ? colors.accentSoftBg
                  : colors.surface,
                borderColor: filters.onlyBookmarked
                  ? colors.accent
                  : colors.border,
              },
            ]}
          >
            <View style={styles.bookmarkToggleCopy}>
              <Icon
                name="bookmark"
                size={15}
                color={filters.onlyBookmarked ? colors.accent : colors.textMuted}
                filled={filters.onlyBookmarked}
              />
              <Text
                style={[
                  styles.bookmarkToggleText,
                  { color: colors.textPrimary },
                ]}
              >
                Hanya Tampilkan Laptop Tersimpan
              </Text>
            </View>
            <View
              style={[
                styles.compareCheck,
                {
                  borderColor: filters.onlyBookmarked
                    ? colors.accent
                    : colors.border,
                  backgroundColor: filters.onlyBookmarked
                    ? colors.accent
                    : colors.surfaceMuted,
                },
              ]}
            >
              {filters.onlyBookmarked ? (
                <Icon
                  name="check"
                  size={12}
                  color={colors.accentButtonText}
                  strokeWidth={2.8}
                />
              ) : null}
            </View>
          </Pressable>

          {/* Footer Actions */}
          <View style={styles.modalFooter}>
            <Pressable
              onPress={resetAllFilters}
              style={[
                styles.secondaryActionBtn,
                {
                  borderColor: colors.border,
                  backgroundColor: colors.surface,
                },
              ]}
            >
              <Text
                style={[
                  styles.secondaryActionText,
                  { color: colors.textSecondary },
                ]}
              >
                Reset
              </Text>
            </Pressable>

            <Pressable
              onPress={() => setShowFilterModal(false)}
              style={[
                styles.primaryActionBtn,
                { backgroundColor: colors.accentButtonBg, flex: 1 },
              ]}
            >
              <Text
                style={[
                  styles.primaryActionText,
                  { color: colors.accentButtonText },
                ]}
              >
                Tampilkan {filteredLaptops.length} Laptop
              </Text>
            </Pressable>
          </View>
        </View>
      </BottomSheetModal>

      {/* Sort Modal */}
      <BottomSheetModal
        visible={showSortModal}
        title="Urutkan Katalog Laptop"
        subtitle="PILIH KRITERIA PENYORTIRAN"
        onClose={() => setShowSortModal(false)}
      >
        <View style={styles.sortStack}>
          {SORT_OPTIONS.map((opt) => {
            const active = sortBy === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => {
                  triggerHaptic();
                  setSortBy(opt.value);
                  setShowSortModal(false);
                }}
                style={[
                  styles.sortOptionRow,
                  {
                    backgroundColor: active
                      ? colors.accentSoftBg
                      : colors.surface,
                    borderColor: active ? colors.accent : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.sortOptionLabel,
                    { color: active ? colors.accent : colors.textPrimary },
                  ]}
                >
                  {opt.label}
                </Text>
                <View
                  style={[
                    styles.radioDot,
                    {
                      borderColor: active ? colors.accent : colors.border,
                      backgroundColor: active
                        ? colors.accent
                        : 'transparent',
                    },
                  ]}
                >
                  {active ? (
                    <Icon
                      name="check"
                      size={12}
                      color={colors.accentButtonText}
                      strokeWidth={2.8}
                    />
                  ) : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      </BottomSheetModal>
    </View>
  );
}

function FilterSectionLabel({ label }: { label: string }) {
  const { colors } = useTheme();
  return (
    <Text style={[styles.filterSectionLabel, { color: colors.textEyebrow }]}>
      {label}
    </Text>
  );
}

function FilterOptionChip({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.filterChip,
        {
          backgroundColor: active ? colors.accentButtonBg : colors.surface,
          borderColor: active ? colors.accent : colors.border,
        },
      ]}
    >
      <Text
        style={[
          styles.filterChipText,
          { color: active ? colors.accentButtonText : colors.textSecondary },
        ]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  topSection: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 10,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCopy: {
    flex: 1,
  },
  eyebrow: {
    fontFamily: fonts.extrabold,
    fontSize: 9.5,
    letterSpacing: 1.3,
    marginBottom: 2,
  },
  pageTitle: {
    fontFamily: fonts.extrabold,
    fontSize: 20,
    letterSpacing: -0.5,
  },
  compareCountBtn: {
    height: 32,
    paddingHorizontal: 11,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  compareCountText: {
    fontFamily: fonts.extrabold,
    fontSize: 11,
  },
  searchField: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    borderRadius: 13,
    borderWidth: 1,
    paddingHorizontal: 13,
    gap: 9,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 13,
    paddingVertical: 0,
  },
  toolbarRow: {
    flexDirection: 'row',
    gap: 9,
    marginTop: 10,
  },
  toolbarBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    height: 38,
    paddingHorizontal: 14,
    borderRadius: 11,
    borderWidth: 1,
  },
  toolbarBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  quickStripScroll: {
    marginHorizontal: -20,
    marginTop: 10,
  },
  quickStrip: {
    paddingHorizontal: 20,
    gap: 7,
  },
  quickChip: {
    height: 31,
    paddingHorizontal: 12,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  quickChipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  activeChipsScroll: {
    marginHorizontal: -20,
    marginTop: 9,
  },
  activeChipsRow: {
    paddingHorizontal: 20,
    gap: 7,
  },
  activeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  activeChipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  clearChip: {
    height: 28,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  clearChipText: {
    fontFamily: fonts.bold,
    fontSize: 11,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 28,
  },
  laptopCard: {
    flexDirection: 'row',
    minHeight: 128,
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
  badgeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  matchPill: {
    paddingHorizontal: 8,
    paddingVertical: 3.5,
    borderRadius: 999,
    borderWidth: 1,
  },
  matchPillText: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
  },
  catBadge: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
    borderWidth: 1,
  },
  catBadgeText: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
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
    marginTop: 2,
  },
  extraSpecs: {
    fontFamily: fonts.medium,
    fontSize: 10.5,
    marginTop: 2,
  },
  laptopPriceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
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
    padding: 22,
    alignItems: 'center',
    marginTop: 12,
  },
  emptyTitle: {
    fontFamily: fonts.bold,
    fontSize: 14.5,
    marginBottom: 4,
  },
  emptySubtitle: {
    fontFamily: fonts.regular,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
  },
  resetBtn: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  resetBtnText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  filterSheetBody: {
    gap: 10,
  },
  filterSectionLabel: {
    fontFamily: fonts.extrabold,
    fontSize: 10,
    letterSpacing: 1.2,
    marginTop: 6,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: fonts.bold,
    fontSize: 12,
  },
  bookmarkToggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 13,
    paddingVertical: 12,
  },
  bookmarkToggleCopy: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  bookmarkToggleText: {
    fontFamily: fonts.semibold,
    fontSize: 12.5,
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
  },
  secondaryActionBtn: {
    height: 44,
    paddingHorizontal: 18,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryActionText: {
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  primaryActionBtn: {
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryActionText: {
    fontFamily: fonts.extrabold,
    fontSize: 13,
  },
  sortStack: {
    gap: 8,
  },
  sortOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
  },
  sortOptionLabel: {
    fontFamily: fonts.bold,
    fontSize: 13,
  },
  radioDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
