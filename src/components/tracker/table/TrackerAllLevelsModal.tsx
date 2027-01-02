import { useEffect } from 'react';
import { X } from 'lucide-react';
import type {
  InstanceUpgradePlan,
  ItemGroupPlan,
  TrackerLanguage,
} from '../../../types/tracker';
import {
  formatBuildTimeSeconds,
  formatNumber,
  getTrackerItemName,
} from '../../../utils/trackerData';
import { getBbItemImageSrc } from '../../../utils/trackerImages';
import {
  InlineResourceList,
  ItemTypeIcon,
  UpgradeStepRow,
} from './TrackerTableCells';

export function TrackerAllLevelsModal({
  group,
  instance,
  currentArmoryLevel,
  exact,
  language,
  onClose,
}: {
  group: ItemGroupPlan;
  instance: InstanceUpgradePlan;
  currentArmoryLevel: number;
  exact: boolean;
  language: TrackerLanguage;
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

  const itemName = getTrackerItemName(group.item, language);
  const displayPos = group.instances.findIndex(
    (x) => x.instanceIndex === instance.instanceIndex,
  );
  const title =
    group.instanceCount > 1
      ? `${itemName} #${(displayPos >= 0 ? displayPos : instance.instanceIndex) + 1}`
      : itemName;

  const imgSrc = getBbItemImageSrc(group.item.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bb-all-levels-modal-title"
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
                <ItemTypeIcon
                  category={group.item.category}
                  type={group.item.type}
                  className="w-5 h-5"
                />
              </div>
            )}
            <div className="min-w-0">
              <h2
                id="bb-all-levels-modal-title"
                className="text-base sm:text-lg font-bold text-slate-900 truncate"
              >
                {title}
              </h2>
              <p className="text-xs text-slate-600 font-mono tabular-nums">
                {language === 'pt' ? 'Nv' : 'Lv'} {instance.currentLevel}/
                {instance.maxAllowedLevel}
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
        </div>

        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50/80 flex flex-wrap items-center justify-between gap-3">
          <div
            title={`${language === 'pt' ? 'Tempo total' : 'Total time'}: ${formatNumber(
              instance.totalBuildTimeSeconds,
            )} ${language === 'pt' ? 'segundos' : 'seconds'}`}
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
            <InlineResourceList
              costs={instance.resourceTotals}
              exact={exact}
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
