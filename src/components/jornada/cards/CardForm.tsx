import type { FormEvent } from 'react';
import { Plus, X } from 'lucide-react';
import type { JfProfile } from '../../../types/jornada';
import { maskCurrencyInput } from '../../../utils/jornadaMath';
import { JF_COLOR_PALETTE } from '../../../utils/jornadaStorage';

interface CardFormProps {
  editingCardId: string | null;
  profiles: JfProfile[];
  cardName: string;
  cardLimitInput: string;
  cardClosingDay: string;
  cardDueDay: string;
  cardProfileId: string;
  cardColor: string;
  cardError: string | null;
  onCardNameChange: (value: string) => void;
  onCardLimitInputChange: (value: string) => void;
  onCardClosingDayChange: (value: string) => void;
  onCardDueDayChange: (value: string) => void;
  onCardProfileIdChange: (value: string) => void;
  onCardColorChange: (value: string) => void;
  onSubmit: (e: FormEvent) => void;
  onClose: () => void;
}

export function CardForm({
  editingCardId,
  profiles,
  cardName,
  cardLimitInput,
  cardClosingDay,
  cardDueDay,
  cardProfileId,
  cardColor,
  cardError,
  onCardNameChange,
  onCardLimitInputChange,
  onCardClosingDayChange,
  onCardDueDayChange,
  onCardProfileIdChange,
  onCardColorChange,
  onSubmit,
  onClose,
}: CardFormProps) {
  const closing = Math.max(
    1,
    Math.min(28, Math.trunc(Number(cardClosingDay) || 10)),
  );
  const due = Math.max(
    1,
    Math.min(28, Math.trunc(Number(cardDueDay) || 17)),
  );

  return (
    <form
      onSubmit={onSubmit}
      className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
          {editingCardId ? 'Editar cartão' : 'Novo cartão'}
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
          <span className="text-xs font-semibold text-slate-700">Nome</span>
          <input
            type="text"
            value={cardName}
            onChange={(e) => onCardNameChange(e.target.value)}
            placeholder="Ex.: Nubank, Inter, Itaú"
            autoFocus
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-3 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Limite (R$)
          </span>
          <input
            type="text"
            inputMode="numeric"
            value={cardLimitInput}
            onChange={(e) =>
              onCardLimitInputChange(maskCurrencyInput(e.target.value))
            }
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Fecha dia
          </span>
          <input
            type="number"
            min={1}
            max={28}
            value={cardClosingDay}
            onChange={(e) => onCardClosingDayChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <label className="sm:col-span-2 block space-y-1.5">
          <span className="text-xs font-semibold text-slate-700">
            Vence dia
          </span>
          <input
            type="number"
            min={1}
            max={28}
            value={cardDueDay}
            onChange={(e) => onCardDueDayChange(e.target.value)}
            className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </label>

        <p className="sm:col-span-12 text-xs text-slate-600 bg-white border border-slate-200 rounded-xl px-3 py-2">
          {due <= closing ? (
            <>
              Ciclo com vencimento no{' '}
              <strong className="text-slate-900">mês seguinte</strong> ao
              fechamento (fecha dia{' '}
              <span className="font-mono font-semibold">{closing}</span> → vence
              dia <span className="font-mono font-semibold">{due}</span> do
              próximo mês).
            </>
          ) : (
            <>
              Ciclo com vencimento no{' '}
              <strong className="text-slate-900">mesmo mês</strong> do
              fechamento (fecha dia{' '}
              <span className="font-mono font-semibold">{closing}</span> → vence
              dia <span className="font-mono font-semibold">{due}</span> do
              mesmo mês).
            </>
          )}
        </p>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex flex-wrap items-center gap-3">
          {profiles.length > 1 && (
            <select
              value={cardProfileId}
              onChange={(e) => onCardProfileIdChange(e.target.value)}
              aria-label="Perfil do cartão"
              className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-800"
            >
              {profiles.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          )}
          <div className="flex items-center gap-1.5">
            {JF_COLOR_PALETTE.map((hex) => (
              <button
                key={hex}
                type="button"
                onClick={() => onCardColorChange(hex)}
                aria-label={`Cor ${hex}`}
                className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                  cardColor === hex
                    ? 'ring-2 ring-offset-2 ring-slate-700 scale-105'
                    : ''
                }`}
                style={{ backgroundColor: hex }}
              />
            ))}
          </div>
        </div>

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
            <span>{editingCardId ? 'Salvar' : 'Criar'}</span>
          </button>
        </div>
      </div>

      {cardError && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {cardError}
        </p>
      )}
    </form>
  );
}
