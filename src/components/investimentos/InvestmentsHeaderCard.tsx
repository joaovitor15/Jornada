import type { FormEvent } from 'react';
import {
  AlertCircle,
  DollarSign,
  Plus,
  RefreshCw,
  TrendingUp,
  X,
} from 'lucide-react';
import { formatFxRate } from '../../utils/jornadaInvestments';
import { formatUpdatedAt } from './investmentsHelpers';

interface InvestmentsHeaderCardProps {
  usdBrlRate: number | null;
  latestQuoteUpdate: string;
  loading: boolean;
  syncing: boolean;
  mutatingTicker: string | null;
  error: string | null;
  addFormOpen: boolean;
  newTickerInput: string;
  newQtyInput: string;
  addFormError: string | null;
  onRefresh: () => void;
  onSync: () => void;
  onToggleAddForm: () => void;
  onCloseAddForm: () => void;
  onNewTickerChange: (value: string) => void;
  onNewQtyChange: (value: string) => void;
  onAddSubmit: (e: FormEvent) => void;
}

export function InvestmentsHeaderCard({
  usdBrlRate,
  latestQuoteUpdate,
  loading,
  syncing,
  mutatingTicker,
  error,
  addFormOpen,
  newTickerInput,
  newQtyInput,
  addFormError,
  onRefresh,
  onSync,
  onToggleAddForm,
  onCloseAddForm,
  onNewTickerChange,
  onNewQtyChange,
  onAddSubmit,
}: InvestmentsHeaderCardProps) {
  const busy = loading || syncing;

  return (
    <section className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-3 shadow-2xs">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <TrendingUp
              className="w-4 h-4 text-emerald-600 shrink-0"
              aria-hidden="true"
            />
            <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
              Planilha Google conectada
            </span>
            {usdBrlRate !== null && (
              <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-0.5 text-xs font-semibold text-slate-700 font-mono tabular-nums">
                <DollarSign
                  className="w-3.5 h-3.5 text-emerald-600"
                  aria-hidden="true"
                />
                US$ {formatFxRate(usdBrlRate)}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-600 mt-1">
            Última cotação: {formatUpdatedAt(latestQuoteUpdate)} · separado do
            saldo mensal de Finanças.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={busy}
            className="min-h-[38px] px-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 disabled:opacity-60 text-xs sm:text-sm font-semibold text-slate-700 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>Atualizar</span>
          </button>
          <button
            type="button"
            onClick={onSync}
            disabled={busy}
            className="min-h-[38px] px-3 rounded-xl border border-emerald-200 bg-emerald-50 hover:bg-emerald-100 disabled:opacity-60 text-xs sm:text-sm font-semibold text-emerald-800 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${syncing ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
            <span>{syncing ? 'Sincronizando...' : 'Sincronizar planilha'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleAddForm}
            className="min-h-[38px] px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-1.5 cursor-pointer"
          >
            {addFormOpen ? (
              <>
                <X className="w-4 h-4" aria-hidden="true" />
                <span>Fechar</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>Adicionar ticker</span>
              </>
            )}
          </button>
        </div>
      </div>

      {addFormOpen && (
        <form
          onSubmit={onAddSubmit}
          className="rounded-xl border border-slate-200 bg-white p-3 space-y-2.5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end">
            <div className="sm:col-span-6 min-w-0">
              <label
                htmlFor="jf-new-ticker"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Código na planilha Google
              </label>
              <input
                id="jf-new-ticker"
                type="text"
                value={newTickerInput}
                onChange={(e) => onNewTickerChange(e.target.value.toUpperCase())}
                placeholder="Ex.: BVMF:PETR4, BVMF:HGLG11, AAPL, BTCBRL"
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
                autoComplete="off"
                autoFocus
              />
            </div>
            <div className="sm:col-span-3 min-w-0">
              <label
                htmlFor="jf-new-qty"
                className="block text-xs font-semibold text-slate-700 mb-1"
              >
                Quantidade inicial (opcional)
              </label>
              <input
                id="jf-new-qty"
                type="text"
                inputMode="decimal"
                value={newQtyInput}
                onChange={(e) => onNewQtyChange(e.target.value)}
                placeholder="0"
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="sm:col-span-3 flex items-center justify-end gap-2 shrink-0">
              <button
                type="button"
                onClick={onCloseAddForm}
                className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-sm font-semibold text-slate-700 cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={mutatingTicker !== null || !newTickerInput.trim()}
                className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-sm font-semibold text-white cursor-pointer"
              >
                {mutatingTicker ? 'Adicionando...' : 'Salvar'}
              </button>
            </div>
          </div>
          {addFormError && (
            <p className="text-xs text-red-600">{addFormError}</p>
          )}
        </form>
      )}

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs sm:text-sm text-red-800 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}
    </section>
  );
}
