import type { ReactNode } from 'react';
import { Fragment } from 'react';
import {
  ArrowUp,
  Bomb,
  Check,
  Clock,
  Crosshair,
  Flame,
  FlaskConical,
  Hammer,
  Heart,
  Hourglass,
  Sparkles,
  Swords,
  Target,
  Wrench,
} from 'lucide-react';
import type {
  CocActiveUpgrade,
  CocInstancePlan,
  CocItemGroupPlan,
  CocLanguage,
} from '../../types/coc';
import {
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getCocItemLabel,
  getPresentCocResourceKeys,
} from '../../utils/cocData';
import {
  type CraftedDefenseGroup,
  type CraftedDefenseKind,
  type CraftedModuleRow,
  type CraftedStatKind,
  getCraftedDefenseImageSrc,
  getCraftedStatIconSrc,
  groupCraftedDefenses,
} from './craftedDefenseHelpers';
import { CocResourceIcon } from './CocResourceIcons';

interface CocCraftedDefensesTableProps {
  groups: CocItemGroupPlan[];
  language: CocLanguage;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: CocActiveUpgrade) => void;
  onEditUpgradeTimer: (timer: CocActiveUpgrade, label: string) => void;
  renderUpgradesCell: (
    group: CocItemGroupPlan,
    instance: CocInstancePlan,
  ) => ReactNode;
}

function CraftedDefenseBadge({
  kind,
  name,
  size = 'lg',
}: {
  kind: CraftedDefenseKind;
  name: string;
  size?: 'sm' | 'lg';
}) {
  const imgSrc = getCraftedDefenseImageSrc(kind);
  if (imgSrc) {
    return (
      <img
        src={imgSrc}
        alt={name}
        draggable={false}
        className={
          size === 'sm'
            ? 'w-11 h-11 object-contain select-none drop-shadow-2xs shrink-0'
            : 'w-16 h-16 object-contain select-none drop-shadow-2xs shrink-0'
        }
      />
    );
  }

  const box = size === 'sm' ? 'w-11 h-11 rounded-xl' : 'w-14 h-14 rounded-2xl';
  const icon = size === 'sm' ? 'w-5 h-5' : 'w-7 h-7';

  switch (kind) {
    case 'candle':
      return (
        <div
          className={`${box} bg-amber-50 border border-amber-200/90 text-amber-600 flex items-center justify-center shadow-2xs shrink-0`}
        >
          <Flame className={icon} aria-hidden="true" />
        </div>
      );
    case 'hunter':
      return (
        <div
          className={`${box} bg-purple-50 border border-purple-200/90 text-purple-600 flex items-center justify-center shadow-2xs shrink-0`}
        >
          <Crosshair className={icon} aria-hidden="true" />
        </div>
      );
    case 'catapult':
      return (
        <div
          className={`${box} bg-rose-50 border border-rose-200/90 text-rose-600 flex items-center justify-center shadow-2xs shrink-0`}
        >
          <Bomb className={icon} aria-hidden="true" />
        </div>
      );
    default:
      return (
        <div
          className={`${box} bg-slate-100 border border-slate-200 text-slate-700 flex items-center justify-center shadow-2xs shrink-0`}
        >
          <Hammer className={icon} aria-hidden="true" />
        </div>
      );
  }
}

function CraftedStatIcon({ kind }: { kind: CraftedStatKind }) {
  const iconSrc = getCraftedStatIconSrc(kind);
  if (iconSrc) {
    return (
      <div className="w-9 h-9 flex items-center justify-center shrink-0">
        <img
          src={iconSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="w-8 h-8 object-contain select-none drop-shadow-2xs"
        />
      </div>
    );
  }

  switch (kind) {
    case 'hp':
      return (
        <div className="w-9 h-9 rounded-xl bg-rose-50 border border-rose-200/80 text-rose-600 flex items-center justify-center shrink-0">
          <Heart className="w-4 h-4 fill-rose-500/20" aria-hidden="true" />
        </div>
      );
    case 'attack':
      return (
        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
          <Flame className="w-4 h-4 fill-amber-500/20" aria-hidden="true" />
        </div>
      );
    case 'duration':
      return (
        <div className="w-9 h-9 rounded-xl bg-sky-50 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
          <Clock className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'poison':
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
          <FlaskConical className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'splash':
      return (
        <div className="w-9 h-9 rounded-xl bg-orange-50 border border-orange-200/80 text-orange-600 flex items-center justify-center shrink-0">
          <Target className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'range':
      return (
        <div className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/80 text-indigo-600 flex items-center justify-center shrink-0">
          <Crosshair className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'cooldown':
      return (
        <div className="w-9 h-9 rounded-xl bg-violet-50 border border-violet-200/80 text-violet-600 flex items-center justify-center shrink-0">
          <Hourglass className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'goblin':
      return (
        <div className="w-9 h-9 rounded-xl bg-emerald-50 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
          <Swords className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    case 'barrels':
      return (
        <div className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-700 flex items-center justify-center shrink-0">
          <Bomb className="w-4 h-4" aria-hidden="true" />
        </div>
      );
    default:
      return (
        <div className="w-9 h-9 rounded-xl bg-slate-100 border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
          <Sparkles className="w-4 h-4" aria-hidden="true" />
        </div>
      );
  }
}

function CraftedDefenseSummaryCell({
  defense,
  language,
}: {
  defense: CraftedDefenseGroup;
  language: CocLanguage;
}) {
  const resourceKeys = getPresentCocResourceKeys(defense.resourceTotals);

  return (
    <div className="flex flex-col items-center text-center gap-2.5">
      <CraftedDefenseBadge
        kind={defense.defenseKind}
        name={defense.defenseName}
        size="lg"
      />

      <div className="space-y-0.5">
        <div className="text-sm font-bold text-slate-900 leading-snug">
          {defense.defenseName}
        </div>
        <div className="text-xs font-mono tabular-nums font-semibold text-slate-600">
          {language === 'pt' ? 'Nível' : 'Level'} {defense.totalCurrentLevel}
        </div>
      </div>

      {(defense.totalRemainingUpgrades > 0 || defense.activeUpgradeCount > 0) && (
        <div className="w-full max-w-[188px] rounded-xl bg-white border border-slate-200 shadow-2xs px-2.5 py-2 space-y-1.5">
          {defense.activeUpgradeCount > 0 && (
            <div className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2 py-0.5 font-mono tabular-nums">
              ↑ {defense.activeUpgradeCount}{' '}
              {language === 'pt' ? 'em andamento' : 'upgrading'}
            </div>
          )}

          {defense.totalRemainingUpgrades > 0 && (
            <div className="text-[11px] font-semibold text-slate-700 font-mono tabular-nums">
              {defense.totalRemainingUpgrades}{' '}
              {language === 'pt'
                ? defense.totalRemainingUpgrades === 1
                  ? 'Melhoria'
                  : 'Melhorias'
                : defense.totalRemainingUpgrades === 1
                  ? 'Upgrade'
                  : 'Upgrades'}
            </div>
          )}

          {resourceKeys.length > 0 && (
            <div className="flex flex-wrap items-center justify-center gap-x-2 gap-y-0.5">
              {resourceKeys.map((rk) => {
                const meta = COC_RESOURCE_META[rk];
                const val = defense.resourceTotals[rk] ?? 0;
                return (
                  <span
                    key={rk}
                    title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
                    className={`inline-flex items-center gap-1 font-mono tabular-nums text-[11px] font-bold ${meta.textClass}`}
                  >
                    <CocResourceIcon
                      resource={rk}
                      className="w-3 h-3 shrink-0"
                    />
                    <span>{formatCompactCost(val)}</span>
                  </span>
                );
              })}
            </div>
          )}

          {defense.totalBuildTimeSeconds > 0 && (
            <div className="text-[11px] font-mono tabular-nums font-medium text-slate-600">
              {formatBuildTimeSeconds(defense.totalBuildTimeSeconds)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function CraftedModuleControls({
  mod,
  language,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
}: {
  mod: CraftedModuleRow;
  language: CocLanguage;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: CocActiveUpgrade) => void;
  onEditUpgradeTimer: (timer: CocActiveUpgrade, label: string) => void;
}) {
  const { group, instance, shortLabel, statKind } = mod;
  const activeTimer = instance.activeUpgrade;
  const canUpgrade = instance.currentLevel < instance.upgradableMaxLevel;
  const isMaxedForCap =
    !activeTimer && !canUpgrade && instance.remainingCount === 0;
  const fullItemName = getCocItemLabel(group.item, language);

  return (
    <div className="flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <CraftedStatIcon kind={statKind} />
        <div className="min-w-0">
          <div className="text-sm font-bold text-slate-900 leading-tight truncate">
            {shortLabel}
          </div>
          <div
            aria-label={`${fullItemName}: ${instance.currentLevel} de ${instance.maxAllowedLevel}`}
            className="font-mono tabular-nums text-xs font-semibold text-slate-600 mt-0.5"
          >
            {instance.currentLevel}/{instance.maxAllowedLevel}
          </div>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        {activeTimer ? (
          <>
            <button
              type="button"
              onClick={() => onEditUpgradeTimer(activeTimer, fullItemName)}
              title={`Ajustar tempo de ${fullItemName}`}
              aria-label={`Ajustar tempo de ${fullItemName}`}
              className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-amber-500 hover:bg-amber-600 active:scale-[0.96] text-white inline-flex items-center justify-center border border-amber-600/25 shadow-2xs transition-all cursor-pointer"
            >
              <Wrench className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onCompleteUpgrade(activeTimer)}
              title={`Concluir melhoria agora (Nv ${activeTimer.targetLevel})`}
              aria-label={`Concluir melhoria de ${fullItemName}`}
              className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[36px] rounded-xl bg-emerald-600 hover:bg-emerald-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-emerald-700/25 shadow-2xs transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.75]" aria-hidden="true" />
            </button>
          </>
        ) : isMaxedForCap ? (
          <span className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center text-emerald-600">
            <Check className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
          </span>
        ) : (
          <button
            type="button"
            disabled={!canUpgrade}
            onClick={() => onStartUpgrade(group.item.id, instance.instanceIndex)}
            title={
              canUpgrade
                ? language === 'pt'
                  ? `Iniciar melhoria para nível ${instance.currentLevel + 1}`
                  : `Start upgrade to level ${instance.currentLevel + 1}`
                : language === 'pt'
                  ? `Limite atual: ${instance.maxAllowedLevel}`
                  : `Current cap: ${instance.maxAllowedLevel}`
            }
            aria-label={
              language === 'pt'
                ? `Melhorar ${fullItemName}`
                : `Upgrade ${fullItemName}`
            }
            className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-blue-700/20 shadow-2xs transition-all cursor-pointer disabled:opacity-35 disabled:bg-slate-200 disabled:text-slate-500 disabled:border-slate-200 disabled:cursor-not-allowed"
          >
            <ArrowUp className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

export function CocCraftedDefensesTable({
  groups,
  language,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
  renderUpgradesCell,
}: CocCraftedDefensesTableProps) {
  const defenses = groupCraftedDefenses(groups, language);

  return (
    <div className="space-y-3">
      {/* Desktop/Tablet: Clash Ninja grouped layout (Defense | Module | Upgrades) */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[205px] border-r border-slate-200">
                {language === 'pt' ? 'Defesa' : 'Defense'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[265px] border-r border-slate-200">
                {language === 'pt' ? 'Módulo' : 'Module'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase">
                {language === 'pt' ? 'Melhorias' : 'Upgrades'}
              </th>
            </tr>
          </thead>

          <tbody>
            {defenses.map((defense, defIdx) => (
              <Fragment key={defense.key}>
                {defense.modules.map((mod, modIdx) => (
                  <tr
                    key={mod.group.item.id}
                    className={
                      modIdx === 0
                        ? defIdx === 0
                          ? ''
                          : 'border-t-2 border-slate-200'
                        : 'border-t border-slate-200/80'
                    }
                  >
                    {modIdx === 0 && (
                      <td
                        rowSpan={defense.modules.length}
                        className="align-middle bg-slate-50/70 border-r border-slate-200 px-4 py-4"
                      >
                        <CraftedDefenseSummaryCell
                          defense={defense}
                          language={language}
                        />
                      </td>
                    )}

                    <td className="align-middle bg-white border-r border-slate-200 px-4 py-3.5">
                      <CraftedModuleControls
                        mod={mod}
                        language={language}
                        onStartUpgrade={onStartUpgrade}
                        onCompleteUpgrade={onCompleteUpgrade}
                        onEditUpgradeTimer={onEditUpgradeTimer}
                      />
                    </td>

                    <td className="align-middle bg-white px-4 py-3">
                      {renderUpgradesCell(mod.group, mod.instance)}
                    </td>
                  </tr>
                ))}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile: 1 unified card per Crafted Defense with its 3 modules inside */}
      <div className="md:hidden space-y-3.5">
        {defenses.map((defense) => (
          <section
            key={defense.key}
            className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
          >
            <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-200">
              <div className="flex items-center gap-3 min-w-0">
                <CraftedDefenseBadge
                  kind={defense.defenseKind}
                  name={defense.defenseName}
                  size="sm"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-slate-900 truncate">
                    {defense.defenseName}
                  </h3>
                  <div className="text-[11px] text-slate-600 font-mono tabular-nums">
                    {language === 'pt' ? 'Nível' : 'Level'}{' '}
                    {defense.totalCurrentLevel}
                    {defense.totalRemainingUpgrades > 0 &&
                      ` · ${defense.totalRemainingUpgrades} ${
                        language === 'pt'
                          ? defense.totalRemainingUpgrades === 1
                            ? 'melhoria'
                            : 'melhorias'
                          : defense.totalRemainingUpgrades === 1
                            ? 'upgrade'
                            : 'upgrades'
                      }`}
                  </div>
                </div>
              </div>

              {defense.totalBuildTimeSeconds > 0 && (
                <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0">
                  {formatBuildTimeSeconds(defense.totalBuildTimeSeconds)}
                </span>
              )}
            </div>

            <div className="divide-y divide-slate-200">
              {defense.modules.map((mod) => (
                <div key={mod.group.item.id} className="p-3.5 space-y-3 bg-white">
                  <CraftedModuleControls
                    mod={mod}
                    language={language}
                    onStartUpgrade={onStartUpgrade}
                    onCompleteUpgrade={onCompleteUpgrade}
                    onEditUpgradeTimer={onEditUpgradeTimer}
                  />
                  {renderUpgradesCell(mod.group, mod.instance)}
                </div>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}
