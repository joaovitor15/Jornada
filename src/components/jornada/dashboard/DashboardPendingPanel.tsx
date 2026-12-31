import { useState, type FormEvent } from 'react';
import { Check, Clock, CreditCard, Repeat } from 'lucide-react';
import type {
  JfCard,
  JfCardInvoiceSummary,
  JfCategory,
  JfMonthlySummary,
  JfRecurringRule,
  JfTransaction,
} from '../../../types/jornada';
import {
  formatCentsAsMaskedInput,
  formatCurrencyCents,
  formatShortBrDate,
  getTodayIsoDate,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../../../utils/jornadaMath';

interface DashboardPendingPanelProps {
  summary: JfMonthlySummary;
  cards: JfCard[];
  categoryById: Map<string, JfCategory>;
  cardById: Map<string, JfCard>;
  onToggleStatus: (txId: string) => void;
  onEditTransaction: (tx: JfTransaction) => void;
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
  onOpenLedger: () => void;
  onOpenCards: () => void;
  onOpenRecurring: () => void;
}

export function DashboardPendingPanel({
  summary,
  cards,
  categoryById,
  cardById,
  onToggleStatus,
  onEditTransaction,
  onPayInvoice,
  onPayRecurring,
  onPayRecurringOnCard,
  onOpenLedger,
  onOpenCards,
  onOpenRecurring,
}: DashboardPendingPanelProps) {
  const [cardPickerRecId, setCardPickerRecId] = useState<string | null>(null);
  const [payingInvKey, setPayingInvKey] = useState<string | null>(null);
  const [payInvAmountInput, setPayInvAmountInput] = useState('0,00');
  const [payInvDateInput, setPayInvDateInput] = useState(getTodayIsoDate());
  const [payInvError, setPayInvError] = useState<string | null>(null);

  const pendingCount =
    summary.pendingTransactions.length +
    summary.unpaidInvoices.length +
    summary.virtualRecurringItems.length;
  const hasPending = pendingCount > 0;

  const handleInvPaySubmit = (e: FormEvent, inv: JfCardInvoiceSummary) => {
    e.preventDefault();
    const amountCents = parseCurrencyToCents(payInvAmountInput, false);
    if (amountCents === null || amountCents <= 0) {
      setPayInvError('Informe um valor válido.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payInvDateInput)) {
      setPayInvError('Data inválida.');
      return;
    }
    onPayInvoice(inv, amountCents, payInvDateInput);
    setPayingInvKey(null);
    setPayInvError(null);
  };

  return (
    <div className="lg:col-span-6 rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800 flex items-center gap-2">
          <Clock className="w-4 h-4 text-amber-600" aria-hidden="true" />
          <span>Pendentes do mês ({pendingCount})</span>
        </h3>
        <button
          type="button"
          onClick={onOpenLedger}
          className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer"
        >
          Ver todos
        </button>
      </div>

      {!hasPending ? (
        <div className="p-6 text-center text-sm text-emerald-700 font-medium inline-flex items-center justify-center gap-2 w-full">
          <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          <span>Tudo em dia neste mês.</span>
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {/* Faturas de cartão em aberto ou parciais */}
          {summary.unpaidInvoices.map((inv) => {
            const isPayingInv = payingInvKey === inv.key;
            const statusLabel =
              inv.cycleStatus === 'overdue'
                ? 'Vencida'
                : inv.cycleStatus === 'closed'
                  ? 'Fechada'
                  : inv.cycleStatus === 'partial'
                    ? 'Parcial'
                    : 'Aberta';
            const statusTone =
              inv.cycleStatus === 'overdue'
                ? 'text-rose-700'
                : inv.cycleStatus === 'closed' || inv.cycleStatus === 'partial'
                  ? 'text-amber-700'
                  : 'text-blue-700';

            return (
              <div
                key={inv.key}
                className="bg-violet-50/30 hover:bg-violet-50/60 transition-colors"
              >
                <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onOpenCards}
                    className="min-w-0 text-left flex-1 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className="w-7 h-7 rounded-lg text-white inline-flex items-center justify-center shrink-0"
                      style={{ backgroundColor: inv.card.color }}
                    >
                      <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate flex items-center gap-1.5">
                        <span className="truncate">Fatura {inv.card.name}</span>
                        <span className={`text-[11px] font-semibold ${statusTone}`}>
                          · {statusLabel}
                        </span>
                      </div>
                      <div className="text-xs text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="font-mono tabular-nums">
                          Vence {formatShortBrDate(inv.dueDate)}
                        </span>
                        {inv.isPartiallyPaid ? (
                          <span className="font-mono tabular-nums text-emerald-700">
                            · pago {formatCurrencyCents(inv.paidCents)}
                          </span>
                        ) : (
                          <span>
                            · {inv.items.length}{' '}
                            {inv.items.length === 1 ? 'item' : 'itens'}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2.5 shrink-0">
                    <span className="font-mono tabular-nums text-sm font-bold text-rose-700">
                      −{formatCurrencyCents(inv.remainingCents)}
                    </span>
                    {!isPayingInv && (
                      <button
                        type="button"
                        onClick={() => {
                          setPayingInvKey(inv.key);
                          setPayInvAmountInput(
                            formatCentsAsMaskedInput(inv.remainingCents),
                          );
                          setPayInvDateInput(getTodayIsoDate());
                          setPayInvError(null);
                        }}
                        title={`Pagar fatura ${inv.card.name}`}
                        className="min-h-[34px] px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">
                          {inv.isPartiallyPaid ? 'Restante' : 'Pagar'}
                        </span>
                      </button>
                    )}
                  </div>
                </div>

                {isPayingInv && (
                  <form
                    onSubmit={(e) => handleInvPaySubmit(e, inv)}
                    className="px-4 sm:px-5 pb-3 space-y-2"
                  >
                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <input
                        type="text"
                        inputMode="numeric"
                        value={payInvAmountInput}
                        onChange={(e) => {
                          setPayInvAmountInput(
                            maskCurrencyInput(e.target.value),
                          );
                          if (payInvError) setPayInvError(null);
                        }}
                        aria-label="Valor a pagar da fatura"
                        className="w-28 min-h-[32px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-mono tabular-nums text-slate-900"
                      />
                      <input
                        type="date"
                        value={payInvDateInput}
                        onChange={(e) => {
                          setPayInvDateInput(e.target.value);
                          if (payInvError) setPayInvError(null);
                        }}
                        aria-label="Data do pagamento da fatura"
                        className="min-h-[32px] rounded-lg border border-slate-300 bg-white px-2 text-xs font-mono tabular-nums text-slate-900"
                      />
                      <button
                        type="submit"
                        className="min-h-[32px] px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold cursor-pointer"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPayingInvKey(null);
                          setPayInvError(null);
                        }}
                        className="min-h-[32px] px-2 rounded-lg text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                      >
                        Cancelar
                      </button>
                    </div>
                    {payInvError && (
                      <p className="text-right text-[11px] font-semibold text-rose-700">
                        {payInvError}
                      </p>
                    )}
                  </form>
                )}
              </div>
            );
          })}

          {/* Recorrentes previstos (ainda não materializados no mês) */}
          {summary.virtualRecurringItems.map((item) => {
            const isIncome = item.rule.type === 'income';
            const cat = categoryById.get(item.rule.categoryId);
            const linkedCard =
              !isIncome && item.rule.cardId
                ? cardById.get(item.rule.cardId)
                : undefined;
            const profileCards = cards.filter(
              (c) => c.profileId === item.rule.profileId,
            );
            const pickerCards = profileCards.length > 0 ? profileCards : cards;

            return (
              <div
                key={`rec_${item.rule.id}_${item.yearMonth}`}
                className="hover:bg-slate-50/70 transition-colors"
              >
                <div className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={onOpenRecurring}
                    className="min-w-0 text-left flex-1 flex items-center gap-2.5 cursor-pointer"
                  >
                    <span
                      className={`w-7 h-7 rounded-lg inline-flex items-center justify-center shrink-0 border ${
                        linkedCard
                          ? 'bg-violet-50 text-violet-700 border-violet-200'
                          : 'bg-blue-50 text-blue-700 border-blue-200'
                      }`}
                    >
                      {linkedCard ? (
                        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                      ) : (
                        <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-slate-900 truncate">
                        {item.rule.description}
                      </div>
                      <div className="text-xs text-slate-500 flex items-center gap-2">
                        <span className="font-mono tabular-nums">
                          {formatShortBrDate(item.dueDate)}
                        </span>
                        {linkedCard ? (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-violet-700 font-medium truncate">
                              {linkedCard.name}
                            </span>
                          </>
                        ) : (
                          cat && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="truncate">{cat.name}</span>
                            </>
                          )
                        )}
                      </div>
                    </div>
                  </button>

                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className={`font-mono tabular-nums text-sm font-bold ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrencyCents(item.rule.amountCents)}
                    </span>
                    {!isIncome && linkedCard ? (
                      <button
                        type="button"
                        onClick={() =>
                          onPayRecurringOnCard(
                            item.rule,
                            item.yearMonth,
                            linkedCard.id,
                          )
                        }
                        title={`Lançar na fatura de ${linkedCard.name}`}
                        className="min-h-[34px] px-2.5 rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                      >
                        <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="hidden sm:inline">No cartão</span>
                      </button>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            onPayRecurring(item.rule, item.yearMonth)
                          }
                          title={
                            isIncome
                              ? 'Receber conta fixa'
                              : 'Pagar conta fixa'
                          }
                          className="min-h-[34px] px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="hidden sm:inline">
                            {isIncome ? 'Receber' : 'Pagar'}
                          </span>
                        </button>
                        {!isIncome && pickerCards.length > 0 && (
                          <button
                            type="button"
                            onClick={() => {
                              if (pickerCards.length === 1) {
                                onPayRecurringOnCard(
                                  item.rule,
                                  item.yearMonth,
                                  pickerCards[0].id,
                                );
                                setCardPickerRecId(null);
                              } else {
                                setCardPickerRecId((prev) =>
                                  prev === item.rule.id ? null : item.rule.id,
                                );
                              }
                            }}
                            title="Pagar no cartão"
                            aria-label={`Pagar ${item.rule.description} no cartão`}
                            className="min-h-[34px] min-w-[34px] rounded-lg border border-violet-200 bg-violet-50 hover:bg-violet-100 text-violet-700 inline-flex items-center justify-center cursor-pointer transition-colors"
                          >
                            <CreditCard
                              className="w-3.5 h-3.5"
                              aria-hidden="true"
                            />
                          </button>
                        )}
                      </>
                    )}
                  </div>
                </div>

                {cardPickerRecId === item.rule.id && !isIncome && (
                  <div className="px-4 sm:px-5 pb-3 flex flex-wrap items-center justify-end gap-2">
                    <span className="text-xs text-slate-600">Cartão:</span>
                    {pickerCards.map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => {
                          onPayRecurringOnCard(item.rule, item.yearMonth, c.id);
                          setCardPickerRecId(null);
                        }}
                        className="min-h-[28px] px-2.5 rounded-lg border border-slate-200 bg-white hover:border-violet-300 hover:bg-violet-50 text-xs font-semibold text-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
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
                      onClick={() => setCardPickerRecId(null)}
                      className="min-h-[28px] px-2 rounded-lg text-xs text-slate-500 hover:text-slate-800 cursor-pointer"
                    >
                      Cancelar
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {/* Lançamentos pendentes */}
          {summary.pendingTransactions.map((tx) => {
            const cat = categoryById.get(tx.categoryId);
            const isIncome = tx.type === 'income';
            return (
              <div
                key={tx.id}
                className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onEditTransaction(tx)}
                  className="min-w-0 text-left flex-1 cursor-pointer"
                >
                  <div className="text-sm font-semibold text-slate-900 truncate">
                    {tx.description}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono tabular-nums">
                      {formatShortBrDate(tx.date)}
                    </span>
                    {cat && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{cat.name}</span>
                      </>
                    )}
                  </div>
                </button>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span
                    className={`font-mono tabular-nums text-sm font-bold ${
                      isIncome ? 'text-emerald-700' : 'text-rose-700'
                    }`}
                  >
                    {isIncome ? '+' : '−'}
                    {formatCurrencyCents(tx.amountCents)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(tx.id)}
                    title={
                      isIncome ? 'Marcar como recebido' : 'Marcar como pago'
                    }
                    className="min-h-[34px] px-2.5 rounded-lg border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden sm:inline">
                      {isIncome ? 'Receber' : 'Pagar'}
                    </span>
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
