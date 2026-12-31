import { useMemo, useState, type FormEvent } from 'react';
import { Plus } from 'lucide-react';
import type {
  JfRecurringRule,
  JfState,
  JfTransactionType,
} from '../../types/jornada';
import {
  computeRecurringForMonth,
  formatCentsAsMaskedInput,
  formatYearMonthLabel,
  parseCurrencyToCents,
} from '../../utils/jornadaMath';
import { createId } from '../../utils/jornadaStorage';
import { RecurringActiveList } from './recurring/RecurringActiveList';
import { RecurringForm } from './recurring/RecurringForm';
import { RecurringPausedList } from './recurring/RecurringPausedList';

interface JornadaRecurringProps {
  state: JfState;
  yearMonth: string;
  onSaveRule: (rule: JfRecurringRule) => void;
  onDeleteRule: (ruleId: string) => void;
  onToggleRuleActive: (ruleId: string) => void;
  onPayRecurringInMonth: (rule: JfRecurringRule, yearMonth: string) => void;
  onPayRecurringOnCard: (
    rule: JfRecurringRule,
    yearMonth: string,
    cardId: string,
  ) => void;
  onOpenCards: () => void;
  onToggleTransactionStatus: (txId: string) => void;
}

export function JornadaRecurring({
  state,
  yearMonth,
  onSaveRule,
  onDeleteRule,
  onToggleRuleActive,
  onPayRecurringInMonth,
  onPayRecurringOnCard,
  onOpenCards,
  onToggleTransactionStatus,
}: JornadaRecurringProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [type, setType] = useState<JfTransactionType>('expense');
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('0,00');
  const [dayOfMonth, setDayOfMonth] = useState('5');
  const [startYm, setStartYm] = useState(yearMonth);
  const [endYm, setEndYm] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [profileId, setProfileId] = useState(
    state.activeProfileId === 'all'
      ? state.profiles[0]?.id ?? ''
      : state.activeProfileId,
  );
  const [paymentMethod, setPaymentMethod] = useState<'account' | 'card'>(
    'account',
  );
  const [cardId, setCardId] = useState('');
  const [cardPickerRuleId, setCardPickerRuleId] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const typeCategories = useMemo(
    () => state.categories.filter((c) => c.type === type),
    [state.categories, type],
  );
  const categoryById = useMemo(
    () => new Map(state.categories.map((c) => [c.id, c])),
    [state.categories],
  );
  const cardById = useMemo(
    () => new Map(state.cards.map((c) => [c.id, c])),
    [state.cards],
  );

  const monthItems = useMemo(
    () => computeRecurringForMonth(state, yearMonth, state.activeProfileId),
    [state, yearMonth, state.activeProfileId],
  );

  const pausedOrOutOfRange = useMemo(() => {
    const inMonthIds = new Set(monthItems.map((i) => i.rule.id));
    return state.recurring.filter((r) => {
      if (state.activeProfileId !== 'all' && r.profileId !== state.activeProfileId) {
        return false;
      }
      return !inMonthIds.has(r.id);
    });
  }, [state.recurring, state.activeProfileId, monthItems]);

  const closeForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setError(null);
  };

  const openNewForm = (defaultType: JfTransactionType = 'expense') => {
    setEditingId(null);
    setType(defaultType);
    setDescription('');
    setAmountInput('0,00');
    setDayOfMonth('5');
    setStartYm(yearMonth);
    setEndYm('');
    setCategoryId(state.categories.find((c) => c.type === defaultType)?.id ?? '');
    const defaultProfileId =
      state.activeProfileId === 'all'
        ? state.profiles[0]?.id ?? ''
        : state.activeProfileId;
    setProfileId(defaultProfileId);
    setPaymentMethod('account');
    setCardId(
      state.cards.find((c) => c.profileId === defaultProfileId)?.id ??
        state.cards[0]?.id ??
        '',
    );
    setNotes('');
    setError(null);
    setFormOpen(true);
  };

  const openEditForm = (rule: JfRecurringRule) => {
    setEditingId(rule.id);
    setType(rule.type);
    setDescription(rule.description);
    setAmountInput(formatCentsAsMaskedInput(rule.amountCents));
    setDayOfMonth(String(rule.dayOfMonth));
    setStartYm(rule.startYm);
    setEndYm(rule.endYm ?? '');
    setCategoryId(rule.categoryId);
    setProfileId(rule.profileId);
    const hasLinkedCard =
      rule.type === 'expense' &&
      Boolean(rule.cardId && cardById.has(rule.cardId));
    setPaymentMethod(hasLinkedCard ? 'card' : 'account');
    setCardId(
      hasLinkedCard
        ? rule.cardId ?? ''
        : state.cards.find((c) => c.profileId === rule.profileId)?.id ??
            state.cards[0]?.id ??
            '',
    );
    setNotes(rule.notes ?? '');
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = description.trim();
    if (!clean) {
      setError('Informe a descrição da conta fixa.');
      return;
    }
    const amountCents = parseCurrencyToCents(amountInput, false);
    if (amountCents === null || amountCents <= 0) {
      setError('Informe um valor válido maior que zero.');
      return;
    }
    const day = Math.max(1, Math.min(28, Math.trunc(Number(dayOfMonth) || 5)));
    if (!/^\d{4}-\d{2}$/.test(startYm)) {
      setError('Mês de início inválido.');
      return;
    }
    const cleanEndYm = endYm.trim();
    if (cleanEndYm && (!/^\d{4}-\d{2}$/.test(cleanEndYm) || cleanEndYm < startYm)) {
      setError('Mês final deve ser igual ou posterior ao início.');
      return;
    }
    const validProfileId = state.profiles.some((p) => p.id === profileId)
      ? profileId
      : state.profiles[0]?.id;
    if (!validProfileId) return;

    let resolvedCardId: string | undefined;
    if (type === 'expense' && paymentMethod === 'card') {
      if (state.cards.length === 0 || !cardById.has(cardId)) {
        setError('Selecione um cartão para vincular esta despesa fixa.');
        return;
      }
      resolvedCardId = cardId;
    }

    const existing = state.recurring.find((r) => r.id === editingId);
    onSaveRule({
      id: editingId ?? createId('rec'),
      profileId: validProfileId,
      categoryId:
        typeCategories.some((c) => c.id === categoryId)
          ? categoryId
          : typeCategories[0]?.id ?? '',
      type,
      description: clean,
      amountCents,
      dayOfMonth: day,
      startYm,
      endYm: cleanEndYm || undefined,
      active: existing ? existing.active : true,
      cardId: resolvedCardId,
      notes: notes.trim() || undefined,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    closeForm();
  };

  const handleQuickCardClick = (rule: JfRecurringRule) => {
    const profileCards = state.cards.filter(
      (c) => c.profileId === rule.profileId,
    );
    const available = profileCards.length > 0 ? profileCards : state.cards;
    if (available.length === 0) return;
    if (available.length === 1) {
      onPayRecurringOnCard(rule, yearMonth, available[0].id);
      setCardPickerRuleId(null);
      return;
    }
    setCardPickerRuleId((prev) => (prev === rule.id ? null : rule.id));
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          Contas fixas de{' '}
          <strong className="text-slate-900">
            {formatYearMonthLabel(yearMonth)}
          </strong>{' '}
          · entram automaticamente na previsão do mês sem duplicar.
        </p>

        {!formOpen && (
          <button
            type="button"
            onClick={() => openNewForm('expense')}
            className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nova recorrente</span>
          </button>
        )}
      </div>

      {formOpen && (
        <RecurringForm
          editingId={editingId}
          type={type}
          description={description}
          amountInput={amountInput}
          dayOfMonth={dayOfMonth}
          startYm={startYm}
          endYm={endYm}
          categoryId={categoryId}
          profileId={profileId}
          paymentMethod={paymentMethod}
          cardId={cardId}
          notes={notes}
          error={error}
          typeCategories={typeCategories}
          profiles={state.profiles}
          cards={state.cards}
          onTypeChange={(nextType) => {
            setType(nextType);
            if (nextType === 'income') {
              setPaymentMethod('account');
            }
          }}
          onDescriptionChange={setDescription}
          onAmountInputChange={setAmountInput}
          onDayOfMonthChange={setDayOfMonth}
          onStartYmChange={setStartYm}
          onEndYmChange={setEndYm}
          onCategoryIdChange={setCategoryId}
          onProfileIdChange={setProfileId}
          onPaymentMethodChange={(nextMethod) => {
            setPaymentMethod(nextMethod);
            if (
              nextMethod === 'card' &&
              !cardId &&
              state.cards.length > 0
            ) {
              setCardId(
                state.cards.find((c) => c.profileId === profileId)?.id ??
                  state.cards[0].id,
              );
            }
          }}
          onCardIdChange={setCardId}
          onNotesChange={setNotes}
          onOpenCards={onOpenCards}
          onSubmit={handleSubmit}
          onClose={closeForm}
        />
      )}

      {monthItems.length === 0 && pausedOrOutOfRange.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-10 text-center space-y-3">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Nenhuma conta recorrente ainda
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Cadastre salário, aluguel ou assinaturas uma única vez e dê baixa em 1 clique todo mês.
          </p>
          {!formOpen && (
            <button
              type="button"
              onClick={() => openNewForm('expense')}
              className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span>Nova recorrente</span>
            </button>
          )}
        </div>
      ) : (
        <div className="space-y-4">
          {monthItems.length > 0 && (
            <RecurringActiveList
              yearMonth={yearMonth}
              monthItems={monthItems}
              cards={state.cards}
              categoryById={categoryById}
              cardById={cardById}
              cardPickerRuleId={cardPickerRuleId}
              onCardPickerRuleIdChange={setCardPickerRuleId}
              onQuickCardClick={handleQuickCardClick}
              onPayRecurringInMonth={onPayRecurringInMonth}
              onPayRecurringOnCard={onPayRecurringOnCard}
              onOpenCards={onOpenCards}
              onToggleTransactionStatus={onToggleTransactionStatus}
              onEditRule={openEditForm}
              onToggleRuleActive={onToggleRuleActive}
              onDeleteRule={onDeleteRule}
            />
          )}

          {pausedOrOutOfRange.length > 0 && (
            <RecurringPausedList
              rules={pausedOrOutOfRange}
              cardById={cardById}
              onToggleRuleActive={onToggleRuleActive}
              onEditRule={openEditForm}
              onDeleteRule={onDeleteRule}
            />
          )}
        </div>
      )}
    </div>
  );
}
