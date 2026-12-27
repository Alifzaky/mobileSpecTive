import type {
  ExternalExchangeRateResponse,
  MarketCurrencyInfo,
} from '../types/lapify';

const EXCHANGE_RATE_ENDPOINT = 'https://open.er-api.com/v6/latest/USD';

let cachedRate: MarketCurrencyInfo | null = null;

/**
 * Membungkus Promise dengan batas waktu menggunakan new Promise((resolve, reject) => ...).
 */
export function withPromiseTimeout<T>(
  task: Promise<T>,
  timeoutMs = 8000,
): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error('Permintaan ke API eksternal melebihi batas waktu.'));
    }, timeoutMs);

    task.then(
      (value) => {
        clearTimeout(timer);
        resolve(value);
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

/**
 * Mengonversi harga IDR ke estimasi USD dengan Promise.resolve() dan Promise.reject().
 */
export function convertIdrToUsdAsync(
  priceIdr: number,
  idrPerUsd: number,
): Promise<number> {
  if (!Number.isFinite(priceIdr) || priceIdr <= 0) {
    return Promise.reject(new Error('Harga laptop IDR tidak valid.'));
  }
  if (!Number.isFinite(idrPerUsd) || idrPerUsd <= 0) {
    return Promise.reject(new Error('Nilai kurs USD/IDR tidak valid.'));
  }
  return Promise.resolve(Math.round(priceIdr / idrPerUsd));
}

/**
 * Custom async function untuk mengambil kurs USD -> IDR dari endpoint eksternal via fetch()
 * dan memetakannya ke objek bertipe MarketCurrencyInfo.
 */
export async function fetchUsdToIdrMarketRate(
  forceRefresh = false,
): Promise<MarketCurrencyInfo> {
  if (!forceRefresh && cachedRate) {
    return Promise.resolve(cachedRate);
  }

  const response = await withPromiseTimeout(fetch(EXCHANGE_RATE_ENDPOINT));
  if (!response.ok) {
    return Promise.reject(
      new Error(`HTTP ${response.status}: gagal mengambil data kurs eksternal.`),
    );
  }

  const payload = (await response.json()) as ExternalExchangeRateResponse;
  const idrRate = payload?.rates?.IDR;

  if (payload?.result !== 'success' || typeof idrRate !== 'number' || idrRate <= 0) {
    return Promise.reject(
      new Error('Format respons kurs dari API eksternal tidak valid.'),
    );
  }

  const mapped: MarketCurrencyInfo = {
    baseCurrency: payload.base_code || 'USD',
    idrPerUsd: Math.round(idrRate),
    updatedAtLabel: payload.time_last_update_utc || 'Terbaru',
    source: 'open.er-api.com',
  };

  cachedRate = mapped;
  return mapped;
}

/**
 * Menggabungkan fetch kurs eksternal dan konversi harga menggunakan .then() chaining.
 */
export function loadLaptopUsdEstimate(
  priceIdr: number,
  forceRefresh = false,
): Promise<{ market: MarketCurrencyInfo; estimatedUsd: number }> {
  return fetchUsdToIdrMarketRate(forceRefresh).then((market) =>
    convertIdrToUsdAsync(priceIdr, market.idrPerUsd).then((estimatedUsd) => ({
      market,
      estimatedUsd,
    })),
  );
}
