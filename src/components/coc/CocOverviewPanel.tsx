import { useState } from 'react';
import {
  ArrowUp,
  Check,
  ChevronRight,
  Coins,
  Info,
  Pencil,
  Shield,
  Ticket,
  Wrench,
} from 'lucide-react';
import type {
  CocActiveUpgrade,
  CocCatalogItem,
  CocGoldPassBoosts,
  CocLanguage,
  CocLevelEntry,
  CocSectionProgressItem,
  CocSectionTotals,
  CocTabKey,
  CocVillageKey,
} from '../../types/coc';
import {
  COC_CRAFTING_STATION_ID,
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getCocItemLabel,
  getCocUpgradeProgressPercent,
  getPresentCocResourceKeys,
} from '../../utils/cocData';
import { CocResourceIcon } from './CocResourceIcons';
import { CocOverviewModals } from './overview/CocOverviewModals';
import {
  formatProgressBarPct,
  getCocHallImageSrc,
} from './overview/overviewHelpers';

function CocHallArtwork({
  village,
  level,
  hallTitle,
  shortLabel,
  size,
}: {
  village: CocVillageKey;
  level: number;
  hallTitle: string;
  shortLabel: string;
  size: 'current' | 'next';
}) {
  const src = getCocHallImageSrc(village, level);
  const boxClass =
    size === 'current' ? 'w-24 h-24 sm:w-28 sm:h-28' : 'w-20 h-20';
  const iconClass = size === 'current' ? 'w-10 h-10' : 'w-8 h-8';

  if (src) {
    return (
      <div className={`${boxClass} flex items-center justify-center shrink-0`}>
        <img
          src={src}
          alt={`${hallTitle} nível ${level}`}
          className="w-full h-full object-contain drop-shadow-sm select-none"
        />
      </div>
    );
  }

  return (
    <div
      className={`${boxClass} rounded-2xl bg-slate-50/60 border border-dashed border-slate-300 flex flex-col items-center justify-center gap-1 text-slate-400 shrink-0`}
      title={`Imagem de ${hallTitle} ${level} ainda não adicionada`}
    >
      <Shield className={iconClass} aria-hidden="true" />
      <span className="font-mono tabular-nums text-[11px] font-bold text-slate-500">
        {shortLabel} {level}
      </span>
    </div>
  );
}

interface CocOverviewPanelProps {
  village: CocVillageKey;
  language: CocLanguage;
  playerTag: string;
  hallLevel: number;
  hallMaxLevel: number;
  nextHallLevelData: CocLevelEntry | null;
  villageCatalog: CocCatalogItem[];
  hallActiveUpgrade: CocActiveUpgrade | null;
  nowMs: number;
  sectionProgress: CocSectionProgressItem[];
  globalTotals: CocSectionTotals;
  wallCompletedLevels: number;
  wallTargetLevels: number;
  wallRemainingUpgrades: number;
  wallRemainingCost: Partial<Record<keyof typeof COC_RESOURCE_META, number>>;
  boosts: CocGoldPassBoosts;
  onStartHallUpgrade: () => void;
  onCompleteHallUpgrade: (timer: CocActiveUpgrade) => void;
  onEditHallUpgradeTimer: (timer: CocActiveUpgrade) => void;
  onOpenQuickEdit: () => void;
  onOpenPassBoosts: () => void;
  onSelectTab?: (tab: CocTabKey) => void;
}

export function CocOverviewPanel({
  village,
  language,
  playerTag,
  hallLevel,
  hallMaxLevel,
  nextHallLevelData,
  villageCatalog,
  hallActiveUpgrade,
  nowMs,
  sectionProgress,
  globalTotals,
  wallCompletedLevels,
  wallTargetLevels,
  wallRemainingUpgrades,
  wallRemainingCost,
  boosts,
  onStartHallUpgrade,
  onCompleteHallUpgrade,
  onEditHallUpgradeTimer,
  onOpenQuickEdit,
  onOpenPassBoosts,
  onSelectTab,
}: CocOverviewPanelProps) {
  const [infoOpen, setInfoOpen] = useState(false);
  const [totalsOpen, setTotalsOpen] = useState(false);
  const [structuresOpen, setStructuresOpen] = useState(false);

  const isHome = village === 'home';
  const hallTitle =
    language === 'pt'
      ? isHome
        ? 'Centro da Vila'
        : 'Casa do Construtor'
      : isHome
        ? 'Town Hall'
        : 'Builder Hall';
  const hallShort =
    language === 'pt' ? (isHome ? 'CV' : 'CC') : isHome ? 'TH' : 'BH';

  const visibleProgress = sectionProgress.filter((sec) => sec.unlockedCount > 0);
  const structuresProgress =
    sectionProgress.find((sec) => sec.key === 'structures') ?? null;

  const hallActiveRemainingSec = hallActiveUpgrade
    ? Math.max(0, Math.ceil((hallActiveUpgrade.endsAt - nowMs) / 1000))
    : 0;
  const hallActivePct = hallActiveUpgrade
    ? getCocUpgradeProgressPercent(hallActiveUpgrade, nowMs)
    : 0;

  // Soma custos totais (estruturas/lab/heróis + muros)
  const combinedResources = { ...globalTotals.resourceTotals };
  for (const rk of getPresentCocResourceKeys(wallRemainingCost)) {
    combinedResources[rk] =
      (combinedResources[rk] ?? 0) + (wallRemainingCost[rk] ?? 0);
  }
  const combinedResourceKeys = getPresentCocResourceKeys(combinedResources);
  const totalRemainingUpgrades =
    globalTotals.totalRemainingUpgrades + wallRemainingUpgrades;
  const totalRemainingSeconds =
    globalTotals.totalBuildTimeSeconds + globalTotals.activeRemainingSeconds;

  const totalCompletedLevels =
    globalTotals.totalCompletedLevels + wallCompletedLevels;
  const totalTargetLevels = globalTotals.totalTargetLevels + wallTargetLevels;
  const overallPct =
    totalTargetLevels > 0
      ? Math.round((totalCompletedLevels / totalTargetLevels) * 100)
      : 0;

  const nextHallCostKeys = nextHallLevelData
    ? getPresentCocResourceKeys(nextHallLevelData.cost)
    : [];

  const catalogById = new Map(villageCatalog.map((i) => [i.id, i]));
  const nextHallUnlocks: string[] = [];
  if (nextHallLevelData?.unlocks) {
    for (const u of nextHallLevelData.unlocks) {
      if (
        isHome &&
        nextHallLevelData.level === 19 &&
        u.id === COC_CRAFTING_STATION_ID
      ) {
        continue;
      }
      const found = catalogById.get(u.id);
      const label = found ? getCocItemLabel(found, language) : u.nameEn;
      nextHallUnlocks.push(u.quantity > 1 ? `${label} ×${u.quantity}` : label);
    }
  }
  if (isHome && nextHallLevelData?.level === 17) {
    const craftingStation = catalogById.get(COC_CRAFTING_STATION_ID);
    if (craftingStation) {
      const label = getCocItemLabel(craftingStation, language);
      if (!nextHallUnlocks.includes(label)) {
        nextHallUnlocks.push(label);
      }
    }
  }

  return (
    <section aria-label={`Visão geral de ${hallTitle}`}>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-6 items-stretch">
        {/* Coluna 1: Imagem de CV/CC atual à esquerda + título e barras de progresso direto no fundo */}
        <div className="lg:col-span-5 py-2 sm:py-3 flex flex-col justify-center">
          <div className="flex flex-col sm:flex-row sm:items-center gap-4">
            <div className="flex sm:flex-col items-center justify-center shrink-0">
              <CocHallArtwork
                village={village}
                level={hallLevel}
                hallTitle={hallTitle}
                shortLabel={hallShort}
                size="current"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-none">
                    {hallTitle}{' '}
                    <span className="font-mono tabular-nums text-blue-700">
                      {hallLevel}
                    </span>
                  </h2>
                  <button
                    type="button"
                    onClick={() => setInfoOpen(true)}
                    title={`Resumo do ${hallShort} ${hallLevel}`}
                    aria-label={`Ver resumo do ${hallShort} ${hallLevel}`}
                    className="h-8 w-8 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center justify-center transition-colors cursor-pointer shrink-0"
                  >
                    <Info className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setTotalsOpen(true)}
                    title={`Total ${hallShort} ${hallLevel}: recursos e tempo restante`}
                    aria-label={`Ver total do ${hallShort} ${hallLevel}`}
                    className="h-8 px-2.5 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 hover:bg-blue-50 inline-flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <Coins className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>
                      Total {hallShort} {hallLevel}
                    </span>
                  </button>
                </div>
                {playerTag && (
                  <p className="text-xs font-mono tabular-nums text-slate-500 mt-1">
                    {playerTag}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-600">
                  {language === 'pt' ? 'Progresso' : 'Progress'}
                </div>
                <div className="flex flex-col gap-1">
                  {visibleProgress.map((sec) => {
                    const label = language === 'pt' ? sec.labelPt : sec.labelEn;
                    const pctText = formatProgressBarPct(
                      sec.pct,
                      sec.isDecimalPct,
                      language,
                    );
                    const barColor =
                      sec.pct >= 100 ? 'bg-emerald-600' : 'bg-blue-600';
                    const hasBreakdown =
                      sec.key === 'structures' &&
                      Array.isArray(sec.children) &&
                      sec.children.length > 0;

                    const tooltip = hasBreakdown
                      ? language === 'pt'
                        ? `${label} (${pctText}) — clique para ver Defesas, Exército e Recursos`
                        : `${label} (${pctText}) — click to view Defenses, Army & Resources`
                      : sec.key === 'walls'
                        ? `${label}: ${formatCompactCost(sec.completedCost ?? 0)} / ${formatCompactCost(sec.targetCost ?? 0)} (${pctText})`
                        : `${label}: ${pctText} · ${formatNumber(sec.completedLevels)}/${formatNumber(sec.targetLevels)} ${language === 'pt' ? 'níveis' : 'levels'}`;

                    if (hasBreakdown) {
                      return (
                        <button
                          key={sec.key}
                          type="button"
                          onClick={() => setStructuresOpen(true)}
                          title={tooltip}
                          aria-label={tooltip}
                          className="w-full -mx-2 px-2 py-1 rounded-lg flex items-center gap-2.5 text-left hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-all cursor-pointer group"
                        >
                          <span className="text-xs w-[92px] truncate shrink-0 font-semibold text-slate-800 inline-flex items-center gap-0.5">
                            <span className="truncate">{label}</span>
                            <ChevronRight
                              className="w-3.5 h-3.5 text-slate-400 group-hover:text-blue-600 transition-colors shrink-0"
                              aria-hidden="true"
                            />
                          </span>
                          <div className="flex-1 max-w-[140px] h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                              style={{ width: `${Math.min(100, sec.pct)}%` }}
                            />
                          </div>
                          <span
                            className={`w-12 text-right font-mono tabular-nums text-xs shrink-0 ${
                              sec.pct >= 100
                                ? 'font-bold text-emerald-700'
                                : 'font-semibold text-slate-800'
                            }`}
                          >
                            {pctText}
                          </span>
                        </button>
                      );
                    }

                    return (
                      <div
                        key={sec.key}
                        title={tooltip}
                        className="w-full flex items-center gap-2.5 py-0.5"
                      >
                        <span className="text-xs w-[92px] truncate shrink-0 font-medium text-slate-700">
                          {label}
                        </span>
                        <div className="flex-1 max-w-[140px] h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-200 ${barColor}`}
                            style={{ width: `${Math.min(100, sec.pct)}%` }}
                          />
                        </div>
                        <span
                          className={`w-12 text-right font-mono tabular-nums text-xs shrink-0 ${
                            sec.pct >= 100
                              ? 'font-bold text-emerald-700'
                              : 'font-semibold text-slate-800'
                          }`}
                        >
                          {pctText}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna 2: Próximo CV / CC (borda fina, sem fundo preenchido) */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col justify-between gap-3.5">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-600">
                {language === 'pt'
                  ? isHome
                    ? 'Próximo CV'
                    : 'Próxima CC'
                  : isHome
                    ? 'Next TH'
                    : 'Next BH'}
              </span>
            </div>

            {nextHallLevelData ? (
              <>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col items-center gap-1 shrink-0">
                    <CocHallArtwork
                      village={village}
                      level={nextHallLevelData.level}
                      hallTitle={hallTitle}
                      shortLabel={hallShort}
                      size="next"
                    />
                    <span className="font-mono tabular-nums text-xs font-bold text-slate-900">
                      {hallShort} {nextHallLevelData.level}
                    </span>
                  </div>

                  <div className="flex-1 min-w-0">
                    {hallActiveUpgrade ? (
                      <div className="rounded-xl bg-blue-50/80 border border-blue-200/90 p-3 space-y-2">
                        <div className="relative h-5 rounded-lg bg-slate-700 overflow-hidden shadow-2xs">
                          <div
                            className="h-full bg-blue-600 transition-all duration-300"
                            style={{ width: `${hallActivePct}%` }}
                          />
                          <span className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[11px] font-bold text-white drop-shadow-2xs">
                            {hallActivePct}%
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-blue-700">
                            <ArrowUp
                              className="w-3.5 h-3.5 stroke-[2.75]"
                              aria-hidden="true"
                            />
                            <span>
                              {hallShort} {hallActiveUpgrade.targetLevel}
                            </span>
                          </span>
                          <span className="text-slate-600 font-medium">
                            {language === 'pt' ? 'conclui em:' : 'finishes in:'}
                          </span>
                          <span className="font-mono tabular-nums font-bold text-slate-900">
                            {formatCountdownSeconds(hallActiveRemainingSec)}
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
                            {nextHallCostKeys.length > 0 ? (
                              nextHallCostKeys.map((rk) => {
                                const meta = COC_RESOURCE_META[rk];
                                const val = nextHallLevelData.cost[rk] ?? 0;
                                return (
                                  <span
                                    key={rk}
                                    title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
                                    className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${meta.textClass}`}
                                  >
                                    <CocResourceIcon
                                      resource={rk}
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
                            {language === 'pt' ? 'Duração' : 'Duration'}
                          </div>
                          <div
                            title={`${formatNumber(nextHallLevelData.timeSeconds)} segundos`}
                            className="px-2.5 py-2 font-mono tabular-nums font-semibold text-slate-900"
                          >
                            {formatBuildTimeSeconds(
                              nextHallLevelData.timeSeconds,
                            )}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {nextHallUnlocks.length > 0 && (
                  <p className="text-[11px] text-slate-600 leading-relaxed">
                    <strong className="font-semibold text-slate-800">
                      {language === 'pt' ? 'Libera:' : 'Unlocks:'}
                    </strong>{' '}
                    {nextHallUnlocks.join(' · ')}
                  </p>
                )}
              </>
            ) : (
              <div className="py-5 text-center space-y-1.5">
                <div className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-emerald-50 text-emerald-600">
                  <Check className="w-5 h-5 stroke-[2.5]" aria-hidden="true" />
                </div>
                <p className="text-sm font-semibold text-emerald-700">
                  {language === 'pt' ? 'Totalmente atualizado' : 'Fully maxed'}
                </p>
                <p className="text-xs text-slate-500">
                  {hallTitle} no nível máximo ({hallShort} {hallMaxLevel}).
                </p>
              </div>
            )}
          </div>

          {nextHallLevelData &&
            (hallActiveUpgrade ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onEditHallUpgradeTimer(hallActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Wrench
                    className="w-3.5 h-3.5 stroke-[2.25] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{language === 'pt' ? 'Ajustar tempo' : 'Edit timer'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => onCompleteHallUpgrade(hallActiveUpgrade)}
                  className="min-h-[40px] px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
                >
                  <Check
                    className="w-4 h-4 stroke-[2.75] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{language === 'pt' ? 'Concluir agora' : 'Complete'}</span>
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={onStartHallUpgrade}
                className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.99] text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-all cursor-pointer shadow-2xs"
              >
                <ArrowUp
                  className="w-4 h-4 stroke-[2.5] shrink-0"
                  aria-hidden="true"
                />
                <span>
                  {language === 'pt'
                    ? `Iniciar atualização para ${hallShort} ${nextHallLevelData.level}`
                    : `Start upgrade to ${hallShort} ${nextHallLevelData.level}`}
                </span>
              </button>
            ))}
        </div>

        {/* Coluna 3: Atualização e Ferramentas (borda fina, sem fundo preenchido) */}
        <div className="lg:col-span-3 rounded-2xl border border-slate-200 p-4 sm:p-5 flex flex-col gap-3">
          <div className="text-xs font-semibold text-slate-600">
            {language === 'pt'
              ? 'Atualização e Ferramentas'
              : 'Updates & Tools'}
          </div>

          <div className="flex flex-col gap-2 flex-1">
            <button
              type="button"
              onClick={onOpenQuickEdit}
              className="w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400 active:scale-[0.99] transition-all cursor-pointer shadow-2xs"
            >
              <Pencil className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{language === 'pt' ? 'Editar' : 'Edit Levels'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenPassBoosts}
              className={`w-full min-h-[40px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 whitespace-nowrap border active:scale-[0.99] transition-all cursor-pointer shadow-2xs ${
                boosts.builderBoostPct > 0 || boosts.researchBoostPct > 0
                  ? 'border-amber-300 bg-amber-50/90 text-amber-900 hover:bg-amber-100/80 hover:border-amber-400'
                  : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-100 hover:border-slate-400'
              }`}
            >
              <Ticket
                className={`w-4 h-4 shrink-0 ${
                  boosts.builderBoostPct > 0 || boosts.researchBoostPct > 0
                    ? 'text-amber-600'
                    : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <span>
                {language === 'pt' ? 'Passe Dourado' : 'Gold Pass'}
              </span>
            </button>

            {(boosts.builderBoostPct > 0 || boosts.researchBoostPct > 0) && (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 px-3 py-2 text-[11px] text-amber-900/90 space-y-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-amber-800/80">
                    {language === 'pt' ? 'Construtor' : 'Builder'}
                  </span>
                  <span className="font-mono tabular-nums font-bold">
                    {boosts.builderBoostPct > 0
                      ? `-${boosts.builderBoostPct}%`
                      : '0%'}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-amber-800/80">
                    {language === 'pt' ? 'Pesquisa' : 'Research'}
                  </span>
                  <span className="font-mono tabular-nums font-bold">
                    {boosts.researchBoostPct > 0
                      ? `-${boosts.researchBoostPct}%`
                      : '0%'}
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <CocOverviewModals
        language={language}
        hallShort={hallShort}
        hallLevel={hallLevel}
        infoOpen={infoOpen}
        totalsOpen={totalsOpen}
        structuresOpen={structuresOpen}
        overallPct={overallPct}
        totalCompletedLevels={totalCompletedLevels}
        totalTargetLevels={totalTargetLevels}
        capBlockedCount={globalTotals.capBlockedCount}
        totalRemainingUpgrades={totalRemainingUpgrades}
        combinedResources={combinedResources}
        combinedResourceKeys={combinedResourceKeys}
        totalRemainingSeconds={totalRemainingSeconds}
        structuresProgress={structuresProgress}
        onCloseInfo={() => setInfoOpen(false)}
        onCloseTotals={() => setTotalsOpen(false)}
        onCloseStructures={() => setStructuresOpen(false)}
        onCloseAll={() => {
          setInfoOpen(false);
          setTotalsOpen(false);
          setStructuresOpen(false);
        }}
        onSelectTab={onSelectTab}
      />
    </section>
  );
}
