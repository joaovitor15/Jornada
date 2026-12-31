import type { FormEvent } from 'react';
import {
  AlertTriangle,
  Check,
  CreditCard,
  Pencil,
  Plus,
  Repeat,
  Trash2,
} from 'lucide-react';
import type {
  JfCard,
  JfCardInvoiceSummary,
  JfCardPurchase,
  JfCategory,
  JfTransaction,
} from '../../../types/jornada';
import {
  diffIsoDays,
  formatCentsAsMaskedInput,
  formatCurrencyCents,
  formatShortBrDate,
  maskCurrencyInput,
} from '../../../utils/jornadaMath';

interface CardInvoiceSectionProps {
  card: JfCard;
  invoice: JfCardInvoiceSummary;
  usedLimitCents: number;
  todayIso: string;
  categoryById: Map<string, JfCategory>;
  purchaseById: Map<string, JfCardPurchase>;
  isPayingThis: boolean;
  payAmountInput: string;
  payDateInput: string;
  payError: string | null;
  onOpenPayForm: (invoice: JfCardInvoiceSummary) => void;
  onClosePayForm: () => void;
  onPayAmountInputChange: (value: string) => void;
  onPayDateInputChange: (value: string) => void;
  onClearPayError: () => void;
  onPaySubmit: (e: FormEvent, invoice: JfCardInvoiceSummary) => void;
  onNewPurchase: (card: JfCard) => void;
  onEditCard: (card: JfCard) => void;
  onRequestDeleteCard: (card: JfCard) => void;
  onDeletePurchase: (purchase: JfCardPurchase) => void;
  onDeleteInvoicePayment: (paymentTx: JfTransaction) => void;
}

export function CardInvoiceSection({
  card,
  invoice,
  usedLimitCents,
  todayIso,
  categoryById,
  purchaseById,
  isPayingThis,
  payAmountInput,
  payDateInput,
  payError,
  onOpenPayForm,
  onClosePayForm,
  onPayAmountInputChange,
  onPayDateInputChange,
  onClearPayError,
  onPaySubmit,
  onNewPurchase,
  onEditCard,
  onRequestDeleteCard,
  onDeletePurchase,
  onDeleteInvoicePayment,
}: CardInvoiceSectionProps) {
  const limitPct =
    card.limitCents > 0
      ? Math.min(100, (usedLimitCents / card.limitCents) * 100)
      : 0;
  const daysToClose = diffIsoDays(todayIso, invoice.closingDate);
  const daysToDue = diffIsoDays(todayIso, invoice.dueDate);
  const statusMeta = (() => {
    if (invoice.cycleStatus === 'paid') {
      return {
        label: invoice.overpaidCents > 0 ? 'Paga (antecipada)' : 'Paga',
        cls: 'bg-emerald-50 text-emerald-700 border-emerald-200',
      };
    }
    if (invoice.cycleStatus === 'overdue') {
      return {
        label: `Vencida há ${Math.abs(daysToDue)}d`,
        cls: 'bg-rose-50 text-rose-700 border-rose-200',
      };
    }
    if (invoice.cycleStatus === 'partial') {
      return {
        label: 'Parcial',
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    if (invoice.cycleStatus === 'closed') {
      return {
        label:
          daysToDue === 0
            ? 'Fechada · vence hoje'
            : `Fechada · vence em ${daysToDue}d`,
        cls: 'bg-amber-50 text-amber-800 border-amber-200',
      };
    }
    if (daysToClose === 0) {
      return {
        label: 'Aberta · fecha hoje',
        cls: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    }
    if (daysToClose > 0 && daysToClose <= 31) {
      return {
        label: `Aberta · fecha em ${daysToClose}d`,
        cls: 'bg-blue-50 text-blue-700 border-blue-200',
      };
    }
    return {
      label: 'Aberta',
      cls: 'bg-slate-100 text-slate-700 border-slate-200',
    };
  })();

  return (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      {/* Cabeçalho do cartão + resumo da fatura */}
      <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white shrink-0 shadow-2xs"
              style={{ backgroundColor: card.color }}
            >
              <CreditCard className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
                  {card.name}
                </h3>
                <span
                  className={`text-[11px] font-semibold px-2 py-0.5 rounded-md border ${statusMeta.cls}`}
                >
                  {statusMeta.label}
                </span>
              </div>
              <p className="text-xs text-slate-500 font-mono tabular-nums">
                Fecha {formatShortBrDate(invoice.closingDate)} · Vence{' '}
                {formatShortBrDate(invoice.dueDate)}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="text-right mr-1">
              <div className="text-[11px] uppercase tracking-wide font-semibold text-slate-500">
                {invoice.isPartiallyPaid
                  ? 'Restante da fatura'
                  : 'Fatura do mês'}
              </div>
              <div className="font-mono tabular-nums text-xl font-bold text-slate-900">
                {formatCurrencyCents(
                  invoice.isPartiallyPaid
                    ? invoice.remainingCents
                    : invoice.totalCents,
                )}
              </div>
              {invoice.isPartiallyPaid && (
                <div className="text-[11px] font-mono tabular-nums text-emerald-700">
                  Pago {formatCurrencyCents(invoice.paidCents)} de{' '}
                  {formatCurrencyCents(invoice.totalCents)}
                </div>
              )}
            </div>

            {!isPayingThis &&
              (invoice.remainingCents > 0 ? (
                <button
                  type="button"
                  onClick={() => onOpenPayForm(invoice)}
                  className="min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    {invoice.isPartiallyPaid
                      ? 'Pagar restante'
                      : 'Pagar / Parcial'}
                  </span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onOpenPayForm(invoice)}
                  className="min-h-[36px] px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Antecipar</span>
                </button>
              ))}

            <button
              type="button"
              onClick={() => onNewPurchase(card)}
              title="Nova compra neste cartão"
              className="min-h-[36px] min-w-[36px] rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 inline-flex items-center justify-center cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onEditCard(card)}
              aria-label={`Editar cartão ${card.name}`}
              className="min-h-[36px] min-w-[36px] rounded-xl border border-slate-200 bg-white hover:bg-blue-50 text-slate-600 hover:text-blue-700 inline-flex items-center justify-center cursor-pointer"
            >
              <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onRequestDeleteCard(card)}
              aria-label={`Excluir cartão ${card.name}`}
              className="min-h-[36px] min-w-[36px] rounded-xl border border-slate-200 bg-white hover:bg-rose-50 text-slate-600 hover:text-rose-700 inline-flex items-center justify-center cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Formulário inline: pagamento total, parcial ou antecipado */}
        {isPayingThis && (
          <form
            onSubmit={(e) => onPaySubmit(e, invoice)}
            className="rounded-xl border border-emerald-200 bg-white p-3.5 space-y-2.5"
          >
            <div className="flex flex-wrap items-end gap-2.5">
              <label className="flex-1 min-w-[140px] space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Valor a pagar (R$)
                </span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={payAmountInput}
                  onChange={(e) => {
                    onPayAmountInputChange(maskCurrencyInput(e.target.value));
                    if (payError) onClearPayError();
                  }}
                  autoFocus
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500/30"
                />
              </label>

              <label className="min-w-[150px] space-y-1">
                <span className="text-[11px] font-semibold uppercase tracking-wide text-slate-600">
                  Data do pagamento
                </span>
                <input
                  type="date"
                  value={payDateInput}
                  onChange={(e) => {
                    onPayDateInputChange(e.target.value);
                    if (payError) onClearPayError();
                  }}
                  className="w-full min-h-[38px] rounded-lg border border-slate-300 px-2.5 text-xs sm:text-sm font-mono tabular-nums text-slate-900"
                />
              </label>

              {invoice.remainingCents > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    onPayAmountInputChange(
                      formatCentsAsMaskedInput(invoice.remainingCents),
                    );
                    onClearPayError();
                  }}
                  className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-xs font-semibold text-slate-700 cursor-pointer"
                >
                  Restante ({formatCurrencyCents(invoice.remainingCents)})
                </button>
              )}

              <button
                type="submit"
                className="min-h-[38px] px-4 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Confirmar</span>
              </button>
              <button
                type="button"
                onClick={onClosePayForm}
                className="min-h-[38px] px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-600 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
            {payError && (
              <p className="text-xs font-semibold text-rose-700">{payError}</p>
            )}
          </form>
        )}

        {/* Barra de limite comprometido */}
        {card.limitCents > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-slate-600">
              <span>Comprometido: {formatCurrencyCents(usedLimitCents)}</span>
              <span>
                Disponível:{' '}
                <strong className="text-slate-900">
                  {formatCurrencyCents(
                    Math.max(0, card.limitCents - usedLimitCents),
                  )}
                </strong>{' '}
                de {formatCurrencyCents(card.limitCents)}
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full rounded-full transition-all"
                style={{
                  width: `${limitPct}%`,
                  backgroundColor: limitPct >= 90 ? '#dc2626' : card.color,
                }}
              />
            </div>
          </div>
        )}

        {invoice.overpaidCents > 0 && (
          <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800 inline-flex items-center gap-2">
            <Check className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Você antecipou{' '}
              <strong className="font-mono">
                {formatCurrencyCents(invoice.overpaidCents)}
              </strong>{' '}
              além das compras lançadas até agora. Novas compras nesta fatura descontam desse crédito automaticamente.
            </span>
          </div>
        )}

        {invoice.isPartiallyPaid && (
          <div className="rounded-xl bg-amber-50 border border-amber-200 px-3 py-2 text-xs text-amber-800 inline-flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>
              Já pago{' '}
              <strong className="font-mono">
                {formatCurrencyCents(invoice.paidCents)}
              </strong>
              . Restam{' '}
              <strong className="font-mono">
                {formatCurrencyCents(invoice.remainingCents)}
              </strong>{' '}
              em aberto (já refletido em Pendentes e na Previsão do Resumo).
            </span>
          </div>
        )}
      </div>

      {/* Histórico de pagamentos desta fatura */}
      {invoice.payments.length > 0 && (
        <div className="bg-emerald-50/40 border-b border-slate-200 divide-y divide-emerald-100">
          <div className="px-4 sm:px-5 py-2 text-[11px] font-bold uppercase tracking-wide text-emerald-900">
            Pagamentos registrados ({invoice.payments.length})
          </div>
          {invoice.payments.map((pmt) => (
            <div
              key={pmt.id}
              className="px-4 sm:px-5 py-2 flex items-center justify-between gap-3 text-xs"
            >
              <div className="min-w-0 flex items-center gap-2">
                <span className="font-mono tabular-nums text-emerald-700 font-semibold">
                  {formatShortBrDate(pmt.date)}
                </span>
                <span className="text-slate-700 truncate">
                  {pmt.description}
                </span>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="font-mono tabular-nums font-bold text-emerald-800">
                  {formatCurrencyCents(pmt.amountCents)}
                </span>
                <button
                  type="button"
                  onClick={() => onDeleteInvoicePayment(pmt)}
                  title="Remover este pagamento"
                  aria-label={`Remover pagamento de ${formatCurrencyCents(pmt.amountCents)}`}
                  className="min-h-[26px] min-w-[26px] rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lista de parcelas na fatura do mês */}
      {invoice.items.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500">
          Nenhuma compra nesta fatura.
        </div>
      ) : (
        <div className="divide-y divide-slate-200">
          {invoice.items.map((item) => {
            const cat = categoryById.get(item.categoryId);
            const origPurchase = purchaseById.get(item.purchaseId);
            return (
              <div
                key={`${item.purchaseId}_${item.installmentNumber}`}
                className="px-4 sm:px-5 py-3 flex items-center justify-between gap-3 hover:bg-slate-50/70 transition-colors"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 flex items-center gap-2 flex-wrap">
                    <span className="truncate">{item.description}</span>
                    {origPurchase?.recurringId && (
                      <span
                        title="Despesa recorrente"
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700"
                      >
                        <Repeat className="w-3 h-3" aria-hidden="true" />
                        <span>Fixa</span>
                      </span>
                    )}
                    {item.installments > 1 && (
                      <span className="text-[11px] font-mono tabular-nums font-semibold px-1.5 py-0.5 rounded bg-slate-100 text-slate-700">
                        {item.installmentNumber}/{item.installments}
                      </span>
                    )}
                  </div>
                  <div className="text-xs text-slate-500 flex items-center gap-2">
                    <span className="font-mono tabular-nums">
                      {formatShortBrDate(item.purchaseDate)}
                    </span>
                    {cat && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{cat.name}</span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2.5 shrink-0">
                  <span className="font-mono tabular-nums text-sm font-bold text-slate-900">
                    {formatCurrencyCents(item.amountCents)}
                  </span>
                  {origPurchase && (
                    <button
                      type="button"
                      onClick={() => onDeletePurchase(origPurchase)}
                      aria-label={`Excluir compra ${item.description}`}
                      className="min-h-[30px] min-w-[30px] rounded-lg text-slate-400 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
