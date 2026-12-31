import {
  ArrowDownRight,
  ArrowUpRight,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import type { JfMonthlySummary } from '../../../types/jornada';
import { formatCurrencyCents } from '../../../utils/jornadaMath';

interface DashboardSummaryCardsProps {
  summary: JfMonthlySummary;
  onOpenCards: () => void;
}

export function DashboardSummaryCards({
  summary,
  onOpenCards,
}: DashboardSummaryCardsProps) {
  const currentPositive = summary.currentBalanceCents >= 0;
  const projectedPositive = summary.projectedBalanceCents >= 0;
  const monthPositive = summary.monthResultCents >= 0;

  const pendingIncomeTotalCents =
    summary.pendingIncomeCents + summary.virtualRecurringIncomeCents;
  const pendingExpenseTotalCents =
    summary.pendingExpenseCents +
    summary.unpaidInvoicesCents +
    summary.virtualRecurringExpenseCents;

  const forecastSubtitle = (() => {
    const parts: string[] = [];
    if (summary.pendingTransactions.length > 0) parts.push('pendentes');
    if (summary.unpaidInvoices.length > 0) parts.push('faturas');
    if (summary.virtualRecurringItems.length > 0) parts.push('recorrentes');
    if (parts.length === 0) return 'Sem pendências neste mês';
    return `Saldo atual + ${parts.join(', ')}`;
  })();

  return (
    <>
      {/* 4 KPI cards principais */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
            <span>Saldo atual</span>
            <Wallet
              className={`w-4 h-4 ${currentPositive ? 'text-blue-600' : 'text-rose-600'}`}
              aria-hidden="true"
            />
          </div>
          <div
            className={`font-mono tabular-nums text-2xl font-bold tracking-tight ${
              currentPositive ? 'text-slate-900' : 'text-rose-700'
            }`}
          >
            {formatCurrencyCents(summary.currentBalanceCents)}
          </div>
          <p className="text-xs text-slate-500">
            {summary.boxesBalanceCents !== 0
              ? 'Disponível em conta (pago/recebido)'
              : 'Considera apenas itens pagos/recebidos'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
            <span>Receitas do mês</span>
            <ArrowUpRight
              className="w-4 h-4 text-emerald-600"
              aria-hidden="true"
            />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold tracking-tight text-emerald-700">
            {formatCurrencyCents(summary.paidIncomeCents)}
          </div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {pendingIncomeTotalCents > 0
              ? `+ ${formatCurrencyCents(pendingIncomeTotalCents)} a receber`
              : 'Tudo recebido no mês'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
            <span>Despesas do mês</span>
            <ArrowDownRight
              className="w-4 h-4 text-rose-600"
              aria-hidden="true"
            />
          </div>
          <div className="font-mono tabular-nums text-2xl font-bold tracking-tight text-rose-700">
            {formatCurrencyCents(summary.paidExpenseCents)}
          </div>
          <p className="text-xs text-slate-500 font-mono tabular-nums">
            {pendingExpenseTotalCents > 0
              ? `+ ${formatCurrencyCents(pendingExpenseTotalCents)} a pagar`
              : 'Tudo pago no mês'}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 shadow-2xs space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-600 uppercase tracking-wide">
            <span>Previsão fim do mês</span>
            <TrendingUp
              className={`w-4 h-4 ${projectedPositive ? 'text-emerald-600' : 'text-rose-600'}`}
              aria-hidden="true"
            />
          </div>
          <div
            className={`font-mono tabular-nums text-2xl font-bold tracking-tight ${
              projectedPositive ? 'text-slate-900' : 'text-rose-700'
            }`}
          >
            {formatCurrencyCents(summary.projectedBalanceCents)}
          </div>
          <p className="text-xs text-slate-500">{forecastSubtitle}</p>
        </div>
      </div>

      {/* Faixa transparente de conciliação do saldo */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 font-mono tabular-nums">
          <span className="text-slate-600">
            Saldo anterior:{' '}
            <strong className="text-slate-900">
              {formatCurrencyCents(summary.previousBalanceCents)}
            </strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">
            +
          </span>
          <span className="text-emerald-700">
            <strong>{formatCurrencyCents(summary.paidIncomeCents)}</strong>
          </span>
          <span className="text-slate-300" aria-hidden="true">
            −
          </span>
          <span className="text-rose-700">
            <strong>{formatCurrencyCents(summary.paidExpenseCents)}</strong>
          </span>
          {summary.boxesDepositedMonthCents > 0 && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                −
              </span>
              <span className="text-emerald-800">
                <strong>
                  {formatCurrencyCents(summary.boxesDepositedMonthCents)}
                </strong>{' '}
                <span className="text-[11px] font-sans font-normal text-slate-500">
                  investido
                </span>
              </span>
            </>
          )}
          {summary.boxesWithdrawnMonthCents > 0 && (
            <>
              <span className="text-slate-300" aria-hidden="true">
                +
              </span>
              <span className="text-amber-700">
                <strong>
                  {formatCurrencyCents(summary.boxesWithdrawnMonthCents)}
                </strong>{' '}
                <span className="text-[11px] font-sans font-normal text-slate-500">
                  resgate
                </span>
              </span>
            </>
          )}
          <span className="text-slate-300" aria-hidden="true">
            =
          </span>
          <span className={currentPositive ? 'text-slate-900' : 'text-rose-700'}>
            <strong>{formatCurrencyCents(summary.currentBalanceCents)}</strong>
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 font-mono tabular-nums text-xs">
          {summary.unpaidInvoicesCents > 0 && (
            <button
              type="button"
              onClick={onOpenCards}
              className="font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
            >
              Faturas abertas: {formatCurrencyCents(summary.unpaidInvoicesCents)}
            </button>
          )}
          <span
            className={`font-bold ${
              monthPositive ? 'text-emerald-700' : 'text-rose-700'
            }`}
          >
            Resultado pago: {monthPositive ? '+' : ''}
            {formatCurrencyCents(summary.monthResultCents)}
          </span>
        </div>
      </div>
    </>
  );
}
