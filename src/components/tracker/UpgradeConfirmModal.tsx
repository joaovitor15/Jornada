import { useEffect } from 'react';
import { ArrowUp, Check, Clock, X } from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import type {
  ActiveUpgradeTimer,
  SeparatedResourceTotals,
} from '../../types/tracker';
import {
  HQ_ITEM_ID,
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getPresentResourceKeys,
} from '../../utils/trackerData';

export type PendingUpgradeConfirm =
  | {
      kind: 'start';
      itemId: number;
      instanceIndex: number;
      label: string;
      fromLevel: number;
      targetLevel: number;
      buildCost: SeparatedResourceTotals;
      buildTimeSeconds: number;
    }
  | {
      kind: 'complete';
      label: string;
      timer: ActiveUpgradeTimer;
    };

interface UpgradeConfirmModalProps {
  pending: PendingUpgradeConfirm | null;
  nowMs: number;
  onClose: () => void;
  onConfirm: (pending: PendingUpgradeConfirm) => void;
}

export function UpgradeConfirmModal({
  pending,
  nowMs,
  onClose,
  onConfirm,
}: UpgradeConfirmModalProps) {
  useEffect(() => {
    if (!pending) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [pending, onClose]);

  if (!pending) return null;

  const isStart = pending.kind === 'start';
  const isHq =
    pending.kind === 'start'
      ? pending.itemId === HQ_ITEM_ID
      : pending.timer.itemId === HQ_ITEM_ID;

  const levelPrefix = isHq ? 'QG' : 'Nv';
  const fromLevel = isStart ? pending.fromLevel : pending.timer.targetLevel - 1;
  const targetLevel = isStart ? pending.targetLevel : pending.timer.targetLevel;

  const costKeys = isStart ? getPresentResourceKeys(pending.buildCost) : [];
  const remainingSec = !isStart
    ? Math.max(0, Math.ceil((pending.timer.endsAt - nowMs) / 1000))
    : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-confirm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-8 h-8 rounded-xl inline-flex items-center justify-center shrink-0 ${
                isStart
                  ? 'bg-blue-50 text-blue-600 border border-blue-200/80'
                  : 'bg-emerald-50 text-emerald-600 border border-emerald-200/80'
              }`}
            >
              {isStart ? (
                <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              ) : (
                <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              )}
            </span>
            <h3
              id="upgrade-confirm-title"
              className="font-display text-xl font-bold tracking-wide text-slate-900 truncate"
            >
              {isStart ? 'Iniciar melhoria?' : 'Concluir agora?'}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-4 bg-slate-50">
          <p className="text-sm text-slate-700 leading-relaxed">
            {isStart ? (
              <>
                Deseja iniciar a melhoria de{' '}
                <strong className="font-semibold text-slate-900">
                  {pending.label}
                </strong>{' '}
                para{' '}
                <span className="font-mono tabular-nums font-bold text-blue-700">
                  {levelPrefix} {targetLevel}
                </span>
                ?
              </>
            ) : (
              <>
                Deseja realmente concluir agora a melhoria de{' '}
                <strong className="font-semibold text-slate-900">
                  {pending.label}
                </strong>{' '}
                e avançar para{' '}
                <span className="font-mono tabular-nums font-bold text-emerald-700">
                  {levelPrefix} {targetLevel}
                </span>
                ?
              </>
            )}
          </p>

          <div className="rounded-xl bg-white border border-slate-200 divide-y divide-slate-200/80 text-xs shadow-2xs overflow-hidden">
            <div className="flex items-center justify-between gap-2 px-3 py-2">
              <span className="text-slate-600 font-medium">Nível</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {levelPrefix} {fromLevel} → {levelPrefix} {targetLevel}
              </span>
            </div>

            {isStart ? (
              <>
                <div className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="text-slate-600 font-medium">Custo</span>
                  <div className="flex flex-wrap items-center justify-end gap-x-2.5 gap-y-1">
                    {costKeys.length > 0 ? (
                      costKeys.map((rk) => {
                        const meta = RESOURCE_META[rk];
                        const val = pending.buildCost[rk] ?? 0;
                        return (
                          <span
                            key={rk}
                            title={`${meta.labelPt}: ${formatNumber(val)}`}
                            className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${meta.textClass}`}
                          >
                            <ResourceIcon
                              resource={meta.iconKey}
                              className="w-3.5 h-3.5 shrink-0"
                            />
                            <span>{formatCompactCost(val)}</span>
                          </span>
                        );
                      })
                    ) : (
                      <span className="font-mono text-slate-500">0</span>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between gap-2 px-3 py-2">
                  <span className="text-slate-600 font-medium inline-flex items-center gap-1">
                    <Clock
                      className="w-3.5 h-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>Duração</span>
                  </span>
                  <span
                    title={`${formatNumber(pending.buildTimeSeconds)} segundos`}
                    className="font-mono tabular-nums font-bold text-slate-900"
                  >
                    {pending.buildTimeSeconds > 0
                      ? formatBuildTimeSeconds(pending.buildTimeSeconds)
                      : 'Instantâneo'}
                  </span>
                </div>
              </>
            ) : (
              <div className="flex items-center justify-between gap-2 px-3 py-2">
                <span className="text-slate-600 font-medium inline-flex items-center gap-1">
                  <Clock
                    className="w-3.5 h-3.5 text-slate-400"
                    aria-hidden="true"
                  />
                  <span>Tempo restante</span>
                </span>
                <span className="font-mono tabular-nums font-bold text-slate-900">
                  {formatCountdownSeconds(remainingSec)}
                </span>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-2 pt-0.5">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-3 py-2 rounded-xl bg-white hover:bg-slate-100 border border-slate-300 text-slate-700 text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Cancelar
            </button>

            <button
              type="button"
              onClick={() => {
                onConfirm(pending);
                onClose();
              }}
              className={`min-h-[40px] px-3 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-2xs ${
                isStart
                  ? 'bg-blue-600 hover:bg-blue-700'
                  : 'bg-emerald-600 hover:bg-emerald-700'
              }`}
            >
              {isStart ? (
                <>
                  <ArrowUp
                    className="w-4 h-4 stroke-[2.5] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Iniciar</span>
                </>
              ) : (
                <>
                  <Check
                    className="w-4 h-4 stroke-[2.75] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Concluir agora</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
