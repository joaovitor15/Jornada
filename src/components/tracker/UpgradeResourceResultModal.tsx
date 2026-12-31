import { useEffect, useMemo } from 'react';
import { Calculator, X } from 'lucide-react';
import { ResultPanel } from '../ResultPanel';
import type { CalculatorState, ComparisonMode } from '../../types/resources';
import type { SeparatedResourceTotals } from '../../types/tracker';
import { calcularRecursos } from '../../utils/calculator';

export interface UpgradeCalcTarget {
  label: string;
  level: number;
  costs: SeparatedResourceTotals;
  afterActiveUpgrade?: boolean;
}

interface UpgradeResourceResultModalProps {
  target: UpgradeCalcTarget | null;
  estado: CalculatorState;
  modoComparacao: ComparisonMode;
  onModoComparacaoChange: (modo: ComparisonMode) => void;
  onEditBalances: () => void;
  onClose: () => void;
}

export function UpgradeResourceResultModal({
  target,
  estado,
  modoComparacao,
  onModoComparacaoChange,
  onEditBalances,
  onClose,
}: UpgradeResourceResultModalProps) {
  useEffect(() => {
    if (!target) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [target, onClose]);

  const resultado = useMemo(() => {
    if (!target) return null;
    const wood = Math.max(0, Math.trunc(target.costs.wood ?? 0));
    const stone = Math.max(0, Math.trunc(target.costs.stone ?? 0));
    const iron = Math.max(0, Math.trunc(target.costs.iron ?? 0));
    const gold = Math.max(0, Math.trunc(target.costs.gold ?? 0));
    const isGoldOnly = gold > 0 && wood === 0 && stone === 0 && iron === 0;

    const syntheticState: CalculatorState = {
      base: estado.base,
      barco: estado.barco,
      alvo: {
        construcao: target.label,
        nivel: String(target.level),
        custos: {
          madeira: wood > 0 ? String(wood) : '',
          pedra: stone > 0 ? String(stone) : '',
          ferro: iron > 0 ? String(iron) : '',
        },
      },
      arsenal: {
        nivelTropa: String(target.level),
        custoOuro: gold > 0 ? String(gold) : '',
      },
    };

    const computed = calcularRecursos(
      syntheticState,
      isGoldOnly ? 'arsenal' : 'construcao',
      modoComparacao,
    );

    return {
      ...computed,
      descricaoAlvo: `${target.label} nível ${target.level}`,
    };
  }, [target, estado.base, estado.barco, modoComparacao]);

  if (!target || !resultado) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Resultado de recursos para ${target.label} nível ${target.level}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg max-h-[90dvh] flex flex-col bg-slate-50 text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3 bg-white border-b border-slate-200 shrink-0">
          <div className="min-w-0">
            <h3 className="font-display text-lg sm:text-xl font-bold tracking-wide text-slate-900 truncate">
              {target.label} — Nv {target.level}
            </h3>
            {target.afterActiveUpgrade && (
              <p className="text-[11px] text-blue-700 font-medium leading-snug">
                Próximo nível após a melhoria em andamento
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0 transition-colors"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-3.5 sm:p-4 overflow-y-auto">
          <ResultPanel
            resultado={resultado}
            modoComparacao={modoComparacao}
            onModoComparacaoChange={onModoComparacaoChange}
          />
        </div>

        <div className="px-4 sm:px-5 py-3 bg-white border-t border-slate-200 flex items-center justify-between gap-2 shrink-0">
          <button
            type="button"
            onClick={onEditBalances}
            className="min-h-[40px] px-3.5 py-2 rounded-xl border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 hover:border-slate-400 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Calculator
              className="w-4 h-4 text-amber-700 shrink-0"
              aria-hidden="true"
            />
            <span>Editar Base e Barco</span>
          </button>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
}
