import { useState, type FormEvent } from 'react';
import { ChevronDown, ChevronUp, Trash2, TrendingUp } from 'lucide-react';
import type { JfBoxMovement, JfMonthlySummary } from '../../../types/jornada';
import {
  formatCentsAsMaskedInput,
  formatCurrencyCents,
  formatShortBrDate,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../../../utils/jornadaMath';

interface DashboardQuickInvestBarProps {
  summary: JfMonthlySummary;
  investmentMovements: JfBoxMovement[];
  onQuickInvest: (amountCents: number, type: 'deposit' | 'withdraw') => void;
  onDeleteInvestmentMovement: (movement: JfBoxMovement) => void;
}

export function DashboardQuickInvestBar({
  summary,
  investmentMovements,
  onQuickInvest,
  onDeleteInvestmentMovement,
}: DashboardQuickInvestBarProps) {
  const [investAmountInput, setInvestAmountInput] = useState('0,00');
  const [investError, setInvestError] = useState<string | null>(null);
  const [investHistoryOpen, setInvestHistoryOpen] = useState(false);

  const handleQuickInvestSubmit = (
    e: FormEvent,
    type: 'deposit' | 'withdraw',
  ) => {
    e.preventDefault();
    const cents = parseCurrencyToCents(investAmountInput, false);
    if (cents === null || cents <= 0) {
      setInvestError('Informe um valor válido.');
      return;
    }
    onQuickInvest(cents, type);
    setInvestAmountInput('0,00');
    setInvestError(null);
  };

  return (
    <div className="rounded-2xl border border-emerald-200/80 bg-emerald-50/40 overflow-hidden">
      <form
        onSubmit={(e) => handleQuickInvestSubmit(e, 'deposit')}
        className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3"
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-emerald-600 text-white inline-flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <span className="text-xs font-bold uppercase tracking-wide text-emerald-900 block">
              Saída rápida · Investimentos
            </span>
            <span className="text-xs font-mono tabular-nums text-emerald-800/85">
              {summary.boxesDepositedMonthCents > 0
                ? `${formatCurrencyCents(summary.boxesDepositedMonthCents)} neste mês`
                : 'Não entra como despesa'}
              {summary.boxesBalanceCents > 0 &&
                summary.boxesBalanceCents !==
                  summary.boxesDepositedMonthCents && (
                  <>
                    {' · '}
                    {formatCurrencyCents(summary.boxesBalanceCents)} total
                  </>
                )}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex items-center">
            <span className="absolute left-2.5 text-xs font-mono font-semibold text-slate-400 pointer-events-none">
              R$
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={investAmountInput}
              onChange={(e) => {
                setInvestAmountInput(maskCurrencyInput(e.target.value));
                if (investError) setInvestError(null);
              }}
              aria-label="Valor para investir"
              className="w-28 sm:w-32 min-h-[36px] rounded-xl border border-emerald-200 bg-white pl-8 pr-2.5 text-sm font-mono tabular-nums font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
            />
          </div>

          {summary.currentBalanceCents > 0 && (
            <button
              type="button"
              onClick={() => {
                setInvestAmountInput(
                  formatCentsAsMaskedInput(summary.currentBalanceCents),
                );
                setInvestError(null);
              }}
              className="min-h-[36px] px-2.5 rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 text-emerald-800 text-xs font-semibold cursor-pointer transition-colors"
            >
              Saldo todo
            </button>
          )}

          <button
            type="submit"
            className="min-h-[36px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs transition-colors"
          >
            <span>− Investir</span>
          </button>

          {investmentMovements.length > 0 && (
            <button
              type="button"
              onClick={() => setInvestHistoryOpen((v) => !v)}
              className="min-h-[36px] px-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <span>Saídas ({investmentMovements.length})</span>
              {investHistoryOpen ? (
                <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </form>

      {investError && (
        <div className="px-4 sm:px-5 pb-2.5 text-xs font-semibold text-rose-700">
          {investError}
        </div>
      )}

      {investHistoryOpen && investmentMovements.length > 0 && (
        <div className="border-t border-emerald-200/70 bg-white/80 divide-y divide-slate-200/80">
          {summary.boxesBalanceCents > 0 && (
            <div className="px-4 sm:px-5 py-2 bg-slate-50/70 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
              <span>
                Total retirado para investimentos:{' '}
                <strong className="font-mono tabular-nums text-slate-900">
                  {formatCurrencyCents(summary.boxesBalanceCents)}
                </strong>
              </span>
              <button
                type="button"
                onClick={(e) => handleQuickInvestSubmit(e, 'withdraw')}
                className="text-amber-700 hover:text-amber-900 font-semibold cursor-pointer"
              >
                Resgatar valor digitado para a conta
              </button>
            </div>
          )}
          {investmentMovements.map((mv) => {
            const isOut = mv.type === 'deposit';
            return (
              <div
                key={mv.id}
                className="px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 text-xs sm:text-sm"
              >
                <div className="min-w-0 flex items-center gap-2">
                  <span className="font-mono tabular-nums text-xs text-slate-500">
                    {formatShortBrDate(mv.date)}
                  </span>
                  <span className="font-medium text-slate-800 truncate">
                    {mv.description}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums font-bold ${
                      isOut ? 'text-emerald-700' : 'text-amber-700'
                    }`}
                  >
                    {isOut ? '−' : '+'}
                    {formatCurrencyCents(Math.abs(mv.amountCents))}
                  </span>
                  <button
                    type="button"
                    onClick={() => onDeleteInvestmentMovement(mv)}
                    aria-label={`Remover ${mv.description}`}
                    className="min-h-[28px] min-w-[28px] rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
