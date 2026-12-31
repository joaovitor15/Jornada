import { useEffect } from 'react';
import { ChevronRight, Clock, X } from 'lucide-react';
import type {
  CocLanguage,
  CocSectionProgressItem,
  CocTabKey,
} from '../../../types/coc';
import {
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getPresentCocResourceKeys,
} from '../../../utils/cocData';
import { CocResourceIcon } from '../CocResourceIcons';
import { formatProgressBarPct } from './overviewHelpers';

interface CocOverviewModalsProps {
  language: CocLanguage;
  hallShort: string;
  hallLevel: number;
  infoOpen: boolean;
  totalsOpen: boolean;
  structuresOpen: boolean;
  overallPct: number;
  totalCompletedLevels: number;
  totalTargetLevels: number;
  capBlockedCount: number;
  totalRemainingUpgrades: number;
  combinedResources: Partial<Record<keyof typeof COC_RESOURCE_META, number>>;
  combinedResourceKeys: (keyof typeof COC_RESOURCE_META)[];
  totalRemainingSeconds: number;
  structuresProgress: CocSectionProgressItem | null;
  onCloseInfo: () => void;
  onCloseTotals: () => void;
  onCloseStructures: () => void;
  onCloseAll: () => void;
  onSelectTab?: (tab: CocTabKey) => void;
}

export function CocOverviewModals({
  language,
  hallShort,
  hallLevel,
  infoOpen,
  totalsOpen,
  structuresOpen,
  overallPct,
  totalCompletedLevels,
  totalTargetLevels,
  capBlockedCount,
  totalRemainingUpgrades,
  combinedResources,
  combinedResourceKeys,
  totalRemainingSeconds,
  structuresProgress,
  onCloseInfo,
  onCloseTotals,
  onCloseStructures,
  onCloseAll,
  onSelectTab,
}: CocOverviewModalsProps) {
  useEffect(() => {
    if (!infoOpen && !totalsOpen && !structuresOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onCloseAll();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoOpen, totalsOpen, structuresOpen, onCloseAll]);

  return (
    <>
      {/* Modal de Resumo */}
      {infoOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Resumo do ${hallShort} ${hallLevel}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseInfo();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
              <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
                Resumo {hallShort} {hallLevel}
              </h3>
              <button
                type="button"
                onClick={onCloseInfo}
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
                    Progresso geral no {hallShort} {hallLevel}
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
                  {formatNumber(totalCompletedLevels)} /{' '}
                  {formatNumber(totalTargetLevels)} níveis concluídos (incluindo
                  muros)
                </div>
              </div>

              {capBlockedCount > 0 && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-800">
                  <strong className="font-semibold">
                    {capBlockedCount} melhorias em vermelho
                  </strong>{' '}
                  aguardam subir o nível do Laboratório, Salão dos Heróis, Casa de
                  Animais ou Ferreiro.
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de Totais */}
      {totalsOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Total do ${hallShort} ${hallLevel}`}
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseTotals();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
                  Total {hallShort} {hallLevel}
                </h3>
                <span className="font-mono tabular-nums text-xs text-slate-500 shrink-0">
                  {formatNumber(totalRemainingUpgrades)} melh.
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseTotals}
                aria-label="Fechar"
                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 bg-slate-50">
              <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
                {combinedResourceKeys.length === 0 ? (
                  <p className="text-xs text-emerald-700 font-medium">
                    Nenhum recurso restante no {hallShort} {hallLevel}.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {combinedResourceKeys.map((rk) => {
                      const meta = COC_RESOURCE_META[rk];
                      const amount = combinedResources[rk] ?? 0;
                      return (
                        <div
                          key={rk}
                          title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(amount)}`}
                          className="flex items-center justify-between gap-2 text-xs"
                        >
                          <span
                            className={`inline-flex items-center gap-2 ${meta.textClass}`}
                          >
                            <CocResourceIcon
                              resource={rk}
                              className="w-4 h-4 shrink-0"
                            />
                            <span className="text-slate-700 font-medium">
                              {language === 'pt' ? meta.labelPt : meta.labelEn}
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
                    <span>
                      {language === 'pt' ? 'Tempo total' : 'Total time'}
                    </span>
                  </span>
                  <span
                    title={`${formatNumber(totalRemainingSeconds)} segundos`}
                    className="font-mono tabular-nums text-sm font-bold text-slate-900"
                  >
                    {formatBuildTimeSeconds(totalRemainingSeconds)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de detalhamento de Estruturas (Defesas, Exército e Recursos) */}
      {structuresOpen && structuresProgress?.children && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={
            language === 'pt'
              ? `Estruturas ${hallShort} ${hallLevel}`
              : `Structures ${hallShort} ${hallLevel}`
          }
          onClick={(e) => {
            if (e.target === e.currentTarget) onCloseStructures();
          }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
        >
          <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
              <div className="flex items-center gap-2 min-w-0">
                <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
                  {language === 'pt' ? 'Estruturas' : 'Structures'}{' '}
                  {hallShort} {hallLevel}
                </h3>
                <span className="font-mono tabular-nums text-xs font-bold text-blue-700 shrink-0">
                  {formatProgressBarPct(structuresProgress.pct, false, language)}
                </span>
              </div>
              <button
                type="button"
                onClick={onCloseStructures}
                aria-label={language === 'pt' ? 'Fechar' : 'Close'}
                className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="p-4 space-y-2.5 bg-slate-50">
              {structuresProgress.children.map((child) => {
                const childLabel =
                  language === 'pt' ? child.labelPt : child.labelEn;
                const childPctText = formatProgressBarPct(
                  child.pct,
                  false,
                  language,
                );
                const childBarColor =
                  child.pct >= 100 ? 'bg-emerald-600' : 'bg-blue-600';
                const childResources = child.resourceTotals ?? {};
                const childResourceKeys =
                  getPresentCocResourceKeys(childResources);
                const tabKey = child.key as CocTabKey;

                return (
                  <button
                    key={child.key}
                    type="button"
                    onClick={() => {
                      onCloseStructures();
                      onSelectTab?.(tabKey);
                    }}
                    className="w-full text-left rounded-xl bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/30 p-3 space-y-2 shadow-2xs transition-colors cursor-pointer"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-slate-900 inline-flex items-center gap-1">
                        <span>{childLabel}</span>
                        <ChevronRight
                          className="w-3.5 h-3.5 text-slate-400"
                          aria-hidden="true"
                        />
                      </span>
                      <span
                        className={`font-mono tabular-nums font-bold ${
                          child.pct >= 100
                            ? 'text-emerald-700'
                            : 'text-slate-900'
                        }`}
                      >
                        {childPctText}
                      </span>
                    </div>

                    <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-200 ${childBarColor}`}
                        style={{ width: `${Math.min(100, child.pct)}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[11px] font-mono tabular-nums text-slate-500">
                      <span>
                        {(child.remainingUpgrades ?? 0) === 0
                          ? language === 'pt'
                            ? 'Completo'
                            : 'Complete'
                          : language === 'pt'
                            ? `Faltam ${formatNumber(child.remainingUpgrades ?? 0)} melh.`
                            : `${formatNumber(child.remainingUpgrades ?? 0)} upg. left`}
                      </span>
                      {(child.remainingTimeSeconds ?? 0) > 0 && (
                        <span className="inline-flex items-center gap-1 text-slate-600">
                          <Clock className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>
                            {formatBuildTimeSeconds(
                              child.remainingTimeSeconds ?? 0,
                            )}
                          </span>
                        </span>
                      )}
                    </div>

                    {childResourceKeys.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 pt-1 border-t border-slate-100">
                        {childResourceKeys.map((rk) => {
                          const meta = COC_RESOURCE_META[rk];
                          const val = childResources[rk] ?? 0;
                          return (
                            <span
                              key={rk}
                              className={`inline-flex items-center gap-1 text-[11px] font-mono tabular-nums font-bold ${meta.textClass}`}
                            >
                              <CocResourceIcon
                                resource={rk}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                              <span>{formatCompactCost(val)}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                  </button>
                );
              })}

              {/* Resumo consolidado de Estruturas */}
              {(() => {
                const stRes = structuresProgress.resourceTotals ?? {};
                const stResKeys = getPresentCocResourceKeys(stRes);
                const stTime = structuresProgress.remainingTimeSeconds ?? 0;
                const stRem = structuresProgress.remainingUpgrades ?? 0;
                return (
                  <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2 shadow-2xs">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-700">
                        {language === 'pt'
                          ? 'Total Estruturas'
                          : 'Structures Total'}
                      </span>
                      <span className="font-mono tabular-nums text-[11px] text-slate-500">
                        {formatNumber(stRem)}{' '}
                        {language === 'pt' ? 'melh.' : 'upg.'}
                      </span>
                    </div>
                    {stResKeys.length > 0 && (
                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                        {stResKeys.map((rk) => {
                          const meta = COC_RESOURCE_META[rk];
                          const val = stRes[rk] ?? 0;
                          return (
                            <span
                              key={rk}
                              className={`inline-flex items-center gap-1 text-xs font-mono tabular-nums font-bold ${meta.textClass}`}
                            >
                              <CocResourceIcon
                                resource={rk}
                                className="w-3.5 h-3.5 shrink-0"
                              />
                              <span>{formatCompactCost(val)}</span>
                            </span>
                          );
                        })}
                      </div>
                    )}
                    {stTime > 0 && (
                      <div className="pt-1.5 border-t border-slate-100 flex items-center justify-between text-xs">
                        <span className="inline-flex items-center gap-1.5 text-slate-600 font-medium">
                          <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                          <span>
                            {language === 'pt' ? 'Tempo total' : 'Total time'}
                          </span>
                        </span>
                        <span className="font-mono tabular-nums font-bold text-slate-900">
                          {formatBuildTimeSeconds(stTime)}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })()}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
