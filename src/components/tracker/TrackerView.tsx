import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertTriangle,
  Crosshair,
  Crown,
  Flag,
  Flame,
  Hammer,
  Settings,
  Shield,
  Swords,
  Warehouse,
} from 'lucide-react';
import { useTrackerActions } from '../../hooks/useTrackerActions';
import {
  useTrackerSync,
  type TrackerSyncSnapshot,
} from '../../hooks/useTrackerSync';
import { ScreenHeader } from '../ScreenHeader';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import { ToastNotice } from '../ToastNotice';
import type {
  ActiveUpgradeTimer,
  ActiveUpgradesMap,
  ArmoryCapMode,
  ItemGroupPlan,
  TrackerCatalogItem,
  TrackerLanguage,
  TrackerProgressMap,
  TrackerSectionKey,
  TrackerTranslationsMap,
} from '../../types/tracker';
import {
  HQ_ITEM_ID,
  TRACKER_SECTIONS,
  computeItemGroupPlan,
  computeMaxHqProjection,
  computeSectionTotals,
  getActiveUpgradeKey,
  getCurrentArmoryLevel,
  getMaxArmoryForHq,
  getTrackerItemName,
  getTrackerSectionColumnHeader,
  loadTrackerStaticBundle,
} from '../../utils/trackerData';
import {
  type SavedTrackerState,
  loadSavedTrackerState,
  loadTrackerLanguage,
  saveTrackerLanguage,
  saveTrackerState,
} from '../../utils/trackerStorage';
import type {
  CalculatorState,
  ComparisonMode,
  ResourceKey,
} from '../../types/resources';
import { BulkEditLevelsModal } from './BulkEditLevelsModal';
import { ClashNinjaTable } from './ClashNinjaTable';
import { EditUpgradeTimerModal } from './EditUpgradeTimerModal';
import {
  HqOverviewPanel,
  computeSectionProgressList,
  getNextHqExtraUnlockNames,
} from './HqOverviewPanel';
import { MaxHqProjectionPanel } from './MaxHqProjectionPanel';
import { ResourceBalancesModal } from './ResourceBalancesModal';
import { TrackerImportModal } from './TrackerImportModal';
import { TrackerResourcesSidebar } from './TrackerResourcesSidebar';
import { TrackerSettingsModal } from './TrackerSettingsModal';
import {
  type PendingUpgradeConfirm,
  UpgradeConfirmModal,
} from './UpgradeConfirmModal';
import {
  type UpgradeCalcTarget,
  UpgradeResourceResultModal,
} from './UpgradeResourceResultModal';

type TrackerTabKey = Exclude<TrackerSectionKey, 'all'> | 'max_hq';

interface TrackerViewProps {
  user: User | null;
  onVoltar: () => void;
  onAbrirRecrutamento: () => void;
  calculatorState: CalculatorState;
  modoComparacao: ComparisonMode;
  onModoComparacaoChange: (modo: ComparisonMode) => void;
  onBaseChange: (recurso: ResourceKey, valor: string) => void;
  onBarcoChange: (recurso: ResourceKey, valor: string) => void;
  onLimparRecursos: () => void;
  temRecursosPreenchidos: boolean;
  initialOpenCalculadora?: boolean;
  onInitialCalculadoraHandled?: () => void;
}

const SECTION_ICONS: Record<Exclude<TrackerSectionKey, 'all'>, React.ReactNode> =
  {
    defense: <Crosshair className="w-4 h-4" />,
    army: <Swords className="w-4 h-4" />,
    resource: <Warehouse className="w-4 h-4" />,
    support: <Hammer className="w-4 h-4" />,
    troops: <Shield className="w-4 h-4" />,
    gunboat_abilities: <Flame className="w-4 h-4" />,
    heroes: <Crown className="w-4 h-4" />,
  };

export function TrackerView({
  user,
  onVoltar,
  onAbrirRecrutamento,
  calculatorState,
  modoComparacao,
  onModoComparacaoChange,
  onBaseChange,
  onBarcoChange,
  onLimparRecursos,
  temRecursosPreenchidos,
  initialOpenCalculadora = false,
  onInitialCalculadoraHandled,
}: TrackerViewProps) {
  const [catalog, setCatalog] = useState<TrackerCatalogItem[]>([]);
  const [translations, setTranslations] = useState<TrackerTranslationsMap>({});
  const [language, setLanguage] = useState<TrackerLanguage>(() =>
    loadTrackerLanguage(),
  );
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [hqLevel, setHqLevel] = useState<number>(1);
  const [armoryCapMode, setArmoryCapMode] =
    useState<ArmoryCapMode>('hq_max_armory');
  const [progressMap, setProgressMap] = useState<TrackerProgressMap>({});
  const [activeUpgrades, setActiveUpgrades] = useState<ActiveUpgradesMap>({});
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [hydrated, setHydrated] = useState(false);

  const [activeTab, setActiveTab] = useState<TrackerTabKey>('defense');
  const [builderCount, setBuilderCount] = useState<1 | 2>(1);
  const [hideMaxed, setHideMaxed] = useState(false);

  const handleLanguageChange = useCallback((nextLang: TrackerLanguage) => {
    setLanguage(nextLang);
    saveTrackerLanguage(nextLang);
  }, []);

  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [calculatorModalOpen, setCalculatorModalOpen] = useState(false);
  const [calcResultTarget, setCalcResultTarget] =
    useState<UpgradeCalcTarget | null>(null);
  const [editingTimerState, setEditingTimerState] = useState<{
    timer: ActiveUpgradeTimer;
    label: string;
  } | null>(null);
  const [pendingUpgradeConfirm, setPendingUpgradeConfirm] =
    useState<PendingUpgradeConfirm | null>(null);

  useEffect(() => {
    if (!initialOpenCalculadora) return;
    setCalculatorModalOpen(true);
    onInitialCalculadoraHandled?.();
  }, [initialOpenCalculadora, onInitialCalculadoraHandled]);

  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<SavedTrackerState | null>(
    null,
  );
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (message: string, withUndo?: SavedTrackerState) => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNoticeText(message);
      setUndoSnapshot(withUndo ?? null);
      noticeTimerRef.current = window.setTimeout(() => {
        setNoticeText(null);
        setUndoSnapshot(null);
        noticeTimerRef.current = null;
      }, 6000);
    },
    [],
  );

  const resolveExpiredTimers = useCallback(
    (
      builtCatalog: TrackerCatalogItem[],
      currentHq: number,
      currentProgress: TrackerProgressMap,
      currentTimers: ActiveUpgradesMap,
      referenceNowMs: number,
    ): {
      nextHq: number;
      nextProgress: TrackerProgressMap;
      nextTimers: ActiveUpgradesMap;
      completedNames: string[];
    } => {
      const entries = Object.entries(currentTimers);
      const expired = entries.filter(([, t]) => t.endsAt <= referenceNowMs);
      if (expired.length === 0) {
        return {
          nextHq: currentHq,
          nextProgress: currentProgress,
          nextTimers: currentTimers,
          completedNames: [],
        };
      }

      const itemById = new Map(builtCatalog.map((item) => [item.id, item]));
      const hqItemMeta = itemById.get(HQ_ITEM_ID);
      const maxHq = hqItemMeta?.maxLevel ?? 29;

      let nextHq = currentHq;
      const nextProgress: TrackerProgressMap = { ...currentProgress };
      const nextTimers: ActiveUpgradesMap = { ...currentTimers };
      const completedNames: string[] = [];

      for (const [key, timer] of expired) {
        delete nextTimers[key];
        const item = itemById.get(timer.itemId);
        if (!item) continue;

        if (timer.itemId === HQ_ITEM_ID) {
          const targetHq = Math.max(1, Math.min(maxHq, timer.targetLevel));
          if (targetHq > nextHq) {
            nextHq = targetHq;
            completedNames.push(`Quartel-General (QG ${targetHq})`);
          }
          continue;
        }

        const itemKey = String(timer.itemId);
        const existing = nextProgress[itemKey] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        const nextInstances = [...existing.instanceLevels];
        while (nextInstances.length <= timer.instanceIndex) {
          nextInstances.push(item.initialLevel);
        }
        const clampedTarget = Math.max(
          item.initialLevel,
          Math.min(item.maxLevel, timer.targetLevel),
        );
        if ((nextInstances[timer.instanceIndex] ?? item.initialLevel) < clampedTarget) {
          nextInstances[timer.instanceIndex] = clampedTarget;
        }
        nextProgress[itemKey] = {
          instanceLevels: nextInstances,
          customTargetLevel: existing.customTargetLevel,
        };
        completedNames.push(
          `${getTrackerItemName(item, language)} (Nv ${clampedTarget})`,
        );
      }

      return { nextHq, nextProgress, nextTimers, completedNames };
    },
    [language],
  );

  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const { catalog: builtCatalog, translations: loadedTranslations } =
        await loadTrackerStaticBundle();
      setCatalog(builtCatalog);
      setTranslations(loadedTranslations);
      const saved = loadSavedTrackerState(builtCatalog);
      const now = Date.now();
      const resolved = resolveExpiredTimers(
        builtCatalog,
        saved.hqLevel,
        saved.progress,
        saved.activeUpgrades,
        now,
      );
      setHqLevel(resolved.nextHq);
      setArmoryCapMode(saved.armoryCapMode);
      setProgressMap(resolved.nextProgress);
      setActiveUpgrades(resolved.nextTimers);
      setNowMs(now);
      setHydrated(true);
      if (resolved.completedNames.length > 0) {
        showNotice(
          resolved.completedNames.length === 1
            ? `Melhoria concluída: ${resolved.completedNames[0]}.`
            : `${resolved.completedNames.length} melhorias foram concluídas enquanto você esteve fora.`,
        );
      }
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar os dados de static_data.json.',
      );
    } finally {
      setLoading(false);
    }
  }, [resolveExpiredTimers, showNotice]);

  useEffect(() => {
    void fetchCatalog();
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, [fetchCatalog]);

  useEffect(() => {
    if (!hydrated) return;
    saveTrackerState({
      hqLevel,
      armoryCapMode,
      progress: progressMap,
      activeUpgrades,
    });
  }, [hqLevel, armoryCapMode, progressMap, activeUpgrades, hydrated]);

  const trackerSyncSnapshot = useMemo<TrackerSyncSnapshot>(
    () => ({
      hqLevel,
      armoryCapMode,
      progress: progressMap,
      activeUpgrades,
      hideMaxed,
      builderCount,
    }),
    [hqLevel, armoryCapMode, progressMap, activeUpgrades, hideMaxed, builderCount],
  );

  const handleHydrateFromCloud = useCallback(
    (cloudSnapshot: TrackerSyncSnapshot): boolean => {
      const now = Date.now();
      const resolved = resolveExpiredTimers(
        catalog,
        cloudSnapshot.hqLevel,
        cloudSnapshot.progress,
        cloudSnapshot.activeUpgrades,
        now,
      );
      setHqLevel(resolved.nextHq);
      setArmoryCapMode(cloudSnapshot.armoryCapMode);
      setProgressMap(resolved.nextProgress);
      setActiveUpgrades(resolved.nextTimers);
      setHideMaxed(cloudSnapshot.hideMaxed);
      setBuilderCount(cloudSnapshot.builderCount);
      setNowMs(now);
      saveTrackerState({
        hqLevel: resolved.nextHq,
        armoryCapMode: cloudSnapshot.armoryCapMode,
        progress: resolved.nextProgress,
        activeUpgrades: resolved.nextTimers,
      });
      if (resolved.completedNames.length > 0) {
        showNotice(
          resolved.completedNames.length === 1
            ? `Melhoria concluída: ${resolved.completedNames[0]}.`
            : `${resolved.completedNames.length} melhorias foram concluídas enquanto você esteve fora.`,
        );
        return true;
      }
      return false;
    },
    [catalog, resolveExpiredTimers, showNotice],
  );

  useTrackerSync(
    user,
    catalog,
    hydrated,
    trackerSyncSnapshot,
    handleHydrateFromCloud,
  );

  const hasActiveUpgrades = Object.keys(activeUpgrades).length > 0;

  // Atualiza contagem regressiva a cada 1s somente enquanto houver melhorias ativas
  useEffect(() => {
    if (!hydrated || !hasActiveUpgrades) return;
    setNowMs(Date.now());
    const intervalId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(intervalId);
  }, [hydrated, hasActiveUpgrades]);

  // Auto-conclui melhorias cujo timer chegou a 0
  useEffect(() => {
    if (!hydrated || !hasActiveUpgrades || catalog.length === 0) return;
    const hasAnyExpired = Object.values(activeUpgrades).some(
      (t) => t.endsAt <= nowMs,
    );
    if (!hasAnyExpired) return;

    const resolved = resolveExpiredTimers(
      catalog,
      hqLevel,
      progressMap,
      activeUpgrades,
      nowMs,
    );
    setHqLevel(resolved.nextHq);
    setProgressMap(resolved.nextProgress);
    setActiveUpgrades(resolved.nextTimers);
    if (
      editingTimerState &&
      !resolved.nextTimers[
        getActiveUpgradeKey(
          editingTimerState.timer.itemId,
          editingTimerState.timer.instanceIndex,
        )
      ]
    ) {
      setEditingTimerState(null);
    }
    if (
      pendingUpgradeConfirm?.kind === 'complete' &&
      !resolved.nextTimers[
        getActiveUpgradeKey(
          pendingUpgradeConfirm.timer.itemId,
          pendingUpgradeConfirm.timer.instanceIndex,
        )
      ]
    ) {
      setPendingUpgradeConfirm(null);
    }
    if (resolved.completedNames.length > 0) {
      showNotice(
        resolved.completedNames.length === 1
          ? `Melhoria concluída: ${resolved.completedNames[0]}.`
          : `${resolved.completedNames.length} melhorias concluídas.`,
      );
    }
  }, [
    activeUpgrades,
    catalog,
    editingTimerState,
    hasActiveUpgrades,
    hqLevel,
    hydrated,
    nowMs,
    pendingUpgradeConfirm,
    progressMap,
    resolveExpiredTimers,
    showNotice,
  ]);

  const hqItem = useMemo(
    () => catalog.find((item) => item.id === HQ_ITEM_ID) ?? null,
    [catalog],
  );

  const hqMaxLevel = hqItem?.maxLevel ?? 29;

  const nextHqLevelData = useMemo(() => {
    if (!hqItem || hqLevel >= hqMaxLevel) return null;
    return hqItem.levels.find((lv) => lv.level === hqLevel + 1) ?? null;
  }, [hqItem, hqLevel, hqMaxLevel]);

  const hqActiveUpgrade = useMemo(() => {
    const raw = activeUpgrades[getActiveUpgradeKey(HQ_ITEM_ID, 0)] ?? null;
    if (!raw || !nextHqLevelData) return null;
    return raw.targetLevel === nextHqLevelData.level ? raw : null;
  }, [activeUpgrades, nextHqLevelData]);

  const calcHqLevelData = useMemo(() => {
    if (!hqItem || hqLevel >= hqMaxLevel) return null;
    const targetLevel = hqActiveUpgrade ? hqLevel + 2 : hqLevel + 1;
    if (targetLevel > hqMaxLevel) return null;
    return hqItem.levels.find((lv) => lv.level === targetLevel) ?? null;
  }, [hqItem, hqLevel, hqMaxLevel, hqActiveUpgrade]);

  const nextHqExtraUnlockNames = useMemo(() => {
    if (!nextHqLevelData) return [];
    const hqUnlockIds = new Set(
      (nextHqLevelData.unlocks ?? []).map((u) => u._id),
    );
    return getNextHqExtraUnlockNames(
      catalog,
      nextHqLevelData.level,
      hqUnlockIds,
      language,
    );
  }, [catalog, language, nextHqLevelData]);

  const maxArmoryForHq = useMemo(
    () => getMaxArmoryForHq(catalog, hqLevel),
    [catalog, hqLevel],
  );

  const currentArmoryLevel = useMemo(
    () => getCurrentArmoryLevel(progressMap, maxArmoryForHq),
    [progressMap, maxArmoryForHq],
  );

  // Calcula todos os 59 grupos com a regra combinada: QG (teto global) + Armory atual + timers ativos
  const allGroups = useMemo<ItemGroupPlan[]>(
    () =>
      catalog.map((item) =>
        computeItemGroupPlan(
          item,
          progressMap,
          hqLevel,
          maxArmoryForHq,
          currentArmoryLevel,
          activeUpgrades,
          nowMs,
        ),
      ),
    [
      catalog,
      progressMap,
      hqLevel,
      maxArmoryForHq,
      currentArmoryLevel,
      activeUpgrades,
      nowMs,
    ],
  );

  const actions = useTrackerActions({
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
  });

  const handleUndoReset = useCallback(() => {
    if (!undoSnapshot) return;
    setHqLevel(undoSnapshot.hqLevel);
    setArmoryCapMode(undoSnapshot.armoryCapMode);
    setProgressMap(undoSnapshot.progress);
    setActiveUpgrades(undoSnapshot.activeUpgrades);
    setUndoSnapshot(null);
    setNoticeText(null);
  }, [undoSnapshot]);

  const isAtMaxHq = hqLevel >= hqMaxLevel;

  // Quando o jogador atinge o QG máximo (QG 29), a aba "Até QG 29" desaparece automaticamente
  useEffect(() => {
    if (isAtMaxHq && activeTab === 'max_hq') {
      setActiveTab('defense');
    }
  }, [isAtMaxHq, activeTab]);

  const maxHqProjection = useMemo(() => {
    if (isAtMaxHq || catalog.length === 0) return null;
    return computeMaxHqProjection(
      catalog,
      progressMap,
      hqLevel,
      activeUpgrades,
      nowMs,
    );
  }, [isAtMaxHq, catalog, progressMap, hqLevel, activeUpgrades, nowMs]);

  const activeCategorySection: Exclude<TrackerSectionKey, 'all'> =
    activeTab === 'max_hq' ? 'defense' : activeTab;

  const sectionGroups = useMemo(() => {
    return allGroups.filter((group) => {
      // Headquarters fica no painel inicial de visão geral do QG, nunca nas tabelas de categoria
      if (group.item.id === HQ_ITEM_ID) {
        return false;
      }
      if (!group.unlocked) {
        return false;
      }
      if (group.item.section !== activeCategorySection) {
        return false;
      }
      if (hideMaxed && group.isFullyMaxedForCap) {
        return false;
      }
      return true;
    });
  }, [allGroups, activeCategorySection, hideMaxed]);

  const activeSectionTotals = useMemo(
    () => computeSectionTotals(sectionGroups),
    [sectionGroups],
  );

  const globalTotals = useMemo(
    () => computeSectionTotals(allGroups),
    [allGroups],
  );

  const sectionProgress = useMemo(
    () => computeSectionProgressList(allGroups, HQ_ITEM_ID),
    [allGroups],
  );

  const sectionActiveCounts = useMemo(() => {
    const active: Record<Exclude<TrackerSectionKey, 'all'>, number> = {
      defense: 0,
      army: 0,
      resource: 0,
      support: 0,
      troops: 0,
      gunboat_abilities: 0,
      heroes: 0,
    };
    for (const group of allGroups) {
      if (!group.unlocked || group.item.id === HQ_ITEM_ID) continue;
      active[group.item.section] += group.activeUpgradeCount;
    }
    return active;
  }, [allGroups]);

  const completedSections = useMemo(() => {
    const unlocked = new Set<Exclude<TrackerSectionKey, 'all'>>();
    const hasPending = new Set<Exclude<TrackerSectionKey, 'all'>>();
    for (const group of allGroups) {
      if (!group.unlocked || group.item.id === HQ_ITEM_ID) continue;
      unlocked.add(group.item.section);
      if (!group.isFullyMaxedForCap) {
        hasPending.add(group.item.section);
      }
    }
    const completed = new Set<Exclude<TrackerSectionKey, 'all'>>();
    for (const secKey of unlocked) {
      if (!hasPending.has(secKey)) {
        completed.add(secKey);
      }
    }
    return completed;
  }, [allGroups]);

  const sectionTabOptions = useMemo<
    readonly SegmentedTabOption<TrackerTabKey>[]
  >(() => {
    const base: SegmentedTabOption<TrackerTabKey>[] = TRACKER_SECTIONS.filter(
      (sec) => sec.key !== 'all',
    ).map((sec) => {
      const key = sec.key as Exclude<TrackerSectionKey, 'all'>;
      const running = sectionActiveCounts[key];
      const secLabel = language === 'pt' ? sec.labelPt : sec.labelEn;
      return {
        value: key,
        label: running > 0 ? `${secLabel} · ↑${running}` : secLabel,
        icon: SECTION_ICONS[key],
        completed: completedSections.has(key),
      };
    });

    if (!isAtMaxHq) {
      base.push({
        value: 'max_hq',
        label:
          language === 'pt'
            ? `Até QG ${hqMaxLevel}`
            : `To HQ ${hqMaxLevel}`,
        icon: <Flag className="w-4 h-4" />,
      });
    }

    return base;
  }, [sectionActiveCounts, completedSections, isAtMaxHq, hqMaxLevel, language]);

  const sectionHeaderLabel = getTrackerSectionColumnHeader(
    activeCategorySection,
    language,
  );

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      <ScreenHeader
        title="Progresso Boom Beach"
        onVoltar={onVoltar}
        actions={
          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            disabled={loading || !!loadError}
            aria-label={
              language === 'pt'
                ? 'Abrir configurações do tracker'
                : 'Open tracker settings'
            }
            className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 disabled:opacity-40 transition-colors cursor-pointer"
          >
            <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>{language === 'pt' ? 'Configurações' : 'Settings'}</span>
          </button>
        }
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {loading && (
          <div className="space-y-4" aria-busy="true">
            <div className="h-28 rounded-2xl bg-slate-100 animate-pulse" />
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-9 h-96 rounded-2xl bg-slate-100 animate-pulse" />
              <div className="lg:col-span-3 h-72 rounded-2xl bg-slate-100 animate-pulse" />
            </div>
          </div>
        )}

        {!loading && loadError && (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 space-y-3">
            <div className="flex items-center gap-2 text-rose-800 font-semibold">
              <AlertTriangle className="w-5 h-5 shrink-0" aria-hidden="true" />
              <span>Erro ao carregar static_data.json</span>
            </div>
            <p className="text-sm text-rose-700">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchCatalog()}
              className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !loadError && (
          <>
            <HqOverviewPanel
              hqLevel={hqLevel}
              hqMaxLevel={hqMaxLevel}
              language={language}
              translations={translations}
              nextHqLevelData={nextHqLevelData}
              calcHqLevelData={calcHqLevelData}
              nextHqExtraUnlockNames={nextHqExtraUnlockNames}
              hqActiveUpgrade={hqActiveUpgrade}
              nowMs={nowMs}
              maxArmoryForHq={maxArmoryForHq}
              currentArmoryLevel={currentArmoryLevel}
              sectionProgress={sectionProgress}
              globalTotals={globalTotals}
              onStartHqUpgrade={actions.requestStartHqUpgrade}
              onCompleteHqUpgrade={actions.requestCompleteUpgrade}
              onEditHqUpgradeTimer={(timer) =>
                setEditingTimerState({
                  timer,
                  label:
                    language === 'pt' ? 'Quartel-General' : 'Headquarters',
                })
              }
              onCalculateUpgrade={setCalcResultTarget}
              onOpenQuickEdit={() => setQuickEditOpen(true)}
              onOpenCalculadora={() => setCalculatorModalOpen(true)}
              onOpenRecrutamento={onAbrirRecrutamento}
            />

            {/* Tabs de categoria (+ aba condicional Até QG 29) */}
            <section className="space-y-3">
              <div className="flex justify-center min-w-0">
                <SegmentedTabs
                  options={sectionTabOptions}
                  value={activeTab}
                  onChange={setActiveTab}
                  ariaLabel="Categorias do tracker"
                  roleMode="tablist"
                />
              </div>

              {/* Aviso contextual quando há upgrades em vermelho aguardando melhoria do Arsenal */}
              {activeTab !== 'max_hq' &&
                activeSectionTotals.armoryBlockedCount > 0 && (
                  <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs text-rose-800 flex flex-wrap items-center justify-between gap-2">
                    <span>
                      <strong className="font-semibold">
                        {activeSectionTotals.armoryBlockedCount}{' '}
                        {activeSectionTotals.armoryBlockedCount === 1
                          ? 'melhoria em vermelho'
                          : 'melhorias em vermelho'}
                      </strong>{' '}
                      estão dentro do teto do QG {hqLevel} (Armory máx.{' '}
                      {maxArmoryForHq}), mas exigem subir o{' '}
                      <span className="font-semibold">Armory</span> na aba{' '}
                      <span className="font-semibold">Exército</span> acima do
                      nível atual ({currentArmoryLevel}).
                    </span>
                  </div>
                )}
            </section>

            {/* Layout principal: Projeção Até QG 29 em largura total ou Tabela (9 col) + Painel lateral (3 col) */}
            {activeTab === 'max_hq' && maxHqProjection ? (
              <MaxHqProjectionPanel
                projection={maxHqProjection}
                currentHqLevel={hqLevel}
                builderCount={builderCount}
                onBuilderCountChange={setBuilderCount}
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-9 min-w-0">
                  <ClashNinjaTable
                    sectionHeaderLabel={sectionHeaderLabel}
                    groups={sectionGroups}
                    hqLevel={hqLevel}
                    currentArmoryLevel={currentArmoryLevel}
                    exactNumbers={false}
                    language={language}
                    nowMs={nowMs}
                    onStartUpgrade={actions.requestStartUpgrade}
                    onCompleteUpgrade={actions.requestCompleteUpgrade}
                    onEditUpgradeTimer={(timer, label) =>
                      setEditingTimerState({ timer, label })
                    }
                    onCalculateUpgrade={setCalcResultTarget}
                  />
                </div>

                <TrackerResourcesSidebar
                  costs={activeSectionTotals.resourceTotals}
                  remainingUpgrades={activeSectionTotals.totalRemainingUpgrades}
                  remainingTimeSeconds={
                    activeSectionTotals.totalBuildTimeSeconds +
                    activeSectionTotals.activeRemainingSeconds
                  }
                  language={language}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Modal de Edição Rápida de Níveis */}
      <BulkEditLevelsModal
        open={quickEditOpen}
        catalog={catalog}
        language={language}
        hqLevel={hqLevel}
        hqMaxLevel={hqMaxLevel}
        progressMap={progressMap}
        initialSection={activeTab === 'max_hq' ? 'all' : activeTab}
        onClose={() => setQuickEditOpen(false)}
        onSave={actions.handleQuickEditSave}
      />

      {/* Modal de Ajuste de Timer Ativo */}
      <EditUpgradeTimerModal
        open={editingTimerState !== null}
        label={editingTimerState?.label ?? ''}
        timer={editingTimerState?.timer ?? null}
        nowMs={nowMs}
        onClose={() => setEditingTimerState(null)}
        onUpdateRemainingSeconds={actions.handleUpdateTimerRemaining}
        onCompleteNow={actions.executeCompleteUpgrade}
      />

      {/* Modal de Confirmação (Iniciar melhoria / Concluir agora) */}
      <UpgradeConfirmModal
        pending={pendingUpgradeConfirm}
        nowMs={nowMs}
        onClose={() => setPendingUpgradeConfirm(null)}
        onConfirm={actions.handleConfirmPendingUpgrade}
      />

      <TrackerSettingsModal
        open={settingsOpen}
        language={language}
        hideMaxed={hideMaxed}
        onClose={() => setSettingsOpen(false)}
        onLanguageChange={handleLanguageChange}
        onToggleHideMaxed={() => setHideMaxed((prev) => !prev)}
        onExport={actions.handleExport}
        onOpenImport={() => setImportModalOpen(true)}
      />

      {/* Modal de Importação JSON */}
      <TrackerImportModal
        open={importModalOpen}
        catalog={catalog}
        onClose={() => setImportModalOpen(false)}
        onImport={actions.handleImportApply}
      />

      {/* Modal de Calculadora de Recursos (somente Base e Barco dos nativos) */}
      <ResourceBalancesModal
        open={calculatorModalOpen}
        estado={calculatorState}
        temDadosPreenchidos={temRecursosPreenchidos}
        onBaseChange={onBaseChange}
        onBarcoChange={onBarcoChange}
        onLimparTudo={onLimparRecursos}
        onClose={() => setCalculatorModalOpen(false)}
      />

      {/* Modal de Resultado para item ou QG específico */}
      <UpgradeResourceResultModal
        target={calcResultTarget}
        estado={calculatorState}
        modoComparacao={modoComparacao}
        onModoComparacaoChange={onModoComparacaoChange}
        onEditBalances={() => {
          setCalcResultTarget(null);
          setCalculatorModalOpen(true);
        }}
        onClose={() => setCalcResultTarget(null)}
      />

      {noticeText && (
        <ToastNotice
          message={noticeText}
          onUndo={undoSnapshot ? handleUndoReset : undefined}
        />
      )}
    </div>
  );
}
