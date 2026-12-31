import { Fragment, useEffect, useState } from 'react';
import {
  ArrowUp,
  Bomb,
  Check,
  Crosshair,
  Crown,
  FlaskConical,
  Hammer,
  Merge,
  PawPrint,
  Shield,
  Sparkles,
  Swords,
  Warehouse,
  Wrench,
  X,
  Zap,
} from 'lucide-react';
import type {
  CocActiveUpgrade,
  CocCatalogItem,
  CocCostMap,
  CocGearUpKey,
  CocInstancePlan,
  CocItemGroupPlan,
  CocLanguage,
  CocLevelEntry,
} from '../../types/coc';
import {
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getCocItemLabel,
  getCocUpgradeProgressPercent,
  getPresentCocResourceKeys,
} from '../../utils/cocData';
import {
  getCocEntityImageSrc,
  getCocGearUpImageSrc,
} from './cocBuildingImages';
import { CocCraftedDefensesTable } from './CocCraftedDefensesTable';
import { CocResourceIcon } from './CocResourceIcons';

const HOME_GEAR_UP_KEY_BY_ID: Record<number, CocGearUpKey> = {
  1000008: 'cannon',
  1000009: 'archer_tower',
  1000013: 'mortar',
};

function getInstanceGearUpKey(
  item: CocCatalogItem,
  instanceIndex: number,
  gearUps?: Partial<Record<CocGearUpKey, boolean>>,
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>,
): CocGearUpKey | null {
  if (item.village !== 'home') return null;
  const key = HOME_GEAR_UP_KEY_BY_ID[item.id];
  if (!key) return null;
  if (!gearUps?.[key]) return null;
  if (gearUpInstances?.[key] !== instanceIndex) return null;
  return key;
}

function resolveCocInstanceImage(
  item: CocCatalogItem,
  level: number,
  instanceIndex: number,
  gearUps?: Partial<Record<CocGearUpKey, boolean>>,
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>,
): { src: string | null; gearedUp: boolean } {
  const gearUpKey = getInstanceGearUpKey(
    item,
    instanceIndex,
    gearUps,
    gearUpInstances,
  );
  if (gearUpKey) {
    const gearUpSrc = getCocGearUpImageSrc(gearUpKey, level, {
      allowFallback: false,
    });
    return {
      src: gearUpSrc ?? getCocEntityImageSrc(item.id, level),
      gearedUp: true,
    };
  }
  return { src: getCocEntityImageSrc(item.id, level), gearedUp: false };
}

function isMergeDefense(item: CocCatalogItem): boolean {
  return Boolean(item.mergeConsumes && item.mergeConsumes.length > 0);
}

function getGroupDisplayLevel(group: CocItemGroupPlan): number {
  let maxLv = 0;
  for (const inst of group.instances) {
    if (inst.currentLevel > maxLv) {
      maxLv = inst.currentLevel;
    }
  }
  return maxLv > 0 ? maxLv : Math.max(1, group.item.minLevel);
}

function mergeResourceTotals(a: CocCostMap, b?: CocCostMap): CocCostMap {
  if (!b) return a;
  const out: CocCostMap = { ...a };
  for (const rk of getPresentCocResourceKeys(b)) {
    out[rk] = (out[rk] ?? 0) + (b[rk] ?? 0);
  }
  return out;
}

function SuperchargeBolts({
  total,
  completed,
  activeTarget,
  size = 'sm',
}: {
  total: number;
  completed: number;
  activeTarget?: number | null;
  size?: 'xs' | 'sm';
}) {
  const iconClass = size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5';
  return (
    <span className="inline-flex items-center gap-0.5" aria-hidden="true">
      {Array.from({ length: total }, (_, idx) => {
        const isDone = idx < completed;
        const isActive = activeTarget != null && idx === activeTarget - 1;
        return (
          <Zap
            key={idx}
            className={`${iconClass} ${
              isDone
                ? 'text-sky-500 fill-sky-400'
                : isActive
                  ? 'text-blue-600 fill-blue-300 animate-pulse'
                  : 'text-slate-300 fill-slate-100'
            }`}
          />
        );
      })}
    </span>
  );
}

interface CocTableProps {
  sectionHeaderLabel: string;
  groups: CocItemGroupPlan[];
  superchargeByParentId?: Map<number, CocItemGroupPlan>;
  layoutMode?: 'default' | 'crafted';
  language: CocLanguage;
  hallShort: string;
  hallLevel: number;
  nowMs: number;
  gearUps?: Partial<Record<CocGearUpKey, boolean>>;
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: CocActiveUpgrade) => void;
  onEditUpgradeTimer: (timer: CocActiveUpgrade, label: string) => void;
}

function CocItemIcon({
  item,
  className = 'w-5 h-5',
}: {
  item: CocCatalogItem;
  className?: string;
}) {
  switch (item.category) {
    case 'heroes':
      return <Crown className={className} aria-hidden="true" />;
    case 'pets':
      return <PawPrint className={className} aria-hidden="true" />;
    case 'equipment':
      return <Sparkles className={className} aria-hidden="true" />;
    case 'traps':
      return <Bomb className={className} aria-hidden="true" />;
    case 'guardians':
      return <Shield className={className} aria-hidden="true" />;
    case 'supercharge':
      return <Zap className={className} aria-hidden="true" />;
    case 'crafted':
      return <Hammer className={className} aria-hidden="true" />;
    case 'spells':
      return <FlaskConical className={className} aria-hidden="true" />;
    case 'troops':
      return <Swords className={className} aria-hidden="true" />;
    case 'helpers':
      return <Wrench className={className} aria-hidden="true" />;
    default:
      if (item.section === 'defenses') {
        return <Crosshair className={className} aria-hidden="true" />;
      }
      if (item.section === 'army') {
        return <Swords className={className} aria-hidden="true" />;
      }
      if (item.section === 'resources') {
        return <Warehouse className={className} aria-hidden="true" />;
      }
      return <Hammer className={className} aria-hidden="true" />;
  }
}

function InlineCocCostList({
  costs,
  language,
  size = 'sm',
  forceColorClass,
}: {
  costs: CocCostMap;
  language: CocLanguage;
  size?: 'xs' | 'sm';
  forceColorClass?: string;
}) {
  const keys = getPresentCocResourceKeys(costs);
  if (keys.length === 0) {
    return (
      <span className={`font-mono ${forceColorClass ?? 'text-slate-500'}`}>
        0
      </span>
    );
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-x-2.5 gap-y-0.5">
      {keys.map((rk) => {
        const meta = COC_RESOURCE_META[rk];
        const val = costs[rk] ?? 0;
        return (
          <span
            key={rk}
            title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
            className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${
              size === 'xs' ? 'text-xs' : 'text-[13px]'
            } ${forceColorClass ?? meta.textClass}`}
          >
            <CocResourceIcon
              resource={rk}
              className={
                size === 'xs' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'
              }
            />
            <span>{formatCompactCost(val)}</span>
          </span>
        );
      })}
    </span>
  );
}

function getCapReqNumber(item: CocCatalogItem, lv: CocLevelEntry): number | undefined {
  return (
    item.parentRequiredLevel ??
    lv.requiredLab ??
    lv.requiredHeroHall ??
    lv.requiredPetHouse ??
    lv.requiredBlacksmith
  );
}

function UpgradeStepRow({
  item,
  lv,
  language,
  blocked,
}: {
  item: CocCatalogItem;
  lv: CocLevelEntry;
  language: CocLanguage;
  blocked: boolean;
}) {
  const reqCap = getCapReqNumber(item, lv);
  const capLabel =
    language === 'pt' ? item.capBuildingLabelPt : item.capBuildingLabelEn;

  return (
    <div
      className={
        blocked
          ? 'flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-rose-50 border border-rose-200/90 text-xs text-rose-700'
          : 'flex items-center justify-between gap-2 py-0.5 px-1 text-xs'
      }
    >
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span
          className={`whitespace-nowrap font-mono tabular-nums ${
            blocked ? 'text-rose-700 font-semibold' : 'text-slate-600 font-medium'
          }`}
        >
          {item.category === 'supercharge'
            ? `SC ${lv.level}:`
            : `${language === 'pt' ? 'Nv' : 'Lv'} ${lv.level}:`}
        </span>
        <InlineCocCostList
          costs={lv.cost}
          language={language}
          size="xs"
          forceColorClass={blocked ? 'text-rose-700' : undefined}
        />
        {blocked && reqCap !== undefined && capLabel && (
          <span className="font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap">
            {capLabel} {reqCap}
          </span>
        )}
      </div>

      {item.category !== 'equipment' && (
        <span
          className={`font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${
            blocked ? 'text-rose-700' : 'text-slate-700'
          }`}
        >
          {lv.timeSeconds > 0
            ? formatBuildTimeSeconds(lv.timeSeconds)
            : language === 'pt'
              ? 'Instantâneo'
              : 'Instant'}
        </span>
      )}
    </div>
  );
}

function InstanceUpgradesCell({
  group,
  instance,
  scGroup,
  scInstance,
  language,
  hallShort,
  nowMs,
  onOpenAllLevels,
}: {
  group: CocItemGroupPlan;
  instance: CocInstancePlan;
  scGroup?: CocItemGroupPlan;
  scInstance?: CocInstancePlan;
  language: CocLanguage;
  hallShort: string;
  nowMs: number;
  onOpenAllLevels: (group: CocItemGroupPlan, instance: CocInstancePlan) => void;
}) {
  const activeTimer = instance.activeUpgrade;
  const scActiveTimer = scInstance?.activeUpgrade ?? null;
  const scRemainingLevels = scInstance?.remainingLevels ?? [];
  const hasScContent = Boolean(scActiveTimer) || scRemainingLevels.length > 0;

  if (!activeTimer && instance.remainingCount === 0 && !hasScContent) {
    const maxedText =
      instance.currentLevel >= group.item.maxLevel
        ? language === 'pt'
          ? 'Totalmente atualizado'
          : 'Fully maxed'
        : language === 'pt'
          ? `Totalmente aprimorado para este nível de ${hallShort}`
          : `Maxed for current ${hallShort}`;
    return (
      <div className="py-2 px-3 text-center text-xs sm:text-sm font-semibold text-emerald-700">
        {maxedText}
      </div>
    );
  }

  const pct = activeTimer ? getCocUpgradeProgressPercent(activeTimer, nowMs) : 0;
  const scPct = scActiveTimer
    ? getCocUpgradeProgressPercent(scActiveTimer, nowMs)
    : 0;
  // Quando há muitos níveis restantes (ex.: Herói com 40 níveis), exibe os próximos 8 níveis + resumo total completo
  const MAX_VISIBLE_STEPS = 8;
  const visibleLevels = instance.remainingLevels.slice(0, MAX_VISIBLE_STEPS);
  const hiddenCount = Math.max(0, instance.remainingLevels.length - MAX_VISIBLE_STEPS);
  const scLockedByParent =
    scGroup &&
    scGroup.item.parentRequiredLevel !== undefined &&
    instance.currentLevel < scGroup.item.parentRequiredLevel;

  return (
    <div className="space-y-2.5">
      {activeTimer && (
        <div className="rounded-xl bg-blue-50/75 border border-blue-200/90 px-3 py-2 space-y-1.5">
          <div className="relative h-5 rounded-lg bg-slate-700 overflow-hidden shadow-2xs">
            <div
              className="h-full bg-blue-600 transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[11px] font-bold text-white drop-shadow-2xs">
              {pct}%
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs">
            <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-blue-700">
              <ArrowUp className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />
              <span>
                {group.item.category === 'supercharge'
                  ? `SC ${activeTimer.targetLevel}`
                  : `${language === 'pt' ? 'Nv' : 'Lv'} ${activeTimer.targetLevel}`}
              </span>
            </span>
            <span className="text-slate-600 font-medium">
              {language === 'pt' ? 'conclui em:' : 'finishes in:'}
            </span>
            <span className="font-mono tabular-nums font-bold text-slate-900">
              {formatCountdownSeconds(instance.activeRemainingSeconds)}
            </span>
          </div>
        </div>
      )}

      {scActiveTimer && scInstance && (
        <div className="rounded-xl bg-sky-50/85 border border-sky-200/90 px-3 py-2 space-y-1.5">
          <div className="relative h-5 rounded-lg bg-slate-700 overflow-hidden shadow-2xs">
            <div
              className="h-full bg-sky-500 transition-all duration-300"
              style={{ width: `${scPct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center font-mono tabular-nums text-[11px] font-bold text-white drop-shadow-2xs">
              {scPct}%
            </span>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-x-1.5 gap-y-0.5 text-xs">
            <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-sky-700">
              <Zap className="w-3.5 h-3.5 fill-sky-400 text-sky-500" aria-hidden="true" />
              <span>
                {language === 'pt'
                  ? `Supercarga ${scActiveTimer.targetLevel}`
                  : `Supercharge ${scActiveTimer.targetLevel}`}
              </span>
            </span>
            <span className="text-slate-600 font-medium">
              {language === 'pt' ? 'conclui em:' : 'finishes in:'}
            </span>
            <span className="font-mono tabular-nums font-bold text-slate-900">
              {formatCountdownSeconds(scInstance.activeRemainingSeconds)}
            </span>
          </div>
        </div>
      )}

      {instance.remainingCount > 0 && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-x-5 gap-y-1.5">
            {visibleLevels.map((lv) => {
              const blocked = lv.level > instance.upgradableMaxLevel;
              return (
                <UpgradeStepRow
                  key={lv.level}
                  item={group.item}
                  lv={lv}
                  language={language}
                  blocked={blocked}
                />
              );
            })}
          </div>

          {hiddenCount > 0 && (
            <div className="flex justify-center">
              <button
                type="button"
                onClick={() => onOpenAllLevels(group, instance)}
                className="rounded-lg px-2.5 py-1 text-[11px] font-semibold text-blue-700 hover:text-blue-800 bg-blue-50/70 hover:bg-blue-100/80 border border-blue-200/80 transition-colors cursor-pointer"
              >
                {language === 'pt'
                  ? `+ ${hiddenCount} ${
                      hiddenCount === 1
                        ? 'nível seguinte incluído'
                        : 'níveis seguintes incluídos'
                    } no total abaixo`
                  : `+ ${hiddenCount} more ${
                      hiddenCount === 1 ? 'level' : 'levels'
                    } included in total below`}
              </button>
            </div>
          )}

          <div
            title={`Tempo total: ${formatNumber(instance.totalBuildTimeSeconds)} segundos`}
            className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-700"
          >
            <span className="font-semibold font-mono tabular-nums text-slate-800 whitespace-nowrap">
              {instance.remainingCount}{' '}
              {language === 'pt'
                ? instance.remainingCount === 1
                  ? 'Nível'
                  : 'Níveis'
                : instance.remainingCount === 1
                  ? 'Level'
                  : 'Levels'}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              –
            </span>
            <InlineCocCostList
              costs={instance.resourceTotals}
              language={language}
              size="xs"
            />
            {instance.totalBuildTimeSeconds > 0 && (
              <>
                <span className="text-slate-400" aria-hidden="true">
                  –
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                  {formatBuildTimeSeconds(instance.totalBuildTimeSeconds)}
                </span>
              </>
            )}
          </div>
        </>
      )}

      {scRemainingLevels.length > 0 && scInstance && (
        <div
          title={
            scLockedByParent && scGroup?.item.parentRequiredLevel
              ? language === 'pt'
                ? `Supercarga libera no Nv ${scGroup.item.parentRequiredLevel}`
                : `Supercharge unlocks at Lv ${scGroup.item.parentRequiredLevel}`
              : language === 'pt'
                ? 'Níveis de Supercarga'
                : 'Supercharge levels'
          }
          className={`w-full rounded-xl border px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-5 gap-y-1.5 text-xs ${
            scLockedByParent
              ? 'bg-sky-50/45 border-sky-200/70 text-slate-600'
              : 'bg-sky-50/90 border-sky-200 text-slate-800'
          }`}
        >
          {scRemainingLevels.map((slv) => (
            <div
              key={slv.level}
              className="inline-flex items-center gap-2 whitespace-nowrap"
            >
              <span className="inline-flex items-center gap-0.5" aria-label={`Supercarga ${slv.level}`}>
                {Array.from({ length: slv.level }, (_, i) => (
                  <Zap
                    key={i}
                    className={`w-3.5 h-3.5 ${
                      scLockedByParent
                        ? 'text-sky-400 fill-sky-200'
                        : 'text-sky-500 fill-sky-400'
                    }`}
                    aria-hidden="true"
                  />
                ))}
              </span>
              <InlineCocCostList
                costs={slv.cost}
                language={language}
                size="xs"
              />
              {slv.timeSeconds > 0 && (
                <span className="font-mono tabular-nums font-medium text-slate-700">
                  {formatBuildTimeSeconds(slv.timeSeconds)}
                </span>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function InstanceLevelControls({
  group,
  instance,
  scGroup,
  scInstance,
  displayIndex,
  language,
  gearUps,
  gearUpInstances,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
}: {
  group: CocItemGroupPlan;
  instance: CocInstancePlan;
  scGroup?: CocItemGroupPlan;
  scInstance?: CocInstancePlan;
  displayIndex: number;
  language: CocLanguage;
  gearUps?: Partial<Record<CocGearUpKey, boolean>>;
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: CocActiveUpgrade) => void;
  onEditUpgradeTimer: (timer: CocActiveUpgrade, label: string) => void;
}) {
  const activeTimer = instance.activeUpgrade;
  const scActiveTimer = scInstance?.activeUpgrade ?? null;
  const canUpgrade = instance.currentLevel < instance.upgradableMaxLevel;
  const canUpgradeSc =
    Boolean(scGroup && scInstance) &&
    !canUpgrade &&
    !activeTimer &&
    !scActiveTimer &&
    (scInstance?.currentLevel ?? 0) < (scInstance?.upgradableMaxLevel ?? 0);
  const blockedAtCurrentCap =
    !canUpgrade &&
    instance.nextBlockedCapRequired !== null &&
    instance.upgradableMaxLevel < instance.maxAllowedLevel;
  const scMaxed =
    !scInstance ||
    (!scActiveTimer && !canUpgradeSc && scInstance.remainingCount === 0);
  const isMaxedForCap =
    !activeTimer &&
    !canUpgrade &&
    !blockedAtCurrentCap &&
    instance.remainingCount === 0 &&
    scMaxed;

  const itemName = getCocItemLabel(group.item, language);
  const isMerge = isMergeDefense(group.item);
  const needsMerge = isMerge && instance.currentLevel === 0;
  const needsBuild =
    !needsMerge &&
    (group.item.category === 'buildings' || group.item.category === 'traps') &&
    instance.currentLevel === 0;
  const isAmberAction = needsMerge || needsBuild;
  const resolvedImg = resolveCocInstanceImage(
    group.item,
    instance.currentLevel,
    instance.instanceIndex,
    gearUps,
    gearUpInstances,
  );
  const timerLabel =
    group.instanceCount > 1 ? `${itemName} #${displayIndex + 1}` : itemName;
  const scTimerLabel = scActiveTimer
    ? `${timerLabel} · SC ${scActiveTimer.targetLevel}`
    : timerLabel;
  const capLabel =
    language === 'pt'
      ? group.item.capBuildingLabelPt
      : group.item.capBuildingLabelEn;

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between sm:justify-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          {group.instanceCount > 1 && (
            <span className="font-mono tabular-nums text-xs font-medium text-slate-500 w-6 shrink-0">
              #{displayIndex + 1}
            </span>
          )}
          <div className="flex flex-col items-center shrink-0">
            {resolvedImg.src ? (
              <img
                src={resolvedImg.src}
                alt={
                  resolvedImg.gearedUp
                    ? `${timerLabel} (Gear-Up)`
                    : timerLabel
                }
                title={resolvedImg.gearedUp ? 'Gear-Up' : undefined}
                draggable={false}
                className="w-9 h-9 object-contain shrink-0 select-none drop-shadow-2xs"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-600 shrink-0">
                <CocItemIcon item={group.item} className="w-4 h-4" />
              </div>
            )}
            {resolvedImg.gearedUp && (
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wide text-amber-700 leading-none">
                <Wrench className="w-2.5 h-2.5" aria-hidden="true" />
                Gear-Up
              </span>
            )}
            {isMerge && instance.currentLevel >= 1 && (
              <span className="mt-0.5 inline-flex items-center gap-0.5 text-[9px] font-bold uppercase tracking-wide text-indigo-700 leading-none">
                <Merge className="w-2.5 h-2.5" aria-hidden="true" />
                {language === 'pt' ? 'Fusão' : 'Merged'}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="min-w-[46px] flex flex-col items-center">
            <span
              aria-label={`${timerLabel}: ${instance.currentLevel} de ${instance.maxAllowedLevel}`}
              className="text-center font-mono tabular-nums text-sm font-bold text-slate-900 leading-tight"
            >
              {instance.currentLevel}/{instance.maxAllowedLevel}
            </span>
            {scInstance && scInstance.maxAllowedLevel > 0 && (
              <div
                className="mt-0.5"
                title={`${language === 'pt' ? 'Supercarga' : 'Supercharge'}: ${scInstance.currentLevel}/${scInstance.maxAllowedLevel}`}
              >
                <SuperchargeBolts
                  total={scInstance.maxAllowedLevel}
                  completed={scInstance.currentLevel}
                  activeTarget={scActiveTimer?.targetLevel ?? null}
                  size="sm"
                />
              </div>
            )}
          </div>

          {activeTimer ? (
            <>
              <button
                type="button"
                onClick={() => onEditUpgradeTimer(activeTimer, timerLabel)}
                title={`Ajustar tempo de ${timerLabel}`}
                aria-label={`Ajustar tempo de ${timerLabel}`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-amber-600/25 shadow-2xs transition-all cursor-pointer"
              >
                <Wrench className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onCompleteUpgrade(activeTimer)}
                title={`Concluir melhoria agora (Nv ${activeTimer.targetLevel})`}
                aria-label={`Concluir melhoria de ${timerLabel}`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-emerald-700/25 shadow-2xs transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              </button>
            </>
          ) : scActiveTimer ? (
            <>
              <button
                type="button"
                onClick={() => onEditUpgradeTimer(scActiveTimer, scTimerLabel)}
                title={`Ajustar tempo de ${scTimerLabel}`}
                aria-label={`Ajustar tempo de ${scTimerLabel}`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-amber-600/25 shadow-2xs transition-all cursor-pointer"
              >
                <Wrench className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onCompleteUpgrade(scActiveTimer)}
                title={`Concluir Supercarga ${scActiveTimer.targetLevel}`}
                aria-label={`Concluir Supercarga de ${timerLabel}`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-emerald-700/25 shadow-2xs transition-all cursor-pointer"
              >
                <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              </button>
            </>
          ) : isMaxedForCap ? (
            <span className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center text-emerald-600">
              <Check className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
            </span>
          ) : canUpgradeSc && scGroup && scInstance ? (
            <button
              type="button"
              onClick={() => onStartUpgrade(scGroup.item.id, scInstance.instanceIndex)}
              title={
                language === 'pt'
                  ? `Iniciar Supercarga ${scInstance.currentLevel + 1}`
                  : `Start Supercharge ${scInstance.currentLevel + 1}`
              }
              aria-label={
                language === 'pt'
                  ? `Supercarregar ${timerLabel}`
                  : `Supercharge ${timerLabel}`
              }
              className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-sky-500 hover:bg-sky-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-sky-600/25 shadow-2xs transition-all cursor-pointer"
            >
              <Zap className="w-4 h-4 fill-white stroke-[2.25]" aria-hidden="true" />
            </button>
          ) : (
            <button
              type="button"
              disabled={!canUpgrade}
              onClick={() => onStartUpgrade(group.item.id, instance.instanceIndex)}
              title={
                canUpgrade
                  ? needsMerge
                    ? language === 'pt'
                      ? 'Fundir para construir (Nv 1)'
                      : 'Merge to build (Lv 1)'
                    : needsBuild
                      ? language === 'pt'
                        ? 'Construir (Nv 1)'
                        : 'Build (Lv 1)'
                      : `Iniciar melhoria para nível ${instance.currentLevel + 1}`
                  : blockedAtCurrentCap && capLabel
                    ? `Requer ${capLabel} Nv ${instance.nextBlockedCapRequired}`
                    : `Limite atual: ${instance.maxAllowedLevel}`
              }
              aria-label={
                needsMerge
                  ? language === 'pt'
                    ? `Fundir ${timerLabel}`
                    : `Merge ${timerLabel}`
                  : needsBuild
                    ? language === 'pt'
                      ? `Construir ${timerLabel}`
                      : `Build ${timerLabel}`
                    : `Melhorar ${timerLabel}`
              }
              className={
                isAmberAction
                  ? 'min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-amber-600/25 shadow-2xs transition-all cursor-pointer disabled:opacity-35 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed'
                  : 'min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-blue-700/20 shadow-2xs transition-all cursor-pointer disabled:opacity-35 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed'
              }
            >
              {needsMerge ? (
                <Merge className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              ) : needsBuild ? (
                <Hammer className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              ) : (
                <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              )}
            </button>
          )}
        </div>
      </div>

      {blockedAtCurrentCap && capLabel && (
        <div className="text-[11px] font-semibold text-rose-700 text-right sm:text-center">
          {language === 'pt' ? 'Requer' : 'Requires'} {capLabel}{' '}
          {language === 'pt' ? 'Nv' : 'Lv'} {instance.nextBlockedCapRequired}
        </div>
      )}
    </div>
  );
}

function GroupLeftSummary({
  group,
  scGroup,
  language,
}: {
  group: CocItemGroupPlan;
  scGroup?: CocItemGroupPlan;
  language: CocLanguage;
}) {
  const itemName = getCocItemLabel(group.item, language);
  const subtitleParts: string[] = [];
  if (group.instanceCount > 1) {
    subtitleParts.push(`×${group.instanceCount}`);
  }
  if (group.item.category === 'equipment' && group.item.rarity) {
    subtitleParts.push(
      language === 'pt'
        ? group.item.rarity === 'Legendary'
          ? 'Lendário'
          : group.item.rarity === 'Epic'
            ? 'Épico'
            : 'Comum'
        : group.item.rarity,
    );
  }
  const combinedUpgrades =
    group.totalRemainingUpgrades + (scGroup?.totalRemainingUpgrades ?? 0);
  const combinedActive =
    group.activeUpgradeCount + (scGroup?.activeUpgradeCount ?? 0);
  const combinedCosts = mergeResourceTotals(
    group.resourceTotals,
    scGroup?.resourceTotals,
  );
  const combinedTime =
    group.totalBuildTimeSeconds +
    group.activeRemainingSeconds +
    (scGroup?.totalBuildTimeSeconds ?? 0) +
    (scGroup?.activeRemainingSeconds ?? 0);

  return (
    <div className="flex flex-col items-center text-center gap-2.5">
      {(() => {
        const displayLevel = getGroupDisplayLevel(group);
        const imgSrc = getCocEntityImageSrc(group.item.id, displayLevel);
        if (imgSrc) {
          return (
            <img
              src={imgSrc}
              alt={itemName}
              draggable={false}
              className="w-16 h-16 object-contain select-none drop-shadow-2xs"
            />
          );
        }
        return (
          <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700">
            <CocItemIcon item={group.item} className="w-5 h-5" />
          </div>
        );
      })()}

      <div className="space-y-0.5">
        <div className="text-sm font-bold text-slate-900 leading-snug">
          {itemName}
        </div>
        {isMergeDefense(group.item) && (
          <div className="inline-flex items-center justify-center gap-1 text-[10px] font-bold uppercase tracking-wide text-indigo-700">
            <Merge className="w-3 h-3" aria-hidden="true" />
            <span>{language === 'pt' ? 'Fusão' : 'Merge'}</span>
          </div>
        )}
        {scGroup && (
          <div className="inline-flex items-center justify-center gap-0.5 text-[10px] font-bold uppercase tracking-wide text-sky-600">
            <Zap className="w-3 h-3 fill-sky-400 text-sky-500" aria-hidden="true" />
            <span>{language === 'pt' ? 'Supercarga' : 'Supercharge'}</span>
          </div>
        )}
        {subtitleParts.length > 0 && (
          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
            {subtitleParts.join(' · ')}
          </div>
        )}
      </div>

      {(combinedUpgrades > 0 || combinedActive > 0) && (
        <div className="w-full max-w-[196px] rounded-xl bg-white border border-slate-200 shadow-2xs px-2.5 py-2 space-y-1.5">
          {combinedActive > 0 && (
            <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 font-mono tabular-nums">
              ↑ {combinedActive}{' '}
              {language === 'pt' ? 'em andamento' : 'upgrading'}
            </div>
          )}

          {combinedUpgrades > 0 && (
            <>
              <div className="text-xs font-semibold text-slate-800 font-mono tabular-nums">
                {combinedUpgrades}{' '}
                {language === 'pt'
                  ? combinedUpgrades === 1
                    ? 'Melhoria'
                    : 'Melhorias'
                  : combinedUpgrades === 1
                    ? 'Upgrade'
                    : 'Upgrades'}
              </div>

              <div className="flex flex-col items-center gap-1">
                {getPresentCocResourceKeys(combinedCosts).map((rk) => {
                  const meta = COC_RESOURCE_META[rk];
                  const val = combinedCosts[rk] ?? 0;
                  return (
                    <span
                      key={rk}
                      title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
                      className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs font-bold ${meta.textClass}`}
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
            </>
          )}

          {combinedTime > 0 && (
            <div className="text-xs font-mono tabular-nums font-medium text-slate-600">
              {formatBuildTimeSeconds(combinedTime)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function AllLevelsModal({
  group,
  instance,
  language,
  gearUps,
  gearUpInstances,
  onClose,
}: {
  group: CocItemGroupPlan;
  instance: CocInstancePlan;
  language: CocLanguage;
  gearUps?: Partial<Record<CocGearUpKey, boolean>>;
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const itemName = getCocItemLabel(group.item, language);
  const displayPos = group.instances.findIndex(
    (x) => x.instanceIndex === instance.instanceIndex,
  );
  const title =
    group.instanceCount > 1
      ? `${itemName} #${(displayPos >= 0 ? displayPos : instance.instanceIndex) + 1}`
      : itemName;
  const imgSrc = resolveCocInstanceImage(
    group.item,
    instance.currentLevel,
    instance.instanceIndex,
    gearUps,
    gearUpInstances,
  ).src;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="coc-all-levels-modal-title"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200 bg-slate-50/80">
          <div className="flex items-center gap-3 min-w-0">
            {imgSrc ? (
              <img
                src={imgSrc}
                alt={title}
                draggable={false}
                className="w-12 h-12 object-contain shrink-0 select-none drop-shadow-2xs"
              />
            ) : (
              <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                <CocItemIcon item={group.item} className="w-5 h-5" />
              </div>
            )}
            <div className="min-w-0">
              <h2
                id="coc-all-levels-modal-title"
                className="text-base sm:text-lg font-bold text-slate-900 truncate"
              >
                {title}
              </h2>
              <p className="text-xs text-slate-600 font-mono tabular-nums">
                {group.item.category === 'supercharge' ? 'SC' : language === 'pt' ? 'Nv' : 'Lv'}{' '}
                {instance.currentLevel}/{instance.maxAllowedLevel}
                {' · '}
                {instance.remainingCount}{' '}
                {language === 'pt'
                  ? instance.remainingCount === 1
                    ? 'nível restante'
                    : 'níveis restantes'
                  : instance.remainingCount === 1
                    ? 'level remaining'
                    : 'levels remaining'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'pt' ? 'Fechar' : 'Close'}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-1.5">
            {instance.remainingLevels.map((lv) => {
              const blocked = lv.level > instance.upgradableMaxLevel;
              return (
                <UpgradeStepRow
                  key={lv.level}
                  item={group.item}
                  lv={lv}
                  language={language}
                  blocked={blocked}
                />
              );
            })}
          </div>
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
          <div
            title={`Tempo total: ${formatNumber(instance.totalBuildTimeSeconds)} segundos`}
            className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-slate-700"
          >
            <span className="font-semibold font-mono tabular-nums text-slate-900 whitespace-nowrap">
              {instance.remainingCount}{' '}
              {language === 'pt'
                ? instance.remainingCount === 1
                  ? 'Nível'
                  : 'Níveis'
                : instance.remainingCount === 1
                  ? 'Level'
                  : 'Levels'}
            </span>
            <span className="text-slate-400" aria-hidden="true">
              –
            </span>
            <InlineCocCostList
              costs={instance.resourceTotals}
              language={language}
              size="xs"
            />
            {instance.totalBuildTimeSeconds > 0 && (
              <>
                <span className="text-slate-400" aria-hidden="true">
                  –
                </span>
                <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                  {formatBuildTimeSeconds(instance.totalBuildTimeSeconds)}
                </span>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            {language === 'pt' ? 'Fechar' : 'Close'}
          </button>
        </div>
      </div>
    </div>
  );
}

export function CocTable({
  sectionHeaderLabel,
  groups,
  superchargeByParentId,
  layoutMode = 'default',
  language,
  hallShort,
  hallLevel,
  nowMs,
  gearUps,
  gearUpInstances,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
}: CocTableProps) {
  const [allLevelsTarget, setAllLevelsTarget] = useState<{
    group: CocItemGroupPlan;
    instance: CocInstancePlan;
  } | null>(null);

  const handleOpenAllLevels = (
    group: CocItemGroupPlan,
    instance: CocInstancePlan,
  ) => {
    setAllLevelsTarget({ group, instance });
  };

  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        {language === 'pt'
          ? `Nenhum item encontrado nesta seção para o ${hallShort} ${hallLevel} com os filtros ativos.`
          : `No items found in this section for ${hallShort} ${hallLevel} with the current filters.`}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {layoutMode === 'crafted' ? (
        <CocCraftedDefensesTable
          groups={groups}
          language={language}
          onStartUpgrade={onStartUpgrade}
          onCompleteUpgrade={onCompleteUpgrade}
          onEditUpgradeTimer={onEditUpgradeTimer}
          renderUpgradesCell={(group, instance) => (
            <InstanceUpgradesCell
              group={group}
              instance={instance}
              language={language}
              hallShort={hallShort}
              nowMs={nowMs}
              onOpenAllLevels={handleOpenAllLevels}
            />
          )}
        />
      ) : (
        <>
          {/* Desktop/Tablet */}
          <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[210px] border-r border-slate-200">
                {sectionHeaderLabel}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[235px] border-r border-slate-200">
                {language === 'pt' ? 'Nível' : 'Level'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase">
                {language === 'pt' ? 'Melhorias' : 'Upgrades'}
              </th>
            </tr>
          </thead>

          <tbody>
            {groups.map((group, groupIndex) => {
              const isFirstGroup = groupIndex === 0;
              const curSub =
                language === 'pt'
                  ? group.item.subSectionPt
                  : group.item.subSectionEn;
              const prevSub =
                groupIndex > 0
                  ? language === 'pt'
                    ? groups[groupIndex - 1].item.subSectionPt
                    : groups[groupIndex - 1].item.subSectionEn
                  : undefined;
              const showSubHeader = Boolean(curSub) && curSub !== prevSub;

              const subHeaderRow = showSubHeader ? (
                <tr
                  className={`bg-slate-100/90 ${
                    isFirstGroup ? '' : 'border-t-2 border-slate-200'
                  } border-b border-slate-200`}
                >
                  <td colSpan={3} className="py-2 px-4 text-center">
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      {curSub}
                    </span>
                  </td>
                </tr>
              ) : null;

              const scGroup = superchargeByParentId?.get(group.item.id);
              return (
                <Fragment key={group.item.id}>
                  {subHeaderRow}
                  {group.instances.map((inst, idx) => {
                    const scInst = scGroup?.instances.find(
                      (x) => x.instanceIndex === inst.instanceIndex,
                    );
                    return (
                    <tr
                      key={`${group.item.id}-${inst.instanceIndex}`}
                      className={
                        idx === 0
                          ? isFirstGroup || showSubHeader
                            ? ''
                            : 'border-t-2 border-slate-200'
                          : 'border-t border-slate-200/80'
                      }
                    >
                      {idx === 0 && (
                        <td
                          rowSpan={group.instances.length}
                          className="align-middle bg-slate-50/70 border-r border-slate-200 px-4 py-4"
                        >
                          <GroupLeftSummary
                            group={group}
                            scGroup={scGroup}
                            language={language}
                          />
                        </td>
                      )}

                      <td className="align-middle bg-white border-r border-slate-200 px-3.5 py-3.5">
                        <InstanceLevelControls
                          group={group}
                          instance={inst}
                          scGroup={scGroup}
                          scInstance={scInst}
                          displayIndex={idx}
                          language={language}
                          gearUps={gearUps}
                          gearUpInstances={gearUpInstances}
                          onStartUpgrade={onStartUpgrade}
                          onCompleteUpgrade={onCompleteUpgrade}
                          onEditUpgradeTimer={onEditUpgradeTimer}
                        />
                      </td>

                      <td className="align-middle bg-white px-4 py-3">
                        <InstanceUpgradesCell
                          group={group}
                          instance={inst}
                          scGroup={scGroup}
                          scInstance={scInst}
                          language={language}
                          hallShort={hallShort}
                          nowMs={nowMs}
                          onOpenAllLevels={handleOpenAllLevels}
                        />
                      </td>
                    </tr>
                    );
                  })}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden space-y-3.5">
        {groups.map((group, groupIndex) => {
          const curSub =
            language === 'pt'
              ? group.item.subSectionPt
              : group.item.subSectionEn;
          const prevSub =
            groupIndex > 0
              ? language === 'pt'
                ? groups[groupIndex - 1].item.subSectionPt
                : groups[groupIndex - 1].item.subSectionEn
              : undefined;
          const showSubHeader = Boolean(curSub) && curSub !== prevSub;
          const itemName = getCocItemLabel(group.item, language);
          const scGroup = superchargeByParentId?.get(group.item.id);
          const mobileUpgrades =
            group.totalRemainingUpgrades + (scGroup?.totalRemainingUpgrades ?? 0);
          const mobileTime =
            group.totalBuildTimeSeconds +
            group.activeRemainingSeconds +
            (scGroup?.totalBuildTimeSeconds ?? 0) +
            (scGroup?.activeRemainingSeconds ?? 0);

          return (
            <Fragment key={group.item.id}>
              {showSubHeader && (
                <div className="pt-2 pb-0.5 px-1 text-center text-xs font-bold uppercase tracking-wide text-slate-700">
                  {curSub}
                </div>
              )}
              <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-200">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {(() => {
                      const displayLevel = getGroupDisplayLevel(group);
                      const imgSrc = getCocEntityImageSrc(group.item.id, displayLevel);
                      if (imgSrc) {
                        return (
                          <img
                            src={imgSrc}
                            alt={itemName}
                            draggable={false}
                            className="w-11 h-11 object-contain shrink-0 select-none drop-shadow-2xs"
                          />
                        );
                      }
                      return (
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                          <CocItemIcon item={group.item} className="w-4 h-4" />
                        </div>
                      );
                    })()}
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate flex items-center gap-1">
                        <span className="truncate">{itemName}</span>
                        {scGroup && (
                          <Zap
                            className="w-3.5 h-3.5 shrink-0 text-sky-500 fill-sky-400"
                            aria-hidden="true"
                          />
                        )}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {mobileUpgrades}{' '}
                        {language === 'pt'
                          ? mobileUpgrades === 1
                            ? 'melhoria'
                            : 'melhorias'
                          : mobileUpgrades === 1
                            ? 'upgrade'
                            : 'upgrades'}
                        {group.instanceCount > 1 ? ` · ×${group.instanceCount}` : ''}
                      </div>
                    </div>
                  </div>
                  {mobileTime > 0 && (
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0">
                      {formatBuildTimeSeconds(mobileTime)}
                    </span>
                  )}
                </div>

                <div className="divide-y divide-slate-200">
                  {group.instances.map((inst, idx) => {
                    const scInst = scGroup?.instances.find(
                      (x) => x.instanceIndex === inst.instanceIndex,
                    );
                    return (
                    <div key={inst.instanceIndex} className="p-3.5 space-y-3 bg-white">
                      <InstanceLevelControls
                        group={group}
                        instance={inst}
                        scGroup={scGroup}
                        scInstance={scInst}
                        displayIndex={idx}
                        language={language}
                        gearUps={gearUps}
                        gearUpInstances={gearUpInstances}
                        onStartUpgrade={onStartUpgrade}
                        onCompleteUpgrade={onCompleteUpgrade}
                        onEditUpgradeTimer={onEditUpgradeTimer}
                      />
                      <InstanceUpgradesCell
                        group={group}
                        instance={inst}
                        scGroup={scGroup}
                        scInstance={scInst}
                        language={language}
                        hallShort={hallShort}
                        nowMs={nowMs}
                        onOpenAllLevels={handleOpenAllLevels}
                      />
                    </div>
                    );
                  })}
                </div>
              </section>
            </Fragment>
          );
        })}
          </div>
        </>
      )}

      {allLevelsTarget && (
        <AllLevelsModal
          group={allLevelsTarget.group}
          instance={allLevelsTarget.instance}
          language={language}
          gearUps={gearUps}
          gearUpInstances={gearUpInstances}
          onClose={() => setAllLevelsTarget(null)}
        />
      )}
    </div>
  );
}
