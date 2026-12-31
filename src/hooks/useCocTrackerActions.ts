import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type {
  CocActiveUpgrade,
  CocCatalogItem,
  CocGoldPassBoosts,
  CocImportResult,
  CocItemGroupPlan,
  CocLanguage,
  CocLevelEntry,
  CocTrackerState,
  CocVillageState,
  CocWallCountsMap,
} from '../types/coc';
import { getCocActiveUpgradeKey, getCocItemLabel } from '../utils/cocData';
import type { CocPendingConfirm } from '../components/coc/CocModals';

interface UseCocTrackerActionsParams {
  state: CocTrackerState;
  setState: Dispatch<SetStateAction<CocTrackerState>>;
  setNowMs: Dispatch<SetStateAction<number>>;
  setPendingConfirm: Dispatch<SetStateAction<CocPendingConfirm | null>>;
  updateCurrentVillage: (updater: (prev: CocVillageState) => CocVillageState) => void;
  showNotice: (msg: string, withUndo?: CocTrackerState) => void;
  hallId: number;
  hallItem: CocCatalogItem | null;
  hallMaxLevel: number;
  hallLevel: number;
  nextHallLevelData: CocLevelEntry | null;
  allGroups: CocItemGroupPlan[];
  language: CocLanguage;
}

export function useCocTrackerActions({
  state,
  setState,
  setNowMs,
  setPendingConfirm,
  updateCurrentVillage,
  showNotice,
  hallId,
  hallItem,
  hallMaxLevel,
  hallLevel,
  nextHallLevelData,
  allGroups,
  language,
}: UseCocTrackerActionsParams) {
  const setInstanceLevel = useCallback(
    (itemId: number, instanceIndex: number, nextLv: number) => {
      if (itemId === hallId) {
        const clamped = Math.max(1, Math.min(hallMaxLevel, nextLv));
        updateCurrentVillage((prev) => {
          const timers = { ...prev.activeUpgrades };
          delete timers[getCocActiveUpgradeKey(hallId, 0)];
          return { ...prev, hallLevel: clamped, activeUpgrades: timers };
        });
        return;
      }

      const group = allGroups.find((g) => g.item.id === itemId);
      if (!group) return;
      const clamped = Math.max(
        group.item.initialLevel,
        Math.min(group.item.maxLevel, nextLv),
      );
      const key = String(itemId);
      const timerKey = getCocActiveUpgradeKey(itemId, instanceIndex);

      updateCurrentVillage((prev) => {
        const arr = [...(prev.levels[key] ?? [])];
        const minLen = Math.max(group.instanceCount, instanceIndex + 1);
        while (arr.length < minLen) {
          arr.push(group.item.initialLevel);
        }
        arr[instanceIndex] = clamped;
        const timers = { ...prev.activeUpgrades };
        delete timers[timerKey];
        return {
          ...prev,
          levels: { ...prev.levels, [key]: arr },
          activeUpgrades: timers,
        };
      });
    },
    [hallId, hallMaxLevel, allGroups, updateCurrentVillage],
  );

  const executeStartUpgrade = useCallback(
    (itemId: number, instanceIndex: number) => {
      if (itemId === hallId) {
        if (!nextHallLevelData) return;
        if (nextHallLevelData.timeSeconds <= 0) {
          setInstanceLevel(hallId, 0, nextHallLevelData.level);
          return;
        }
        const startedAt = Date.now();
        const dur = nextHallLevelData.timeSeconds;
        setNowMs(startedAt);
        updateCurrentVillage((prev) => ({
          ...prev,
          activeUpgrades: {
            ...prev.activeUpgrades,
            [getCocActiveUpgradeKey(hallId, 0)]: {
              itemId: hallId,
              instanceIndex: 0,
              targetLevel: nextHallLevelData.level,
              startedAt,
              endsAt: startedAt + dur * 1000,
              totalDurationSeconds: dur,
            },
          },
        }));
        return;
      }

      const group = allGroups.find((g) => g.item.id === itemId);
      const inst = group?.instances.find((i) => i.instanceIndex === instanceIndex);
      if (!group || !inst || inst.currentLevel >= inst.upgradableMaxLevel) return;
      const targetLevel = inst.currentLevel + 1;
      const lvData = group.item.levels.find((l) => l.level === targetLevel);
      if (!lvData) return;

      if (lvData.timeSeconds <= 0) {
        setInstanceLevel(itemId, instanceIndex, targetLevel);
        return;
      }

      const startedAt = Date.now();
      const dur = lvData.timeSeconds;
      setNowMs(startedAt);
      updateCurrentVillage((prev) => ({
        ...prev,
        activeUpgrades: {
          ...prev.activeUpgrades,
          [getCocActiveUpgradeKey(itemId, instanceIndex)]: {
            itemId,
            instanceIndex,
            targetLevel,
            startedAt,
            endsAt: startedAt + dur * 1000,
            totalDurationSeconds: dur,
          },
        },
      }));
    },
    [
      hallId,
      nextHallLevelData,
      allGroups,
      setInstanceLevel,
      setNowMs,
      updateCurrentVillage,
    ],
  );

  const executeCompleteUpgrade = useCallback(
    (timer: CocActiveUpgrade) => {
      setInstanceLevel(timer.itemId, timer.instanceIndex, timer.targetLevel);
    },
    [setInstanceLevel],
  );

  const requestStartUpgrade = useCallback(
    (itemId: number, instanceIndex: number) => {
      const group = allGroups.find((g) => g.item.id === itemId);
      const displayIdx =
        group?.instances.findIndex((i) => i.instanceIndex === instanceIndex) ?? -1;
      const inst = displayIdx >= 0 ? group?.instances[displayIdx] : undefined;
      if (!group || !inst || inst.currentLevel >= inst.upgradableMaxLevel) return;
      const targetLevel = inst.currentLevel + 1;
      const lvData = group.item.levels.find((l) => l.level === targetLevel);
      if (!lvData) return;

      // Equipamentos e ajudantes (instantâneos) sobem direto sem atrito se o usuário quiser,
      // mas manter confirmação rápida garante zero clique acidental!
      const baseName = getCocItemLabel(group.item, language);
      const itemLabel =
        group.instanceCount > 1
          ? `${baseName} #${displayIdx + 1}`
          : baseName;
      const label =
        group.item.category === 'supercharge'
          ? `${itemLabel} · ${language === 'pt' ? 'Supercarga' : 'Supercharge'}`
          : itemLabel;

      setPendingConfirm({
        kind: 'start',
        itemId,
        instanceIndex,
        label,
        fromLevel: inst.currentLevel,
        targetLevel,
        cost: lvData.cost,
        timeSeconds: lvData.timeSeconds,
      });
    },
    [allGroups, language, setPendingConfirm],
  );

  const requestStartHallUpgrade = useCallback(() => {
    if (!hallItem || !nextHallLevelData) return;
    setPendingConfirm({
      kind: 'start',
      itemId: hallId,
      instanceIndex: 0,
      label: getCocItemLabel(hallItem, language),
      fromLevel: hallLevel,
      targetLevel: nextHallLevelData.level,
      cost: nextHallLevelData.cost,
      timeSeconds: nextHallLevelData.timeSeconds,
    });
  }, [hallItem, nextHallLevelData, hallId, language, hallLevel, setPendingConfirm]);

  const requestCompleteUpgrade = useCallback(
    (timer: CocActiveUpgrade) => {
      if (timer.itemId === hallId && hallItem) {
        setPendingConfirm({
          kind: 'complete',
          label: getCocItemLabel(hallItem, language),
          timer,
        });
        return;
      }
      const group = allGroups.find((g) => g.item.id === timer.itemId);
      const baseName = group ? getCocItemLabel(group.item, language) : 'Item';
      const displayIdx =
        group?.instances.findIndex((i) => i.instanceIndex === timer.instanceIndex) ??
        -1;
      const itemLabel =
        group && group.instanceCount > 1
          ? `${baseName} #${(displayIdx >= 0 ? displayIdx : timer.instanceIndex) + 1}`
          : baseName;
      const label =
        group?.item.category === 'supercharge'
          ? `${itemLabel} · ${language === 'pt' ? 'Supercarga' : 'Supercharge'}`
          : itemLabel;
      setPendingConfirm({ kind: 'complete', label, timer });
    },
    [hallId, hallItem, allGroups, language, setPendingConfirm],
  );

  const handleConfirmPending = useCallback(
    (pending: CocPendingConfirm) => {
      if (pending.kind === 'start') {
        executeStartUpgrade(pending.itemId, pending.instanceIndex);
      } else {
        executeCompleteUpgrade(pending.timer);
      }
    },
    [executeStartUpgrade, executeCompleteUpgrade],
  );

  const handleUpdateTimerRemaining = useCallback(
    (timer: CocActiveUpgrade, remainingSeconds: number) => {
      const safeRem = Math.max(1, Math.trunc(remainingSeconds));
      const now = Date.now();
      const endsAt = now + safeRem * 1000;
      const totalDur = Math.max(timer.totalDurationSeconds, safeRem);
      const startedAt = endsAt - totalDur * 1000;
      const timerKey = getCocActiveUpgradeKey(timer.itemId, timer.instanceIndex);
      setNowMs(now);
      updateCurrentVillage((prev) => ({
        ...prev,
        activeUpgrades: {
          ...prev.activeUpgrades,
          [timerKey]: {
            ...timer,
            startedAt,
            endsAt,
            totalDurationSeconds: totalDur,
          },
        },
      }));
    },
    [setNowMs, updateCurrentVillage],
  );

  const handleQuickEditSave = useCallback(
    (
      nextHallLevel: number,
      nextLevels: Record<string, number[]>,
      changedCount: number,
    ) => {
      if (changedCount === 0) return;
      const backup = state;
      updateCurrentVillage((prev) => ({
        ...prev,
        hallLevel: Math.max(1, Math.min(hallMaxLevel, nextHallLevel)),
        levels: nextLevels,
      }));
      showNotice(
        language === 'pt'
          ? `${changedCount} ${changedCount === 1 ? 'item atualizado' : 'itens atualizados'}.`
          : `${changedCount} ${changedCount === 1 ? 'item updated' : 'items updated'}.`,
        backup,
      );
    },
    [state, updateCurrentVillage, hallMaxLevel, showNotice, language],
  );

  const handleUpdateWalls = useCallback(
    (nextWalls: CocWallCountsMap) => {
      updateCurrentVillage((prev) => ({
        ...prev,
        walls: nextWalls,
      }));
    },
    [updateCurrentVillage],
  );

  const handleSavePassBoosts = useCallback(
    (nextBoosts: CocGoldPassBoosts) => {
      const backup = state;
      setState((prev) => ({ ...prev, boosts: nextBoosts }));
      const hasAny =
        nextBoosts.builderBoostPct > 0 || nextBoosts.researchBoostPct > 0;
      showNotice(
        language === 'pt'
          ? hasAny
            ? `Passe Dourado salvo (Construtor -${nextBoosts.builderBoostPct}% · Pesquisa -${nextBoosts.researchBoostPct}%).`
            : 'Descontos do Passe Dourado desativados (0%).'
          : hasAny
            ? `Gold Pass saved (Builder -${nextBoosts.builderBoostPct}% · Research -${nextBoosts.researchBoostPct}%).`
            : 'Gold Pass discounts disabled (0%).',
        backup,
      );
    },
    [state, setState, showNotice, language],
  );

  const handleImported = useCallback(
    (result: CocImportResult) => {
      if (!result.state) return;
      const backup = state;
      setState(result.state);
      setNowMs(Date.now());
      const parts: string[] = [];
      if (result.homeHallLevel) parts.push(`CV ${result.homeHallLevel}`);
      if (result.bbHallLevel) parts.push(`CC ${result.bbHallLevel}`);
      if (result.importedTimers > 0) {
        parts.push(`${result.importedTimers} timers`);
      }
      showNotice(
        language === 'pt'
          ? `Vila importada com sucesso (${parts.join(' · ')}).`
          : `Village imported successfully (${parts.join(' · ')}).`,
        backup,
      );
    },
    [state, setState, setNowMs, showNotice, language],
  );

  return {
    executeCompleteUpgrade,
    requestStartUpgrade,
    requestStartHallUpgrade,
    requestCompleteUpgrade,
    handleConfirmPending,
    handleUpdateTimerRemaining,
    handleQuickEditSave,
    handleUpdateWalls,
    handleSavePassBoosts,
    handleImported,
  };
}
