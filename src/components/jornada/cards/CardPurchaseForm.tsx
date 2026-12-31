import type { FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { JfCard, JfCategory } from '../../../types/jornada';
import { maskCurrencyInput } from '../../../utils/jornadaMath';

interface CardPurchaseFormProps {
  visibleCards: JfCard[];
  expenseCategories: JfCategory[];
  purchaseCardId: string;
  purchaseDesc: string;
  purchaseAmountInput: string;
  purchaseDate: string;
  purchaseInstallments: string;
  purchaseCategoryId: string;
  purchaseStartYm: string;
  purchaseNotes: string;
  purchaseError: string | null;
  onPurchaseDescChange: (value: string) => void;
  onPurchaseAmountInputChange: (value: string) => void;
  onPurchaseInstallmentsChange: (value: string) => void;
  onPurchaseDateOrCardChange: (nextDate: string, nextCardId: string) => void;
  onPurchaseCategoryIdChange: (value: string) => void;
  onPurchaseStartYmChange: (value: string) => void;
  onPurchaseNotesChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}

export function CardPurchaseForm({
  visibleCards,
  expenseCategories,
  purchaseCardId,
  purchaseDesc,
  purchaseAmountInput,
  purchaseDate,
  purchaseInstallments,
  purchaseCategoryId,
  purchaseStartYm,
  purchaseNotes,
  purchaseError,
  onPurchaseDescChange,
  onPurchaseAmountInputChange,
  onPurchaseInstallmentsChange,
  onPurchaseDateOrCardChange,
  onPurchaseCategoryIdChange,
  onPurchaseStartYmChange,
  onPurchaseNotesChange,
  onSubmit,
  onClose,
}: CardPurchaseFormProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-blue-200 bg-blue-50/40 p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-blue-900">
          Nova compra no cartão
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

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
        <label className="sm:col-span-5 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Descrição
          </span>
          <input
            type="text"
            value={purchaseDesc}
            onChange={(e) => onPurchaseDescChange(e.target.value)}
            placeholder="Ex.: Celular, Mercado, Uber"
            autoFocus
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-3 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Valor total (R$)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={purchaseAmountInput}
            onChange={(e) =>
              onPurchaseAmountInputChange(maskCurrencyInput(e.target.value))
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Parcelas
          </span>
          <select
            value={purchaseInstallments}
            onChange={(e) => onPurchaseInstallmentsChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900"
          >
            {Array.from({ length: 24 }, (_, idx) => idx + 1).map((n) => (
              <option key={n} value={String(n)}>
                {n}x
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">Data</span>
          <input
            type="date"
            value={purchaseDate}
            onChange={(e) =>
              onPurchaseDateOrCardChange(e.target.value, purchaseCardId)
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs font-mono tabular-nums text-slate-900"
          />
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Cartão
          </span>
          <select
            value={purchaseCardId}
            onChange={(e) =>
              onPurchaseDateOrCardChange(purchaseDate, e.target.value)
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            {visibleCards.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Categoria
          </span>
          <select
            value={purchaseCategoryId}
            onChange={(e) => onPurchaseCategoryIdChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
          >
            {expenseCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        <label className="sm:col-span-4 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            1ª fatura
          </span>
          <input
            type="month"
            value={purchaseStartYm}
            onChange={(e) => onPurchaseStartYmChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900"
          />
        </label>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <input
          type="text"
          value={purchaseNotes}
          onChange={(e) => onPurchaseNotesChange(e.target.value)}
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
            <span>Lançar compra</span>
          </button>
        </div>
      </div>

      {purchaseError && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {purchaseError}
        </p>
      )}
    </form>
  );
}
