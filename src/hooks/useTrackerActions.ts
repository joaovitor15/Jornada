import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type {
  ActiveUpgradeTimer,
  ActiveUpgradesMap,
  ArmoryCapMode,
  ItemGroupPlan,
  StaticLevelData,
  TrackerCatalogItem,
  TrackerLanguage,
  TrackerProgressMap,
} from '../types/tracker';
import {
  HQ_ITEM_ID,
  getActiveUpgradeKey,
  getTrackerItemName,
} from '../utils/trackerData';
import {
  downloadProgressJson,
  type SavedTrackerState,
} from '../utils/trackerStorage';
import type { PendingUpgradeConfirm } from '../components/tracker/UpgradeConfirmModal';

type ResolveExpiredTimersFn = (
  builtCatalog: TrackerCatalogItem[],
  currentHq: number,
  currentProgress: TrackerProgressMap,
  currentTimers: ActiveUpgradesMap,
  referenceNowMs: number,
) => {
  nextHq: number;
  nextProgress: TrackerProgressMap;
  nextTimers: ActiveUpgradesMap;
  completedNames: string[];
};

interface UseTrackerActionsParams {
  catalog: TrackerCatalogItem[];
  language: TrackerLanguage;
  hqLevel: number;
  hqMaxLevel: number;
  armoryCapMode: ArmoryCapMode;
  progressMap: TrackerProgressMap;
  activeUpgrades: ActiveUpgradesMap;
  allGroups: ItemGroupPlan[];
  nextHqLevelData: StaticLevelData | null;
  setHqLevel: Dispatch<SetStateAction<number>>;
  setArmoryCapMode: Dispatch<SetStateAction<ArmoryCapMode>>;
  setProgressMap: Dispatch<SetStateAction<TrackerProgressMap>>;
  setActiveUpgrades: Dispatch<SetStateAction<ActiveUpgradesMap>>;
  setNowMs: Dispatch<SetStateAction<number>>;
  setPendingUpgradeConfirm: Dispatch<
    SetStateAction<PendingUpgradeConfirm | null>
  >;
  resolveExpiredTimers: ResolveExpiredTimersFn;
  showNotice: (message: string, withUndo?: SavedTrackerState) => void;
}

export function useTrackerActions({
  catalog,
  language,
  hqLevel,
  hqMaxLevel,
  armoryCapMode,
  progressMap,
  activeUpgrades,
  allGroups,
  nextHqLevelData,
  setHqLevel,
  setArmoryCapMode,
  setProgressMap,
  setActiveUpgrades,
  setNowMs,
  setPendingUpgradeConfirm,
  resolveExpiredTimers,
  showNotice,
}: UseTrackerActionsParams) {
  const handleGlobalHqChange = useCallback(
    (nextHq: number) => {
      const clamped = Math.max(1, Math.min(hqMaxLevel, nextHq));
      setHqLevel(clamped);
      const hqKey = getActiveUpgradeKey(HQ_ITEM_ID, 0);
      setActiveUpgrades((prev) => {
        if (!prev[hqKey]) return prev;
        const copy = { ...prev };
        delete copy[hqKey];
        return copy;
      });
    },
    [hqMaxLevel, setActiveUpgrades, setHqLevel],
  );

  const handleSetInstanceLevel = useCallback(
    (itemId: number, instanceIndex: number, nextLevel: number) => {
      if (itemId === HQ_ITEM_ID) {
        handleGlobalHqChange(nextLevel);
        return;
      }

      const group = allGroups.find((g) => g.item.id === itemId);
      if (!group || !group.unlocked) return;

      const minLv =
        group.instances[instanceIndex]?.minSelectableLevel ??
        group.item.initialLevel;
      const clamped = Math.max(
        minLv,
        Math.min(group.upgradableMaxLevel, nextLevel),
      );
      const key = String(itemId);

      setProgressMap((prev) => {
        const existing = prev[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        const nextInstances = [...existing.instanceLevels];
        while (nextInstances.length < group.instanceCount) {
          nextInstances.push(group.item.initialLevel);
        }
        nextInstances[instanceIndex] = clamped;

        return {
          ...prev,
          [key]: {
            instanceLevels: nextInstances,
            customTargetLevel: existing.customTargetLevel,
          },
        };
      });

      const timerKey = getActiveUpgradeKey(itemId, instanceIndex);
      setActiveUpgrades((prev) => {
        if (!prev[timerKey]) return prev;
        const copy = { ...prev };
        delete copy[timerKey];
        return copy;
      });
    },
    [allGroups, handleGlobalHqChange, setActiveUpgrades, setProgressMap],
  );

  const executeStartUpgrade = useCallback(
    (itemId: number, instanceIndex: number) => {
      const group = allGroups.find((g) => g.item.id === itemId);
      if (!group || !group.unlocked) return;
      const instance = group.instances[instanceIndex];
      if (!instance) return;
      if (instance.currentLevel >= instance.upgradableMaxLevel) return;

      const targetLevel = instance.currentLevel + 1;
      const levelData = group.item.levels.find(
        (lv) => lv.level === targetLevel,
      );
      if (!levelData) return;

      // Se a melhoria for instantânea (build_time === 0), conclui na hora
      if (levelData.build_time <= 0) {
        handleSetInstanceLevel(itemId, instanceIndex, targetLevel);
        return;
      }

      const startedAt = Date.now();
      const totalDurationSeconds = levelData.build_time;
      const timer: ActiveUpgradeTimer = {
        itemId,
        instanceIndex,
        targetLevel,
        startedAt,
        endsAt: startedAt + totalDurationSeconds * 1000,
        totalDurationSeconds,
      };

      setNowMs(startedAt);
      setActiveUpgrades((prev) => ({
        ...prev,
        [getActiveUpgradeKey(itemId, instanceIndex)]: timer,
      }));
    },
    [allGroups, handleSetInstanceLevel, setActiveUpgrades, setNowMs],
  );

  const executeStartHqUpgrade = useCallback(() => {
    if (!nextHqLevelData) return;
    if (nextHqLevelData.build_time <= 0) {
      handleGlobalHqChange(nextHqLevelData.level);
      return;
    }

    const startedAt = Date.now();
    const totalDurationSeconds = nextHqLevelData.build_time;
    const timer: ActiveUpgradeTimer = {
      itemId: HQ_ITEM_ID,
      instanceIndex: 0,
      targetLevel: nextHqLevelData.level,
      startedAt,
      endsAt: startedAt + totalDurationSeconds * 1000,
      totalDurationSeconds,
    };

    setNowMs(startedAt);
    setActiveUpgrades((prev) => ({
      ...prev,
      [getActiveUpgradeKey(HQ_ITEM_ID, 0)]: timer,
    }));
  }, [nextHqLevelData, handleGlobalHqChange, setActiveUpgrades, setNowMs]);

  const executeCompleteUpgrade = useCallback(
    (timer: ActiveUpgradeTimer) => {
      if (timer.itemId === HQ_ITEM_ID) {
        handleGlobalHqChange(timer.targetLevel);
      } else {
        handleSetInstanceLevel(
          timer.itemId,
          timer.instanceIndex,
          timer.targetLevel,
        );
      }
      const timerKey = getActiveUpgradeKey(timer.itemId, timer.instanceIndex);
      setActiveUpgrades((prev) => {
        if (!prev[timerKey]) return prev;
        const copy = { ...prev };
        delete copy[timerKey];
        return copy;
      });
    },
    [handleGlobalHqChange, handleSetInstanceLevel, setActiveUpgrades],
  );

  const requestStartUpgrade = useCallback(
    (itemId: number, instanceIndex: number) => {
      const group = allGroups.find((g) => g.item.id === itemId);
      if (!group || !group.unlocked) return;
      const instance = group.instances[instanceIndex];
      if (!instance || instance.currentLevel >= instance.upgradableMaxLevel) {
        return;
      }
      const targetLevel = instance.currentLevel + 1;
      const levelData = group.item.levels.find(
        (lv) => lv.level === targetLevel,
      );
      if (!levelData) return;

      const itemName = getTrackerItemName(group.item, language);
      const label =
        group.instanceCount > 1
          ? `${itemName} #${instanceIndex + 1}`
          : itemName;

      setPendingUpgradeConfirm({
        kind: 'start',
        itemId,
        instanceIndex,
        label,
        fromLevel: instance.currentLevel,
        targetLevel,
        buildCost: levelData.build_cost,
        buildTimeSeconds: levelData.build_time,
      });
    },
    [allGroups, language, setPendingUpgradeConfirm],
  );

  const requestStartHqUpgrade = useCallback(() => {
    if (!nextHqLevelData) return;
    setPendingUpgradeConfirm({
      kind: 'start',
      itemId: HQ_ITEM_ID,
      instanceIndex: 0,
      label: language === 'pt' ? 'Quartel-General' : 'Headquarters',
      fromLevel: hqLevel,
      targetLevel: nextHqLevelData.level,
      buildCost: nextHqLevelData.build_cost,
      buildTimeSeconds: nextHqLevelData.build_time,
    });
  }, [hqLevel, language, nextHqLevelData, setPendingUpgradeConfirm]);

  const requestCompleteUpgrade = useCallback(
    (timer: ActiveUpgradeTimer) => {
      if (timer.itemId === HQ_ITEM_ID) {
        setPendingUpgradeConfirm({
          kind: 'complete',
          label: language === 'pt' ? 'Quartel-General' : 'Headquarters',
          timer,
        });
        return;
      }
      const group = allGroups.find((g) => g.item.id === timer.itemId);
      const itemName = group ? getTrackerItemName(group.item, language) : 'Item';
      const label = group
        ? group.instanceCount > 1
          ? `${itemName} #${timer.instanceIndex + 1}`
          : itemName
        : 'Item';
      setPendingUpgradeConfirm({
        kind: 'complete',
        label,
        timer,
      });
    },
    [allGroups, language, setPendingUpgradeConfirm],
  );

  const handleConfirmPendingUpgrade = useCallback(
    (pending: PendingUpgradeConfirm) => {
      if (pending.kind === 'start') {
        if (pending.itemId === HQ_ITEM_ID) {
          executeStartHqUpgrade();
        } else {
          executeStartUpgrade(pending.itemId, pending.instanceIndex);
        }
      } else {
        executeCompleteUpgrade(pending.timer);
      }
    },
    [executeCompleteUpgrade, executeStartHqUpgrade, executeStartUpgrade],
  );

  const handleUpdateTimerRemaining = useCallback(
    (timer: ActiveUpgradeTimer, remainingSeconds: number) => {
      const safeRem = Math.max(
        1,
        Math.min(timer.totalDurationSeconds, Math.trunc(remainingSeconds)),
      );
      const now = Date.now();
      const endsAt = now + safeRem * 1000;
      const startedAt = endsAt - timer.totalDurationSeconds * 1000;
      const timerKey = getActiveUpgradeKey(timer.itemId, timer.instanceIndex);

      setNowMs(now);
      setActiveUpgrades((prev) => ({
        ...prev,
        [timerKey]: {
          ...timer,
          startedAt,
          endsAt,
        },
      }));
    },
    [setActiveUpgrades, setNowMs],
  );

  const handleQuickEditSave = useCallback(
    (
      nextHqLevel: number,
      nextProgress: TrackerProgressMap,
      changedCount: number,
    ) => {
      if (changedCount === 0) return;
      const backup: SavedTrackerState = {
        hqLevel,
        armoryCapMode,
        progress: progressMap,
        activeUpgrades,
      };
      const clampedHq = Math.max(1, Math.min(hqMaxLevel, nextHqLevel));
      const hqChanged = clampedHq !== hqLevel;
      if (hqChanged) {
        setHqLevel(clampedHq);
      }
      setProgressMap(nextProgress);
      // Limpa timers de instâncias (ou QG) cujo nível foi alterado manualmente no modal
      setActiveUpgrades((prev) => {
        const nextTimers = { ...prev };
        let mutated = false;
        for (const [k, timer] of Object.entries(nextTimers)) {
          if (timer.itemId === HQ_ITEM_ID) {
            if (hqChanged) {
              delete nextTimers[k];
              mutated = true;
            }
            continue;
          }
          const prevLv =
            progressMap[String(timer.itemId)]?.instanceLevels[
              timer.instanceIndex
            ];
          const nextLv =
            nextProgress[String(timer.itemId)]?.instanceLevels[
              timer.instanceIndex
            ];
          if (prevLv !== nextLv) {
            delete nextTimers[k];
            mutated = true;
          }
        }
        return mutated ? nextTimers : prev;
      });
      showNotice(
        `${changedCount} ${
          changedCount === 1 ? 'item atualizado' : 'itens atualizados'
        } na edição rápida.`,
        backup,
      );
    },
    [
      activeUpgrades,
      armoryCapMode,
      hqLevel,
      hqMaxLevel,
      progressMap,
      setActiveUpgrades,
      setHqLevel,
      setProgressMap,
      showNotice,
    ],
  );

  const handleExport = useCallback(() => {
    downloadProgressJson({
      hqLevel,
      armoryCapMode,
      progress: progressMap,
      activeUpgrades,
    });
    showNotice(`Progresso do QG ${hqLevel} exportado em JSON.`);
  }, [hqLevel, armoryCapMode, progressMap, activeUpgrades, showNotice]);

  const handleImportApply = useCallback(
    (
      payload: {
        hqLevel: number;
        armoryCapMode: ArmoryCapMode;
        progress: TrackerProgressMap;
        activeUpgrades: ActiveUpgradesMap;
      },
      summaryText: string,
    ) => {
      const now = Date.now();
      const resolved = resolveExpiredTimers(
        catalog,
        payload.hqLevel,
        payload.progress,
        payload.activeUpgrades,
        now,
      );
      setHqLevel(resolved.nextHq);
      setArmoryCapMode(payload.armoryCapMode);
      setProgressMap(resolved.nextProgress);
      setActiveUpgrades(resolved.nextTimers);
      setNowMs(now);
      showNotice(summaryText);
    },
    [
      catalog,
      resolveExpiredTimers,
      setActiveUpgrades,
      setArmoryCapMode,
      setHqLevel,
      setNowMs,
      setProgressMap,
      showNotice,
    ],
  );

  return {
    executeCompleteUpgrade,
    requestStartUpgrade,
    requestStartHqUpgrade,
    requestCompleteUpgrade,
    handleConfirmPendingUpgrade,
    handleUpdateTimerRemaining,
    handleQuickEditSave,
    handleExport,
    handleImportApply,
  };
}
