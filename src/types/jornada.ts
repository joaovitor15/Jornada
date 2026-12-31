export type JfTransactionType = 'income' | 'expense';

export type JfTransactionStatus = 'paid' | 'pending';

export type JfTabKey =
  | 'dashboard'
  | 'lancamentos'
  | 'cartoes'
  | 'recorrentes'
  | 'relatorios'
  | 'salario'
  | 'categorias'
  | 'perfis';

export interface JfProfile {
  id: string;
  name: string;
  color: string;
  /** Saldo inicial em centavos inteiros (evita erro de ponto flutuante) */
  initialBalanceCents: number;
  createdAt: string;
}

export interface JfCategory {
  id: string;
  name: string;
  type: JfTransactionType;
  color: string;
}

export interface JfCard {
  id: string;
  profileId: string;
  name: string;
  color: string;
  limitCents: number;
  closingDay: number; // 1..28
  dueDay: number; // 1..28
  createdAt: string;
}

export interface JfCardPurchase {
  id: string;
  cardId: string;
  profileId: string;
  categoryId: string;
  description: string;
  purchaseDate: string; // YYYY-MM-DD
  /** Valor total da compra em centavos inteiros */
  totalAmountCents: number;
  /** Número de parcelas (1..24) */
  installments: number;
  /** Mês da primeira fatura (YYYY-MM) */
  startInvoiceYm: string;
  /** Vínculo opcional para evitar duplicação de recorrentes */
  recurringId?: string;
  recurringYm?: string;
  notes?: string;
  createdAt: string;
}

export interface JfPaidInvoice {
  key: string; // `${cardId}__${invoiceYm}`
  cardId: string;
  invoiceYm: string;
  amountCents: number;
  transactionId: string;
  paidAt: string;
}

export interface JfRecurringRule {
  id: string;
  profileId: string;
  categoryId: string;
  type: JfTransactionType;
  description: string;
  amountCents: number;
  dayOfMonth: number; // 1..28
  startYm: string; // YYYY-MM
  endYm?: string; // YYYY-MM opcional
  active: boolean;
  /** Cartão opcional para lançar a despesa fixa diretamente na fatura */
  cardId?: string;
  notes?: string;
  createdAt: string;
}

export interface JfTransaction {
  id: string;
  profileId: string;
  categoryId: string;
  type: JfTransactionType;
  status: JfTransactionStatus;
  /** Valor positivo em centavos inteiros */
  amountCents: number;
  description: string;
  /** Data no formato ISO local YYYY-MM-DD */
  date: string;
  notes?: string;
  /** Vínculo opcional para evitar duplicação de recorrentes */
  recurringId?: string;
  recurringYm?: string;
  /** Vínculo opcional com pagamento de fatura de cartão */
  invoiceKey?: string;
  createdAt: string;
  updatedAt: string;
}

export type JfBoxMovementType = 'deposit' | 'withdraw' | 'yield';

export interface JfSavingsBox {
  id: string;
  profileId: string;
  name: string;
  color: string;
  /** Saldo inicial da caixinha em centavos inteiros */
  initialBalanceCents: number;
  /** Meta opcional em centavos inteiros (0 = sem meta) */
  goalCents: number;
  createdAt: string;
}

export interface JfBoxMovement {
  id: string;
  boxId: string;
  profileId: string;
  /**
   * - deposit: transfere da conta para a caixinha (não é despesa)
   * - withdraw: resgata da caixinha para a conta (não é receita)
   * - yield: rendimento ou ajuste de valor direto na caixinha (não mexe na conta)
   */
  type: JfBoxMovementType;
  /** Para deposit/withdraw sempre positivo; para yield pode ser negativo em caso de perda/ajuste */
  amountCents: number;
  description: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export interface JfInvestmentQuote {
  ticker: string;
  price: number;
  updatedAt: string;
}

export interface JfInvestmentPosition {
  ticker: string;
  quantity: number;
  currency: 'BRL' | 'USD';
}

export interface JfState {
  activeProfileId: string; // 'all' ou id de um JfProfile
  profiles: JfProfile[];
  categories: JfCategory[];
  transactions: JfTransaction[];
  cards: JfCard[];
  cardPurchases: JfCardPurchase[];
  paidInvoices: Record<string, JfPaidInvoice>;
  recurring: JfRecurringRule[];
  boxes: JfSavingsBox[];
  boxMovements: JfBoxMovement[];
  investments: JfInvestmentPosition[];
}

export interface JfCategoryBreakdownItem {
  categoryId: string;
  name: string;
  color: string;
  type: JfTransactionType;
  paidCents: number;
  pendingCents: number;
  totalCents: number;
  count: number;
  pct: number;
}

export interface JfInvoiceInstallmentItem {
  purchaseId: string;
  cardId: string;
  profileId: string;
  categoryId: string;
  description: string;
  purchaseDate: string;
  installmentNumber: number;
  installments: number;
  amountCents: number;
  invoiceYm: string;
  notes?: string;
}

export type JfInvoiceCycleStatus =
  | 'open'
  | 'closed'
  | 'overdue'
  | 'paid'
  | 'partial';

export interface JfCardInvoiceSummary {
  key: string;
  card: JfCard;
  invoiceYm: string;
  closingDate: string;
  dueDate: string;
  items: JfInvoiceInstallmentItem[];
  totalCents: number;
  /** Total já pago nesta fatura (soma dos pagamentos vinculados) */
  paidCents: number;
  /** Valor ainda em aberto nesta fatura (nunca negativo) */
  remainingCents: number;
  /** Valor pago acima do total atual (ex.: adiantamento antes do fechamento) */
  overpaidCents: number;
  /** Pagamentos registrados no histórico (lançamentos pagos com este invoiceKey) */
  payments: JfTransaction[];
  paidRecord: JfPaidInvoice | null;
  isPaid: boolean;
  isPartiallyPaid: boolean;
  cycleStatus: JfInvoiceCycleStatus;
  /** Diferença em aberto (mantido como alias de remainingCents) */
  unpaidDiffCents: number;
}

export interface JfRecurringMonthItem {
  rule: JfRecurringRule;
  yearMonth: string;
  dueDate: string;
  linkedTransaction: JfTransaction | null;
  linkedCardPurchase: JfCardPurchase | null;
  isInvoicePaid: boolean;
  isPaid: boolean;
  isMaterialized: boolean;
}

export interface JfMonthlySummary {
  yearMonth: string;
  initialBalanceCents: number;
  previousBalanceCents: number;
  paidIncomeCents: number;
  paidExpenseCents: number;
  pendingIncomeCents: number;
  pendingExpenseCents: number;
  /** Faturas ainda não pagas com vencimento no mês */
  unpaidInvoicesCents: number;
  /** Recorrentes ativos do mês ainda não lançados manualmente */
  virtualRecurringIncomeCents: number;
  virtualRecurringExpenseCents: number;
  currentBalanceCents: number;
  projectedBalanceCents: number;
  /** Total guardado nas caixinhas/investimentos até o fim do mês */
  boxesBalanceCents: number;
  boxesDepositedMonthCents: number;
  boxesWithdrawnMonthCents: number;
  /** Patrimônio líquido total (conta + caixinhas) */
  netWorthCents: number;
  projectedNetWorthCents: number;
  monthResultCents: number;
  projectedResultCents: number;
  expenseByCategory: JfCategoryBreakdownItem[];
  incomeByCategory: JfCategoryBreakdownItem[];
  pendingTransactions: JfTransaction[];
  unpaidInvoices: JfCardInvoiceSummary[];
  virtualRecurringItems: JfRecurringMonthItem[];
  monthTransactions: JfTransaction[];
}
