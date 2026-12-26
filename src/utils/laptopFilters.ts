import type { LaptopCategory, LaptopSpec } from '../types/lapify';

export type ScoredLaptop = LaptopSpec & { computedMatch: number };

export type CpuFamily = 'Intel' | 'AMD Ryzen' | 'Apple Silicon';
export type GpuTier = 'all' | 'dedicated' | 'integrated';
export type DisplaySpecFilter = 'oled' | 'high_refresh' | 'compact' | 'large';
export type PriceTier = 'all' | 'under-10' | '10-15' | '15-22' | 'over-22';
export type WeightFilter = 'all' | 'ultra-light' | 'light';

export type LaptopSortOption =
  | 'match_desc'
  | 'price_asc'
  | 'price_desc'
  | 'ram_desc'
  | 'storage_desc'
  | 'weight_asc'
  | 'battery_desc'
  | 'name_asc';

export interface LaptopFilterCriteria {
  searchQuery: string;
  categories: Exclude<LaptopCategory, 'Semua'>[];
  brands: string[];
  cpuFamilies: CpuFamily[];
  minRamGb: number | null;
  minStorageGb: number | null;
  gpuTier: GpuTier;
  displaySpecs: DisplaySpecFilter[];
  priceTier: PriceTier;
  weightFilter: WeightFilter;
  onlyBookmarked: boolean;
}

export const DEFAULT_LAPTOP_FILTERS: LaptopFilterCriteria = {
  searchQuery: '',
  categories: [],
  brands: [],
  cpuFamilies: [],
  minRamGb: null,
  minStorageGb: null,
  gpuTier: 'all',
  displaySpecs: [],
  priceTier: 'all',
  weightFilter: 'all',
  onlyBookmarked: false,
};

export const SORT_OPTIONS: {
  value: LaptopSortOption;
  label: string;
  shortLabel: string;
}[] = [
  { value: 'match_desc', label: 'Kecocokan Tertinggi', shortLabel: 'Paling Cocok' },
  { value: 'price_asc', label: 'Harga: Termurah → Termahal', shortLabel: 'Termurah' },
  { value: 'price_desc', label: 'Harga: Termahal → Termurah', shortLabel: 'Termahal' },
  { value: 'ram_desc', label: 'RAM Terbesar', shortLabel: 'RAM Terbesar' },
  { value: 'storage_desc', label: 'Storage Terbesar', shortLabel: 'Storage Terbesar' },
  { value: 'weight_asc', label: 'Bobot Paling Ringan', shortLabel: 'Paling Ringan' },
  { value: 'battery_desc', label: 'Kapasitas Baterai Terbesar', shortLabel: 'Baterai Awet' },
  { value: 'name_asc', label: 'Nama Model (A → Z)', shortLabel: 'A – Z' },
];

export function matchesCpuFamily(processor: string, family: CpuFamily): boolean {
  const lower = processor.toLowerCase();
  switch (family) {
    case 'Intel':
      return /intel|core|ultra|celeron|pentium|xeon/.test(lower);
    case 'AMD Ryzen':
      return /amd|ryzen/.test(lower);
    case 'Apple Silicon':
      return /apple|\bm[1-9]\b/.test(lower);
  }
}

export function isDedicatedGpu(gpu: string): boolean {
  return /rtx|gtx|radeon\s*rx|geforce|arc\s*a\d|quadro/i.test(gpu);
}

export function matchesDisplaySpec(
  display: string,
  spec: DisplaySpecFilter,
): boolean {
  const lower = display.toLowerCase();
  switch (spec) {
    case 'oled':
      return /oled|amoled/.test(lower);
    case 'high_refresh': {
      const hzMatch = lower.match(/(\d+)\s*hz/);
      return hzMatch ? Number(hzMatch[1]) >= 120 : false;
    }
    case 'compact': {
      const sizeMatch = display.match(/(\d+(?:\.\d+)?)\s*["”]/);
      return sizeMatch ? Number(sizeMatch[1]) <= 14.2 : false;
    }
    case 'large': {
      const sizeMatch = display.match(/(\d+(?:\.\d+)?)\s*["”]/);
      return sizeMatch ? Number(sizeMatch[1]) >= 15 : false;
    }
  }
}

export function matchesPriceTier(priceIdr: number, tier: PriceTier): boolean {
  switch (tier) {
    case 'all':
      return true;
    case 'under-10':
      return priceIdr < 10_000_000;
    case '10-15':
      return priceIdr >= 10_000_000 && priceIdr <= 15_000_000;
    case '15-22':
      return priceIdr > 15_000_000 && priceIdr <= 22_000_000;
    case 'over-22':
      return priceIdr > 22_000_000;
  }
}

export function extractAvailableBrands(
  laptops: LaptopSpec[],
): { brand: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const item of laptops) {
    const normalized = item.brand.trim().toUpperCase();
    if (!normalized) continue;
    counts.set(normalized, (counts.get(normalized) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([brand, count]) => ({ brand, count }))
    .sort((a, b) => a.brand.localeCompare(b.brand));
}

export function countActiveFilters(criteria: LaptopFilterCriteria): number {
  let count = 0;
  if (criteria.categories.length > 0) count += criteria.categories.length;
  if (criteria.brands.length > 0) count += criteria.brands.length;
  if (criteria.cpuFamilies.length > 0) count += criteria.cpuFamilies.length;
  if (criteria.minRamGb !== null) count += 1;
  if (criteria.minStorageGb !== null) count += 1;
  if (criteria.gpuTier !== 'all') count += 1;
  if (criteria.displaySpecs.length > 0) count += criteria.displaySpecs.length;
  if (criteria.priceTier !== 'all') count += 1;
  if (criteria.weightFilter !== 'all') count += 1;
  if (criteria.onlyBookmarked) count += 1;
  return count;
}

export function filterAndSortLaptops(
  laptops: ScoredLaptop[],
  criteria: LaptopFilterCriteria,
  sortBy: LaptopSortOption,
  bookmarkedIds: string[],
): ScoredLaptop[] {
  const q = criteria.searchQuery.trim().toLowerCase();

  const filtered = laptops.filter((item) => {
    if (criteria.onlyBookmarked && !bookmarkedIds.includes(item.id)) {
      return false;
    }

    if (criteria.categories.length > 0) {
      const matchesCat = criteria.categories.some(
        (cat) => item.category === cat || item.tags.includes(cat),
      );
      if (!matchesCat) return false;
    }

    if (criteria.brands.length > 0) {
      const normalizedBrand = item.brand.trim().toUpperCase();
      if (!criteria.brands.includes(normalizedBrand)) return false;
    }

    if (criteria.cpuFamilies.length > 0) {
      const matchesCpu = criteria.cpuFamilies.some((family) =>
        matchesCpuFamily(item.processor, family),
      );
      if (!matchesCpu) return false;
    }

    if (criteria.minRamGb !== null && item.ramGb < criteria.minRamGb) {
      return false;
    }

    if (
      criteria.minStorageGb !== null &&
      item.storageGb < criteria.minStorageGb
    ) {
      return false;
    }

    if (criteria.gpuTier === 'dedicated' && !isDedicatedGpu(item.gpu)) {
      return false;
    }
    if (criteria.gpuTier === 'integrated' && isDedicatedGpu(item.gpu)) {
      return false;
    }

    if (criteria.displaySpecs.length > 0) {
      const matchesAllDisplay = criteria.displaySpecs.every((spec) =>
        matchesDisplaySpec(item.display, spec),
      );
      if (!matchesAllDisplay) return false;
    }

    if (!matchesPriceTier(item.priceIdr, criteria.priceTier)) {
      return false;
    }

    if (criteria.weightFilter === 'ultra-light' && item.weightKg > 1.3) {
      return false;
    }
    if (criteria.weightFilter === 'light' && item.weightKg > 1.5) {
      return false;
    }

    if (q) {
      const haystack = [
        item.brand,
        item.model,
        item.processor,
        item.compactSpecs,
        item.gpu,
        item.display,
        item.category,
        `${item.ramGb}gb`,
        `${item.storageGb}gb`,
      ]
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });

  const sorted = [...filtered];
  sorted.sort((a, b) => {
    switch (sortBy) {
      case 'match_desc':
        return b.computedMatch - a.computedMatch || a.priceIdr - b.priceIdr;
      case 'price_asc':
        return a.priceIdr - b.priceIdr || b.computedMatch - a.computedMatch;
      case 'price_desc':
        return b.priceIdr - a.priceIdr || b.computedMatch - a.computedMatch;
      case 'ram_desc':
        return b.ramGb - a.ramGb || b.storageGb - a.storageGb || a.priceIdr - b.priceIdr;
      case 'storage_desc':
        return b.storageGb - a.storageGb || b.ramGb - a.ramGb || a.priceIdr - b.priceIdr;
      case 'weight_asc':
        return a.weightKg - b.weightKg || b.computedMatch - a.computedMatch;
      case 'battery_desc':
        return b.batteryWh - a.batteryWh || b.computedMatch - a.computedMatch;
      case 'name_asc':
        return a.model.localeCompare(b.model);
    }
  });

  return sorted;
}
