import type {
  JfCard,
  JfCardInvoiceSummary,
  JfCardPurchase,
  JfCategoryBreakdownItem,
  JfInvoiceCycleStatus,
  JfInvoiceInstallmentItem,
  JfMonthlySummary,
  JfRecurringMonthItem,
  JfState,
  JfTransaction,
  JfTransactionType,
} from '../types/jornada';

const CURRENCY_FMT = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const MONTH_LABEL_FMT = new Intl.DateTimeFormat('pt-BR', {
  month: 'long',
  year: 'numeric',
});

export function formatCurrencyCents(cents: number): string {
  const safe = Number.isFinite(cents) ? cents : 0;
  return CURRENCY_FMT.format(safe / 100);
}

const MASK_FMT = new Intl.NumberFormat('pt-BR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function centsToInputString(cents: number): string {
  if (!Number.isFinite(cents) || cents === 0) return '';
  return (cents / 100).toFixed(2).replace('.', ',');
}

/**
 * Formata centavos inteiros no padrão de máscara bancária pt-BR (ex.: 111 -> "1,11", 100000 -> "1.000,00").
 */
export function formatCentsAsMaskedInput(cents: number): string {
  const safe = Number.isFinite(cents) ? Math.trunc(cents) : 0;
  return MASK_FMT.format(safe / 100);
}

/**
 * Aplica máscara de centavos estilo caixa eletrônico (0,00 -> 0,01 -> 0,10 -> 1,00 -> 1.000,00).
 * Remove tudo que não for dígito e desloca os centavos da direita para a esquerda.
 */
export function maskCurrencyInput(
  raw: string,
  allowNegative = false,
): string {
  let isNegative = false;
  if (allowNegative) {
    const minusCount = (raw.match(/-/g) ?? []).length;
    const hasPlus = raw.includes('+');
    isNegative = !hasPlus && minusCount % 2 === 1;
  }

  const digitsOnly = raw.replace(/\D/g, '').slice(0, 13);
  const cents = digitsOnly ? Number(digitsOnly) : 0;
  if (cents === 0) {
    return isNegative ? '-0,00' : '0,00';
  }
  return formatCentsAsMaskedInput(isNegative ? -cents : cents);
}

/**
 * Converte texto de moeda pt-BR ou en-US em centavos inteiros.
 */
export function parseCurrencyToCents(
  raw: string,
  allowNegative = false,
): number | null {
  const trimmed = raw.trim().replace(/\s+/g, '').replace(/^R\$/i, '');
  if (!trimmed) return null;

  const isNegative = trimmed.startsWith('-');
  if (isNegative && !allowNegative) return null;
  const unsigned = trimmed.replace(/^[+-]/, '');
  if (!unsigned) return null;

  let normalized = unsigned;
  const hasComma = unsigned.includes(',');
  const hasDot = unsigned.includes('.');

  if (hasComma && hasDot) {
    if (unsigned.lastIndexOf(',') > unsigned.lastIndexOf('.')) {
      normalized = unsigned.replace(/\./g, '').replace(',', '.');
    } else {
      normalized = unsigned.replace(/,/g, '');
    }
  } else if (hasComma) {
    normalized = unsigned.replace(/\./g, '').replace(',', '.');
  } else if (hasDot) {
    const parts = unsigned.split('.');
    if (parts.length > 2) {
      normalized = parts.join('');
    }
  }

  if (!/^\d+(\.\d{1,2})?$/.test(normalized)) {
    return null;
  }

  const parsed = Number(normalized);
  if (!Number.isFinite(parsed)) return null;
  const cents = Math.round(parsed * 100);
  return isNegative ? -cents : cents;
}

export function getTodayIsoDate(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function getCurrentYearMonth(): string {
  return getTodayIsoDate().slice(0, 7);
}

export function shiftYearMonth(yearMonth: string, deltaMonths: number): string {
  const [yStr, mStr] = yearMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isInteger(y) || !Number.isInteger(m)) {
    return getCurrentYearMonth();
  }
  const d = new Date(y, m - 1 + deltaMonths, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function diffYearMonths(fromYm: string, toYm: string): number {
  const [fy, fm] = fromYm.split('-').map(Number);
  const [ty, tm] = toYm.split('-').map(Number);
  if (!fy || !fm || !ty || !tm) return 0;
  return (ty - fy) * 12 + (tm - fm);
}

export function formatYearMonthLabel(yearMonth: string): string {
  const [yStr, mStr] = yearMonth.split('-');
  const y = Number(yStr);
  const m = Number(mStr);
  if (!Number.isInteger(y) || !Number.isInteger(m)) return yearMonth;
  const label = MONTH_LABEL_FMT.format(new Date(y, m - 1, 1));
  return label.charAt(0).toUpperCase() + label.slice(1);
}

export function formatShortBrDate(isoDate: string): string {
  const parts = isoDate.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function makeInvoiceKey(cardId: string, invoiceYm: string): string {
  return `${cardId}__${invoiceYm}`;
}

export function diffIsoDays(fromIsoDate: string, toIsoDate: string): number {
  const [fy, fm, fd] = fromIsoDate.split('-').map(Number);
  const [ty, tm, td] = toIsoDate.split('-').map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return 0;
  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);
  return Math.round((toUtc - fromUtc) / 86_400_000);
}

export function computeInvoiceClosingDate(
  invoiceYm: string,
  closingDay: number,
): string {
  const safeDay = Math.min(28, Math.max(1, Math.trunc(closingDay) || 10));
  return `${invoiceYm}-${String(safeDay).padStart(2, '0')}`;
}

/**
 * Calcula a data de vencimento respeitando o ciclo do cartão:
 * - Se dueDay > closingDay: vence no mesmo mês do fechamento (ex.: fecha 10, vence 17).
 * - Se dueDay <= closingDay: vence no mês seguinte ao fechamento (ex.: fecha 25, vence 02).
 */
export function computeInvoiceDueDate(
  invoiceYm: string,
  closingDay: number,
  dueDay: number,
): string {
  const safeClosing = Math.min(28, Math.max(1, Math.trunc(closingDay) || 10));
  const safeDue = Math.min(28, Math.max(1, Math.trunc(dueDay) || 17));
  const dueYm =
    safeDue <= safeClosing ? shiftYearMonth(invoiceYm, 1) : invoiceYm;
  return `${dueYm}-${String(safeDue).padStart(2, '0')}`;
}

export function computeInvoiceCycleStatus(params: {
  totalCents: number;
  paidCents: number;
  closingDate: string;
  dueDate: string;
  todayIso?: string;
}): JfInvoiceCycleStatus {
  const { totalCents, paidCents, closingDate, dueDate } = params;
  const today = params.todayIso ?? getTodayIsoDate();
  const remainingCents = Math.max(0, totalCents - paidCents);

  if (paidCents > 0 && remainingCents === 0) return 'paid';
  if (totalCents === 0) return 'open';
  if (today > dueDate) return 'overdue';
  if (paidCents > 0 && remainingCents > 0) return 'partial';
  if (today > closingDate) return 'closed';
  return 'open';
}

/**
 * Regra prática de fechamento: se a compra foi feita após o dia de fechamento,
 * a 1ª parcela entra automaticamente na fatura do mês seguinte.
 */
export function computeDefaultStartInvoiceYm(
  purchaseDate: string,
  closingDay: number,
): string {
  const ym = purchaseDate.slice(0, 7);
  const day = Number(purchaseDate.slice(8, 10));
  if (!Number.isInteger(day)) return ym;
  return day > closingDay ? shiftYearMonth(ym, 1) : ym;
}

/**
 * Divide uma compra parcelada em centavos exatos.
 * A 1ª parcela absorve o resto de centavos para que a soma bata 100% com o total.
 */
export function getInstallmentAmountCents(
  totalAmountCents: number,
  installments: number,
  installmentNumber: number,
): number {
  const n = Math.max(1, Math.trunc(installments));
  const base = Math.floor(totalAmountCents / n);
  const remainder = totalAmountCents - base * n;
  return installmentNumber === 1 ? base + remainder : base;
}

export function getPurchaseInstallmentInMonth(
  purchase: JfCardPurchase,
  invoiceYm: string,
): JfInvoiceInstallmentItem | null {
  const offset = diffYearMonths(purchase.startInvoiceYm, invoiceYm);
  if (offset < 0 || offset >= purchase.installments) return null;
  const installmentNumber = offset + 1;
  return {
    purchaseId: purchase.id,
    cardId: purchase.cardId,
    profileId: purchase.profileId,
    categoryId: purchase.categoryId,
    description: purchase.description,
    purchaseDate: purchase.purchaseDate,
    installmentNumber,
    installments: purchase.installments,
    amountCents: getInstallmentAmountCents(
      purchase.totalAmountCents,
      purchase.installments,
      installmentNumber,
    ),
    invoiceYm,
    notes: purchase.notes,
  };
}

/**
 * Calcula o resumo da fatura de um cartão em um determinado mês,
 * suportando pagamentos parciais, antecipados e compras lançadas após pagamento.
 */
export function computeCardInvoiceSummary(
  state: JfState,
  card: JfCard,
  invoiceYm: string,
  todayIso?: string,
): JfCardInvoiceSummary {
  const key = makeInvoiceKey(card.id, invoiceYm);
  const items: JfInvoiceInstallmentItem[] = [];
  let totalCents = 0;

  for (const purchase of state.cardPurchases) {
    if (purchase.cardId !== card.id) continue;
    const inst = getPurchaseInstallmentInMonth(purchase, invoiceYm);
    if (!inst) continue;
    items.push(inst);
    totalCents += inst.amountCents;
  }

  items.sort(
    (a, b) =>
      b.purchaseDate.localeCompare(a.purchaseDate) ||
      a.description.localeCompare(b.description),
  );

  const payments = state.transactions
    .filter((tx) => tx.invoiceKey === key && tx.status === 'paid')
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
    );

  const paidRecord = state.paidInvoices[key] ?? null;
  const paidFromTransactions = payments.reduce(
    (sum, tx) => sum + tx.amountCents,
    0,
  );
  // Fallback seguro para registros legados caso a transação vinculada não esteja presente
  const paidCents =
    payments.length > 0 ? paidFromTransactions : paidRecord?.amountCents ?? 0;

  const remainingCents = Math.max(0, totalCents - paidCents);
  const overpaidCents = Math.max(0, paidCents - totalCents);
  const isPaid = paidCents > 0 && remainingCents === 0;
  const isPartiallyPaid = paidCents > 0 && remainingCents > 0;

  const closingDate = computeInvoiceClosingDate(invoiceYm, card.closingDay);
  const dueDate = computeInvoiceDueDate(
    invoiceYm,
    card.closingDay,
    card.dueDay,
  );
  const cycleStatus = computeInvoiceCycleStatus({
    totalCents,
    paidCents,
    closingDate,
    dueDate,
    todayIso,
  });

  return {
    key,
    card,
    invoiceYm,
    closingDate,
    dueDate,
    items,
    totalCents,
    paidCents,
    remainingCents,
    overpaidCents,
    payments,
    paidRecord,
    isPaid,
    isPartiallyPaid,
    cycleStatus,
    unpaidDiffCents: remainingCents,
  };
}

/**
 * Calcula o total comprometido (parcelas ainda não pagas, já descontando pagamentos parciais) no limite do cartão.
 */
export function computeCardUsedLimitCents(
  state: JfState,
  cardId: string,
): number {
  const totalByYm = new Map<string, number>();
  for (const p of state.cardPurchases) {
    if (p.cardId !== cardId) continue;
    for (let i = 1; i <= p.installments; i++) {
      const ym = shiftYearMonth(p.startInvoiceYm, i - 1);
      const amt = getInstallmentAmountCents(
        p.totalAmountCents,
        p.installments,
        i,
      );
      totalByYm.set(ym, (totalByYm.get(ym) ?? 0) + amt);
    }
  }

  let used = 0;
  for (const [ym, invoiceTotal] of totalByYm.entries()) {
    const key = makeInvoiceKey(cardId, ym);
    const payments = state.transactions.filter(
      (tx) => tx.invoiceKey === key && tx.status === 'paid',
    );
    const paidFromTx = payments.reduce((sum, tx) => sum + tx.amountCents, 0);
    const paidCents =
      payments.length > 0
        ? paidFromTx
        : state.paidInvoices[key]?.amountCents ?? 0;
    used += Math.max(0, invoiceTotal - paidCents);
  }
  return used;
}

/**
 * Retorna os itens recorrentes aplicáveis ao mês (com vínculo se já lançados).
 */
export function computeRecurringForMonth(
  state: JfState,
  yearMonth: string,
  profileFilter: string,
): JfRecurringMonthItem[] {
  const isAll = profileFilter === 'all';
  const result: JfRecurringMonthItem[] = [];

  for (const rule of state.recurring) {
    if (!rule.active) continue;
    if (!isAll && rule.profileId !== profileFilter) continue;
    if (yearMonth < rule.startYm) continue;
    if (rule.endYm && yearMonth > rule.endYm) continue;

    const linkedTransaction =
      state.transactions.find(
        (tx) => tx.recurringId === rule.id && tx.recurringYm === yearMonth,
      ) ?? null;

    const linkedCardPurchase =
      state.cardPurchases.find(
        (cp) => cp.recurringId === rule.id && cp.recurringYm === yearMonth,
      ) ?? null;

    const linkedCard = linkedCardPurchase
      ? state.cards.find((c) => c.id === linkedCardPurchase.cardId)
      : undefined;
    const isInvoicePaid =
      linkedCardPurchase && linkedCard
        ? computeCardInvoiceSummary(
            state,
            linkedCard,
            linkedCardPurchase.startInvoiceYm,
          ).isPaid
        : false;

    const dueDate = `${yearMonth}-${String(Math.min(28, Math.max(1, rule.dayOfMonth))).padStart(2, '0')}`;
    result.push({
      rule,
      yearMonth,
      dueDate,
      linkedTransaction,
      linkedCardPurchase,
      isInvoicePaid,
      isMaterialized: Boolean(linkedTransaction) || Boolean(linkedCardPurchase),
      isPaid: linkedTransaction?.status === 'paid' || isInvoicePaid,
    });
  }

  result.sort(
    (a, b) =>
      a.rule.dayOfMonth - b.rule.dayOfMonth ||
      a.rule.description.localeCompare(b.rule.description),
  );
  return result;
}

/**
 * Calcula o saldo real de uma caixinha (opcionalmente até uma data ISO inclusive).
 */
export function computeBoxBalanceCents(
  state: JfState,
  boxId: string,
  upToDate?: string,
): number {
  const box = state.boxes.find((b) => b.id === boxId);
  if (!box) return 0;
  let balance = box.initialBalanceCents;
  for (const mv of state.boxMovements) {
    if (mv.boxId !== boxId) continue;
    if (upToDate && mv.date > upToDate) continue;
    if (mv.type === 'deposit' || mv.type === 'yield') {
      balance += mv.amountCents;
    } else {
      balance -= mv.amountCents;
    }
  }
  return balance;
}

/**
 * Calcula o saldo real em conta (apenas lançamentos pagos e transferências com caixinhas) de um perfil.
 */
export function computeProfileCurrentBalanceCents(
  state: JfState,
  profileId: string,
): number {
  const profile = state.profiles.find((p) => p.id === profileId);
  if (!profile) return 0;
  let balance = profile.initialBalanceCents;
  for (const tx of state.transactions) {
    if (tx.profileId !== profileId || tx.status !== 'paid') continue;
    balance += tx.type === 'income' ? tx.amountCents : -tx.amountCents;
  }
  for (const mv of state.boxMovements) {
    if (mv.profileId !== profileId) continue;
    if (mv.type === 'deposit') balance -= mv.amountCents;
    else if (mv.type === 'withdraw') balance += mv.amountCents;
  }
  return balance;
}

/**
 * Fonte única da verdade para toda a matemática mensal da Jornada Financeira.
 * Invariante garantida: currentBalanceCents(M) === previousBalanceCents(M + 1).
 * Compras no cartão NÃO entram no saldo real até a fatura ser paga (zero dupla contagem),
 * mas faturas abertas e recorrentes não lançados entram em `projectedBalanceCents`.
 */
export function computeMonthlySummary(
  state: JfState,
  yearMonth: string,
  profileFilter: string,
): JfMonthlySummary {
  const isAll = profileFilter === 'all';
  const monthStart = `${yearMonth}-01`;
  const monthEnd = `${yearMonth}-31`;

  const scopedProfiles = isAll
    ? state.profiles
    : state.profiles.filter((p) => p.id === profileFilter);
  const validProfileIds = new Set(scopedProfiles.map((p) => p.id));

  const initialBalanceCents = scopedProfiles.reduce(
    (sum, p) => sum + p.initialBalanceCents,
    0,
  );

  let previousDeltaCents = 0;
  let paidIncomeCents = 0;
  let paidExpenseCents = 0;
  let pendingIncomeCents = 0;
  let pendingExpenseCents = 0;

  const monthTransactions: JfTransaction[] = [];
  const pendingTransactions: JfTransaction[] = [];

  for (const tx of state.transactions) {
    if (!validProfileIds.has(tx.profileId)) continue;

    if (tx.date < monthStart) {
      if (tx.status === 'paid') {
        previousDeltaCents +=
          tx.type === 'income' ? tx.amountCents : -tx.amountCents;
      }
      continue;
    }

    if (tx.date >= monthStart && tx.date <= monthEnd) {
      monthTransactions.push(tx);
      if (tx.status === 'paid') {
        if (tx.type === 'income') paidIncomeCents += tx.amountCents;
        else paidExpenseCents += tx.amountCents;
      } else {
        pendingTransactions.push(tx);
        if (tx.type === 'income') pendingIncomeCents += tx.amountCents;
        else pendingExpenseCents += tx.amountCents;
      }
    }
  }

  monthTransactions.sort(
    (a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
  );
  pendingTransactions.sort(
    (a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt),
  );

  // Faturas em aberto ou com saldo restante (inclusive compras feitas após pagamento antecipado ou pagamento parcial)
  const scopedCards = state.cards.filter((c) => validProfileIds.has(c.profileId));
  const unpaidInvoices: JfCardInvoiceSummary[] = [];
  let unpaidInvoicesCents = 0;
  for (const card of scopedCards) {
    const inv = computeCardInvoiceSummary(state, card, yearMonth);
    if (inv.remainingCents > 0) {
      unpaidInvoices.push(inv);
      unpaidInvoicesCents += inv.remainingCents;
    }
  }

  // Recorrentes ativos do mês que ainda não foram lançados como transação
  const allRecurringInMonth = computeRecurringForMonth(
    state,
    yearMonth,
    profileFilter,
  );
  const virtualRecurringItems = allRecurringInMonth.filter(
    (r) => !r.isMaterialized,
  );
  let virtualRecurringIncomeCents = 0;
  let virtualRecurringExpenseCents = 0;
  for (const r of virtualRecurringItems) {
    if (r.rule.type === 'income') {
      virtualRecurringIncomeCents += r.rule.amountCents;
    } else {
      virtualRecurringExpenseCents += r.rule.amountCents;
    }
  }

  const categoryById = new Map(state.categories.map((c) => [c.id, c]));
  const buildBreakdownMap = (
    type: JfTransactionType,
  ): Map<string, JfCategoryBreakdownItem> => {
    const map = new Map<string, JfCategoryBreakdownItem>();
    for (const tx of monthTransactions) {
      if (tx.type !== type) continue;
      // Evita somar "Pagamento de Fatura" junto com categorias normais quando houver compras detalhadas
      const cat = categoryById.get(tx.categoryId);
      const key = tx.invoiceKey
        ? '__card_invoice__'
        : cat
          ? cat.id
          : '__uncategorized__';
      let item = map.get(key);
      if (!item) {
        item = {
          categoryId: key,
          name: tx.invoiceKey
            ? 'Faturas de Cartão'
            : cat
              ? cat.name
              : 'Sem categoria',
          color: tx.invoiceKey
            ? '#7c3aed'
            : cat
              ? cat.color
              : '#64748b',
          type,
          paidCents: 0,
          pendingCents: 0,
          totalCents: 0,
          count: 0,
          pct: 0,
        };
        map.set(key, item);
      }
      if (tx.status === 'paid') {
        item.paidCents += tx.amountCents;
      } else {
        item.pendingCents += tx.amountCents;
      }
      item.totalCents += tx.amountCents;
      item.count += 1;
    }
    return map;
  };

  const finalizeBreakdown = (
    map: Map<string, JfCategoryBreakdownItem>,
  ): JfCategoryBreakdownItem[] => {
    const list = [...map.values()].sort((a, b) => b.totalCents - a.totalCents);
    const grandTotal = list.reduce((sum, item) => sum + item.totalCents, 0);
    return list.map((item) => ({
      ...item,
      pct: grandTotal > 0 ? (item.totalCents / grandTotal) * 100 : 0,
    }));
  };

  // Transferências com Caixinhas (não alteram receitas/despesas do mês!)
  let boxMonthNetAccountDeltaCents = 0;
  let boxesDepositedMonthCents = 0;
  let boxesWithdrawnMonthCents = 0;
  for (const mv of state.boxMovements) {
    if (!validProfileIds.has(mv.profileId)) continue;
    if (mv.type === 'yield') continue;
    if (mv.date < monthStart) {
      previousDeltaCents +=
        mv.type === 'deposit' ? -mv.amountCents : mv.amountCents;
    } else if (mv.date <= monthEnd) {
      if (mv.type === 'deposit') {
        boxMonthNetAccountDeltaCents -= mv.amountCents;
        boxesDepositedMonthCents += mv.amountCents;
      } else {
        boxMonthNetAccountDeltaCents += mv.amountCents;
        boxesWithdrawnMonthCents += mv.amountCents;
      }
    }
  }

  let boxesBalanceCents = 0;
  for (const box of state.boxes) {
    if (!validProfileIds.has(box.profileId)) continue;
    boxesBalanceCents += computeBoxBalanceCents(state, box.id, monthEnd);
  }

  const previousBalanceCents = initialBalanceCents + previousDeltaCents;
  const monthResultCents = paidIncomeCents - paidExpenseCents;
  const currentBalanceCents =
    previousBalanceCents + monthResultCents + boxMonthNetAccountDeltaCents;

  const projectedResultCents =
    paidIncomeCents +
    pendingIncomeCents +
    virtualRecurringIncomeCents -
    (paidExpenseCents +
      pendingExpenseCents +
      unpaidInvoicesCents +
      virtualRecurringExpenseCents);
  const projectedBalanceCents =
    previousBalanceCents + projectedResultCents + boxMonthNetAccountDeltaCents;

  const netWorthCents = currentBalanceCents + boxesBalanceCents;
  const projectedNetWorthCents = projectedBalanceCents + boxesBalanceCents;

  return {
    yearMonth,
    initialBalanceCents,
    previousBalanceCents,
    paidIncomeCents,
    paidExpenseCents,
    pendingIncomeCents,
    pendingExpenseCents,
    unpaidInvoicesCents,
    virtualRecurringIncomeCents,
    virtualRecurringExpenseCents,
    currentBalanceCents,
    projectedBalanceCents,
    boxesBalanceCents,
    boxesDepositedMonthCents,
    boxesWithdrawnMonthCents,
    netWorthCents,
    projectedNetWorthCents,
    monthResultCents,
    projectedResultCents,
    expenseByCategory: finalizeBreakdown(buildBreakdownMap('expense')),
    incomeByCategory: finalizeBreakdown(buildBreakdownMap('income')),
    pendingTransactions,
    unpaidInvoices,
    virtualRecurringItems,
    monthTransactions,
  };
}
