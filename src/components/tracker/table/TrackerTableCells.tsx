import {
  ArrowUp,
  Bomb,
  Calculator,
  Check,
  Crosshair,
  Crown,
  Flame,
  Hammer,
  Shield,
  Swords,
  Warehouse,
  Wrench,
} from 'lucide-react';
import { ResourceIcon } from '../../ResourceIcons';
import type { UpgradeCalcTarget } from '../UpgradeResourceResultModal';
import type {
  ActiveUpgradeTimer,
  InstanceUpgradePlan,
  ItemGroupPlan,
  SeparatedResourceTotals,
  StaticLevelData,
  StaticResourceKey,
  TrackerLanguage,
} from '../../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
  getAllDeclaredResourceKeys,
  getPresentResourceKeys,
  getTrackerItemName,
  getTrackerResourceLabel,
  getUpgradeProgressPercent,
} from '../../../utils/trackerData';
import { getVisibleUpgradeSlice } from '../../../utils/trackerUpgradeSteps';
import { getBbItemImageSrc } from '../../../utils/trackerImages';

export function ItemTypeIcon({
  category,
  type,
  className = 'w-5 h-5',
}: {
  category: ItemGroupPlan['item']['category'];
  type: string;
  className?: string;
}) {
  if (category === 'heroes') {
    return <Crown className={className} aria-hidden="true" />;
  }
  if (category === 'mines') {
    return <Bomb className={className} aria-hidden="true" />;
  }
  if (category === 'gunboat_abilities') {
    return <Flame className={className} aria-hidden="true" />;
  }
  if (category === 'troops') {
    return <Swords className={className} aria-hidden="true" />;
  }
  switch (type) {
    case 'Defense':
      return <Crosshair className={className} aria-hidden="true" />;
    case 'Army':
      return <Swords className={className} aria-hidden="true" />;
    case 'Resource':
      return <Warehouse className={className} aria-hidden="true" />;
    case 'Headquarters':
      return <Shield className={className} aria-hidden="true" />;
    default:
      return <Hammer className={className} aria-hidden="true" />;
  }
}

function formatCostValue(value: number, exact: boolean): string {
  return exact ? formatNumber(value) : formatCompactCost(value);
}

export function InlineResourceList({
  costs,
  exact,
  showZerosIfAllZero = true,
  size = 'sm',
  language = 'pt',
  forceColorClass,
}: {
  costs: SeparatedResourceTotals;
  exact: boolean;
  showZerosIfAllZero?: boolean;
  size?: 'xs' | 'sm';
  language?: TrackerLanguage;
  forceColorClass?: string;
}) {
  let keys: StaticResourceKey[] = getPresentResourceKeys(costs);
  if (keys.length === 0 && showZerosIfAllZero) {
    const declared = getAllDeclaredResourceKeys(costs);
    if (declared.length > 0) {
      keys = [declared[0]];
    }
  }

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
        const meta = RESOURCE_META[rk];
        const val = costs[rk] ?? 0;
        return (
          <span
            key={rk}
            title={`${getTrackerResourceLabel(rk, language)}: ${formatNumber(val)}`}
            className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${
              size === 'xs' ? 'text-xs' : 'text-[13px]'
            } ${forceColorClass ?? meta.textClass}`}
          >
            <ResourceIcon
              resource={meta.iconKey}
              className={
                size === 'xs' ? 'w-3.5 h-3.5 shrink-0' : 'w-4 h-4 shrink-0'
              }
            />
            <span>{formatCostValue(val, exact)}</span>
          </span>
        );
      })}
    </span>
  );
}

export function UpgradeStepRow({
  lv,
  exact,
  language = 'pt',
  blockedByArmory,
  currentArmoryLevel,
}: {
  lv: StaticLevelData;
  exact: boolean;
  language?: TrackerLanguage;
  blockedByArmory: boolean;
  currentArmoryLevel: number;
}) {
  const reqParts: string[] = [];
  if (lv.required_hq !== undefined) {
    reqParts.push(`${language === 'pt' ? 'QG' : 'HQ'} ${lv.required_hq}`);
  }
  if (lv.required_armory !== undefined) {
    reqParts.push(
      `${language === 'pt' ? 'Arsenal' : 'Armory'} ${lv.required_armory}`,
    );
  }
  const reqText = reqParts.join(' · ');

  const tooltip = [
    `${language === 'pt' ? 'Nível' : 'Level'} ${lv.level}`,
    reqText,
    blockedByArmory
      ? language === 'pt'
        ? `Bloqueado pelo Arsenal atual (Nv ${currentArmoryLevel})`
        : `Blocked by current Armory (Lv ${currentArmoryLevel})`
      : '',
    `${language === 'pt' ? 'Tempo' : 'Time'}: ${formatNumber(lv.build_time)}s`,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div
      title={tooltip}
      className={
        blockedByArmory
          ? 'flex items-center justify-between gap-2 py-1 px-2 rounded-lg bg-rose-50 border border-rose-200/90 text-xs text-rose-700'
          : 'flex items-center justify-between gap-2 py-0.5 px-1 text-xs'
      }
    >
      <div className="flex items-center gap-2 min-w-0 flex-wrap">
        <span
          className={`whitespace-nowrap font-mono tabular-nums ${
            blockedByArmory
              ? 'text-rose-700 font-semibold'
              : 'text-slate-600 font-medium'
          }`}
        >
          {language === 'pt' ? 'Nv' : 'Lv'} {lv.level}:
        </span>
        <InlineResourceList
          costs={lv.build_cost}
          exact={exact}
          language={language}
          size="xs"
          forceColorClass={blockedByArmory ? 'text-rose-700' : undefined}
        />
        {blockedByArmory && lv.required_armory !== undefined && (
          <span className="font-mono tabular-nums text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-100 text-rose-800 border border-rose-200 whitespace-nowrap">
            {language === 'pt' ? 'Arsenal' : 'Armory'} {lv.required_armory}
          </span>
        )}
      </div>

      <span
        className={`font-mono tabular-nums font-medium whitespace-nowrap shrink-0 ${
          blockedByArmory ? 'text-rose-700' : 'text-slate-700'
        }`}
      >
        {formatBuildTimeSeconds(lv.build_time)}
      </span>
    </div>
  );
}

export function InstanceUpgradesCellContent({
  group,
  instance,
  itemMaxFileLevel,
  currentArmoryLevel,
  exact,
  language,
  nowMs,
  onOpenAllLevels,
}: {
  group: ItemGroupPlan;
  instance: InstanceUpgradePlan;
  itemMaxFileLevel: number;
  currentArmoryLevel: number;
  exact: boolean;
  language: TrackerLanguage;
  nowMs: number;
  onOpenAllLevels: (group: ItemGroupPlan, instance: InstanceUpgradePlan) => void;
}) {
  const activeTimer = instance.activeUpgrade;

  if (!activeTimer && instance.remainingCount === 0) {
    const maxedMessage =
      instance.currentLevel >= itemMaxFileLevel
        ? language === 'pt'
          ? 'Totalmente atualizado'
          : 'Fully upgraded'
        : instance.currentLevel >= instance.maxAllowedLevel
          ? language === 'pt'
            ? 'Totalmente aprimorado para este nível de QG'
            : 'Fully upgraded for this HQ level'
          : language === 'pt'
            ? `Alvo atingido (Nv ${instance.effectiveTargetLevel})`
            : `Target reached (Lv ${instance.effectiveTargetLevel})`;

    return (
      <div className="py-2 px-3 text-center text-xs sm:text-sm font-semibold text-emerald-700">
        {maxedMessage}
      </div>
    );
  }

  const pct = activeTimer ? getUpgradeProgressPercent(activeTimer, nowMs) : 0;
  const { visible: visibleLevels, hiddenCount } = getVisibleUpgradeSlice(
    instance.remainingLevels,
  );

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
                {language === 'pt' ? 'Nv' : 'Lv'} {activeTimer.targetLevel}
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

      {instance.remainingCount > 0 && (
        <>
          <div className="grid grid-cols-1 gap-y-1.5">
            {visibleLevels.map((lv) => {
              const blockedByArmory =
                lv.required_armory !== undefined &&
                lv.required_armory > currentArmoryLevel;
              return (
                <UpgradeStepRow
                  key={lv.level}
                  lv={lv}
                  exact={exact}
                  language={language}
                  blockedByArmory={blockedByArmory}
                  currentArmoryLevel={currentArmoryLevel}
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
            title={`${language === 'pt' ? 'Tempo total' : 'Total time'}: ${formatNumber(
              instance.totalBuildTimeSeconds,
            )} ${language === 'pt' ? 'segundos' : 'seconds'}`}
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
            <InlineResourceList
              costs={instance.resourceTotals}
              exact={exact}
              language={language}
              size="xs"
            />
            <span className="text-slate-400" aria-hidden="true">
              –
            </span>
            <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
              {formatBuildTimeSeconds(instance.totalBuildTimeSeconds)}
            </span>
            {instance.armoryBlockedCount > 0 && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="font-semibold text-rose-700 whitespace-nowrap">
                  {instance.armoryBlockedCount}{' '}
                  {language === 'pt' ? 'bloq. (Arsenal)' : 'locked (Armory)'}
                </span>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export function InstanceLevelControls({
  group,
  instance,
  currentArmoryLevel,
  language,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
  onCalculateUpgrade,
}: {
  group: ItemGroupPlan;
  instance: InstanceUpgradePlan;
  currentArmoryLevel: number;
  language: TrackerLanguage;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: ActiveUpgradeTimer) => void;
  onEditUpgradeTimer: (timer: ActiveUpgradeTimer, label: string) => void;
  onCalculateUpgrade: (target: UpgradeCalcTarget) => void;
}) {
  const activeTimer = instance.activeUpgrade;
  const canUpgrade = instance.currentLevel < instance.upgradableMaxLevel;
  const blockedAtCurrentArmory =
    !canUpgrade &&
    instance.nextBlockedArmoryRequired !== null &&
    instance.upgradableMaxLevel < instance.maxAllowedLevel;
  const isMaxedForCap =
    !activeTimer &&
    !canUpgrade &&
    !blockedAtCurrentArmory &&
    instance.remainingCount === 0;

  const itemName = getTrackerItemName(group.item, language);
  const timerLabel =
    group.instanceCount > 1
      ? `${itemName} #${instance.instanceIndex + 1}`
      : itemName;

  const calcNextLevel = instance.remainingLevels[0] ?? null;
  const calcAfterActive = Boolean(activeTimer && calcNextLevel);

  return (
    <div className="space-y-1.5">
      {group.instanceCount > 1 && (
        <div className="text-xs font-semibold text-slate-600 text-center leading-tight">
          <span className="font-mono tabular-nums">
            #{instance.instanceIndex + 1}
          </span>{' '}
          {itemName}
        </div>
      )}
      <div className="flex items-center justify-between sm:justify-center gap-3">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            disabled={!calcNextLevel}
            onClick={() => {
              if (!calcNextLevel) return;
              onCalculateUpgrade({
                label: timerLabel,
                level: calcNextLevel.level,
                costs: calcNextLevel.build_cost,
                afterActiveUpgrade: calcAfterActive,
              });
            }}
            title={
              calcNextLevel
                ? calcAfterActive
                  ? `Calcular recursos para ${timerLabel} Nv ${calcNextLevel.level} (após melhoria ativa)`
                  : `Calcular recursos para ${timerLabel} Nv ${calcNextLevel.level}`
                : 'No nível máximo disponível para este QG'
            }
            aria-label={
              calcNextLevel
                ? `Calcular recursos para ${timerLabel} nível ${calcNextLevel.level}`
                : `Calculadora desabilitada para ${timerLabel}: nível máximo`
            }
            className="w-10 h-10 sm:w-9 sm:h-9 rounded-xl bg-amber-50 hover:bg-amber-100 active:scale-[0.96] border border-amber-200/90 hover:border-amber-300 text-amber-700 inline-flex items-center justify-center shrink-0 transition-all cursor-pointer shadow-2xs disabled:opacity-35 disabled:bg-slate-100 disabled:text-slate-400 disabled:border-slate-200 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
          >
            <Calculator className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="flex items-center gap-2.5">
          <span
            aria-label={`Nível de ${timerLabel}: ${instance.currentLevel} de ${instance.maxAllowedLevel}`}
            className="min-w-[44px] text-center font-mono tabular-nums text-sm font-bold text-slate-900"
          >
            {instance.currentLevel}/{instance.maxAllowedLevel}
          </span>

          {activeTimer ? (
            <>
              <button
                type="button"
                onClick={() => onEditUpgradeTimer(activeTimer, timerLabel)}
                title={`Ajustar tempo da melhoria de ${timerLabel}`}
                aria-label={`Ajustar tempo da melhoria de ${timerLabel}`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-amber-600/25 shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-500/50"
              >
                <Wrench className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onCompleteUpgrade(activeTimer)}
                title={`Concluir melhoria agora (Nv ${activeTimer.targetLevel})`}
                aria-label={`Concluir melhoria de ${timerLabel} agora`}
                className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-emerald-700/25 shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500/50"
              >
                <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
              </button>
            </>
          ) : isMaxedForCap ? (
            <span
              title={
                instance.currentLevel >= group.item.maxLevel
                  ? 'Totalmente atualizado'
                  : 'Totalmente aprimorado para este nível de QG'
              }
              aria-label={
                instance.currentLevel >= group.item.maxLevel
                  ? 'Totalmente atualizado'
                  : 'Totalmente aprimorado para este nível de QG'
              }
              className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center text-emerald-600"
            >
              <Check className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
            </span>
          ) : (
            <button
              type="button"
              disabled={!canUpgrade}
              onClick={() =>
                onStartUpgrade(group.item.id, instance.instanceIndex)
              }
              title={
                canUpgrade
                  ? `Iniciar melhoria para nível ${instance.currentLevel + 1}`
                  : blockedAtCurrentArmory
                    ? `Suba o Armory para o nível ${instance.nextBlockedArmoryRequired} para liberar o próximo nível`
                    : `Limitado ao máximo atual (${instance.maxAllowedLevel})`
              }
              aria-label={`Iniciar melhoria de ${timerLabel}`}
              className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-blue-700/20 shadow-2xs transition-all cursor-pointer disabled:opacity-35 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
            >
              <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {blockedAtCurrentArmory ? (
        <div className="text-[11px] font-semibold text-rose-700 text-right sm:text-center">
          Requer Armory Nv {instance.nextBlockedArmoryRequired}
        </div>
      ) : (
        group.usesArmoryCap &&
        instance.upgradableMaxLevel < instance.maxAllowedLevel && (
          <div className="text-[11px] text-slate-500 text-right sm:text-center font-mono tabular-nums">
            Armory {currentArmoryLevel}: até Nv {instance.upgradableMaxLevel}
          </div>
        )
      )}
    </div>
  );
}

export function GroupLeftSummary({
  group,
  currentArmoryLevel,
  exact,
  language,
}: {
  group: ItemGroupPlan;
  currentArmoryLevel: number;
  exact: boolean;
  language: TrackerLanguage;
}) {
  const itemName = getTrackerItemName(group.item, language);
  const imgSrc = getBbItemImageSrc(group.item.id);
  return (
    <div className="flex flex-col items-center text-center gap-2.5">
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={itemName}
          draggable={false}
          className="w-16 h-16 object-contain select-none drop-shadow-2xs"
        />
      ) : (
        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700">
          <ItemTypeIcon
            category={group.item.category}
            type={group.item.type}
            className="w-5 h-5"
          />
        </div>
      )}

      <div className="space-y-0.5">
        <div className="text-sm font-bold text-slate-900 leading-snug">
          {itemName}
        </div>
        {((group.unlockedMineQuantity !== null &&
          group.unlockedMineQuantity > 0) ||
          group.instanceCount > 1) && (
          <div className="text-[11px] text-slate-500 font-mono tabular-nums">
            {group.unlockedMineQuantity !== null &&
            group.unlockedMineQuantity > 0
              ? `×${group.unlockedMineQuantity} ${language === 'pt' ? 'minas' : 'mines'}`
              : `×${group.instanceCount}`}
          </div>
        )}
      </div>

      {/* Caixa de resumo total do grupo (exibida quando há melhorias pendentes ou em andamento) */}
      {(group.totalRemainingUpgrades > 0 || group.activeUpgradeCount > 0) && (
        <div
          title={`${language === 'pt' ? 'Tempo total do grupo' : 'Group total time'}: ${formatNumber(
            group.totalBuildTimeSeconds + group.activeRemainingSeconds,
          )} ${language === 'pt' ? 'segundos' : 'seconds'}`}
          className="w-full max-w-[192px] rounded-xl bg-white border border-slate-200 shadow-2xs px-2.5 py-2 space-y-1.5"
        >
          {group.activeUpgradeCount > 0 && (
            <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 font-mono tabular-nums">
              ↑ {group.activeUpgradeCount}{' '}
              {language === 'pt' ? 'em andamento' : 'in progress'}
            </div>
          )}

          {group.totalRemainingUpgrades > 0 && (
            <>
              <div className="text-xs font-semibold text-slate-800 font-mono tabular-nums">
                {group.totalRemainingUpgrades}{' '}
                {language === 'pt'
                  ? group.totalRemainingUpgrades === 1
                    ? 'Melhoria'
                    : 'Melhorias'
                  : group.totalRemainingUpgrades === 1
                    ? 'Upgrade'
                    : 'Upgrades'}
              </div>

              <div className="flex flex-col items-center gap-1">
                {getPresentResourceKeys(group.resourceTotals).map((rk) => {
                  const meta = RESOURCE_META[rk];
                  const val = group.resourceTotals[rk] ?? 0;
                  return (
                    <span
                      key={rk}
                      title={`${getTrackerResourceLabel(rk, language)}: ${formatNumber(val)}`}
                      className={`inline-flex items-center gap-1 font-mono tabular-nums text-xs font-bold ${meta.textClass}`}
                    >
                      <ResourceIcon
                        resource={meta.iconKey}
                        className="w-3.5 h-3.5 shrink-0"
                      />
                      <span>{formatCostValue(val, exact)}</span>
                    </span>
                  );
                })}
              </div>
            </>
          )}

          <div className="text-xs font-mono tabular-nums font-medium text-slate-600">
            {formatBuildTimeSeconds(
              group.totalBuildTimeSeconds + group.activeRemainingSeconds,
            )}
          </div>

          {group.armoryBlockedCount > 0 && (
            <div className="text-[11px] font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1 leading-tight">
              {group.armoryBlockedCount}{' '}
              {language === 'pt'
                ? `${group.armoryBlockedCount === 1 ? 'nível exige' : 'níveis exigem'} Arsenal`
                : `${group.armoryBlockedCount === 1 ? 'level requires' : 'levels require'} Armory`}{' '}
              &gt; {currentArmoryLevel}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
