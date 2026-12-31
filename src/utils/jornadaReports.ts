import type {
  JfCategoryBreakdownItem,
  JfState,
  JfTransaction,
  JfTransactionType,
} from '../types/jornada';
import { computeMonthlySummary, shiftYearMonth } from './jornadaMath';

const SHORT_MONTH_FMT = new Intl.DateTimeFormat('pt-BR', {
  month: 'short',
});

export interface JfPeriodMonthPoint {
  yearMonth: string;
  shortLabel: string;
  paidIncomeCents: number;
  projectedIncomeCents: number;
  paidExpenseCents: number;
  projectedExpenseCents: number;
  currentBalanceCents: number;
  projectedBalanceCents: number;
  monthResultCents: number;
  savingsRatePct: number | null;
}

export interface JfPeriodReport {
  months: JfPeriodMonthPoint[];
  totalIncomeCents: number;
  totalProjectedIncomeCents: number;
  totalExpenseCents: number;
  totalProjectedExpenseCents: number;
  totalResultCents: number;
  avgMonthlyResultCents: number;
  savingsRatePct: number | null;
  expenseCategories: JfCategoryBreakdownItem[];
  incomeCategories: JfCategoryBreakdownItem[];
  topExpenses: JfTransaction[];
  periodTransactions: JfTransaction[];
}

function formatShortMonthLabel(yearMonth: string): string {
  const [yStr, mStr] = yearMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isInteger(y) || !Number.isInteger(m)) return yearMonth;
  const raw = SHORT_MONTH_FMT.format(new Date(y, m - 1, 1)).replace('.', '');
  const label = raw.charAt(0).toUpperCase() + raw.slice(1);
  return `${label}/${String(y).slice(2)}`;
}

/**
 * Gera relatório consolidado para os últimos `monthCount` meses até `anchorYearMonth`,
 * reutilizando `computeMonthlySummary` como fonte única da verdade.
 */
export function computePeriodReport(
  state: JfState,
  anchorYearMonth: string,
  monthCount: 6 | 12,
  profileFilter: string,
): JfPeriodReport {
  const months: JfPeriodMonthPoint[] = [];
  const expenseMap = new Map<string, JfCategoryBreakdownItem>();
  const incomeMap = new Map<string, JfCategoryBreakdownItem>();
  const periodTransactions: JfTransaction[] = [];

  let totalIncomeCents = 0;
  let totalProjectedIncomeCents = 0;
  let totalExpenseCents = 0;
  let totalProjectedExpenseCents = 0;

  for (let i = monthCount - 1; i >= 0; i--) {
    const ym = shiftYearMonth(anchorYearMonth, -i);
    const s = computeMonthlySummary(state, ym, profileFilter);

    const projectedIncomeCents =
      s.paidIncomeCents + s.pendingIncomeCents + s.virtualRecurringIncomeCents;
    const projectedExpenseCents =
      s.paidExpenseCents +
      s.pendingExpenseCents +
      s.unpaidInvoicesCents +
      s.virtualRecurringExpenseCents;

    const savingsRatePct =
      s.paidIncomeCents > 0
        ? ((s.paidIncomeCents - s.paidExpenseCents) / s.paidIncomeCents) * 100
        : null;

    months.push({
      yearMonth: ym,
      shortLabel: formatShortMonthLabel(ym),
      paidIncomeCents: s.paidIncomeCents,
      projectedIncomeCents,
      paidExpenseCents: s.paidExpenseCents,
      projectedExpenseCents,
      currentBalanceCents: s.currentBalanceCents,
      projectedBalanceCents: s.projectedBalanceCents,
      monthResultCents: s.monthResultCents,
      savingsRatePct,
    });

    totalIncomeCents += s.paidIncomeCents;
    totalProjectedIncomeCents += projectedIncomeCents;
    totalExpenseCents += s.paidExpenseCents;
    totalProjectedExpenseCents += projectedExpenseCents;

    const mergeInto = (
      target: Map<string, JfCategoryBreakdownItem>,
      items: JfCategoryBreakdownItem[],
    ) => {
      for (const item of items) {
        const existing = target.get(item.categoryId);
        if (!existing) {
          target.set(item.categoryId, { ...item });
        } else {
          existing.paidCents += item.paidCents;
          existing.pendingCents += item.pendingCents;
          existing.totalCents += item.totalCents;
          existing.count += item.count;
        }
      }
    };

    mergeInto(expenseMap, s.expenseByCategory);
    mergeInto(incomeMap, s.incomeByCategory);
    periodTransactions.push(...s.monthTransactions);
  }

  const finalize = (
    map: Map<string, JfCategoryBreakdownItem>,
    _type: JfTransactionType,
  ): JfCategoryBreakdownItem[] => {
    const list = [...map.values()].sort((a, b) => b.totalCents - a.totalCents);
    const grand = list.reduce((acc, item) => acc + item.totalCents, 0);
    return list.map((item) => ({
      ...item,
      pct: grand > 0 ? (item.totalCents / grand) * 100 : 0,
    }));
  };

  const totalResultCents = totalIncomeCents - totalExpenseCents;
  const avgMonthlyResultCents = Math.round(totalResultCents / monthCount);
  const savingsRatePct =
    totalIncomeCents > 0
      ? ((totalIncomeCents - totalExpenseCents) / totalIncomeCents) * 100
      : null;

  const topExpenses = periodTransactions
    .filter((tx) => tx.type === 'expense')
    .sort((a, b) => b.amountCents - a.amountCents)
    .slice(0, 5);

  return {
    months,
    totalIncomeCents,
    totalProjectedIncomeCents,
    totalExpenseCents,
    totalProjectedExpenseCents,
    totalResultCents,
    avgMonthlyResultCents,
    savingsRatePct,
    expenseCategories: finalize(expenseMap, 'expense'),
    incomeCategories: finalize(incomeMap, 'income'),
    topExpenses,
    periodTransactions: periodTransactions.sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    ),
  };
}

function escapeCsvCell(value: string): string {
  const safe = value.replaceAll('"', '""');
  return `"${safe}"`;
}

/**
 * Gera string CSV amigável para Excel pt-BR (separador ';', decimal ',').
 */
export function buildTransactionsCsv(
  transactions: JfTransaction[],
  state: JfState,
): string {
  const profileNameById = new Map(state.profiles.map((p) => [p.id, p.name]));
  const categoryNameById = new Map(state.categories.map((c) => [c.id, c.name]));

  const header = [
    'Data',
    'Tipo',
    'Status',
    'Descricao',
    'Categoria',
    'Perfil',
    'Valor (R$)',
    'Observacoes',
  ]
    .map(escapeCsvCell)
    .join(';');

  const rows = transactions.map((tx) => {
    const typeLabel = tx.type === 'income' ? 'Receita' : 'Despesa';
    const statusLabel =
      tx.status === 'paid'
        ? tx.type === 'income'
          ? 'Recebido'
          : 'Pago'
        : 'Pendente';
    const catLabel = tx.invoiceKey
      ? 'Faturas de Cartão'
      : categoryNameById.get(tx.categoryId) ?? 'Sem categoria';
    const profLabel = profileNameById.get(tx.profileId) ?? '';
    const amountSigned =
      (tx.type === 'expense' ? -tx.amountCents : tx.amountCents) / 100;
    const amountStr = amountSigned.toFixed(2).replace('.', ',');

    return [
      tx.date,
      typeLabel,
      statusLabel,
      tx.description,
      catLabel,
      profLabel,
      amountStr,
      tx.notes ?? '',
    ]
      .map(escapeCsvCell)
      .join(';');
  });

  return `\uFEFF${[header, ...rows].join('\r\n')}`;
}
