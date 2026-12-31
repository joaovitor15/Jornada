import { useEffect } from 'react';
import { Clock, X } from 'lucide-react';
import { ResourceIcon } from '../../ResourceIcons';
import type {
  SectionAggregateTotals,
  StaticResourceKey,
} from '../../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
} from '../../../utils/trackerData';

const TOTAL_HQ_RESOURCE_ORDER: readonly StaticResourceKey[] = [
  'gold',
  'wood',
  'stone',
  'iron',
];

interface HqSummaryModalProps {
  open: boolean;
  hqLevel: number;
  maxArmoryForHq: number;
  currentArmoryLevel: number;
  globalTotals: SectionAggregateTotals;
  onClose: () => void;
}

export function HqSummaryModal({
  open,
  hqLevel,
  maxArmoryForHq,
  currentArmoryLevel,
  globalTotals,
  onClose,
}: HqSummaryModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const overallPct =
    globalTotals.totalTargetLevels > 0
      ? Math.round(
          (globalTotals.totalCompletedLevels / globalTotals.totalTargetLevels) *
            100,
        )
      : 0;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Informações do QG ${hqLevel}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Resumo do QG {hqLevel}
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

        <div className="p-4 space-y-3 bg-slate-50">
          <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-800">
                Progresso no QG {hqLevel}
              </span>
              <span className="font-mono tabular-nums font-bold text-emerald-700">
                {overallPct}%
              </span>
            </div>
            <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-emerald-600 transition-all duration-200"
                style={{ width: `${overallPct}%` }}
              />
            </div>
            <div className="text-[11px] font-mono tabular-nums text-slate-500">
              {globalTotals.totalCompletedLevels} /{' '}
              {globalTotals.totalTargetLevels} níveis concluídos
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs text-xs">
            <div className="font-semibold text-slate-900 pb-1 border-b border-slate-100">
              Limites globais ativos
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">QG atual:</span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                QG {hqLevel}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">
                Armory máx. do QG {hqLevel}:
              </span>
              <span className="font-mono tabular-nums font-bold text-slate-900">
                {maxArmoryForHq > 0 ? `Nv ${maxArmoryForHq}` : 'QG 4'}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-600">Seu Armory atual:</span>
              <span className="font-mono tabular-nums font-bold text-blue-700">
                {maxArmoryForHq > 0
                  ? `Nv ${currentArmoryLevel}`
                  : 'Bloqueado'}
              </span>
            </div>
            {globalTotals.armoryBlockedCount > 0 ? (
              <p className="text-[11px] font-medium text-rose-700 leading-snug pt-1 border-t border-slate-100">
                {globalTotals.armoryBlockedCount}{' '}
                {globalTotals.armoryBlockedCount === 1
                  ? 'melhoria em vermelho aguarda'
                  : 'melhorias em vermelho aguardam'}{' '}
                nível maior do seu Armory.
              </p>
            ) : (
              <p className="text-[11px] text-slate-500 leading-snug pt-1 border-t border-slate-100">
                {maxArmoryForHq > 0
                  ? 'Nenhuma melhoria bloqueada pelo nível atual do Armory.'
                  : 'Desbloqueia no QG 4 para liberar melhorias de Tropas, Canhoneira e Minas.'}
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

interface HqTotalsModalProps {
  open: boolean;
  hqLevel: number;
  globalTotals: SectionAggregateTotals;
  onClose: () => void;
}

export function HqTotalsModal({
  open,
  hqLevel,
  globalTotals,
  onClose,
}: HqTotalsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const totalHqResourceKeys = TOTAL_HQ_RESOURCE_ORDER.filter(
    (key) => (globalTotals.resourceTotals[key] ?? 0) > 0,
  );
  const totalHqRemainingSeconds =
    globalTotals.totalBuildTimeSeconds + globalTotals.activeRemainingSeconds;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Total do QG ${hqLevel}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
              Total QG {hqLevel}
            </h3>
            <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
              {globalTotals.totalRemainingUpgrades} melh.
            </span>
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

        <div className="p-4 bg-slate-50">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
            {totalHqResourceKeys.length === 0 ? (
              <p className="text-xs text-emerald-700 font-medium">
                Nenhum recurso restante no QG {hqLevel}.
              </p>
            ) : (
              <div className="space-y-2">
                {totalHqResourceKeys.map((rk) => {
                  const meta = RESOURCE_META[rk];
                  const amount = globalTotals.resourceTotals[rk] ?? 0;
                  return (
                    <div
                      key={rk}
                      title={`${meta.labelPt}: ${formatNumber(amount)}`}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span
                        className={`inline-flex items-center gap-2 ${meta.textClass}`}
                      >
                        <ResourceIcon
                          resource={meta.iconKey}
                          className="w-4 h-4 shrink-0"
                        />
                        <span className="text-slate-700 font-medium">
                          {meta.rawKey}
                        </span>
                      </span>
                      <span
                        className={`font-mono tabular-nums text-sm font-bold ${meta.textClass}`}
                      >
                        {formatCompactCost(amount)}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <Clock
                  className="w-3.5 h-3.5 text-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>Tempo total</span>
              </span>
              <span
                title={`${formatNumber(totalHqRemainingSeconds)} segundos`}
                className="font-mono tabular-nums text-sm font-bold text-slate-900"
              >
                {formatBuildTimeSeconds(totalHqRemainingSeconds)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
