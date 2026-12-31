import { useEffect } from 'react';
import { Anchor, Calculator, Shield, Trash2, X } from 'lucide-react';
import { ResourceSection } from '../ResourceSection';
import type { CalculatorState, ResourceKey } from '../../types/resources';

interface ResourceBalancesModalProps {
  open: boolean;
  estado: CalculatorState;
  temDadosPreenchidos: boolean;
  onBaseChange: (recurso: ResourceKey, valor: string) => void;
  onBarcoChange: (recurso: ResourceKey, valor: string) => void;
  onLimparTudo: () => void;
  onClose: () => void;
}

export function ResourceBalancesModal({
  open,
  estado,
  temDadosPreenchidos,
  onBaseChange,
  onBarcoChange,
  onLimparTudo,
  onClose,
}: ResourceBalancesModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="resource-balances-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl max-h-[90dvh] flex flex-col bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 border-b border-slate-200 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200 text-amber-700 flex items-center justify-center shrink-0">
              <Calculator className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h3
                id="resource-balances-modal-title"
                className="font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-900 leading-tight truncate"
              >
                Calculadora de Recursos
              </h3>
              <p className="text-xs text-slate-500 truncate">
                Salve seus recursos da Base e do Barco dos nativos
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onLimparTudo}
              disabled={!temDadosPreenchidos}
              aria-label="Limpar recursos da Base e do Barco"
              className="min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-700 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 disabled:opacity-40 disabled:hover:bg-white disabled:hover:text-slate-700 disabled:hover:border-slate-300 transition-colors cursor-pointer disabled:cursor-not-allowed"
            >
              <Trash2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline">Limpar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Fechar"
              className="min-h-[38px] min-w-[38px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ResourceSection
              idPrefix="modal-base"
              titulo="Base"
              subtitulo="Recursos armazenados na sua ilha"
              icone={<Shield className="w-5 h-5" aria-hidden="true" />}
              valores={estado.base}
              onChange={onBaseChange}
            />

            <ResourceSection
              idPrefix="modal-barco"
              titulo="Barco dos nativos"
              subtitulo="Recursos acumulados prontos para coletar"
              icone={<Anchor className="w-5 h-5" aria-hidden="true" />}
              valores={estado.barco}
              onChange={onBarcoChange}
            />
          </div>
          <p className="text-xs text-slate-500 text-center">
            Clique no ícone de calculadora ao lado de qualquer item ou do próximo
            QG para ver quanto falta ou sobra.
          </p>
        </div>

        <div className="px-4 sm:px-5 py-3 border-t border-slate-200 bg-slate-50/80 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold transition-colors cursor-pointer"
          >
            Concluir
          </button>
        </div>
      </div>
    </div>
  );
}
