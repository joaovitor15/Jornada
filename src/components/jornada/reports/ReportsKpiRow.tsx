import {
  ArrowDownRight,
  ArrowUpRight,
  PiggyBank,
  TrendingUp,
} from 'lucide-react';
import { formatCurrencyCents } from '../../../utils/jornadaMath';

interface ReportsKpiRowProps {
  monthCount: 6 | 12;
  mode: 'paid' | 'projected';
  displayIncomeCents: number;
  displayExpenseCents: number;
  displayResultCents: number;
  displaySavingsPct: number | null;
}

export function ReportsKpiRow({
  monthCount,
  mode,
  displayIncomeCents,
  displayExpenseCents,
  displayResultCents,
  displaySavingsPct,
}: ReportsKpiRowProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
          <span>Receitas ({monthCount}m)</span>
          <ArrowUpRight
            className="w-4 h-4 text-emerald-600"
            aria-hidden="true"
          />
        </div>
        <div className="font-mono tabular-nums text-2xl font-bold text-emerald-700">
          {formatCurrencyCents(displayIncomeCents)}
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          Média:{' '}
          {formatCurrencyCents(Math.round(displayIncomeCents / monthCount))}/mês
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
          <span>Despesas ({monthCount}m)</span>
          <ArrowDownRight
            className="w-4 h-4 text-rose-600"
            aria-hidden="true"
          />
        </div>
        <div className="font-mono tabular-nums text-2xl font-bold text-rose-700">
          {formatCurrencyCents(displayExpenseCents)}
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          Média:{' '}
          {formatCurrencyCents(Math.round(displayExpenseCents / monthCount))}
          /mês
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
          <span>Resultado acumulado</span>
          <TrendingUp
            className={`w-4 h-4 ${displayResultCents >= 0 ? 'text-blue-600' : 'text-rose-600'}`}
            aria-hidden="true"
          />
        </div>
        <div
          className={`font-mono tabular-nums text-2xl font-bold ${
            displayResultCents >= 0 ? 'text-slate-900' : 'text-rose-700'
          }`}
        >
          {displayResultCents > 0 ? '+' : ''}
          {formatCurrencyCents(displayResultCents)}
        </div>
        <p className="text-xs font-mono tabular-nums text-slate-500">
          Média:{' '}
          {formatCurrencyCents(Math.round(displayResultCents / monthCount))}/mês
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 shadow-2xs space-y-1.5">
        <div className="flex items-center justify-between text-xs font-semibold text-slate-600 uppercase tracking-wide">
          <span>Taxa de poupança</span>
          <PiggyBank
            className="w-4 h-4 text-violet-600"
            aria-hidden="true"
          />
        </div>
        <div
          className={`font-mono tabular-nums text-2xl font-bold ${
            displaySavingsPct === null
              ? 'text-slate-500'
              : displaySavingsPct >= 0
                ? 'text-emerald-700'
                : 'text-rose-700'
          }`}
        >
          {displaySavingsPct === null
            ? '—'
            : `${displaySavingsPct.toFixed(1)}%`}
        </div>
        <p className="text-xs text-slate-500">
          {mode === 'paid' ? 'Sobre itens pagos' : 'Inclui faturas e fixas'}
        </p>
      </div>
    </div>
  );
}
