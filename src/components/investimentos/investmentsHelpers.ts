import type {
  JfInvestmentPosition,
  JfInvestmentQuote,
} from '../../types/jornada';
import type {
  JfAssetGroup,
  JfPositionValuation,
  JfTickerMeta,
} from '../../utils/jornadaInvestments';

export type GroupFilter = 'all' | Exclude<JfAssetGroup, 'cambio'>;
export type QtyEditMode = 'add' | 'remove' | 'set';

export interface EnrichedInvestmentItem {
  quote: JfInvestmentQuote;
  meta: JfTickerMeta;
  position: JfInvestmentPosition | undefined;
  valuation: JfPositionValuation;
}

export interface ClassSummaryItem {
  group: Exclude<JfAssetGroup, 'cambio'>;
  label: string;
  barClass: string;
  dotClass: string;
  valueBrlCents: number;
  count: number;
  pct: number;
}

export function roundQty(value: number): number {
  return Math.max(0, Math.round(value * 1e8) / 1e8);
}

export function computeNextQuantity(
  current: number,
  amount: number,
  mode: QtyEditMode,
): number {
  if (mode === 'add') return roundQty(current + amount);
  if (mode === 'remove') return roundQty(current - amount);
  return roundQty(amount);
}

const UPDATED_AT_FMT = new Intl.DateTimeFormat('pt-BR', {
  day: '2-digit',
  month: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatUpdatedAt(iso: string): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return UPDATED_AT_FMT.format(d);
}
