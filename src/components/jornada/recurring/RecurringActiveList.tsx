import {
  Check,
  Clock,
  CreditCard,
  Pause,
  Pencil,
  Repeat,
  Trash2,
} from 'lucide-react';
import type {
  JfCard,
  JfCategory,
  JfRecurringMonthItem,
  JfRecurringRule,
} from '../../../types/jornada';
import {
  formatCurrencyCents,
  formatShortBrDate,
  formatYearMonthLabel,
} from '../../../utils/jornadaMath';

interface RecurringActiveListProps {
  yearMonth: string;
  monthItems: JfRecurringMonthItem[];
  cards: JfCard[];
  categoryById: Map<string, JfCategory>;
  cardById: Map<string, JfCard>;
  cardPickerRuleId: string | null;
  onCardPickerRuleIdChange: (ruleId: string | null) => void;
  onQuickCardClick: (rule: JfRecurringRule) => void;
  onPayRecurringInMonth: (rule: JfRecurringRule, yearMonth: string) => void;
  onPayRecurringOnCard: (
    rule: JfRecurringRule,
    yearMonth: string,
    cardId: string,
  ) => void;
  onOpenCards: () => void;
  onToggleTransactionStatus: (txId: string) => void;
  onEditRule: (rule: JfRecurringRule) => void;
  onToggleRuleActive: (ruleId: string) => void;
  onDeleteRule: (ruleId: string) => void;
}

export function RecurringActiveList({
  yearMonth,
  monthItems,
  cards,
  categoryById,
  cardById,
  cardPickerRuleId,
  onCardPickerRuleIdChange,
  onQuickCardClick,
  onPayRecurringInMonth,
  onPayRecurringOnCard,
  onOpenCards,
  onToggleTransactionStatus,
  onEditRule,
  onToggleRuleActive,
  onDeleteRule,
}: RecurringActiveListProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 flex items-center gap-2">
        <Repeat className="w-4 h-4 text-blue-600" aria-hidden="true" />
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
          Ativas em {formatYearMonthLabel(yearMonth)} ({monthItems.length})
        </h3>
      </div>

      <div className="divide-y divide-slate-200">
        {monthItems.map((item) => {
          const {
            rule,
            dueDate,
            linkedTransaction,
            linkedCardPurchase,
            isInvoicePaid,
            isPaid,
          } = item;
          const cat = categoryById.get(rule.categoryId);
          const linkedCard = linkedCardPurchase
            ? cardById.get(linkedCardPurchase.cardId)
            : rule.cardId
              ? cardById.get(rule.cardId)
              : undefined;
          const isIncome = rule.type === 'income';
          const pickerCards = (() => {
            const matched = cards.filter((c) => c.profileId === rule.profileId);
            return matched.length > 0 ? matched : cards;
          })();

          return (
            <div key={rule.id} className="hover:bg-slate-50/70 transition-colors">
              <div className="px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                    <span>{rule.description}</span>
                    {!isIncome && linkedCard && (
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200/80">
                        <CreditCard className="w-3 h-3" aria-hidden="true" />
                        <span>{linkedCard.name}</span>
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono tabular-nums">
                      {formatShortBrDate(dueDate)}
                    </span>
                    {cat && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{cat.name}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-sm font-bold mr-1 ${
                      isIncome ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatCurrencyCents(rule.amountCents)}
                  </span>

                  {linkedCardPurchase ? (
                    <button
                      type="button"
                      onClick={onOpenCards}
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border cursor-pointer ${
                        isInvoicePaid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100'
                      }`}
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isInvoicePaid ? 'Fatura paga' : 'Na fatura'}</span>
                    </button>
                  ) : linkedTransaction ? (
                    <button
                      type="button"
                      onClick={() =>
                        onToggleTransactionStatus(linkedTransaction.id)
                      }
                      className={`min-h-[34px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border cursor-pointer ${
                        isPaid
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                          : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                      }`}
                    >
                      {isPaid ? (
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                      <span>
                        {isPaid
                          ? isIncome
                            ? 'Recebido'
                            : 'Pago'
                          : 'Pendente'}
                      </span>
                    </button>
                  ) : !isIncome && linkedCard ? (
                    <button
                      type="button"
                      onClick={() =>
                        onPayRecurringOnCard(rule, yearMonth, linkedCard.id)
                      }
                      className="min-h-[34px] px-3 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Lançar no cartão</span>
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onPayRecurringInMonth(rule, yearMonth)}
                        className="min-h-[34px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shadow-2xs"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>{isIncome ? 'Receber' : 'Pagar'}</span>
                      </button>
                      {!isIncome && cards.length > 0 && (
                        <button
                          type="button"
                          onClick={() => onQuickCardClick(rule)}
                          title="Pagar no cartão"
                          aria-label={`Pagar ${rule.description} no cartão`}
                          className="min-h-[34px] px-2.5 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <CreditCard
                            className="w-3.5 h-3.5"
                            aria-hidden="true"
                          />
                          <span className="hidden sm:inline">Cartão</span>
                        </button>
                      )}
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => onEditRule(rule)}
                    aria-label={`Editar ${rule.description}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleRuleActive(rule.id)}
                    title="Pausar recorrente"
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-amber-700 hover:bg-amber-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteRule(rule.id)}
                    aria-label={`Excluir ${rule.description}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {cardPickerRuleId === rule.id && !isIncome && (
                <div className="px-4 sm:px-5 pb-3 flex flex-wrap items-center justify-end gap-2">
                  <span className="text-xs text-slate-600">
                    Lançar na fatura de {formatYearMonthLabel(yearMonth)} em:
                  </span>
                  {pickerCards.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => {
                        onPayRecurringOnCard(rule, yearMonth, c.id);
                        onCardPickerRuleIdChange(null);
                      }}
                      className="min-h-[30px] px-2.5 rounded-lg border border-slate-200 bg-white hover:border-violet-300 hover:bg-violet-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: c.color }}
                        aria-hidden="true"
                      />
                      <span>{c.name}</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => onCardPickerRuleIdChange(null)}
                    className="min-h-[30px] px-2 rounded-lg text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                  >
                    Cancelar
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
