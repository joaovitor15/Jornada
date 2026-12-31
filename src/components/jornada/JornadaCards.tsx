import { useMemo, useState, type FormEvent } from 'react';
import { CreditCard, Plus } from 'lucide-react';
import type {
  JfCard,
  JfCardInvoiceSummary,
  JfCardPurchase,
  JfState,
  JfTransaction,
} from '../../types/jornada';
import {
  computeCardInvoiceSummary,
  computeCardUsedLimitCents,
  computeDefaultStartInvoiceYm,
  formatCentsAsMaskedInput,
  formatYearMonthLabel,
  getTodayIsoDate,
  parseCurrencyToCents,
} from '../../utils/jornadaMath';
import { createId, JF_COLOR_PALETTE } from '../../utils/jornadaStorage';
import { CardForm } from './cards/CardForm';
import { CardInvoiceSection } from './cards/CardInvoiceSection';
import { CardPurchaseForm } from './cards/CardPurchaseForm';

interface JornadaCardsProps {
  state: JfState;
  yearMonth: string;
  onSaveCard: (card: JfCard) => void;
  onDeleteCard: (cardId: string) => void;
  onSavePurchase: (purchase: JfCardPurchase) => void;
  onDeletePurchase: (purchase: JfCardPurchase) => void;
  onPayInvoice: (
    invoice: JfCardInvoiceSummary,
    amountCents?: number,
    paymentDate?: string,
  ) => void;
  onDeleteInvoicePayment: (paymentTx: JfTransaction) => void;
}

export function JornadaCards({
  state,
  yearMonth,
  onSaveCard,
  onDeleteCard,
  onSavePurchase,
  onDeletePurchase,
  onPayInvoice,
  onDeleteInvoicePayment,
}: JornadaCardsProps) {
  const [cardFormOpen, setCardFormOpen] = useState(false);
  const [editingCardId, setEditingCardId] = useState<string | null>(null);
  const [cardName, setCardName] = useState('');
  const [cardLimitInput, setCardLimitInput] = useState('0,00');
  const [cardClosingDay, setCardClosingDay] = useState('10');
  const [cardDueDay, setCardDueDay] = useState('17');
  const [cardProfileId, setCardProfileId] = useState(
    state.activeProfileId === 'all'
      ? state.profiles[0]?.id ?? ''
      : state.activeProfileId,
  );
  const [cardColor, setCardColor] = useState<string>(JF_COLOR_PALETTE[4]);
  const [cardError, setCardError] = useState<string | null>(null);

  const [purchaseFormOpen, setPurchaseFormOpen] = useState(false);
  const [purchaseCardId, setPurchaseCardId] = useState('');
  const [purchaseDesc, setPurchaseDesc] = useState('');
  const [purchaseAmountInput, setPurchaseAmountInput] = useState('0,00');
  const [purchaseDate, setPurchaseDate] = useState(getTodayIsoDate());
  const [purchaseInstallments, setPurchaseInstallments] = useState('1');
  const [purchaseCategoryId, setPurchaseCategoryId] = useState('');
  const [purchaseStartYm, setPurchaseStartYm] = useState('');
  const [purchaseNotes, setPurchaseNotes] = useState('');
  const [purchaseError, setPurchaseError] = useState<string | null>(null);

  const [payingInvoiceKey, setPayingInvoiceKey] = useState<string | null>(null);
  const [payAmountInput, setPayAmountInput] = useState('0,00');
  const [payDateInput, setPayDateInput] = useState(getTodayIsoDate());
  const [payError, setPayError] = useState<string | null>(null);

  const openPayForm = (invoice: JfCardInvoiceSummary) => {
    setPayingInvoiceKey(invoice.key);
    setPayAmountInput(formatCentsAsMaskedInput(invoice.remainingCents));
    setPayDateInput(getTodayIsoDate());
    setPayError(null);
  };

  const closePayForm = () => {
    setPayingInvoiceKey(null);
    setPayError(null);
  };

  const handlePaySubmit = (e: FormEvent, invoice: JfCardInvoiceSummary) => {
    e.preventDefault();
    const amountCents = parseCurrencyToCents(payAmountInput, false);
    if (amountCents === null || amountCents <= 0) {
      setPayError('Informe um valor válido maior que zero.');
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(payDateInput)) {
      setPayError('Data de pagamento inválida.');
      return;
    }
    onPayInvoice(invoice, amountCents, payDateInput);
    closePayForm();
  };

  const todayIso = getTodayIsoDate();

  const expenseCategories = useMemo(
    () => state.categories.filter((c) => c.type === 'expense'),
    [state.categories],
  );
  const categoryById = useMemo(
    () => new Map(state.categories.map((c) => [c.id, c])),
    [state.categories],
  );
  const purchaseById = useMemo(
    () => new Map(state.cardPurchases.map((p) => [p.id, p])),
    [state.cardPurchases],
  );

  const visibleCards = useMemo(() => {
    if (state.activeProfileId === 'all') return state.cards;
    return state.cards.filter((c) => c.profileId === state.activeProfileId);
  }, [state.cards, state.activeProfileId]);

  const closeCardForm = () => {
    setCardFormOpen(false);
    setEditingCardId(null);
    setCardError(null);
  };

  const openNewCardForm = () => {
    setEditingCardId(null);
    setCardName('');
    setCardLimitInput('0,00');
    setCardClosingDay('10');
    setCardDueDay('17');
    setCardProfileId(
      state.activeProfileId === 'all'
        ? state.profiles[0]?.id ?? ''
        : state.activeProfileId,
    );
    setCardColor(JF_COLOR_PALETTE[4]);
    setCardError(null);
    setPurchaseFormOpen(false);
    setCardFormOpen(true);
  };

  const openEditCardForm = (card: JfCard) => {
    setEditingCardId(card.id);
    setCardName(card.name);
    setCardLimitInput(formatCentsAsMaskedInput(card.limitCents));
    setCardClosingDay(String(card.closingDay));
    setCardDueDay(String(card.dueDay));
    setCardProfileId(card.profileId);
    setCardColor(card.color);
    setCardError(null);
    setPurchaseFormOpen(false);
    setCardFormOpen(true);
  };

  const handleRequestDeleteCard = (card: JfCard) => {
    const hasPurchases = state.cardPurchases.some((p) => p.cardId === card.id);
    if (hasPurchases) {
      setCardError(
        `Remova as compras do cartão "${card.name}" antes de excluí-lo.`,
      );
      return;
    }
    onDeleteCard(card.id);
  };

  const handleCardSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = cardName.trim();
    if (!clean) {
      setCardError('Informe o nome do cartão.');
      return;
    }
    const limitCents =
      cardLimitInput.trim() === ''
        ? 0
        : parseCurrencyToCents(cardLimitInput, false);
    if (limitCents === null) {
      setCardError('Limite inválido.');
      return;
    }
    const closing = Math.max(
      1,
      Math.min(28, Math.trunc(Number(cardClosingDay) || 10)),
    );
    const due = Math.max(1, Math.min(28, Math.trunc(Number(cardDueDay) || 17)));
    const validProfileId = state.profiles.some((p) => p.id === cardProfileId)
      ? cardProfileId
      : state.profiles[0]?.id;
    if (!validProfileId) return;

    const existing = state.cards.find((c) => c.id === editingCardId);
    onSaveCard({
      id: editingCardId ?? createId('card'),
      profileId: validProfileId,
      name: clean,
      color: cardColor,
      limitCents,
      closingDay: closing,
      dueDay: due,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    closeCardForm();
  };

  const closePurchaseForm = () => {
    setPurchaseFormOpen(false);
    setPurchaseError(null);
  };

  const openNewPurchaseForm = (targetCard?: JfCard) => {
    const card = targetCard ?? visibleCards[0];
    if (!card) return;
    const today = getTodayIsoDate();
    const defaultDate = today.startsWith(yearMonth) ? today : `${yearMonth}-01`;
    setPurchaseCardId(card.id);
    setPurchaseDesc('');
    setPurchaseAmountInput('0,00');
    setPurchaseDate(defaultDate);
    setPurchaseInstallments('1');
    setPurchaseCategoryId(expenseCategories[0]?.id ?? '');
    setPurchaseStartYm(computeDefaultStartInvoiceYm(defaultDate, card.closingDay));
    setPurchaseNotes('');
    setPurchaseError(null);
    setCardFormOpen(false);
    setPurchaseFormOpen(true);
  };

  const handlePurchaseDateOrCardChange = (
    nextDate: string,
    nextCardId: string,
  ) => {
    setPurchaseDate(nextDate);
    setPurchaseCardId(nextCardId);
    const card = state.cards.find((c) => c.id === nextCardId);
    if (card && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      setPurchaseStartYm(computeDefaultStartInvoiceYm(nextDate, card.closingDay));
    }
  };

  const handlePurchaseSubmit = (e: FormEvent) => {
    e.preventDefault();
    const card = state.cards.find((c) => c.id === purchaseCardId);
    if (!card) {
      setPurchaseError('Selecione um cartão.');
      return;
    }
    const clean = purchaseDesc.trim();
    if (!clean) {
      setPurchaseError('Informe a descrição da compra.');
      return;
    }
    const totalAmountCents = parseCurrencyToCents(purchaseAmountInput, false);
    if (totalAmountCents === null || totalAmountCents <= 0) {
      setPurchaseError('Informe um valor válido maior que zero.');
      return;
    }
    const inst = Math.max(
      1,
      Math.min(24, Math.trunc(Number(purchaseInstallments) || 1)),
    );
    if (!/^\d{4}-\d{2}-\d{2}$/.test(purchaseDate)) {
      setPurchaseError('Data inválida.');
      return;
    }
    const startYm = /^\d{4}-\d{2}$/.test(purchaseStartYm)
      ? purchaseStartYm
      : computeDefaultStartInvoiceYm(purchaseDate, card.closingDay);

    onSavePurchase({
      id: createId('cp'),
      cardId: card.id,
      profileId: card.profileId,
      categoryId: purchaseCategoryId || expenseCategories[0]?.id || '',
      description: clean,
      purchaseDate,
      totalAmountCents,
      installments: inst,
      startInvoiceYm: startYm,
      notes: purchaseNotes.trim() || undefined,
      createdAt: new Date().toISOString(),
    });
    closePurchaseForm();
  };

  return (
    <div className="space-y-5">
      {/* Barra de ações */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          Faturas de{' '}
          <strong className="text-slate-900">
            {formatYearMonthLabel(yearMonth)}
          </strong>{' '}
          · suporta pagamento antecipado e parcial sem duplicar no saldo.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          {visibleCards.length > 0 && !purchaseFormOpen && (
            <button
              type="button"
              onClick={() => openNewPurchaseForm()}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Nova compra</span>
            </button>
          )}
          {!cardFormOpen && (
            <button
              type="button"
              onClick={openNewCardForm}
              className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
            >
              <CreditCard className="w-4 h-4" aria-hidden="true" />
              <span>Novo cartão</span>
            </button>
          )}
        </div>
      </div>

      {cardFormOpen && (
        <CardForm
          editingCardId={editingCardId}
          profiles={state.profiles}
          cardName={cardName}
          cardLimitInput={cardLimitInput}
          cardClosingDay={cardClosingDay}
          cardDueDay={cardDueDay}
          cardProfileId={cardProfileId}
          cardColor={cardColor}
          cardError={cardError}
          onCardNameChange={setCardName}
          onCardLimitInputChange={setCardLimitInput}
          onCardClosingDayChange={setCardClosingDay}
          onCardDueDayChange={setCardDueDay}
          onCardProfileIdChange={setCardProfileId}
          onCardColorChange={setCardColor}
          onSubmit={handleCardSubmit}
          onClose={closeCardForm}
        />
      )}

      {purchaseFormOpen && (
        <CardPurchaseForm
          visibleCards={visibleCards}
          expenseCategories={expenseCategories}
          purchaseCardId={purchaseCardId}
          purchaseDesc={purchaseDesc}
          purchaseAmountInput={purchaseAmountInput}
          purchaseDate={purchaseDate}
          purchaseInstallments={purchaseInstallments}
          purchaseCategoryId={purchaseCategoryId}
          purchaseStartYm={purchaseStartYm}
          purchaseNotes={purchaseNotes}
          purchaseError={purchaseError}
          onPurchaseDescChange={setPurchaseDesc}
          onPurchaseAmountInputChange={setPurchaseAmountInput}
          onPurchaseInstallmentsChange={setPurchaseInstallments}
          onPurchaseDateOrCardChange={handlePurchaseDateOrCardChange}
          onPurchaseCategoryIdChange={setPurchaseCategoryId}
          onPurchaseStartYmChange={setPurchaseStartYm}
          onPurchaseNotesChange={setPurchaseNotes}
          onSubmit={handlePurchaseSubmit}
          onClose={closePurchaseForm}
        />
      )}

      {/* Estado vazio */}
      {visibleCards.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-10 text-center space-y-3">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Nenhum cartão cadastrado
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Cadastre seus cartões para lançar compras parceladas e pagar cada fatura em 1 clique sem duplicar despesas no saldo.
          </p>
          {!cardFormOpen && (
            <button
              type="button"
              onClick={openNewCardForm}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Novo cartão</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {visibleCards.map((card) => {
            const invoice = computeCardInvoiceSummary(
              state,
              card,
              yearMonth,
              todayIso,
            );
            const usedLimitCents = computeCardUsedLimitCents(state, card.id);
            return (
              <CardInvoiceSection
                key={card.id}
                card={card}
                invoice={invoice}
                usedLimitCents={usedLimitCents}
                todayIso={todayIso}
                categoryById={categoryById}
                purchaseById={purchaseById}
                isPayingThis={payingInvoiceKey === invoice.key}
                payAmountInput={payAmountInput}
                payDateInput={payDateInput}
                payError={payError}
                onOpenPayForm={openPayForm}
                onClosePayForm={closePayForm}
                onPayAmountInputChange={setPayAmountInput}
                onPayDateInputChange={setPayDateInput}
                onClearPayError={() => setPayError(null)}
                onPaySubmit={handlePaySubmit}
                onNewPurchase={openNewPurchaseForm}
                onEditCard={openEditCardForm}
                onRequestDeleteCard={handleRequestDeleteCard}
                onDeletePurchase={onDeletePurchase}
                onDeleteInvoicePayment={onDeleteInvoicePayment}
              />
            );
          })}
        </div>
      )}

      {!cardFormOpen && cardError && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {cardError}
        </p>
      )}
    </div>
  );
}
