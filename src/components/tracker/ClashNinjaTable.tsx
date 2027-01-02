import { Fragment, useCallback, useState } from 'react';
import { Bomb, Lock } from 'lucide-react';
import type {
  ActiveUpgradeTimer,
  InstanceUpgradePlan,
  ItemGroupPlan,
  TrackerLanguage,
} from '../../types/tracker';
import {
  formatBuildTimeSeconds,
  getTrackerItemName,
  getTrackerSubSectionLabel,
} from '../../utils/trackerData';
import { getBbItemImageSrc } from '../../utils/trackerImages';
import type { UpgradeCalcTarget } from './UpgradeResourceResultModal';
import { TrackerAllLevelsModal } from './table/TrackerAllLevelsModal';
import {
  GroupLeftSummary,
  InlineResourceList,
  InstanceLevelControls,
  InstanceUpgradesCellContent,
  ItemTypeIcon,
} from './table/TrackerTableCells';

interface ClashNinjaTableProps {
  sectionHeaderLabel: string;
  groups: ItemGroupPlan[];
  hqLevel: number;
  currentArmoryLevel: number;
  exactNumbers: boolean;
  language: TrackerLanguage;
  nowMs: number;
  onStartUpgrade: (itemId: number, instanceIndex: number) => void;
  onCompleteUpgrade: (timer: ActiveUpgradeTimer) => void;
  onEditUpgradeTimer: (timer: ActiveUpgradeTimer, label: string) => void;
  onCalculateUpgrade: (target: UpgradeCalcTarget) => void;
}

export function ClashNinjaTable({
  sectionHeaderLabel,
  groups,
  hqLevel,
  currentArmoryLevel,
  exactNumbers,
  language,
  nowMs,
  onStartUpgrade,
  onCompleteUpgrade,
  onEditUpgradeTimer,
  onCalculateUpgrade,
}: ClashNinjaTableProps) {
  const [allLevelsTarget, setAllLevelsTarget] = useState<{
    group: ItemGroupPlan;
    instance: InstanceUpgradePlan;
  } | null>(null);

  const handleOpenAllLevels = useCallback(
    (group: ItemGroupPlan, instance: InstanceUpgradePlan) => {
      setAllLevelsTarget({ group, instance });
    },
    [],
  );

  if (groups.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        {language === 'pt'
          ? `Nenhum item encontrado nesta seção para o QG ${hqLevel} e filtros aplicados.`
          : `No items found in this section for HQ ${hqLevel} with the current filters.`}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Tabela Desktop/Tablet — estrutura 3 colunas Clash Ninja com visual claro do app */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[210px] border-r border-slate-200">
                {sectionHeaderLabel}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[240px] border-r border-slate-200">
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
              const prevSubSection =
                groupIndex > 0
                  ? groups[groupIndex - 1].item.subSection
                  : undefined;
              const showSubSectionHeader =
                Boolean(group.item.subSection) &&
                group.item.subSection !== prevSubSection;
              const subSectionLabel = getTrackerSubSectionLabel(
                group.item,
                language,
              );
              const itemName = getTrackerItemName(group.item, language);

              const subSectionHeaderRow = showSubSectionHeader ? (
                <tr className="bg-slate-100/90 border-t-2 border-slate-200 border-b border-slate-200">
                  <td colSpan={3} className="py-2 px-4">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-slate-700">
                        <Bomb
                          className="w-3.5 h-3.5 text-slate-500"
                          aria-hidden="true"
                        />
                        <span>{subSectionLabel}</span>
                      </span>
                      <span className="text-[11px] font-medium text-slate-500">
                        {language === 'pt'
                          ? 'Subtipo · Arsenal'
                          : 'Subtype · Armory'}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : null;

              if (!group.unlocked) {
                return (
                  <Fragment key={group.item.id}>
                    {subSectionHeaderRow}
                    <tr
                      className={`${
                        isFirstGroup || showSubSectionHeader
                          ? ''
                          : 'border-t-2 border-slate-200'
                      } bg-slate-50/70 text-slate-500`}
                    >
                      <td className="py-4 px-4 border-r border-slate-200 text-center">
                        <div className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-700">
                          <Lock
                            className="w-3.5 h-3.5 text-slate-400"
                            aria-hidden="true"
                          />
                          <span>{itemName}</span>
                        </div>
                      </td>
                      <td className="py-4 px-4 border-r border-slate-200 text-center font-mono text-xs text-slate-500">
                        {language === 'pt' ? 'Bloqueado' : 'Locked'}
                      </td>
                      <td className="py-4 px-4 text-xs text-slate-600">
                        {group.unlockHqRequired !== null
                          ? language === 'pt'
                            ? `Desbloqueia no Quartel-General nível ${group.unlockHqRequired} (atual: QG ${hqLevel}).`
                            : `Unlocks at Headquarters level ${group.unlockHqRequired} (current: HQ ${hqLevel}).`
                          : group.unlockArmoryRequired !== null
                            ? language === 'pt'
                              ? `Requer Arsenal nível ${group.unlockArmoryRequired}.`
                              : `Requires Armory level ${group.unlockArmoryRequired}.`
                            : language === 'pt'
                              ? 'Não disponível no QG atual.'
                              : 'Not available at current HQ.'}
                      </td>
                    </tr>
                  </Fragment>
                );
              }

              return (
                <Fragment key={group.item.id}>
                  {subSectionHeaderRow}
                  {group.instances.map((inst, idx) => (
                    <tr
                      key={`${group.item.id}-${inst.instanceIndex}`}
                      className={
                        idx === 0
                          ? isFirstGroup || showSubSectionHeader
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
                            currentArmoryLevel={currentArmoryLevel}
                            exact={exactNumbers}
                            language={language}
                          />
                        </td>
                      )}

                      <td className="align-middle bg-white border-r border-slate-200 px-3.5 py-3.5">
                        <InstanceLevelControls
                          group={group}
                          instance={inst}
                          currentArmoryLevel={currentArmoryLevel}
                          language={language}
                          onStartUpgrade={onStartUpgrade}
                          onCompleteUpgrade={onCompleteUpgrade}
                          onEditUpgradeTimer={onEditUpgradeTimer}
                          onCalculateUpgrade={onCalculateUpgrade}
                        />
                      </td>

                      <td className="align-middle bg-white px-4 py-3">
                        <InstanceUpgradesCellContent
                          group={group}
                          instance={inst}
                          itemMaxFileLevel={group.item.maxLevel}
                          currentArmoryLevel={currentArmoryLevel}
                          exact={exactNumbers}
                          language={language}
                          nowMs={nowMs}
                          onOpenAllLevels={handleOpenAllLevels}
                        />
                      </td>
                    </tr>
                  ))}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Layout Mobile responsivo no tema claro do app */}
      <div className="md:hidden space-y-3.5">
        {groups.map((group, groupIndex) => {
          const prevSubSection =
            groupIndex > 0 ? groups[groupIndex - 1].item.subSection : undefined;
          const showSubSectionHeader =
            Boolean(group.item.subSection) &&
            group.item.subSection !== prevSubSection;
          const subSectionLabel = getTrackerSubSectionLabel(
            group.item,
            language,
          );
          const itemName = getTrackerItemName(group.item, language);

          const mobileSubHeader = showSubSectionHeader ? (
            <div className="pt-2 pb-0.5 px-1 flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-700">
                <Bomb className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>{subSectionLabel}</span>
              </span>
              <span className="text-[11px] font-medium text-slate-500">
                {language === 'pt' ? 'Subtipo · Arsenal' : 'Subtype · Armory'}
              </span>
            </div>
          ) : null;

          if (!group.unlocked) {
            return (
              <Fragment key={group.item.id}>
                {mobileSubHeader}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-600 flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                    <Lock
                      className="w-3.5 h-3.5 text-slate-400"
                      aria-hidden="true"
                    />
                    <span>{itemName}</span>
                  </span>
                  <span className="font-mono text-slate-500">
                    {group.unlockHqRequired !== null
                      ? `${language === 'pt' ? 'QG' : 'HQ'} ${group.unlockHqRequired}`
                      : group.unlockArmoryRequired !== null
                        ? `${language === 'pt' ? 'Arsenal' : 'Armory'} ${group.unlockArmoryRequired}`
                        : language === 'pt'
                          ? 'Bloqueado'
                          : 'Locked'}
                  </span>
                </div>
              </Fragment>
            );
          }

          return (
            <Fragment key={group.item.id}>
              {mobileSubHeader}
              <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-200">
                  <div className="flex items-center gap-2.5 min-w-0">
                    {(() => {
                      const imgSrc = getBbItemImageSrc(group.item.id);
                      if (imgSrc) {
                        return (
                          <img
                            src={imgSrc}
                            alt={itemName}
                            draggable={false}
                            className="w-10 h-10 object-contain shrink-0 select-none drop-shadow-2xs"
                          />
                        );
                      }
                      return (
                        <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                          <ItemTypeIcon
                            category={group.item.category}
                            type={group.item.type}
                            className="w-4 h-4"
                          />
                        </div>
                      );
                    })()}
                    <div className="min-w-0">
                      <h3 className="text-sm font-bold text-slate-900 truncate">
                        {itemName}
                      </h3>
                      <div className="text-[11px] text-slate-500 font-mono tabular-nums">
                        {group.totalRemainingUpgrades}{' '}
                        {language === 'pt'
                          ? group.totalRemainingUpgrades === 1
                            ? 'melhoria'
                            : 'melhorias'
                          : group.totalRemainingUpgrades === 1
                            ? 'upgrade'
                            : 'upgrades'}
                        {group.unlockedMineQuantity !== null &&
                        group.unlockedMineQuantity > 0
                          ? ` · ×${group.unlockedMineQuantity} ${language === 'pt' ? 'minas' : 'mines'}`
                          : group.instanceCount > 1
                            ? ` · ×${group.instanceCount}`
                            : ''}
                      </div>
                    </div>
                  </div>

                  {(group.totalRemainingUpgrades > 0 ||
                    group.activeUpgradeCount > 0) && (
                    <span className="font-mono tabular-nums text-xs font-semibold text-slate-800 whitespace-nowrap shrink-0">
                      {formatBuildTimeSeconds(
                        group.totalBuildTimeSeconds + group.activeRemainingSeconds,
                      )}
                    </span>
                  )}
                </div>

                {group.totalRemainingUpgrades > 0 && (
                  <div className="px-4 py-2 bg-slate-50/50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="text-slate-600 font-medium">Total:</span>
                    <InlineResourceList
                      costs={group.resourceTotals}
                      exact={exactNumbers}
                      size="xs"
                    />
                  </div>
                )}

                <div className="divide-y divide-slate-200">
                  {group.instances.map((inst) => (
                    <div
                      key={inst.instanceIndex}
                      className="p-3.5 space-y-3 bg-white"
                    >
                      <InstanceLevelControls
                        group={group}
                        instance={inst}
                        currentArmoryLevel={currentArmoryLevel}
                        language={language}
                        onStartUpgrade={onStartUpgrade}
                        onCompleteUpgrade={onCompleteUpgrade}
                        onEditUpgradeTimer={onEditUpgradeTimer}
                        onCalculateUpgrade={onCalculateUpgrade}
                      />
                      <InstanceUpgradesCellContent
                        group={group}
                        instance={inst}
                        itemMaxFileLevel={group.item.maxLevel}
                        currentArmoryLevel={currentArmoryLevel}
                        exact={exactNumbers}
                        language={language}
                        nowMs={nowMs}
                        onOpenAllLevels={handleOpenAllLevels}
                      />
                    </div>
                  ))}
                </div>
              </section>
            </Fragment>
          );
        })}
      </div>

      {allLevelsTarget && (
        <TrackerAllLevelsModal
          group={allLevelsTarget.group}
          instance={allLevelsTarget.instance}
          currentArmoryLevel={currentArmoryLevel}
          exact={exactNumbers}
          language={language}
          onClose={() => setAllLevelsTarget(null)}
        />
      )}
    </div>
  );
}
