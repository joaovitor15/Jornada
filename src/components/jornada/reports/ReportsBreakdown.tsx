import { useState } from 'react';
import type {
  JfCategoryBreakdownItem,
  JfTransaction,
  JfTransactionType,
} from '../../../types/jornada';
import {
  formatCurrencyCents,
  formatShortBrDate,
} from '../../../utils/jornadaMath';
import { SegmentedTabs, type SegmentedTabOption } from '../../SegmentedTabs';

const CATEGORY_TYPE_OPTIONS: readonly SegmentedTabOption<JfTransactionType>[] = [
  { value: 'expense', label: 'Despesas' },
  { value: 'income', label: 'Receitas' },
];

interface ReportsBreakdownProps {
  monthCount: 6 | 12;
  expenseCategories: JfCategoryBreakdownItem[];
  incomeCategories: JfCategoryBreakdownItem[];
  topExpenses: JfTransaction[];
  categoryNameById: Map<string, string>;
}

export function ReportsBreakdown({
  monthCount,
  expenseCategories,
  incomeCategories,
  topExpenses,
  categoryNameById,
}: ReportsBreakdownProps) {
  const [catType, setCatType] = useState<JfTransactionType>('expense');

  const activeCategories =
    catType === 'expense' ? expenseCategories : incomeCategories;
  const activeCatTotal = activeCategories.reduce(
    (sum, item) => sum + item.totalCents,
    0,
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5 items-start">
      <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Categorias no período ({monthCount}m)
          </h3>
          <SegmentedTabs
            options={CATEGORY_TYPE_OPTIONS}
            value={catType}
            onChange={setCatType}
            ariaLabel="Tipo de categoria no período"
            roleMode="group"
            align="start"
            fullWidth={false}
          />
        </div>

        {activeCategories.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Nenhum registro de {catType === 'expense' ? 'despesa' : 'receita'}{' '}
            neste período.
          </div>
        ) : (
          <div className="p-4 sm:p-5 space-y-3.5">
            {activeCategories.map((item) => (
              <div key={item.categoryId} className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs sm:text-sm">
                  <span className="font-semibold text-slate-800 inline-flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="truncate">{item.name}</span>
                    <span className="text-xs font-normal font-mono tabular-nums text-slate-500">
                      {item.pct.toFixed(1)}%
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-bold text-slate-900 shrink-0">
                    {formatCurrencyCents(item.totalCents)}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.max(2, Math.min(100, item.pct))}%`,
                      backgroundColor: item.color,
                    }}
                  />
                </div>
                <div className="text-[11px] font-mono tabular-nums text-slate-500 flex justify-between">
                  <span>
                    {item.count}{' '}
                    {item.count === 1 ? 'lançamento' : 'lançamentos'}
                  </span>
                  <span>
                    Média:{' '}
                    {formatCurrencyCents(
                      Math.round(item.totalCents / monthCount),
                    )}
                    /mês
                  </span>
                </div>
              </div>
            ))}
            <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-xs font-mono tabular-nums font-bold text-slate-800">
              <span>Total registrado</span>
              <span>{formatCurrencyCents(activeCatTotal)}</span>
            </div>
          </div>
        )}
      </div>

      <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Maiores despesas ({monthCount}m)
          </h3>
        </div>

        {topExpenses.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            Nenhuma despesa registrada no período.
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {topExpenses.map((tx, idx) => {
              const catName = tx.invoiceKey
                ? 'Faturas de Cartão'
                : categoryNameById.get(tx.categoryId) ?? 'Sem categoria';
              return (
                <div
                  key={tx.id}
                  className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 text-xs font-mono font-bold inline-flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {tx.description}
                      </div>
                      <div className="text-xs text-slate-500 font-mono tabular-nums truncate">
                        {formatShortBrDate(tx.date)} · {catName}
                      </div>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-bold text-rose-700 shrink-0">
                    {formatCurrencyCents(tx.amountCents)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
