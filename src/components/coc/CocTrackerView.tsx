import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  AlertTriangle,
  Bomb,
  Crosshair,
  Crown,
  Flag,
  Flame,
  FlaskConical,
  Hammer,
  Layers,
  PawPrint,
  Settings,
  Shield,
  Skull,
  Sparkles,
  Swords,
  Truck,
  Users,
  Warehouse,
  Wrench,
  Zap,
} from 'lucide-react';
import { useCocSync } from '../../hooks/useCocSync';
import { useCocTrackerActions } from '../../hooks/useCocTrackerActions';
import { ScreenHeader } from '../ScreenHeader';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import { ToastNotice } from '../ToastNotice';
import type {
  CocActiveUpgrade,
  CocCatalogItem,
  CocLanguage,
  CocSectionKey,
  CocTabKey,
  CocTrackerState,
  CocVillageState,
} from '../../types/coc';
import {
  applyCocBoostsToCatalog,
  computeCocGearUpSummary,
  computeCocItemGroupPlan,
  computeCocMaxProjection,
  computeCocSectionProgressList,
  computeCocSectionTotals,
  computeCocWallSummary,
  getCocActiveUpgradeKey,
  getCocHallId,
  getCocItemLabel,
  getCocSectionMeta,
  getCocSectionsForVillage,
  getCocWallId,
  getConsumedByMergesDetailed,
  loadCocStaticBundle,
} from '../../utils/cocData';
import {
  createDefaultCocState,
  loadSavedCocState,
  saveCocState,
} from '../../utils/cocStorage';
import { CocMaxProjectionPanel } from './CocMaxProjectionPanel';
import {
  CocBulkEditModal,
  CocEditTimerModal,
  CocGoldPassModal,
  CocImportModal,
  type CocPendingConfirm,
  CocUpgradeConfirmModal,
} from './CocModals';
import { CocSettingsModal } from './modals/CocSettingsModal';
import { CocOverviewPanel } from './CocOverviewPanel';
import { CocResourcesSidebar } from './CocResourcesSidebar';
import { CocTable } from './CocTable';
import { CocGearUpPanel } from './CocGearUpPanel';
import { CocVillageMenu } from './CocVillageMenu';
import { CocWallsPanel } from './CocWallsPanel';

interface CocTrackerViewProps {
  user: User | null;
  onVoltar: () => void;
}

const SECTION_ICONS: Record<CocSectionKey, React.ReactNode> = {
  defenses: <Crosshair className="w-4 h-4" />,
  guardians: <Shield className="w-4 h-4" />,
  crafted: <Hammer className="w-4 h-4" />,
  traps: <Bomb className="w-4 h-4" />,
  army: <Swords className="w-4 h-4" />,
  resources: <Warehouse className="w-4 h-4" />,
  troops: <Flame className="w-4 h-4" />,
  spells: <FlaskConical className="w-4 h-4" />,
  dark_troops: <Skull className="w-4 h-4" />,
  sieges: <Truck className="w-4 h-4" />,
  squads: <Users className="w-4 h-4" />,
  lab: <FlaskConical className="w-4 h-4" />,
  heroes: <Crown className="w-4 h-4" />,
  equipment: <Sparkles className="w-4 h-4" />,
  pets: <PawPrint className="w-4 h-4" />,
  walls: <Layers className="w-4 h-4" />,
  gear_up: <Wrench className="w-4 h-4" />,
  supercharge: <Zap className="w-4 h-4" />,
};

export function CocTrackerView({ user, onVoltar }: CocTrackerViewProps) {
  const [catalog, setCatalog] = useState<CocCatalogItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [state, setState] = useState<CocTrackerState>(() =>
    createDefaultCocState(),
  );
  const [hydrated, setHydrated] = useState(false);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  const [activeTab, setActiveTab] = useState<CocTabKey>('defenses');
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [importModalOpen, setImportModalOpen] = useState(false);
  const [editingTimerState, setEditingTimerState] = useState<{
    timer: CocActiveUpgrade;
    label: string;
  } | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<CocPendingConfirm | null>(
    null,
  );

  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [undoSnapshot, setUndoSnapshot] = useState<CocTrackerState | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  const showNotice = useCallback(
    (msg: string, withUndo?: CocTrackerState) => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
      setNoticeText(msg);
      setUndoSnapshot(withUndo ?? null);
      noticeTimerRef.current = window.setTimeout(() => {
        setNoticeText(null);
        setUndoSnapshot(null);
        noticeTimerRef.current = null;
      }, 6000);
    },
    [],
  );

  const resolveVillageExpiredTimers = useCallback(
    (
      vCatalog: CocCatalogItem[],
      vState: CocVillageState,
      hallId: number,
      referenceNowMs: number,
      lang: CocLanguage,
    ): { next: CocVillageState; completedNames: string[] } => {
      const entries = Object.entries(vState.activeUpgrades);
      const expired = entries.filter(([, t]) => t.endsAt <= referenceNowMs);
      if (expired.length === 0) {
        return { next: vState, completedNames: [] };
      }

      const byId = new Map(vCatalog.map((i) => [i.id, i]));
      const hallMax = byId.get(hallId)?.maxLevel ?? 19;
      let nextHall = vState.hallLevel;
      const nextLevels = { ...vState.levels };
      const nextTimers = { ...vState.activeUpgrades };
      const completedNames: string[] = [];

      for (const [k, timer] of expired) {
        delete nextTimers[k];
        const item = byId.get(timer.itemId);
        if (!item) continue;

        if (timer.itemId === hallId) {
          const targetHall = Math.max(1, Math.min(hallMax, timer.targetLevel));
          if (targetHall > nextHall) {
            nextHall = targetHall;
            completedNames.push(`${getCocItemLabel(item, lang)} (${targetHall})`);
          }
          continue;
        }

        const key = String(timer.itemId);
        const arr = [...(nextLevels[key] ?? [])];
        while (arr.length <= timer.instanceIndex) {
          arr.push(item.initialLevel);
        }
        const target = Math.max(
          item.initialLevel,
          Math.min(item.maxLevel, timer.targetLevel),
        );
        if ((arr[timer.instanceIndex] ?? item.initialLevel) < target) {
          arr[timer.instanceIndex] = target;
        }
        nextLevels[key] = arr;
        completedNames.push(`${getCocItemLabel(item, lang)} (Nv ${target})`);
      }

      return {
        next: {
          ...vState,
          hallLevel: nextHall,
          levels: nextLevels,
          activeUpgrades: nextTimers,
        },
        completedNames,
      };
    },
    [],
  );

  const fetchBundle = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    try {
      const bundle = await loadCocStaticBundle();
      setCatalog(bundle.catalog);
      const saved = loadSavedCocState(bundle.catalog);
      const now = Date.now();
      const homeCatalog = bundle.catalog.filter((i) => i.village === 'home');
      const bbCatalog = bundle.catalog.filter((i) => i.village === 'builderBase');
      const resHome = resolveVillageExpiredTimers(
        homeCatalog,
        saved.home,
        getCocHallId('home'),
        now,
        saved.language,
      );
      const resBb = resolveVillageExpiredTimers(
        bbCatalog,
        saved.builderBase,
        getCocHallId('builderBase'),
        now,
        saved.language,
      );
      setState({
        ...saved,
        home: resHome.next,
        builderBase: resBb.next,
      });
      setNowMs(now);
      setHydrated(true);

      const allDone = [...resHome.completedNames, ...resBb.completedNames];
      if (allDone.length > 0) {
        showNotice(
          allDone.length === 1
            ? `Melhoria concluída: ${allDone[0]}.`
            : `${allDone.length} melhorias foram concluídas enquanto você esteve fora.`,
        );
      }
    } catch (err) {
      setLoadError(
        err instanceof Error
          ? err.message
          : 'Erro ao carregar os dados do Clash of Clans.',
      );
    } finally {
      setLoading(false);
    }
  }, [resolveVillageExpiredTimers, showNotice]);

  useEffect(() => {
    void fetchBundle();
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, [fetchBundle]);

  useEffect(() => {
    if (!hydrated) return;
    saveCocState(state);
  }, [state, hydrated]);

  const handleHydrateFromCloud = useCallback(
    (cloudState: CocTrackerState): boolean => {
      const now = Date.now();
      const homeCatalog = catalog.filter((i) => i.village === 'home');
      const bbCatalog = catalog.filter((i) => i.village === 'builderBase');
      const resHome = resolveVillageExpiredTimers(
        homeCatalog,
        cloudState.home,
        getCocHallId('home'),
        now,
        cloudState.language,
      );
      const resBb = resolveVillageExpiredTimers(
        bbCatalog,
        cloudState.builderBase,
        getCocHallId('builderBase'),
        now,
        cloudState.language,
      );
      const nextState: CocTrackerState = {
        ...cloudState,
        home: resHome.next,
        builderBase: resBb.next,
      };
      saveCocState(nextState);
      setState(nextState);
      setNowMs(now);

      const allDone = [...resHome.completedNames, ...resBb.completedNames];
      if (allDone.length > 0) {
        showNotice(
          allDone.length === 1
            ? `Melhoria concluída: ${allDone[0]}.`
            : `${allDone.length} melhorias foram concluídas enquanto você esteve fora.`,
        );
        return true;
      }
      return false;
    },
    [catalog, resolveVillageExpiredTimers, showNotice],
  );

  useCocSync(user, catalog, hydrated, state, handleHydrateFromCloud);

  const activeVillage = state.activeVillage;
  const language = state.language;
  const villageState = activeVillage === 'home' ? state.home : state.builderBase;
  const hallId = getCocHallId(activeVillage);
  const wallId = getCocWallId(activeVillage);
  const hallShort =
    language === 'pt'
      ? activeVillage === 'home'
        ? 'CV'
        : 'CC'
      : activeVillage === 'home'
        ? 'TH'
        : 'BH';

  const boostedCatalog = useMemo(
    () => applyCocBoostsToCatalog(catalog, state.boosts),
    [catalog, state.boosts],
  );

  const villageCatalog = useMemo(
    () => boostedCatalog.filter((i) => i.village === activeVillage),
    [boostedCatalog, activeVillage],
  );

  const hasAnyActiveUpgrade =
    Object.keys(state.home.activeUpgrades).length > 0 ||
    Object.keys(state.builderBase.activeUpgrades).length > 0;

  useEffect(() => {
    if (!hydrated || !hasAnyActiveUpgrade) return;
    setNowMs(Date.now());
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [hydrated, hasAnyActiveUpgrade]);

  useEffect(() => {
    if (!hydrated || !hasAnyActiveUpgrade || catalog.length === 0) return;
    const expiredHome = Object.values(state.home.activeUpgrades).some(
      (t) => t.endsAt <= nowMs,
    );
    const expiredBb = Object.values(state.builderBase.activeUpgrades).some(
      (t) => t.endsAt <= nowMs,
    );
    if (!expiredHome && !expiredBb) return;

    const homeCat = catalog.filter((i) => i.village === 'home');
    const bbCat = catalog.filter((i) => i.village === 'builderBase');
    const resHome = resolveVillageExpiredTimers(
      homeCat,
      state.home,
      getCocHallId('home'),
      nowMs,
      state.language,
    );
    const resBb = resolveVillageExpiredTimers(
      bbCat,
      state.builderBase,
      getCocHallId('builderBase'),
      nowMs,
      state.language,
    );
    setState((prev) => ({
      ...prev,
      home: resHome.next,
      builderBase: resBb.next,
    }));
    const done = [...resHome.completedNames, ...resBb.completedNames];
    if (done.length > 0) {
      showNotice(
        done.length === 1
          ? `Melhoria concluída: ${done[0]}.`
          : `${done.length} melhorias concluídas.`,
      );
    }
  }, [
    hydrated,
    hasAnyActiveUpgrade,
    catalog,
    state.home,
    state.builderBase,
    state.language,
    nowMs,
    resolveVillageExpiredTimers,
    showNotice,
  ]);

  const updateCurrentVillage = useCallback(
    (updater: (prev: CocVillageState) => CocVillageState) => {
      setState((prev) => {
        const key = prev.activeVillage;
        return {
          ...prev,
          [key]: updater(prev[key]),
        };
      });
    },
    [],
  );

  const hallItem = useMemo(
    () => villageCatalog.find((i) => i.id === hallId) ?? null,
    [villageCatalog, hallId],
  );
  const hallMaxLevel = hallItem?.maxLevel ?? (activeVillage === 'home' ? 19 : 10);
  const isAtMaxHall = villageState.hallLevel >= hallMaxLevel;

  const nextHallLevelData = useMemo(() => {
    if (!hallItem || isAtMaxHall) return null;
    return (
      hallItem.levels.find((l) => l.level === villageState.hallLevel + 1) ?? null
    );
  }, [hallItem, isAtMaxHall, villageState.hallLevel]);

  const hallActiveUpgrade = useMemo(() => {
    const raw =
      villageState.activeUpgrades[getCocActiveUpgradeKey(hallId, 0)] ?? null;
    if (!raw || !nextHallLevelData) return null;
    return raw.targetLevel === nextHallLevelData.level ? raw : null;
  }, [villageState.activeUpgrades, hallId, nextHallLevelData]);

  const consumedByMergesDetailed = useMemo(
    () => getConsumedByMergesDetailed(villageCatalog, villageState),
    [villageCatalog, villageState],
  );

  const consumedByMerges = useMemo(() => {
    const map = new Map<number, number>();
    for (const [id, detail] of consumedByMergesDetailed.entries()) {
      map.set(id, detail.total);
    }
    return map;
  }, [consumedByMergesDetailed]);

  const allGroups = useMemo(
    () =>
      villageCatalog
        .filter((item) => !item.isWall)
        .map((item) =>
          computeCocItemGroupPlan(
            item,
            villageCatalog,
            villageState,
            consumedByMerges,
            nowMs,
            {
              consumedDetailed: consumedByMergesDetailed,
              gearUps: state.gearUps,
              gearUpInstances: state.gearUpInstances,
            },
          ),
        ),
    [
      villageCatalog,
      villageState,
      consumedByMerges,
      consumedByMergesDetailed,
      state.gearUps,
      state.gearUpInstances,
      nowMs,
    ],
  );

  const wallItem = useMemo(
    () => villageCatalog.find((i) => i.id === wallId) ?? null,
    [villageCatalog, wallId],
  );

  const wallSummary = useMemo(
    () =>
      computeCocWallSummary(wallItem, villageState.hallLevel, villageState.walls),
    [wallItem, villageState.hallLevel, villageState.walls],
  );

  const globalTotals = useMemo(
    () => computeCocSectionTotals(allGroups),
    [allGroups],
  );

  const sectionProgress = useMemo(
    () =>
      computeCocSectionProgressList(
        allGroups,
        wallSummary,
        hallId,
        activeVillage,
      ),
    [allGroups, wallSummary, hallId, activeVillage],
  );

  const maxProjection = useMemo(() => {
    if (isAtMaxHall || villageCatalog.length === 0) return null;
    return computeCocMaxProjection(
      villageCatalog,
      villageState,
      activeVillage,
      nowMs,
    );
  }, [isAtMaxHall, villageCatalog, villageState, activeVillage, nowMs]);

  const activeSectionKey: CocSectionKey =
    activeTab === 'max_hall' ? 'defenses' : activeTab;

  const superchargeByParentId = useMemo(() => {
    const map = new Map<number, (typeof allGroups)[number]>();
    for (const g of allGroups) {
      if (
        g.item.category === 'supercharge' &&
        g.unlocked &&
        g.item.parentBuildingId !== undefined
      ) {
        map.set(g.item.parentBuildingId, g);
      }
    }
    return map;
  }, [allGroups]);

  const sectionGroups = useMemo(() => {
    const filtered = allGroups.filter((g) => {
      if (g.item.id === hallId) return false;
      if (!g.unlocked) return false;
      if (g.item.section !== activeSectionKey) return false;
      if (state.hideMaxed) {
        const scGroup =
          activeSectionKey === 'defenses'
            ? superchargeByParentId.get(g.item.id)
            : undefined;
        const scMaxed = !scGroup || scGroup.isFullyMaxedForCap;
        if (g.isFullyMaxedForCap && scMaxed) return false;
      }
      return true;
    });
    if (activeSectionKey !== 'defenses') return filtered;

    const presentBaseIds = new Set(
      filtered
        .filter((g) => !g.item.mergeConsumes || g.item.mergeConsumes.length === 0)
        .map((g) => g.item.id),
    );
    const mergedByBaseId = new Map<number, typeof filtered>();
    const unanchoredMerged: typeof filtered = [];

    for (const g of filtered) {
      const consumes = g.item.mergeConsumes;
      if (!consumes || consumes.length === 0) continue;
      // Para fusões com mais de uma construção-base (ex.: Torre Multi-Gear = Torre Arqueira + Canhão),
      // prioriza a âncora presente mais específica (ex.: 1000009 antes de 1000008).
      const sortedReqIds = [...consumes]
        .map((r) => r.id)
        .sort((a, b) => b - a);
      const anchorId = sortedReqIds.find((id) => presentBaseIds.has(id));
      if (anchorId !== undefined) {
        const list = mergedByBaseId.get(anchorId) ?? [];
        list.push(g);
        mergedByBaseId.set(anchorId, list);
      } else {
        unanchoredMerged.push(g);
      }
    }

    const ordered: typeof filtered = [];
    for (const g of filtered) {
      if (g.item.mergeConsumes && g.item.mergeConsumes.length > 0) continue;
      ordered.push(g);
      const children = mergedByBaseId.get(g.item.id);
      if (children) {
        // Mantém fusões de 2 unidades iguais (ex.: Multi-Archer) antes das mistas (ex.: Multi-Gear)
        children.sort(
          (a, b) =>
            (a.item.mergeConsumes?.length ?? 0) -
            (b.item.mergeConsumes?.length ?? 0),
        );
        ordered.push(...children);
      }
    }
    ordered.push(...unanchoredMerged);
    return ordered;
  }, [
    allGroups,
    hallId,
    activeSectionKey,
    state.hideMaxed,
    superchargeByParentId,
  ]);

  const activeSectionTotals = useMemo(() => {
    if (activeSectionKey !== 'defenses') {
      return computeCocSectionTotals(sectionGroups);
    }
    const withSupercharges = [...sectionGroups];
    for (const g of sectionGroups) {
      const sc = superchargeByParentId.get(g.item.id);
      if (sc) withSupercharges.push(sc);
    }
    return computeCocSectionTotals(withSupercharges);
  }, [activeSectionKey, sectionGroups, superchargeByParentId]);

  const sectionActiveCounts = useMemo(() => {
    const counts: Record<CocSectionKey, number> = {
      defenses: 0,
      guardians: 0,
      crafted: 0,
      traps: 0,
      army: 0,
      resources: 0,
      troops: 0,
      spells: 0,
      dark_troops: 0,
      sieges: 0,
      squads: 0,
      lab: 0,
      heroes: 0,
      equipment: 0,
      pets: 0,
      walls: 0,
      gear_up: 0,
      supercharge: 0,
    };
    for (const g of allGroups) {
      if (!g.unlocked || g.item.id === hallId) continue;
      const targetSec: CocSectionKey =
        g.item.section === 'supercharge' ? 'defenses' : g.item.section;
      counts[targetSec] += g.activeUpgradeCount;
    }
    return counts;
  }, [allGroups, hallId]);

  const gearUpSummary = useMemo(
    () =>
      computeCocGearUpSummary(
        state.home.levels,
        state.builderBase.levels,
        state.gearUps,
        state.boosts,
      ),
    [state.home.levels, state.builderBase.levels, state.gearUps, state.boosts],
  );

  const { unlockedSections, completedSections } = useMemo(() => {
    const unlocked = new Set<CocSectionKey>();
    const hasPending = new Set<CocSectionKey>();
    for (const g of allGroups) {
      if (!g.unlocked || g.item.id === hallId) continue;
      const targetSec: CocSectionKey =
        g.item.section === 'supercharge' ? 'defenses' : g.item.section;
      unlocked.add(targetSec);
      if (!g.isFullyMaxedForCap) {
        hasPending.add(targetSec);
      }
    }
    const completed = new Set<CocSectionKey>();
    for (const secKey of unlocked) {
      if (!hasPending.has(secKey)) {
        completed.add(secKey);
      }
    }
    if (wallSummary.unlockedTotal > 0 && wallSummary.remainingUpgrades === 0) {
      completed.add('walls');
    }
    if (gearUpSummary.remainingCount === 0 && gearUpSummary.totalCount > 0) {
      completed.add('gear_up');
    }
    return { unlockedSections: unlocked, completedSections: completed };
  }, [
    allGroups,
    hallId,
    wallSummary.unlockedTotal,
    wallSummary.remainingUpgrades,
    gearUpSummary.remainingCount,
    gearUpSummary.totalCount,
  ]);

  const tabOptions = useMemo<readonly SegmentedTabOption<CocTabKey>[]>(() => {
    const unlockGatedSections = new Set<CocSectionKey>([
      'guardians',
      'crafted',
      'traps',
      'spells',
      'dark_troops',
      'sieges',
      'squads',
      'equipment',
      'pets',
      'supercharge',
    ]);
    const visibleSections = getCocSectionsForVillage(activeVillage).filter(
      (sec) => {
        if (unlockGatedSections.has(sec.key)) {
          if (sec.key === 'supercharge' && villageState.hallLevel < 18) {
            return false;
          }
          if (sec.key === 'crafted' && villageState.hallLevel < 12) {
            return false;
          }
          return unlockedSections.has(sec.key);
        }
        return true;
      },
    );
    const base: SegmentedTabOption<CocTabKey>[] = visibleSections.map((sec) => {
      const running = sectionActiveCounts[sec.key];
      const baseLabel = language === 'pt' ? sec.labelPt : sec.labelEn;
      return {
        value: sec.key,
        label: running > 0 ? `${baseLabel} · ↑${running}` : baseLabel,
        icon: SECTION_ICONS[sec.key],
        completed: completedSections.has(sec.key),
      };
    });
    if (!isAtMaxHall) {
      base.push({
        value: 'max_hall',
        label:
          language === 'pt'
            ? `Até ${hallShort} ${hallMaxLevel}`
            : `To ${hallShort} ${hallMaxLevel}`,
        icon: <Flag className="w-4 h-4" />,
      });
    }
    return base;
  }, [
    activeVillage,
    villageState.hallLevel,
    unlockedSections,
    completedSections,
    sectionActiveCounts,
    language,
    isAtMaxHall,
    hallShort,
    hallMaxLevel,
  ]);

  useEffect(() => {
    if (allGroups.length === 0) return;
    if (!tabOptions.some((opt) => opt.value === activeTab)) {
      setActiveTab('defenses');
    }
  }, [allGroups.length, tabOptions, activeTab]);

  const actions = useCocTrackerActions({
    state,
    setState,
    setNowMs,
    setPendingConfirm,
    updateCurrentVillage,
    showNotice,
    hallId,
    hallItem,
    hallMaxLevel,
    hallLevel: villageState.hallLevel,
    nextHallLevelData,
    allGroups,
    language,
  });

  const sectionMeta =
    getCocSectionsForVillage(activeVillage).find(
      (s) => s.key === activeSectionKey,
    ) ?? getCocSectionMeta(activeSectionKey);
  const sidebarCosts =
    activeTab === 'walls'
      ? wallSummary.remainingCost
      : activeTab === 'gear_up'
        ? gearUpSummary.remainingCost
        : activeSectionTotals.resourceTotals;
  const sidebarUpgrades =
    activeTab === 'walls'
      ? wallSummary.remainingUpgrades
      : activeTab === 'gear_up'
        ? gearUpSummary.remainingCount
        : activeSectionTotals.totalRemainingUpgrades;
  const sidebarTime =
    activeTab === 'walls'
      ? 0
      : activeTab === 'gear_up'
        ? gearUpSummary.remainingTimeSeconds
        : activeSectionTotals.totalBuildTimeSeconds +
          activeSectionTotals.activeRemainingSeconds;

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      <ScreenHeader
        title="Progresso Clash of Clans"
        onVoltar={onVoltar}
        actions={
          <>
            <CocVillageMenu
              activeVillage={activeVillage}
              language={language}
              homeHallLevel={state.home.hallLevel}
              builderBaseHallLevel={state.builderBase.hallLevel}
              onSelectVillage={(village) => {
                if (activeVillage === village) return;
                setState((prev) => ({ ...prev, activeVillage: village }));
                setActiveTab('defenses');
              }}
            />

            <button
              type="button"
              onClick={() => setSettingsOpen(true)}
              disabled={loading || !!loadError}
              aria-label="Abrir configurações"
              className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 disabled:opacity-40 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{language === 'pt' ? 'Configurações' : 'Settings'}</span>
            </button>
          </>
        }
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {loading && (
          <div className="space-y-4" aria-busy="true">
            <div className="h-32 rounded-2xl bg-slate-100 animate-pulse" />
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
              <span>Erro ao carregar dados do Clash of Clans</span>
            </div>
            <p className="text-sm text-rose-700">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchBundle()}
              className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Tentar novamente
            </button>
          </div>
        )}

        {!loading && !loadError && (
          <>
            <CocOverviewPanel
              village={activeVillage}
              language={language}
              playerTag={state.playerTag}
              hallLevel={villageState.hallLevel}
              hallMaxLevel={hallMaxLevel}
              nextHallLevelData={nextHallLevelData}
              villageCatalog={villageCatalog}
              hallActiveUpgrade={hallActiveUpgrade}
              nowMs={nowMs}
              sectionProgress={sectionProgress}
              globalTotals={globalTotals}
              wallCompletedLevels={wallSummary.completedLevels}
              wallTargetLevels={wallSummary.targetLevels}
              wallRemainingUpgrades={wallSummary.remainingUpgrades}
              wallRemainingCost={wallSummary.remainingCost}
              boosts={state.boosts}
              onStartHallUpgrade={actions.requestStartHallUpgrade}
              onCompleteHallUpgrade={actions.requestCompleteUpgrade}
              onEditHallUpgradeTimer={(timer) =>
                setEditingTimerState({
                  timer,
                  label: hallItem ? getCocItemLabel(hallItem, language) : hallShort,
                })
              }
              onOpenQuickEdit={() => setQuickEditOpen(true)}
              onOpenPassBoosts={() => setPassModalOpen(true)}
              onSelectTab={setActiveTab}
            />

            {/* Tabs de categoria */}
            <section className="space-y-3">
              <div className="flex justify-center min-w-0">
                <SegmentedTabs
                  options={tabOptions}
                  value={activeTab}
                  onChange={setActiveTab}
                  ariaLabel="Categorias do Clash of Clans"
                  roleMode="tablist"
                />
              </div>
            </section>

            {/* Conteúdo principal */}
            {activeTab === 'max_hall' && maxProjection ? (
              <CocMaxProjectionPanel
                projection={maxProjection}
                village={activeVillage}
                language={language}
                currentHallLevel={villageState.hallLevel}
                builderCount={
                  activeVillage === 'home'
                    ? state.builderCountHome
                    : state.builderCountBB
                }
                onBuilderCountChange={(count) =>
                  setState((prev) =>
                    prev.activeVillage === 'home'
                      ? { ...prev, builderCountHome: count }
                      : { ...prev, builderCountBB: count },
                  )
                }
              />
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-9 min-w-0">
                  {activeTab === 'walls' ? (
                    <CocWallsPanel
                      wallSummary={wallSummary}
                      language={language}
                      hallShort={hallShort}
                      hallLevel={villageState.hallLevel}
                      onUpdateWalls={actions.handleUpdateWalls}
                    />
                  ) : activeTab === 'gear_up' ? (
                    <CocGearUpPanel
                      summary={gearUpSummary}
                      language={language}
                      onToggleGearUp={(key) =>
                        setState((prev) => ({
                          ...prev,
                          gearUps: {
                            ...(prev.gearUps ?? {}),
                            [key]: !prev.gearUps?.[key],
                          },
                        }))
                      }
                    />
                  ) : (
                    <CocTable
                      sectionHeaderLabel={
                        language === 'pt'
                          ? sectionMeta.columnHeaderPt
                          : sectionMeta.columnHeaderEn
                      }
                      groups={sectionGroups}
                      superchargeByParentId={
                        activeSectionKey === 'defenses'
                          ? superchargeByParentId
                          : undefined
                      }
                      layoutMode={activeSectionKey === 'crafted' ? 'crafted' : 'default'}
                      language={language}
                      hallShort={hallShort}
                      hallLevel={villageState.hallLevel}
                      nowMs={nowMs}
                      gearUps={state.gearUps}
                      gearUpInstances={state.gearUpInstances}
                      onStartUpgrade={actions.requestStartUpgrade}
                      onCompleteUpgrade={actions.requestCompleteUpgrade}
                      onEditUpgradeTimer={(timer, label) =>
                        setEditingTimerState({ timer, label })
                      }
                    />
                  )}
                </div>

                <CocResourcesSidebar
                  costs={sidebarCosts}
                  upgradesCount={sidebarUpgrades}
                  timeSeconds={sidebarTime}
                  language={language}
                />
              </div>
            )}
          </>
        )}
      </main>

      {/* Modais */}
      <CocImportModal
        open={importModalOpen}
        catalog={boostedCatalog}
        currentState={state}
        language={language}
        onClose={() => setImportModalOpen(false)}
        onImported={actions.handleImported}
      />

      <CocGoldPassModal
        open={passModalOpen}
        boosts={state.boosts}
        language={language}
        onClose={() => setPassModalOpen(false)}
        onSave={actions.handleSavePassBoosts}
      />

      <CocBulkEditModal
        open={quickEditOpen}
        village={activeVillage}
        language={language}
        villageCatalog={villageCatalog}
        villageState={villageState}
        hallMaxLevel={hallMaxLevel}
        initialSection={activeTab === 'max_hall' ? 'all' : activeTab}
        onClose={() => setQuickEditOpen(false)}
        onSave={actions.handleQuickEditSave}
      />

      <CocEditTimerModal
        open={editingTimerState !== null}
        label={editingTimerState?.label ?? ''}
        timer={editingTimerState?.timer ?? null}
        nowMs={nowMs}
        language={language}
        onClose={() => setEditingTimerState(null)}
        onUpdateRemainingSeconds={actions.handleUpdateTimerRemaining}
        onCompleteNow={actions.executeCompleteUpgrade}
      />

      <CocUpgradeConfirmModal
        pending={pendingConfirm}
        nowMs={nowMs}
        language={language}
        onClose={() => setPendingConfirm(null)}
        onConfirm={actions.handleConfirmPending}
      />

      <CocSettingsModal
        open={settingsOpen}
        language={language}
        hideMaxed={state.hideMaxed}
        onClose={() => setSettingsOpen(false)}
        onLanguageChange={(nextLanguage) =>
          setState((prev) => ({ ...prev, language: nextLanguage }))
        }
        onToggleHideMaxed={() =>
          setState((prev) => ({ ...prev, hideMaxed: !prev.hideMaxed }))
        }
        onOpenImport={() => setImportModalOpen(true)}
      />

      {noticeText && (
        <ToastNotice
          message={noticeText}
          undoLabel={language === 'pt' ? 'Desfazer' : 'Undo'}
          onUndo={
            undoSnapshot
              ? () => {
                  setState(undoSnapshot);
                  setUndoSnapshot(null);
                  setNoticeText(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
