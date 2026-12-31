import { Plus } from 'lucide-react';
import type {
  JfBoxMovement,
  JfCard,
  JfCardInvoiceSummary,
  JfCategory,
  JfMonthlySummary,
  JfRecurringRule,
  JfTransaction,
} from '../../types/jornada';
import { DashboardCategoriesCard } from './dashboard/DashboardCategoriesCard';
import { DashboardPendingPanel } from './dashboard/DashboardPendingPanel';
import { DashboardQuickInvestBar } from './dashboard/DashboardQuickInvestBar';
import { DashboardSummaryCards } from './dashboard/DashboardSummaryCards';

interface JornadaDashboardProps {
  summary: JfMonthlySummary;
  categories: JfCategory[];
  cards: JfCard[];
  investmentMovements: JfBoxMovement[];
  onToggleStatus: (txId: string) => void;
  onEditTransaction: (tx: JfTransaction) => void;
  onNewTransaction: (defaultType?: 'income' | 'expense') => void;
  onPayInvoice: (
    invoice: JfCardInvoiceSummary,
    amountCents?: number,
    paymentDate?: string,
  ) => void;
  onPayRecurring: (rule: JfRecurringRule, yearMonth: string) => void;
  onPayRecurringOnCard: (
    rule: JfRecurringRule,
    yearMonth: string,
    cardId: string,
  ) => void;
  onQuickInvest: (amountCents: number, type: 'deposit' | 'withdraw') => void;
  onDeleteInvestmentMovement: (movement: JfBoxMovement) => void;
  onOpenLedger: () => void;
  onOpenCards: () => void;
  onOpenRecurring: () => void;
}

export function JornadaDashboard({
  summary,
  categories,
  cards,
  investmentMovements,
  onToggleStatus,
  onEditTransaction,
  onNewTransaction,
  onPayInvoice,
  onPayRecurring,
  onPayRecurringOnCard,
  onQuickInvest,
  onDeleteInvestmentMovement,
  onOpenLedger,
  onOpenCards,
  onOpenRecurring,
}: JornadaDashboardProps) {
  const categoryById = new Map(categories.map((c) => [c.id, c]));
  const cardById = new Map(cards.map((c) => [c.id, c]));

  const hasPending =
    summary.pendingTransactions.length +
      summary.unpaidInvoices.length +
      summary.virtualRecurringItems.length >
    0;
  const hasAnyActivity = summary.monthTransactions.length > 0 || hasPending;

  return (
    <div className="space-y-5">
      <DashboardSummaryCards summary={summary} onOpenCards={onOpenCards} />

      <DashboardQuickInvestBar
        summary={summary}
        investmentMovements={investmentMovements}
        onQuickInvest={onQuickInvest}
        onDeleteInvestmentMovement={onDeleteInvestmentMovement}
      />

      {/* Estado vazio amigável quando ainda não há lançamentos, faturas ou recorrentes */}
      {!hasAnyActivity ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-10 text-center space-y-3">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Nenhum lançamento neste mês
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Adicione sua primeira receita, despesa, cartão ou conta fixa para acompanhar o saldo real e a previsão automaticamente.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
            <button
              type="button"
              onClick={() => onNewTransaction('income')}
              className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Receita</span>
            </button>
            <button
              type="button"
              onClick={() => onNewTransaction('expense')}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Despesa</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
          <DashboardPendingPanel
            summary={summary}
            cards={cards}
            categoryById={categoryById}
            cardById={cardById}
            onToggleStatus={onToggleStatus}
            onEditTransaction={onEditTransaction}
            onPayInvoice={onPayInvoice}
            onPayRecurring={onPayRecurring}
            onPayRecurringOnCard={onPayRecurringOnCard}
            onOpenLedger={onOpenLedger}
            onOpenCards={onOpenCards}
            onOpenRecurring={onOpenRecurring}
          />

          <DashboardCategoriesCard summary={summary} />
        </div>
      )}
    </div>
  );
}
