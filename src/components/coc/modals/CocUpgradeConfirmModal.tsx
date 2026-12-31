import { useEffect } from 'react';
import { ArrowUp, Check, Clock, X } from 'lucide-react';
import type {
  CocActiveUpgrade,
  CocCostMap,
  CocLanguage,
} from '../../../types/coc';
import {
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  getPresentCocResourceKeys,
} from '../../../utils/cocData';
import { CocResourceIcon } from '../CocResourceIcons';

export type CocPendingConfirm =
  | {
      kind: 'start';
      itemId: number;
      instanceIndex: number;
      label: string;
      fromLevel: number;
      targetLevel: number;
      cost: CocCostMap;
      timeSeconds: number;
    }
  | {
      kind: 'complete';
      label: string;
      timer: CocActiveUpgrade;
    };

interface CocUpgradeConfirmModalProps {
  pending: CocPendingConfirm | null;
  nowMs: number;
  language: CocLanguage;
  onClose: () => void;
  onConfirm: (pending: CocPendingConfirm) => void;
}

export function CocUpgradeConfirmModal({
  pending,
  nowMs,
  language,
  onClose,
  onConfirm,
}: CocUpgradeConfirmModalProps) {
  useEffect(() => {
    if (!pending) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pending, onClose]);

  if (!pending) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirmar melhoria"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-lg font-bold tracking-wide text-slate-900 truncate">
            {pending.kind === 'start'
              ? language === 'pt'
                ? 'Iniciar melhoria'
                : 'Start upgrade'
              : language === 'pt'
                ? 'Concluir melhoria'
                : 'Complete upgrade'}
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

        <div className="p-4 space-y-4 bg-slate-50">
          {pending.kind === 'start' ? (
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 text-xs">
              <div className="text-sm font-bold text-slate-900">
                {pending.label}{' '}
                <span className="font-mono text-blue-700">
                  Nv {pending.fromLevel} → {pending.targetLevel}
                </span>
              </div>

              {getPresentCocResourceKeys(pending.cost).length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  {getPresentCocResourceKeys(pending.cost).map((rk) => {
                    const meta = COC_RESOURCE_META[rk];
                    return (
                      <span
                        key={rk}
                        className={`inline-flex items-center gap-1 font-mono font-bold ${meta.textClass}`}
                      >
                        <CocResourceIcon resource={rk} className="w-4 h-4" />
                        <span>{formatCompactCost(pending.cost[rk] ?? 0)}</span>
                      </span>
                    );
                  })}
                </div>
              )}

              <div className="flex items-center gap-1.5 text-slate-600">
                <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="font-mono font-semibold text-slate-900">
                  {pending.timeSeconds > 0
                    ? formatBuildTimeSeconds(pending.timeSeconds)
                    : language === 'pt'
                      ? 'Instantâneo'
                      : 'Instant'}
                </span>
              </div>
            </div>
          ) : (
            <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-1.5 text-xs">
              <div className="text-sm font-bold text-slate-900">
                {pending.label} → Nv {pending.timer.targetLevel}
              </div>
              <p className="text-slate-600">
                {language === 'pt' ? 'Tempo restante:' : 'Time remaining:'}{' '}
                <strong className="font-mono text-slate-900">
                  {formatCountdownSeconds(
                    Math.max(0, Math.ceil((pending.timer.endsAt - nowMs) / 1000)),
                  )}
                </strong>
              </p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {language === 'pt' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={() => {
                onConfirm(pending);
                onClose();
              }}
              className={`min-h-[40px] rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer ${
                pending.kind === 'start'
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {pending.kind === 'start' ? (
                <>
                  <ArrowUp className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'pt' ? 'Iniciar' : 'Start'}</span>
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" aria-hidden="true" />
                  <span>{language === 'pt' ? 'Concluir' : 'Complete'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
