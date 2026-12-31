import type {
  JfInvestmentPosition,
  JfInvestmentQuote,
} from '../types/jornada';

export type JfAssetGroup = 'acao_br' | 'fii' | 'exterior' | 'cripto' | 'cambio';

export interface JfTickerMeta {
  group: JfAssetGroup;
  label: string;
  currency: 'BRL' | 'USD';
  shortTicker: string;
  badgeClass: string;
}

const BRL_PRICE_FMT = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const USD_PRICE_FMT = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const FX_FMT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
});

const QTY_FMT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 8,
});

const KNOWN_FIIS_SUFFIX_11 = new Set([
  'KLBN11',
  'SANB11',
  'TAEE11',
  'ALUP11',
  'BPAC11',
  'ENGI11',
  'SAPR11',
  'IVVB11',
  'BOVA11',
  'SMAL11',
  'HASH11',
  'XINA11',
  'SPXI11',
  'NASD11',
  'GOLD11',
  'EURP11',
  'WRLD11',
]);

export function normalizeTicker(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function isValidTicker(raw: string): boolean {
  return /^[A-Z0-9.:-]{1,24}$/.test(normalizeTicker(raw));
}

export function classifyTicker(rawTicker: string): JfTickerMeta {
  const ticker = normalizeTicker(rawTicker);

  if (ticker === 'CURRENCY:USDBRL' || ticker === 'USDBRL') {
    return {
      group: 'cambio',
      label: 'Câmbio',
      currency: 'BRL',
      shortTicker: 'USD/BRL',
      badgeClass: 'bg-slate-100 text-slate-700 border-slate-200',
    };
  }

  if (
    ticker === 'BTCBRL' ||
    ticker === 'ETHBRL' ||
    ticker === 'SOLBRL' ||
    ticker.startsWith('CRYPTO:') ||
    ticker.endsWith('-BRL')
  ) {
    return {
      group: 'cripto',
      label: 'Cripto',
      currency: 'BRL',
      shortTicker: ticker.replace(/^CRYPTO:/, '').replace(/BRL$/, ''),
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }

  if (ticker.startsWith('BVMF:')) {
    const code = ticker.slice(5);
    const isFii = code.endsWith('11') && !KNOWN_FIIS_SUFFIX_11.has(code);
    return {
      group: isFii ? 'fii' : 'acao_br',
      label: isFii ? 'FII' : 'Ação BR',
      currency: 'BRL',
      shortTicker: code,
      badgeClass: isFii
        ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
        : 'bg-blue-50 text-blue-800 border-blue-200',
    };
  }

  return {
    group: 'exterior',
    label: 'Exterior',
    currency: 'USD',
    shortTicker: ticker,
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
  };
}

export function formatQuotePrice(price: number, currency: 'BRL' | 'USD'): string {
  const safe = Number.isFinite(price) ? price : 0;
  return currency === 'USD'
    ? USD_PRICE_FMT.format(safe)
    : BRL_PRICE_FMT.format(safe);
}

export function formatFxRate(rate: number): string {
  const safe = Number.isFinite(rate) ? rate : 0;
  return `R$ ${FX_FMT.format(safe)}`;
}

export function formatQuantity(qty: number): string {
  const safe = Number.isFinite(qty) ? qty : 0;
  return QTY_FMT.format(safe);
}

export function parseQuantityInput(raw: string): number | null {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return 0;
  const normalized = cleaned.includes(',')
    ? cleaned.replace(/\./g, '').replace(',', '.')
    : cleaned;
  if (!/^\d+(\.\d{1,8})?$/.test(normalized)) return null;
  const parsed = Number(normalized);
  if (!Number.isFinite(parsed) || parsed < 0) return null;
  return parsed;
}

export function findUsdBrlRate(quotes: JfInvestmentQuote[]): number | null {
  const found = quotes.find(
    (q) =>
      q.ticker === 'CURRENCY:USDBRL' ||
      q.ticker === 'USDBRL' ||
      q.ticker.endsWith(':USDBRL'),
  );
  return found && Number.isFinite(found.price) && found.price > 0
    ? found.price
    : null;
}

export interface JfPositionValuation {
  currentPriceBrlCents: number;
  currentValueBrlCents: number;
  convertedFromUsd: boolean;
  missingFxRate: boolean;
}

export function computePositionValuation(
  quote: JfInvestmentQuote,
  position: JfInvestmentPosition | undefined,
  usdBrlRate: number | null,
): JfPositionValuation {
  const meta = classifyTicker(quote.ticker);
  const isUsd = meta.currency === 'USD';
  const missingFxRate = isUsd && !usdBrlRate;
  const rate = isUsd ? usdBrlRate ?? 0 : 1;

  const currentPriceBrlCents = Math.round(quote.price * rate * 100);
  const qty = position?.quantity ?? 0;

  if (qty <= 0 || missingFxRate) {
    return {
      currentPriceBrlCents,
      currentValueBrlCents: 0,
      convertedFromUsd: isUsd,
      missingFxRate,
    };
  }

  const currentValueBrlCents = Math.round(quote.price * rate * qty * 100);

  return {
    currentPriceBrlCents,
    currentValueBrlCents,
    convertedFromUsd: isUsd,
    missingFxRate: false,
  };
}
