import type { FormEvent } from 'react';
import { CreditCard, Plus, X } from 'lucide-react';
import type {
  JfCard,
  JfCategory,
  JfProfile,
  JfTransactionType,
} from '../../../types/jornada';
import { maskCurrencyInput } from '../../../utils/jornadaMath';
import { SegmentedTabs, type SegmentedTabOption } from '../../SegmentedTabs';

const RECURRING_TYPE_OPTIONS: readonly SegmentedTabOption<JfTransactionType>[] =
  [
    { value: 'expense', label: 'Despesa fixa' },
    { value: 'income', label: 'Receita fixa' },
  ];

const PAYMENT_METHOD_OPTIONS: readonly SegmentedTabOption<'account' | 'card'>[] =
  [
    { value: 'account', label: 'Conta (débito/Pix)' },
    {
      value: 'card',
      label: 'Cartão de crédito',
      icon: <CreditCard className="w-3.5 h-3.5" aria-hidden="true" />,
    },
  ];

interface RecurringFormProps {
  editingId: string | null;
  type: JfTransactionType;
  description: string;
  amountInput: string;
  dayOfMonth: string;
  startYm: string;
  endYm: string;
  categoryId: string;
  profileId: string;
  paymentMethod: 'account' | 'card';
  cardId: string;
  notes: string;
  error: string | null;
  typeCategories: JfCategory[];
  profiles: JfProfile[];
  cards: JfCard[];
  onTypeChange: (nextType: JfTransactionType) => void;
  onDescriptionChange: (value: string) => void;
  onAmountInputChange: (value: string) => void;
  onDayOfMonthChange: (value: string) => void;
  onStartYmChange: (value: string) => void;
  onEndYmChange: (value: string) => void;
  onCategoryIdChange: (value: string) => void;
  onProfileIdChange: (value: string) => void;
  onPaymentMethodChange: (nextMethod: 'account' | 'card') => void;
  onCardIdChange: (value: string) => void;
  onNotesChange: (value: string) => void;
  onOpenCards: () => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}

export function RecurringForm({
  editingId,
  type,
  description,
  amountInput,
  dayOfMonth,
  startYm,
  endYm,
  categoryId,
  profileId,
  paymentMethod,
  cardId,
  notes,
  error,
  typeCategories,
  profiles,
  cards,
  onTypeChange,
  onDescriptionChange,
  onAmountInputChange,
  onDayOfMonthChange,
  onStartYmChange,
  onEndYmChange,
  onCategoryIdChange,
  onProfileIdChange,
  onPaymentMethodChange,
  onCardIdChange,
  onNotesChange,
  onOpenCards,
  onSubmit,
  onClose,
}: RecurringFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
          {editingId ? 'Editar recorrente' : 'Nova recorrente'}
        </h3>
        <button
          type="button"
          onClick={onClose}
          className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white inline-flex items-center gap-1 cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
          <span>Fechar</span>
        </button>
      </div>

      <SegmentedTabs
        options={RECURRING_TYPE_OPTIONS}
        value={type}
        onChange={onTypeChange}
        ariaLabel="Tipo de recorrente"
        roleMode="group"
        align="start"
        fullWidth={false}
      />

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
        <label className="sm:col-span-5 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Descrição
          </span>
          <input
            type="text"
            value={description}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={
              type === 'income' ? 'Ex.: Salário' : 'Ex.: Aluguel, Internet'
            }
            autoFocus
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-3 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Valor (R$)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={amountInput}
            onChange={(e) =>
              onAmountInputChange(maskCurrencyInput(e.target.value))
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Dia</span>
          <input
            type="number"
            min={1}
            max={28}
            value={dayOfMonth}
            onChange={(e) => onDayOfMonthChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900"
          />
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Início</span>
          <input
            type="month"
            value={startYm}
            onChange={(e) => onStartYmChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-2 text-xs font-mono tabular-nums text-slate-900"
          />
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Categoria
          </span>
          <select
            value={categoryId}
            onChange={(e) => onCategoryIdChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            {typeCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Perfil</span>
          <select
            value={profileId}
            onChange={(e) => onProfileIdChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            {profiles.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Encerrar em (opcional)
          </span>
          <input
            type="month"
            value={endYm}
            onChange={(e) => onEndYmChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900"
          />
        </label>

        {type === 'expense' && (
          <div className="sm:col-span-12 rounded-xl border border-slate-200 bg-white p-3 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="text-xs font-semibold text-slate-700 mr-1">
                Forma de pagamento:
              </span>
              <SegmentedTabs
                options={PAYMENT_METHOD_OPTIONS}
                value={paymentMethod}
                onChange={onPaymentMethodChange}
                ariaLabel="Forma de pagamento da recorrente"
                roleMode="group"
                align="start"
                fullWidth={false}
              />
            </div>

            {paymentMethod === 'card' && (
              <div className="flex items-center gap-2 flex-1 min-w-[200px] sm:max-w-xs justify-end">
                {cards.length === 0 ? (
                  <button
                    type="button"
                    onClick={onOpenCards}
                    className="text-xs font-semibold text-violet-700 hover:text-violet-900 underline cursor-pointer"
                  >
                    Cadastre um cartão primeiro
                  </button>
                ) : (
                  <select
                    value={cardId}
                    onChange={(e) => onCardIdChange(e.target.value)}
                    aria-label="Cartão da despesa recorrente"
                    className="w-full min-h-[36px] rounded-lg border border-violet-300 bg-violet-50/40 px-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                  >
                    {cards.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <input
          type="text"
          value={notes}
          onChange={(e) => onNotesChange(e.target.value)}
          placeholder="Observação opcional..."
          className="flex-1 min-w-[200px] min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400"
        />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer"
          >
            Cancelar
          </button>
          <button
            type="submit"
            className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>{editingId ? 'Salvar' : 'Criar'}</span>
          </button>
        </div>
      </div>

      {error && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}
    </form>
  );
}
