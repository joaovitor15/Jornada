import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { Check, Clock, CreditCard, X } from 'lucide-react';
import type {
  JfCard,
  JfCardPurchase,
  JfCategory,
  JfProfile,
  JfTransaction,
  JfTransactionStatus,
  JfTransactionType,
} from '../../types/jornada';
import {
  computeDefaultStartInvoiceYm,
  formatCentsAsMaskedInput,
  getTodayIsoDate,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../../utils/jornadaMath';
import { createId } from '../../utils/jornadaStorage';

export interface JfTransactionDraft {
  id?: string;
  profileId: string;
  categoryId: string;
  type: JfTransactionType;
  status: JfTransactionStatus;
  amountCents: number;
  description: string;
  date: string;
  notes?: string;
}

type ModalMode = JfTransactionType | 'card';

interface JornadaTransactionModalProps {
  open: boolean;
  editing: JfTransaction | null;
  profiles: JfProfile[];
  categories: JfCategory[];
  cards: JfCard[];
  defaultProfileId: string;
  defaultDate?: string;
  defaultType?: JfTransactionType;
  onClose: () => void;
  onSave: (draft: JfTransactionDraft) => void;
  onSaveCardPurchase: (purchase: JfCardPurchase) => void;
  onOpenCards: () => void;
}

export function JornadaTransactionModal({
  open,
  editing,
  profiles,
  categories,
  cards,
  defaultProfileId,
  defaultDate,
  defaultType = 'expense',
  onClose,
  onSave,
  onSaveCardPurchase,
  onOpenCards,
}: JornadaTransactionModalProps) {
  const [mode, setMode] = useState<ModalMode>(defaultType);
  const [status, setStatus] = useState<JfTransactionStatus>('paid');
  const [description, setDescription] = useState('');
  const [amountInput, setAmountInput] = useState('0,00');
  const [date, setDate] = useState(defaultDate ?? getTodayIsoDate());
  const [profileId, setProfileId] = useState(defaultProfileId);
  const [categoryId, setCategoryId] = useState('');
  const [notes, setNotes] = useState('');

  // Campos exclusivos de compra no cartão
  const [cardId, setCardId] = useState('');
  const [installments, setInstallments] = useState('1');
  const [startInvoiceYm, setStartInvoiceYm] = useState('');

  const [error, setError] = useState<string | null>(null);

  const isCardMode = !editing && mode === 'card';
  const effectiveType: JfTransactionType =
    mode === 'income' ? 'income' : 'expense';

  const typeCategories = useMemo(
    () => categories.filter((c) => c.type === effectiveType),
    [categories, effectiveType],
  );

  const preferredCards = useMemo(() => {
    const scoped = cards.filter((c) => c.profileId === defaultProfileId);
    return scoped.length > 0 ? scoped : cards;
  }, [cards, defaultProfileId]);

  useEffect(() => {
    if (!open) return;
    if (editing) {
      setMode(editing.type);
      setStatus(editing.status);
      setDescription(editing.description);
      setAmountInput(formatCentsAsMaskedInput(editing.amountCents));
      setDate(editing.date);
      setProfileId(editing.profileId);
      setCategoryId(editing.categoryId);
      setNotes(editing.notes ?? '');
    } else {
      const nextDate = defaultDate ?? getTodayIsoDate();
      setMode(defaultType);
      setStatus('paid');
      setDescription('');
      setAmountInput('0,00');
      setDate(nextDate);
      setProfileId(
        profiles.some((p) => p.id === defaultProfileId)
          ? defaultProfileId
          : profiles[0]?.id ?? '',
      );
      const firstCat = categories.find((c) => c.type === defaultType);
      setCategoryId(firstCat?.id ?? '');
      setNotes('');

      const firstCard = preferredCards[0] ?? cards[0] ?? null;
      setCardId(firstCard?.id ?? '');
      setInstallments('1');
      setStartInvoiceYm(
        firstCard
          ? computeDefaultStartInvoiceYm(nextDate, firstCard.closingDay)
          : nextDate.slice(0, 7),
      );
    }
    setError(null);
  }, [
    open,
    editing,
    defaultProfileId,
    defaultDate,
    defaultType,
    profiles,
    categories,
    cards,
    preferredCards,
  ]);

  useEffect(() => {
    if (!open) return;
    if (!typeCategories.some((c) => c.id === categoryId)) {
      setCategoryId(typeCategories[0]?.id ?? '');
    }
  }, [open, typeCategories, categoryId]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDateChange = (nextDate: string) => {
    setDate(nextDate);
    if (isCardMode && /^\d{4}-\d{2}-\d{2}$/.test(nextDate)) {
      const card = cards.find((c) => c.id === cardId);
      if (card) {
        setStartInvoiceYm(
          computeDefaultStartInvoiceYm(nextDate, card.closingDay),
        );
      }
    }
  };

  const handleCardChange = (nextCardId: string) => {
    setCardId(nextCardId);
    const card = cards.find((c) => c.id === nextCardId);
    if (card && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setStartInvoiceYm(computeDefaultStartInvoiceYm(date, card.closingDay));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const amountCents = parseCurrencyToCents(amountInput, false);
    if (amountCents === null || amountCents <= 0) {
      setError('Informe um valor válido maior que zero.');
      return;
    }
    const cleanDesc = description.trim();
    if (!cleanDesc) {
      setError(
        isCardMode
          ? 'Informe a descrição da compra.'
          : 'Informe uma descrição para o lançamento.',
      );
      return;
    }
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Informe uma data válida.');
      return;
    }

    if (isCardMode) {
      const card = cards.find((c) => c.id === cardId);
      if (!card) {
        setError('Selecione um cartão.');
        return;
      }
      const inst = Math.max(
        1,
        Math.min(24, Math.trunc(Number(installments) || 1)),
      );
      const startYm = /^\d{4}-\d{2}$/.test(startInvoiceYm)
        ? startInvoiceYm
        : computeDefaultStartInvoiceYm(date, card.closingDay);
      onSaveCardPurchase({
        id: createId('cp'),
        cardId: card.id,
        profileId: card.profileId,
        categoryId: categoryId || typeCategories[0]?.id || '',
        description: cleanDesc,
        purchaseDate: date,
        totalAmountCents: amountCents,
        installments: inst,
        startInvoiceYm: startYm,
        notes: notes.trim() || undefined,
        createdAt: new Date().toISOString(),
      });
      onClose();
      return;
    }

    const validProfileId = profiles.some((p) => p.id === profileId)
      ? profileId
      : profiles[0]?.id;
    if (!validProfileId) {
      setError('Crie ao menos um perfil antes de lançar.');
      return;
    }

    onSave({
      id: editing?.id,
      profileId: validProfileId,
      categoryId: categoryId || typeCategories[0]?.id || '',
      type: effectiveType,
      status,
      amountCents,
      description: cleanDesc,
      date,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={editing ? 'Editar lançamento' : 'Novo lançamento'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg max-h-[92vh] flex flex-col bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 shrink-0">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            {editing
              ? 'Editar lançamento'
              : isCardMode
                ? 'Nova compra no cartão'
                : 'Novo lançamento'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 space-y-4"
        >
          {/* Tipo: Despesa, Receita ou Cartão */}
          <div
            className={`grid gap-2 ${editing ? 'grid-cols-2' : 'grid-cols-3'}`}
          >
            <button
              type="button"
              onClick={() => {
                setMode('expense');
                setError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                mode === 'expense'
                  ? 'bg-rose-50 text-rose-700 border-rose-300 ring-1 ring-rose-500/15'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Despesa
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('income');
                setError(null);
              }}
              className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                mode === 'income'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-300 ring-1 ring-emerald-500/15'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              Receita
            </button>
            {!editing && (
              <button
                type="button"
                onClick={() => {
                  setMode('card');
                  setError(null);
                }}
                className={`min-h-[42px] rounded-xl text-xs sm:text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                  mode === 'card'
                    ? 'bg-violet-50 text-violet-700 border-violet-300 ring-1 ring-violet-500/15'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Cartão</span>
              </button>
            )}
          </div>

          {isCardMode && cards.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center space-y-3">
              <CreditCard
                className="w-7 h-7 text-violet-600 mx-auto"
                aria-hidden="true"
              />
              <p className="text-sm text-slate-600">
                Você ainda não cadastrou nenhum cartão. Crie seu primeiro cartão uma única vez para lançar compras direto daqui.
              </p>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenCards();
                }}
                className="min-h-[38px] px-4 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
              >
                Ir para Cartões
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <label className="block space-y-1.5 sm:col-span-2">
                  <span className="text-xs font-semibold text-slate-700">
                    Descrição
                  </span>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder={
                      isCardMode
                        ? 'Ex.: Mercado, Uber, Celular'
                        : mode === 'income'
                          ? 'Ex.: Salário mensal'
                          : 'Ex.: Supermercado'
                    }
                    autoFocus
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">
                    {isCardMode ? 'Valor total (R$)' : 'Valor (R$)'}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={amountInput}
                    onChange={(e) =>
                      setAmountInput(maskCurrencyInput(e.target.value))
                    }
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700">
                    Data
                  </span>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => handleDateChange(e.target.value)}
                    className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                  />
                </label>

                {isCardMode ? (
                  <>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Cartão
                      </span>
                      <select
                        value={cardId}
                        onChange={(e) => handleCardChange(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                      >
                        {cards.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Parcelas
                      </span>
                      <select
                        value={installments}
                        onChange={(e) => setInstallments(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                      >
                        {Array.from({ length: 24 }, (_, i) => i + 1).map(
                          (n) => (
                            <option key={n} value={String(n)}>
                              {n}x
                            </option>
                          ),
                        )}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Categoria
                      </span>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                      >
                        {typeCategories.length === 0 ? (
                          <option value="">Sem categoria</option>
                        ) : (
                          typeCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))
                        )}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        1ª fatura
                      </span>
                      <input
                        type="month"
                        value={startInvoiceYm}
                        onChange={(e) => setStartInvoiceYm(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30 focus:border-violet-500"
                      />
                    </label>
                  </>
                ) : (
                  <>
                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Categoria
                      </span>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                      >
                        {typeCategories.length === 0 ? (
                          <option value="">Sem categoria</option>
                        ) : (
                          typeCategories.map((cat) => (
                            <option key={cat.id} value={cat.id}>
                              {cat.name}
                            </option>
                          ))
                        )}
                      </select>
                    </label>

                    <label className="block space-y-1.5">
                      <span className="text-xs font-semibold text-slate-700">
                        Perfil
                      </span>
                      <select
                        value={profileId}
                        onChange={(e) => setProfileId(e.target.value)}
                        className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                      >
                        {profiles.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name}
                          </option>
                        ))}
                      </select>
                    </label>
                  </>
                )}
              </div>

              {/* Status (apenas receita/despesa) */}
              {!isCardMode && (
                <div className="space-y-1.5">
                  <span className="text-xs font-semibold text-slate-700 block">
                    Status
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setStatus('paid')}
                      className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Check className="w-4 h-4" aria-hidden="true" />
                      <span>{mode === 'income' ? 'Recebido' : 'Pago'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setStatus('pending')}
                      className={`min-h-[40px] rounded-xl text-xs sm:text-sm font-semibold border inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        status === 'pending'
                          ? 'bg-amber-50 text-amber-800 border-amber-300'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      <Clock className="w-4 h-4" aria-hidden="true" />
                      <span>Pendente</span>
                    </button>
                  </div>
                </div>
              )}

              <label className="block space-y-1.5">
                <span className="text-xs font-semibold text-slate-700">
                  Observação (opcional)
                </span>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Detalhes adicionais..."
                  className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
                />
              </label>

              {error && (
                <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
                  {error}
                </p>
              )}

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                <button
                  type="button"
                  onClick={onClose}
                  className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className={`min-h-[40px] px-5 rounded-xl text-sm font-semibold text-white cursor-pointer shadow-2xs ${
                    isCardMode
                      ? 'bg-violet-600 hover:bg-violet-700'
                      : 'bg-blue-600 hover:bg-blue-700'
                  }`}
                >
                  {editing
                    ? 'Salvar alterações'
                    : isCardMode
                      ? 'Lançar no cartão'
                      : 'Adicionar'}
                </button>
              </div>
            </>
          )}
        </form>
      </div>
    </div>
  );
}
