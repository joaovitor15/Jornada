import { useState } from 'react';
import {
  ArrowUp,
  Calculator,
  Check,
  Coins,
  Info,
  Pencil,
  Shield,
  Users,
  Wrench,
} from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import type {
  ActiveUpgradeTimer,
  SectionAggregateTotals,
  StaticLevelData,
  TrackerLanguage,
  TrackerTranslationsMap,
} from '../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getPresentResourceKeys,
  getTrackerResourceLabel,
  getTrackerUnlockName,
  getUpgradeProgressPercent,
} from '../../utils/trackerData';
import {
  computeSectionProgressList,
  getHqImageSrc,
  getNextHqExtraUnlockNames,
  type SectionProgressItem,
} from './overview/hqOverviewHelpers';
import { HqSummaryModal, HqTotalsModal } from './overview/HqOverviewModals';
import type { UpgradeCalcTarget } from './UpgradeResourceResultModal';

export { computeSectionProgressList, getNextHqExtraUnlockNames };
export type { SectionProgressItem };

function HqArtwork({
  level,
  size,
}: {
  level: number;
  size: 'current' | 'next';
}) {
  const src = getHqImageSrc(level);
  const boxClass =
    size === 'current'
      ? 'w-24 h-24 sm:w-28 sm:h-28'
      : 'w-20 h-20';
  const iconClass = size === 'current' ? 'w-10 h-10' : 'w-8 h-8';

  if (src) {
    return (
      <div
        className={`${boxClass} flex items-center justify-center shrink-0`}
      >
        <img
          src={src}
          alt={`Quartel-General nível ${level}`}
          className="w-full h-full object-contain drop-shadow-sm select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxClass} rounded-2xl bg-slate-50/60 border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-400 shrink-0`}
      title={`Imagem do QG ${level} ainda não adicionada`}
    >
      <Shield className={iconClass} aria-hidden="true" />
      <span className="font-mono tabular-nums text-[11px] font-bold text-slate-500">
        QG {level}
      </span>
    </div>
  );
}


interface HqOverviewPanelProps {
  hqLevel: number;
  hqMaxLevel: number;
  language: TrackerLanguage;
  translations: TrackerTranslationsMap;
  nextHqLevelData: StaticLevelData | null;
  calcHqLevelData: StaticLevelData | null;
  nextHqExtraUnlockNames: string[];
  hqActiveUpgrade: ActiveUpgradeTimer | null;
  nowMs: number;
  maxArmoryForHq: number;
  currentArmoryLevel: number;
  sectionProgress: SectionProgressItem[];
  globalTotals: SectionAggregateTotals;
  onStartHqUpgrade: () => void;
  onCompleteHqUpgrade: (timer: ActiveUpgradeTimer) => void;
  onEditHqUpgradeTimer: (timer: ActiveUpgradeTimer) => void;
  onCalculateUpgrade: (target: UpgradeCalcTarget) => void;
  onOpenQuickEdit: () => void;
  onOpenCalculadora: () => void;
  onOpenRecrutamento: () => void;
}

export function HqOverviewPanel({
  hqLevel,
  hqMaxLevel,
  language,
  translations,
  nextHqLevelData,
  calcHqLevelData,
  nextHqExtraUnlockNames,
  hqActiveUpgrade,
  nowMs,
  maxArmoryForHq,
  currentArmoryLevel,
  sectionProgress,
  globalTotals,
  onStartHqUpgrade,
  onCompleteHqUpgrade,
  onEditHqUpgradeTimer,
  onCalculateUpgrade,
  onOpenQuickEdit,
  onOpenCalculadora,
  onOpenRecrutamento,
}: HqOverviewPanelProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);

  const hqActiveRemainingSec = hqActiveUpgrade
    ? Math.max(0, Math.ceil((hqActiveUpgrade.endsAt - nowMs) / 1000))
    : 0;
  const hqActivePct = hqActiveUpgrade
    ? getUpgradeProgressPercent(hqActiveUpgrade, nowMs)
    : 0;

  const nextHqCostKeys = nextHqLevelData
    ? getPresentResourceKeys(nextHqLevelData.build_cost)
    : [];

  const nextHqUnlockSummary: string[] = [];
  if (nextHqLevelData?.unlocks) {
    for (const u of nextHqLevelData.unlocks) {
      const unlockLabel = getTrackerUnlockName(u, translations, language);
      nextHqUnlockSummary.push(
        u.quantity > 1 ? `${unlockLabel} ×${u.quantity}` : unlockLabel,
      );
    }
  }
  for (const extraName of nextHqExtraUnlockNames) {
    nextHqUnlockSummary.push(extraName);
  }

  return (
    <section
      aria-label={
        language === 'pt'
          ? 'Visão geral do Quartel-General'
          : 'Headquarters overview'
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Coluna 1: Imagem do QG atual à esquerda + título e barras de progresso direto no fundo */}
        <div className="lg:col-span-5 py-2 sm:py-3 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex sm:flex-col items-center justify-center shrink-0">
              <HqArtwork level={hqLevel} size="current" />
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-none">
                  {language === 'pt' ? 'Quartel-General' : 'Headquarters'}{' '}
                  <span className="font-mono tabular-nums text-blue-700">
                    {hqLevel}
                  </span>
                </h2>
                <button
                  type="button"
                  onClick={() => setInfoOpen(true)}
                  title={`Progresso no QG ${hqLevel} e limites globais`}
                  aria-label={`Ver progresso no QG ${hqLevel} e limites globais`}
                  className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <Info className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setTotalsOpen(true)}
                  title={`Total QG ${hqLevel}: recursos e tempo total`}
                  aria-label={`Ver total do QG ${hqLevel}: recursos e tempo total`}
                  className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Coins className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'pt'
                      ? `Total QG ${hqLevel}`
                      : `HQ ${hqLevel} Total`}
                  </span>
                </button>
              </div>

              {/* Progresso por categoria empilhado */}
              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-600">
                  {language === 'pt' ? 'Progresso' : 'Progress'}
                </div>
                <div className="flex flex-col gap-1.5">
                  {sectionProgress.map((sec) => {
                    const isLocked = sec.unlockedCount === 0;
                    const secLabel = language === 'pt' ? sec.labelPt : sec.labelEn;
                    const barColor = isLocked
                      ? 'bg-slate-300'
                      : sec.pct >= 100
                        ? 'bg-emerald-600'
                        : 'bg-blue-600';

                    return (
                      <div
                        key={sec.key}
                        title={
                          isLocked
                            ? language === 'pt'
                              ? `${secLabel}: nenhum item desbloqueado no QG ${hqLevel}`
                              : `${secLabel}: no items unlocked at HQ ${hqLevel}`
                            : `${secLabel}: ${sec.completedLevels}/${sec.targetLevels} ${language === 'pt' ? 'níveis' : 'levels'} (${sec.pct}%)`
                        }
                        className="w-full flex items-center gap-2.5 py-0.5"
                      >
                        <span
                          className={`text-xs w-[72px] truncate shrink-0 ${
                            isLocked
                              ? 'text-slate-400'
                              : 'font-medium text-slate-700'
                          }`}
                        >
                          {secLabel}
                        </span>
                        <div className="flex-1 max-w-[140px] h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                            style={{ width: isLocked ? '0%' : `${sec.pct}%` }}
                          />
                        </div>
                        <span
                          className={`w-9 text-right font-mono tabular-nums text-xs shrink-0 ${
                            isLocked
                              ? 'text-slate-400'
                              : sec.pct >= 100
                                ? 'font-bold text-emerald-700'
                                : 'font-semibold text-slate-800'
                          }`}
                        >
                          {isLocked ? '—' : `${sec.pct}%`}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna 2: Próximo QG (borda fina, sem fundo preenchido) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {language === 'pt' ? 'Próximo QG' : 'Next HQ'}
              </span>
              <button
                type="button"
                disabled={!calcHqLevelData}
                onClick={() => {
                  if (!calcHqLevelData) return;
                  onCalculateUpgrade({
                    label:
                      language === 'pt' ? 'Quartel-General' : 'Headquarters',
                    level: calcHqLevelData.level,
                    costs: calcHqLevelData.build_cost,
                    afterActiveUpgrade: Boolean(hqActiveUpgrade),
                  });
                }}
                title={
                  calcHqLevelData
                    ? hqActiveUpgrade
                      ? `Calcular recursos para QG ${calcHqLevelData.level} (após melhoria ativa)`
                      : `Calcular recursos para QG ${calcHqLevelData.level}`
                    : `Quartel-General já está no nível máximo (QG ${hqMaxLevel})`
                }
                aria-label={
                  calcHqLevelData
                    ? `Calcular recursos para Quartel-General nível ${calcHqLevelData.level}`
                    : 'Calculadora do Quartel-General desabilitada: nível máximo'
                }
                className="w-9 h-9 rounded-xl bg-amber-50 hover:bg-amber-100 active:scale-[0.96] border border-amber-200/90 hover:border-amber-300 text-amber-700 inline-flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-2xs disabled:opacity-35 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
              >
                <Calculator className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {nextHqLevelData ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <HqArtwork level={nextHqLevelData.level} size="next" />
                    <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                      QG {nextHqLevelData.level}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    {hqActiveUpgrade ? (
                      <div className="rounded-xl bg-blue-50/80 border border-blue-200/90 p-3 space-y-2">
                        <div className="relative h-5 rounded-lg bg-slate-700 overflow-hidden shadow-2xs">
                          <div
                            className="h-full bg-blue-600 transition-all duration-300"
                            style={{ width: `${hqActivePct}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[11px] font-bold text-white drop-shadow-2xs">
                            {hqActivePct}%
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-blue-700">
                            <ArrowUp
                              className="w-3.5 h-3.5 stroke-[2.75]"
                              aria-hidden="true"
                            />
                            <span>QG {hqActiveUpgrade.targetLevel}</span>
                          </span>
                          <span className="text-slate-600 font-medium">
                            conclui em:
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">
                            {formatCountdownSeconds(hqActiveRemainingSec)}
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden divide-y divide-slate-200 text-xs">
                        <div className="grid grid-cols-[auto_1fr] items-center">
                          <div className="px-2.5 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200 whitespace-nowrap">
                            {language === 'pt' ? 'Custo' : 'Cost'}
                          </div>
                          <div className="px-2.5 py-2 flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            {nextHqCostKeys.length > 0 ? (
                              nextHqCostKeys.map((rk) => {
                                const meta = RESOURCE_META[rk];
                                const val = nextHqLevelData.build_cost[rk] ?? 0;
                                return (
                                  <span
                                    key={rk}
                                    title={`${getTrackerResourceLabel(rk, language)}: ${formatNumber(val)}`}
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

                        <div className="grid grid-cols-[auto_1fr] items-center">
                          <div className="px-2.5 py-2 bg-slate-50 font-semibold text-slate-600 border-r border-slate-200 whitespace-nowrap">
                            {language === 'pt' ? 'Duração' : 'Time'}
                          </div>
                          <div
                            title={`${formatNumber(nextHqLevelData.build_time)} ${language === 'pt' ? 'segundos' : 'seconds'}`}
                            className="px-2.5 py-2 font-mono tabular-nums font-semibold text-slate-900"
                          >
                            {formatBuildTimeSeconds(nextHqLevelData.build_time)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {nextHqUnlockSummary.length > 0 && (
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    <strong className="font-semibold text-slate-800">
                      {language === 'pt' ? 'Libera:' : 'Unlocks:'}
                    </strong>{' '}
                    {nextHqUnlockSummary.join(' · ')}
                  </p>
                )}
              </>
            ) : (
              <div className="py-5 text-center space-y-1.5">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-emerald-700">
                  {language === 'pt' ? 'Totalmente atualizado' : 'Fully upgraded'}
                </p>
                <p className="text-xs text-slate-500">
                  {language === 'pt'
                    ? `Quartel-General no nível máximo (QG ${hqMaxLevel}).`
                    : `Headquarters at max level (HQ ${hqMaxLevel}).`}
                </p>
              </div>
            )}
          </div>

          {nextHqLevelData &&
            (hqActiveUpgrade ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEditHqUpgradeTimer(hqActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Wrench
                    className="w-3.5 h-3.5 stroke-[2.25] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Ajustar tempo</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteHqUpgrade(hqActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Check
                    className="w-4 h-4 stroke-[2.75] shrink-0"
                    aria-hidden="true"
                  />
                  <span>Concluir agora</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartHqUpgrade}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
              >
                <ArrowUp
                  className="w-4 h-4 stroke-[2.5] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {language === 'pt'
                    ? `Iniciar atualização para QG ${nextHqLevelData.level}`
                    : `Start upgrade to HQ ${nextHqLevelData.level}`}
                </span>
              </button>
            ))}
        </div>

        {/* Coluna 3: Atualização e Ferramentas (borda fina, sem fundo preenchido) */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col gap-3">
          <div className="text-xs font-semibold text-slate-600">
            {language === 'pt' ? 'Atualização e Ferramentas' : 'Updates & Tools'}
          </div>

          <div className="flex flex-col gap-2 flex-1">
            <button
              type="button"
              onClick={onOpenQuickEdit}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{language === 'pt' ? 'Editar' : 'Edit'}</span>
            </button>

            <div className="border-t border-slate-200/90 my-1" />

            <button
              type="button"
              onClick={onOpenCalculadora}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Calculator
                className="w-3.5 h-3.5 text-amber-700 shrink-0"
                aria-hidden="true"
              />
              <span>
                {language === 'pt'
                  ? 'Calculadora de Recursos'
                  : 'Resource Calculator'}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenRecrutamento}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Users
                className="w-3.5 h-3.5 text-sky-700 shrink-0"
                aria-hidden="true"
              />
              <span>{language === 'pt' ? 'Recrutamento' : 'Recruitment'}</span>
            </button>
          </div>
        </div>
      </div>

      <HqSummaryModal
        open={infoOpen}
        hqLevel={hqLevel}
        maxArmoryForHq={maxArmoryForHq}
        currentArmoryLevel={currentArmoryLevel}
        globalTotals={globalTotals}
        onClose={() => setInfoOpen(false)}
      />

      <HqTotalsModal
        open={totalsOpen}
        hqLevel={hqLevel}
        globalTotals={globalTotals}
        onClose={() => setTotalsOpen(false)}
      />
    </section>
  );
}
