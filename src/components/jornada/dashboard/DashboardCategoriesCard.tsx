import type { JfMonthlySummary } from '../../../types/jornada';
import { formatCurrencyCents } from '../../../utils/jornadaMath';

interface DashboardCategoriesCardProps {
  summary: JfMonthlySummary;
}

export function DashboardCategoriesCard({
  summary,
}: DashboardCategoriesCardProps) {
  const hasExpenses = summary.expenseByCategory.length > 0;
  const forecastExtrasExpenseCents =
    summary.unpaidInvoicesCents + summary.virtualRecurringExpenseCents;

  return (
    <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
          Despesas por categoria
        </h3>
        <span className="font-mono tabular-nums text-xs font-bold text-slate-700">
          {formatCurrencyCents(
            summary.paidExpenseCents + summary.pendingExpenseCents,
          )}
        </span>
      </div>

      {!hasExpenses ? (
        <div className="p-6 text-center text-sm text-slate-500">
          Nenhuma despesa registrada neste mês.
        </div>
      ) : (
        <div className="p-4 sm:p-5 space-y-3.5">
          {summary.expenseByCategory.map((item) => (
            <div key={item.categoryId} className="space-y-1.5">
              <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                <span className="font-semibold text-slate-800 inline-flex items-center gap-2 min-w-0">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{item.name}</span>
                  <span className="text-xs font-normal text-slate-500 font-mono tabular-nums">
                    {item.pct.toFixed(0)}%
                  </span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                  {formatCurrencyCents(item.totalCents)}
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{
                    width: `${Math.max(2, Math.min(100, item.pct))}%`,
                    backgroundColor: item.color,
                  }}
                />
              </div>
              {item.pendingCents > 0 && (
                <div className="text-[11px] font-mono tabular-nums text-amber-700">
                  {formatCurrencyCents(item.pendingCents)} pendente
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {forecastExtrasExpenseCents > 0 && (
        <div className="px-5 py-2.5 border-t border-slate-200 bg-slate-50/70 text-[11px] font-mono tabular-nums text-slate-600">
          + {formatCurrencyCents(forecastExtrasExpenseCents)} em faturas abertas e fixas previstas
        </div>
      )}
    </div>
  );
}
