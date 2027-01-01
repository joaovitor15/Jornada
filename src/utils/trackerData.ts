import type {
  ActiveUpgradeTimer,
  ActiveUpgradesMap,
  HqUnlockStep,
  InstanceUpgradePlan,
  ItemGroupPlan,
  MaxHqBucketSummary,
  MaxHqProjection,
  MaxHqQueueKey,
  SectionAggregateTotals,
  SeparatedResourceTotals,
  StaticCategoryKey,
  StaticDataFile,
  StaticItemData,
  StaticLevelData,
  StaticResourceKey,
  TrackerCatalogItem,
  TrackerItemProgress,
  TrackerLanguage,
  TrackerProgressMap,
  TrackerSectionKey,
  TrackerTranslationsMap,
} from '../types/tracker';

export const STATIC_DATA_URL =
  '/assets/aistudio/static_data_atualizado_1019b966.json';
export const BB_TRANSLATIONS_URL = '/assets/bb/translations_pt_en.json';
export const HQ_ITEM_ID = 1000001;
export const ARMORY_ITEM_ID = 1000007;

export const STATIC_CATEGORIES: readonly {
  key: StaticCategoryKey;
  labelPt: string;
  labelEn: string;
  rawKey: StaticCategoryKey;
}[] = [
  { key: 'buildings', labelPt: 'Construções', labelEn: 'Buildings', rawKey: 'buildings' },
  { key: 'troops', labelPt: 'Tropas', labelEn: 'Troops', rawKey: 'troops' },
  {
    key: 'gunboat_abilities',
    labelPt: 'Canhoneira',
    labelEn: 'Gunboat',
    rawKey: 'gunboat_abilities',
  },
  { key: 'mines', labelPt: 'Minas', labelEn: 'Mines', rawKey: 'mines' },
  { key: 'heroes', labelPt: 'Heróis', labelEn: 'Heroes', rawKey: 'heroes' },
] as const;

export const TRACKER_SECTIONS: readonly {
  key: TrackerSectionKey;
  labelPt: string;
  labelEn: string;
  columnHeader: string;
  columnHeaderEn: string;
}[] = [
  { key: 'defense', labelPt: 'Defesas', labelEn: 'Defense', columnHeader: 'Defesa', columnHeaderEn: 'Defense' },
  { key: 'army', labelPt: 'Exército', labelEn: 'Army', columnHeader: 'Exército', columnHeaderEn: 'Army' },
  { key: 'resource', labelPt: 'Recursos', labelEn: 'Resources', columnHeader: 'Recurso', columnHeaderEn: 'Resource' },
  { key: 'support', labelPt: 'Suporte', labelEn: 'Support', columnHeader: 'Suporte', columnHeaderEn: 'Support' },
  { key: 'troops', labelPt: 'Tropas', labelEn: 'Troops', columnHeader: 'Tropa', columnHeaderEn: 'Troop' },
  {
    key: 'gunboat_abilities',
    labelPt: 'Canhoneira',
    labelEn: 'Gunboat',
    columnHeader: 'Habilidade',
    columnHeaderEn: 'Ability',
  },
  { key: 'heroes', labelPt: 'Heróis', labelEn: 'Heroes', columnHeader: 'Herói', columnHeaderEn: 'Hero' },
  { key: 'all', labelPt: 'Todos', labelEn: 'All', columnHeader: 'Item', columnHeaderEn: 'Item' },
] as const;

export const RESOURCE_META: Record<
  StaticResourceKey,
  {
    rawKey: StaticResourceKey;
    labelPt: string;
    labelEn: string;
    shortPt: string;
    iconKey: 'madeira' | 'pedra' | 'ferro' | 'ouro';
    textClass: string;
  }
> = {
  wood: {
    rawKey: 'wood',
    labelPt: 'Madeira (wood)',
    labelEn: 'Wood',
    shortPt: 'wood',
    iconKey: 'madeira',
    textClass: 'text-orange-800',
  },
  stone: {
    rawKey: 'stone',
    labelPt: 'Pedra (stone)',
    labelEn: 'Stone',
    shortPt: 'stone',
    iconKey: 'pedra',
    textClass: 'text-slate-700',
  },
  iron: {
    rawKey: 'iron',
    labelPt: 'Ferro (iron)',
    labelEn: 'Iron',
    shortPt: 'iron',
    iconKey: 'ferro',
    textClass: 'text-sky-700',
  },
  gold: {
    rawKey: 'gold',
    labelPt: 'Ouro (gold)',
    labelEn: 'Gold',
    shortPt: 'gold',
    iconKey: 'ouro',
    textClass: 'text-yellow-700',
  },
};

const RESOURCE_ORDER: readonly StaticResourceKey[] = [
  'wood',
  'stone',
  'iron',
  'gold',
];

const integerFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
});

export function formatNumber(value: number): string {
  return integerFormatter.format(value);
}

/**
 * Formata custo compacto no estilo Clash Ninja (ex: 1.4M, 270K, 50).
 * Valores exatos permanecem intactos no cálculo e disponíveis via tooltip/alternância.
 */
export function formatCompactCost(value: number): string {
  if (!Number.isFinite(value)) return '—';
  if (value === 0) return '0';
  if (value >= 1_000_000) {
    const m = value / 1_000_000;
    const formatted = Number.isInteger(m)
      ? String(m)
      : Number(m.toFixed(2)).toString();
    return `${formatted}M`;
  }
  if (value >= 1_000) {
    const k = value / 1_000;
    const formatted = Number.isInteger(k)
      ? String(k)
      : Number(k.toFixed(1)).toString();
    return `${formatted}K`;
  }
  return String(value);
}

/**
 * Formata `build_time` (em segundos) em meses/dias/horas/minutos/segundos.
 */
export function formatBuildTimeSeconds(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) {
    return '—';
  }
  if (totalSec === 0) {
    return '0s';
  }

  const totalSeconds = Math.floor(totalSec);
  const months = Math.floor(totalSeconds / (30 * 86400));
  const remAfterMonths = totalSeconds % (30 * 86400);
  const days = Math.floor(remAfterMonths / 86400);
  const hours = Math.floor((remAfterMonths % 86400) / 3600);
  const minutes = Math.floor((remAfterMonths % 3600) / 60);
  const seconds = remAfterMonths % 60;

  const parts: string[] = [];
  if (months > 0) parts.push(`${months}mês`);
  if (days > 0) parts.push(`${days}d`);
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0 && months === 0) parts.push(`${minutes}m`);
  if (seconds > 0 && months === 0 && days === 0 && hours === 0) {
    parts.push(`${seconds}s`);
  }

  return parts.length > 0 ? parts.join(' ') : `${seconds}s`;
}

export function getActiveUpgradeKey(
  itemId: number,
  instanceIndex: number,
): string {
  return `${itemId}:${instanceIndex}`;
}

/**
 * Formata contagem regressiva em tempo real para melhorias ativas.
 */
export function formatCountdownSeconds(remainingSec: number): string {
  if (!Number.isFinite(remainingSec) || remainingSec <= 0) {
    return '0s';
  }
  const totalSeconds = Math.ceil(remainingSec);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (days > 0) {
    const parts = [`${days}d`];
    if (hours > 0) parts.push(`${hours}h`);
    if (minutes > 0) parts.push(`${minutes}m`);
    return parts.join(' ');
  }
  if (hours > 0) {
    const parts = [`${hours}h`];
    if (minutes > 0) parts.push(`${minutes}m`);
    if (hours < 2 && seconds > 0) parts.push(`${seconds}s`);
    return parts.join(' ');
  }
  if (minutes > 0) {
    return `${minutes}m ${seconds}s`;
  }
  return `${seconds}s`;
}

export function getUpgradeProgressPercent(
  timer: ActiveUpgradeTimer,
  nowMs: number,
): number {
  const totalMs = Math.max(1000, timer.totalDurationSeconds * 1000);
  const remainingMs = Math.max(0, timer.endsAt - nowMs);
  const elapsedMs = Math.max(0, totalMs - remainingMs);
  return Math.max(0, Math.min(100, Math.round((elapsedMs / totalMs) * 100)));
}

export async function loadStaticData(): Promise<StaticDataFile> {
  const response = await fetch(STATIC_DATA_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      `Falha ao carregar static_data.json (HTTP ${response.status}).`,
    );
  }
  const parsed = (await response.json()) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Conteúdo de static_data.json inválido.');
  }
  const obj = parsed as Partial<StaticDataFile>;
  const requiredCategories: StaticCategoryKey[] = [
    'buildings',
    'troops',
    'gunboat_abilities',
    'mines',
    'heroes',
  ];
  for (const key of requiredCategories) {
    if (!Array.isArray(obj[key])) {
      throw new Error(`Categoria obrigatória ausente em static_data.json: ${key}`);
    }
  }
  return obj as StaticDataFile;
}

export async function loadTrackerTranslations(): Promise<TrackerTranslationsMap> {
  const response = await fetch(BB_TRANSLATIONS_URL, { cache: 'no-store' });
  if (!response.ok) {
    throw new Error(
      `Falha ao carregar translations_pt_en.json do Boom Beach (HTTP ${response.status}).`,
    );
  }
  const parsed = (await response.json()) as unknown;
  if (!parsed || typeof parsed !== 'object') {
    throw new Error('Conteúdo de translations_pt_en.json do Boom Beach inválido.');
  }
  return parsed as TrackerTranslationsMap;
}

function resolveBbTranslation(
  translations: TrackerTranslationsMap,
  key: string,
  fallback: string,
): { pt: string; en: string } {
  const entry = translations[key];
  return {
    pt: entry?.PT?.trim() || fallback,
    en: entry?.EN?.trim() || fallback,
  };
}

function normalizeBbTypeKey(rawType: string): string {
  return `BB_TYPE_${rawType.trim().toUpperCase().replace(/[^A-Z0-9]+/g, '_')}`;
}

export function getTrackerItemName(
  item: Pick<TrackerCatalogItem, 'name' | 'namePt' | 'nameEn'>,
  language: TrackerLanguage,
): string {
  return language === 'en' ? item.nameEn || item.name : item.namePt || item.name;
}

export function getTrackerUnlockName(
  unlock: { _id: number; name: string },
  translations: TrackerTranslationsMap,
  language: TrackerLanguage,
): string {
  const resolved = resolveBbTranslation(
    translations,
    `BB_ITEM_${unlock._id}`,
    unlock.name,
  );
  return language === 'en' ? resolved.en : resolved.pt;
}

export function getTrackerResourceLabel(
  resourceKey: StaticResourceKey,
  language: TrackerLanguage,
): string {
  const meta = RESOURCE_META[resourceKey];
  return language === 'en' ? meta.labelEn : meta.labelPt;
}

export function getTrackerSectionLabel(
  sectionKey: TrackerSectionKey,
  language: TrackerLanguage,
): string {
  const meta = getSectionMeta(sectionKey);
  return language === 'en' ? meta.labelEn : meta.labelPt;
}

export function getTrackerSectionColumnHeader(
  sectionKey: TrackerSectionKey,
  language: TrackerLanguage,
): string {
  const meta = getSectionMeta(sectionKey);
  return language === 'en' ? meta.columnHeaderEn : meta.columnHeader;
}

export function getTrackerSubSectionLabel(
  item: Pick<TrackerCatalogItem, 'subSection' | 'subSectionEn'>,
  language: TrackerLanguage,
): string | undefined {
  if (!item.subSection) return undefined;
  return language === 'en' ? item.subSectionEn || item.subSection : item.subSection;
}

export async function loadTrackerStaticBundle(): Promise<{
  rawData: StaticDataFile;
  translations: TrackerTranslationsMap;
  catalog: TrackerCatalogItem[];
}> {
  const [rawData, translations] = await Promise.all([
    loadStaticData(),
    loadTrackerTranslations(),
  ]);
  return {
    rawData,
    translations,
    catalog: buildTrackerCatalog(rawData, translations),
  };
}

function resolveSection(
  category: StaticCategoryKey,
  itemType: string,
): Exclude<TrackerSectionKey, 'all'> {
  if (category === 'buildings') {
    switch (itemType) {
      case 'Defense':
        return 'defense';
      case 'Army':
        return 'army';
      case 'Resource':
        return 'resource';
      case 'Support':
      case 'Headquarters':
      default:
        return 'support';
    }
  }
  if (category === 'mines') {
    return 'troops';
  }
  return category;
}

export function buildTrackerCatalog(
  data: StaticDataFile,
  translations: TrackerTranslationsMap = {},
): TrackerCatalogItem[] {
  const buildingNamesById = new Map<number, { raw: string; pt: string; en: string }>();
  for (const building of data.buildings) {
    const resolved = resolveBbTranslation(
      translations,
      `BB_ITEM_${building._id}`,
      building.name,
    );
    buildingNamesById.set(building._id, {
      raw: building.name,
      pt: resolved.pt,
      en: resolved.en,
    });
  }

  const unlocksByTargetId = new Map<number, HqUnlockStep[]>();
  const hqBuilding = data.buildings.find((b) => b._id === HQ_ITEM_ID);
  if (hqBuilding) {
    for (const lv of hqBuilding.levels) {
      if (!Array.isArray(lv.unlocks)) continue;
      for (const unlock of lv.unlocks) {
        const list = unlocksByTargetId.get(unlock._id) ?? [];
        list.push({ hqLevel: lv.level, quantity: unlock.quantity });
        unlocksByTargetId.set(unlock._id, list);
      }
    }
  }

  const catalog: TrackerCatalogItem[] = [];

  for (const cat of STATIC_CATEGORIES) {
    const items: StaticItemData[] = data[cat.key];
    for (const item of items) {
      const costKeySet = new Set<StaticResourceKey>();
      let hasReqHq = false;
      let hasReqArmory = false;
      let minLevel = Number.POSITIVE_INFINITY;
      let maxLevel = 0;

      for (const lv of item.levels) {
        if (lv.level < minLevel) minLevel = lv.level;
        if (lv.level > maxLevel) maxLevel = lv.level;
        if (lv.required_hq !== undefined) hasReqHq = true;
        if (lv.required_armory !== undefined) hasReqArmory = true;
        for (const rk of RESOURCE_ORDER) {
          if (lv.build_cost && lv.build_cost[rk] !== undefined) {
            costKeySet.add(rk);
          }
        }
      }

      const hqUnlockSteps = unlocksByTargetId.get(item._id) ?? [];
      const totalUnlockedAcrossHq = hqUnlockSteps.reduce(
        (acc, step) => acc + step.quantity,
        0,
      );

      const resolvedMinLevel = Number.isFinite(minLevel) ? minLevel : 0;
      const isNonHqBuilding = cat.key === 'buildings' && item._id !== HQ_ITEM_ID;
      const unlockHq =
        item.unlock_hq ??
        (cat.key !== 'buildings' ? item.levels[0]?.required_hq : undefined);

      const resolvedName = resolveBbTranslation(
        translations,
        `BB_ITEM_${item._id}`,
        item.name,
      );
      const resolvedType = resolveBbTranslation(
        translations,
        normalizeBbTypeKey(item.type),
        item.type,
      );
      const resolvedSubMines = resolveBbTranslation(
        translations,
        'BB_SUB_MINES',
        'Minas',
      );
      const upgradeBuilding =
        item.upgrade_building !== undefined
          ? buildingNamesById.get(item.upgrade_building)
          : undefined;

      catalog.push({
        id: item._id,
        extraId: item.id,
        name: item.name,
        namePt: resolvedName.pt,
        nameEn: resolvedName.en,
        type: item.type,
        typePt: resolvedType.pt,
        typeEn: resolvedType.en,
        category: cat.key,
        section: resolveSection(cat.key, item.type),
        subSection: cat.key === 'mines' ? resolvedSubMines.pt : undefined,
        subSectionEn: cat.key === 'mines' ? resolvedSubMines.en : undefined,
        upgradeBuildingId: item.upgrade_building,
        upgradeBuildingName: upgradeBuilding?.raw,
        upgradeBuildingNamePt: upgradeBuilding?.pt,
        upgradeBuildingNameEn: upgradeBuilding?.en,
        levels: item.levels,
        minLevel: resolvedMinLevel,
        initialLevel: isNonHqBuilding ? 0 : resolvedMinLevel,
        maxLevel,
        costKeys: RESOURCE_ORDER.filter((k) => costKeySet.has(k)),
        requirementField: hasReqArmory
          ? 'required_armory'
          : hasReqHq
            ? 'required_hq'
            : null,
        unlockHq,
        hqUnlockSteps,
        totalUnlockedAcrossHq,
        usesMultipleInstances: isNonHqBuilding,
      });
    }
  }

  return catalog;
}

export function getUnlockedQuantityAtHq(
  item: TrackerCatalogItem,
  hqLevel: number,
): number | null {
  if (item.hqUnlockSteps.length === 0) {
    return null;
  }
  if (hqLevel <= 0) {
    return 0;
  }
  return item.hqUnlockSteps
    .filter((step) => step.hqLevel <= hqLevel)
    .reduce((acc, step) => acc + step.quantity, 0);
}

/**
 * Maior nível permitido de um item com campo `required_hq` dado o QG global.
 * Ex: Sniper Tower no QG 2 -> retorna 1 (nível 2 exige required_hq: 3).
 */
export function getMaxLevelForHq(
  item: TrackerCatalogItem,
  hqLevel: number,
): number {
  if (item.id === HQ_ITEM_ID) {
    return item.maxLevel;
  }
  let maxAllowed = 0;
  for (const lv of item.levels) {
    if (lv.required_hq !== undefined && lv.required_hq <= hqLevel) {
      if (lv.level > maxAllowed) {
        maxAllowed = lv.level;
      }
    }
  }
  return maxAllowed;
}

/**
 * Maior nível de Armory permitido no QG global.
 */
export function getMaxArmoryForHq(
  catalog: TrackerCatalogItem[],
  hqLevel: number,
): number {
  const armory = catalog.find((item) => item.id === ARMORY_ITEM_ID);
  if (!armory) return 0;
  return getMaxLevelForHq(armory, hqLevel);
}

/**
 * Maior nível permitido de um item com campo `required_armory` dado o nível-limite do Armory.
 */
export function getMaxLevelForArmory(
  item: TrackerCatalogItem,
  armoryCap: number,
): number {
  let maxAllowed = 0;
  for (const lv of item.levels) {
    if (lv.required_armory !== undefined && lv.required_armory <= armoryCap) {
      if (lv.level > maxAllowed) {
        maxAllowed = lv.level;
      }
    }
  }
  return maxAllowed;
}

export function getStoredItemProgress(
  progressMap: TrackerProgressMap,
  itemId: number,
): TrackerItemProgress {
  const entry = progressMap[String(itemId)];
  if (!entry) {
    return { instanceLevels: [], customTargetLevel: null };
  }
  return entry;
}

export function getCurrentArmoryLevel(
  progressMap: TrackerProgressMap,
  maxArmoryForHq: number,
): number {
  const raw =
    getStoredItemProgress(progressMap, ARMORY_ITEM_ID).instanceLevels[0] ?? 0;
  return Math.max(0, Math.min(raw, maxArmoryForHq));
}

function addSeparatedCosts(
  target: SeparatedResourceTotals,
  source: SeparatedResourceTotals,
): void {
  for (const rk of RESOURCE_ORDER) {
    const val = source[rk];
    if (val !== undefined) {
      target[rk] = (target[rk] ?? 0) + val;
    }
  }
}

export function computeItemGroupPlan(
  item: TrackerCatalogItem,
  progressMap: TrackerProgressMap,
  hqLevel: number,
  maxArmoryForHq: number,
  currentArmoryLevel: number,
  activeUpgrades: ActiveUpgradesMap = {},
  nowMs: number = Date.now(),
): ItemGroupPlan {
  const stored = getStoredItemProgress(progressMap, item.id);

  // Headquarters em si: sempre 1 instância no nível global hqLevel
  if (item.id === HQ_ITEM_ID) {
    const currentLevel = Math.max(1, Math.min(item.maxLevel, hqLevel));
    const maxAllowedLevel = item.maxLevel;
    const rawActive = activeUpgrades[getActiveUpgradeKey(item.id, 0)] ?? null;
    const activeUpgrade =
      rawActive &&
      rawActive.targetLevel === currentLevel + 1 &&
      rawActive.targetLevel <= maxAllowedLevel
        ? rawActive
        : null;
    const activeRemainingSeconds = activeUpgrade
      ? Math.max(0, Math.ceil((activeUpgrade.endsAt - nowMs) / 1000))
      : 0;

    const customTargetLevel =
      stored.customTargetLevel !== null &&
      stored.customTargetLevel > currentLevel &&
      stored.customTargetLevel <= maxAllowedLevel
        ? stored.customTargetLevel
        : null;
    const effectiveTargetLevel =
      customTargetLevel ?? Math.min(item.maxLevel, currentLevel + 1);
    const minFutureLevel = activeUpgrade
      ? activeUpgrade.targetLevel
      : currentLevel;
    const remainingLevels = item.levels.filter(
      (lv) => lv.level > minFutureLevel && lv.level <= effectiveTargetLevel,
    );
    const resourceTotals: SeparatedResourceTotals = {};
    let totalBuildTimeSeconds = 0;
    for (const lv of remainingLevels) {
      addSeparatedCosts(resourceTotals, lv.build_cost);
      totalBuildTimeSeconds += lv.build_time;
    }
    const inst: InstanceUpgradePlan = {
      instanceIndex: 0,
      currentLevel,
      minSelectableLevel: 1,
      maxAllowedLevel,
      upgradableMaxLevel: maxAllowedLevel,
      effectiveTargetLevel,
      remainingLevels,
      remainingCount: remainingLevels.length,
      armoryBlockedCount: 0,
      nextBlockedArmoryRequired: null,
      activeUpgrade,
      activeRemainingSeconds,
      resourceTotals,
      totalBuildTimeSeconds,
    };

    return {
      item,
      unlocked: true,
      usesArmoryCap: false,
      unlockHqRequired: 1,
      unlockArmoryRequired: null,
      instanceCount: 1,
      unlockedMineQuantity: null,
      maxAllowedLevel,
      upgradableMaxLevel: maxAllowedLevel,
      customTargetLevel,
      effectiveTargetLevel,
      instances: [inst],
      totalRemainingUpgrades: inst.remainingCount,
      activeUpgradeCount: activeUpgrade ? 1 : 0,
      activeRemainingSeconds,
      armoryBlockedCount: 0,
      totalCompletedLevels: currentLevel,
      totalTargetLevels: maxAllowedLevel,
      resourceTotals,
      totalBuildTimeSeconds,
      isFullyMaxedForCap: currentLevel >= maxAllowedLevel && !activeUpgrade,
    };
  }

  let unlocked = true;
  let unlockHqRequired: number | null = null;
  let unlockArmoryRequired: number | null = null;
  let instanceCount = 1;
  let unlockedMineQuantity: number | null = null;
  let maxAllowedLevel = 0;
  let upgradableMaxLevel = 0;
  let usesArmoryCap = false;

  if (item.category === 'buildings') {
    const qty = getUnlockedQuantityAtHq(item, hqLevel) ?? 0;
    unlockHqRequired =
      item.hqUnlockSteps[0]?.hqLevel ?? item.levels[0]?.required_hq ?? 1;
    unlocked = qty > 0;
    instanceCount = qty;
    maxAllowedLevel = unlocked ? getMaxLevelForHq(item, hqLevel) : 0;
    upgradableMaxLevel = maxAllowedLevel;
  } else if (item.category === 'heroes') {
    unlockHqRequired = item.unlockHq ?? item.levels[0]?.required_hq ?? 1;
    maxAllowedLevel =
      hqLevel >= unlockHqRequired ? getMaxLevelForHq(item, hqLevel) : 0;
    upgradableMaxLevel = maxAllowedLevel;
    unlocked = maxAllowedLevel > 0;
    instanceCount = unlocked ? 1 : 0;
  } else if (item.category === 'mines') {
    usesArmoryCap = true;
    const qty = getUnlockedQuantityAtHq(item, hqLevel) ?? 0;
    unlockHqRequired =
      item.unlockHq ??
      item.levels[0]?.required_hq ??
      item.hqUnlockSteps[0]?.hqLevel ??
      1;
    unlockArmoryRequired = item.levels[0]?.required_armory ?? 0;
    unlockedMineQuantity = qty;
    const meetsHqUnlock = hqLevel >= unlockHqRequired;
    maxAllowedLevel = meetsHqUnlock
      ? getMaxLevelForArmory(item, maxArmoryForHq)
      : 0;
    upgradableMaxLevel = meetsHqUnlock
      ? Math.min(
          maxAllowedLevel,
          getMaxLevelForArmory(item, currentArmoryLevel),
        )
      : 0;
    unlocked = meetsHqUnlock && maxAllowedLevel > 0;
    instanceCount = unlocked ? 1 : 0;
  } else {
    // troops e gunboat_abilities: o QG define desbloqueio (unlock_hq / levels[0].required_hq)
    // e teto máximo pelo Armory máximo do QG; o Armory atual libera upgrades até
    // required_armory <= currentArmoryLevel e destaca o restante em vermelho.
    usesArmoryCap = true;
    unlockHqRequired = item.unlockHq ?? item.levels[0]?.required_hq ?? 1;
    unlockArmoryRequired = item.levels[0]?.required_armory ?? 0;
    const meetsHqUnlock = hqLevel >= unlockHqRequired;
    maxAllowedLevel = meetsHqUnlock
      ? getMaxLevelForArmory(item, maxArmoryForHq)
      : 0;
    upgradableMaxLevel = meetsHqUnlock
      ? Math.min(
          maxAllowedLevel,
          getMaxLevelForArmory(item, currentArmoryLevel),
        )
      : 0;
    unlocked = meetsHqUnlock && maxAllowedLevel > 0;
    instanceCount = unlocked ? 1 : 0;
  }

  const customTargetLevel =
    unlocked &&
    stored.customTargetLevel !== null &&
    stored.customTargetLevel >= 1 &&
    stored.customTargetLevel <= maxAllowedLevel
      ? stored.customTargetLevel
      : null;

  const effectiveTargetLevel = unlocked
    ? (customTargetLevel ?? maxAllowedLevel)
    : 0;

  const minSelectableLevel = Math.min(item.initialLevel, upgradableMaxLevel);

  const instances: InstanceUpgradePlan[] = [];
  const groupResourceTotals: SeparatedResourceTotals = {};
  let groupTotalBuildTimeSeconds = 0;
  let totalRemainingUpgrades = 0;
  let groupActiveUpgradeCount = 0;
  let groupActiveRemainingSeconds = 0;
  let groupArmoryBlockedCount = 0;
  let totalCompletedLevels = 0;
  let totalTargetLevels = 0;

  for (let idx = 0; idx < instanceCount; idx++) {
    const rawLevel = stored.instanceLevels[idx] ?? item.initialLevel;
    // Limita o nível atual ao máximo efetivamente liberado (QG para prédios/heróis; Armory atual para tropas/canhoneira/minas)
    const currentLevel = Math.max(
      minSelectableLevel,
      Math.min(rawLevel, upgradableMaxLevel),
    );
    const instTarget = Math.max(currentLevel, effectiveTargetLevel);

    const rawActive =
      activeUpgrades[getActiveUpgradeKey(item.id, idx)] ?? null;
    const activeUpgrade =
      rawActive &&
      rawActive.targetLevel === currentLevel + 1 &&
      rawActive.targetLevel <= upgradableMaxLevel
        ? rawActive
        : null;
    const activeRemainingSeconds = activeUpgrade
      ? Math.max(0, Math.ceil((activeUpgrade.endsAt - nowMs) / 1000))
      : 0;
    const minFutureLevel = activeUpgrade
      ? activeUpgrade.targetLevel
      : currentLevel;

    // Garante filtragem nível a nível contra o requisito de QG (ou Armory máximo do QG)
    const remainingLevels: StaticLevelData[] = item.levels.filter((lv) => {
      if (lv.level <= minFutureLevel || lv.level > instTarget) return false;
      if (usesArmoryCap) {
        return (
          lv.required_armory !== undefined &&
          lv.required_armory <= maxArmoryForHq
        );
      }
      return lv.required_hq !== undefined && lv.required_hq <= hqLevel;
    });

    const instResources: SeparatedResourceTotals = {};
    let instBuildTime = 0;
    let instArmoryBlocked = 0;
    let nextBlockedArmoryRequired: number | null = null;

    for (const lv of remainingLevels) {
      addSeparatedCosts(instResources, lv.build_cost);
      instBuildTime += lv.build_time;
      if (
        usesArmoryCap &&
        lv.required_armory !== undefined &&
        lv.required_armory > currentArmoryLevel
      ) {
        instArmoryBlocked += 1;
        if (nextBlockedArmoryRequired === null) {
          nextBlockedArmoryRequired = lv.required_armory;
        }
      }
    }

    addSeparatedCosts(groupResourceTotals, instResources);
    groupTotalBuildTimeSeconds += instBuildTime;
    totalRemainingUpgrades += remainingLevels.length;
    if (activeUpgrade) {
      groupActiveUpgradeCount += 1;
      groupActiveRemainingSeconds += activeRemainingSeconds;
    }
    groupArmoryBlockedCount += instArmoryBlocked;
    totalCompletedLevels += currentLevel;
    totalTargetLevels += instTarget;

    instances.push({
      instanceIndex: idx,
      currentLevel,
      minSelectableLevel,
      maxAllowedLevel,
      upgradableMaxLevel,
      effectiveTargetLevel: instTarget,
      remainingLevels,
      remainingCount: remainingLevels.length,
      armoryBlockedCount: instArmoryBlocked,
      nextBlockedArmoryRequired,
      activeUpgrade,
      activeRemainingSeconds,
      resourceTotals: instResources,
      totalBuildTimeSeconds: instBuildTime,
    });
  }

  return {
    item,
    unlocked,
    usesArmoryCap,
    unlockHqRequired,
    unlockArmoryRequired,
    instanceCount,
    unlockedMineQuantity,
    maxAllowedLevel,
    upgradableMaxLevel,
    customTargetLevel,
    effectiveTargetLevel,
    instances,
    totalRemainingUpgrades,
    activeUpgradeCount: groupActiveUpgradeCount,
    activeRemainingSeconds: groupActiveRemainingSeconds,
    armoryBlockedCount: groupArmoryBlockedCount,
    totalCompletedLevels,
    totalTargetLevels,
    resourceTotals: groupResourceTotals,
    totalBuildTimeSeconds: groupTotalBuildTimeSeconds,
    isFullyMaxedForCap:
      unlocked && totalRemainingUpgrades === 0 && groupActiveUpgradeCount === 0,
  };
}

export function computeSectionTotals(
  groups: ItemGroupPlan[],
): SectionAggregateTotals {
  const resourceTotals: SeparatedResourceTotals = {};
  let totalRemainingUpgrades = 0;
  let activeUpgradeCount = 0;
  let activeRemainingSeconds = 0;
  let armoryBlockedCount = 0;
  let totalCompletedLevels = 0;
  let totalTargetLevels = 0;
  let totalBuildTimeSeconds = 0;

  for (const group of groups) {
    if (!group.unlocked || group.item.id === HQ_ITEM_ID) continue;
    addSeparatedCosts(resourceTotals, group.resourceTotals);
    totalRemainingUpgrades += group.totalRemainingUpgrades;
    activeUpgradeCount += group.activeUpgradeCount;
    activeRemainingSeconds += group.activeRemainingSeconds;
    armoryBlockedCount += group.armoryBlockedCount;
    totalCompletedLevels += group.totalCompletedLevels;
    totalTargetLevels += group.totalTargetLevels;
    totalBuildTimeSeconds += group.totalBuildTimeSeconds;
  }

  return {
    groups,
    totalRemainingUpgrades,
    activeUpgradeCount,
    activeRemainingSeconds,
    armoryBlockedCount,
    totalCompletedLevels,
    totalTargetLevels,
    resourceTotals,
    totalBuildTimeSeconds,
  };
}

export function getPresentResourceKeys(
  costs: SeparatedResourceTotals,
): StaticResourceKey[] {
  return RESOURCE_ORDER.filter(
    (key) => costs[key] !== undefined && (costs[key] ?? 0) > 0,
  );
}

export function getAllDeclaredResourceKeys(
  costs: SeparatedResourceTotals,
): StaticResourceKey[] {
  return RESOURCE_ORDER.filter((key) => costs[key] !== undefined);
}

export function getCategoryLabel(category: StaticCategoryKey): string {
  return (
    STATIC_CATEGORIES.find((c) => c.key === category)?.labelPt ?? category
  );
}

export function getSectionMeta(section: TrackerSectionKey) {
  return (
    TRACKER_SECTIONS.find((s) => s.key === section) ?? TRACKER_SECTIONS[0]
  );
}

function createEmptyBucket(
  key: string,
  labelPt: string,
  subtitlePt?: string,
): MaxHqBucketSummary {
  return {
    key,
    labelPt,
    subtitlePt,
    totalUpgrades: 0,
    completedUpgrades: 0,
    remainingUpgrades: 0,
    activeUpgradesCount: 0,
    totalTimeSeconds: 0,
    completedTimeSeconds: 0,
    remainingTimeSeconds: 0,
    timePct: 0,
    levelsPct: 0,
    resourceTotals: {},
  };
}

function finalizeBucketPercentages(bucket: MaxHqBucketSummary): void {
  bucket.timePct =
    bucket.totalTimeSeconds > 0
      ? Math.max(
          0,
          Math.min(
            100,
            (bucket.completedTimeSeconds / bucket.totalTimeSeconds) * 100,
          ),
        )
      : bucket.totalUpgrades > 0
        ? Math.max(
            0,
            Math.min(100, (bucket.completedUpgrades / bucket.totalUpgrades) * 100),
          )
        : 100;
  bucket.levelsPct =
    bucket.totalUpgrades > 0
      ? Math.max(
          0,
          Math.min(100, (bucket.completedUpgrades / bucket.totalUpgrades) * 100),
        )
      : 100;
}

function accumulateIntoBucket(
  target: MaxHqBucketSummary,
  delta: {
    totalUpgrades: number;
    completedUpgrades: number;
    remainingUpgrades: number;
    activeUpgradesCount: number;
    totalTimeSeconds: number;
    completedTimeSeconds: number;
    remainingTimeSeconds: number;
    resourceTotals: SeparatedResourceTotals;
  },
): void {
  target.totalUpgrades += delta.totalUpgrades;
  target.completedUpgrades += delta.completedUpgrades;
  target.remainingUpgrades += delta.remainingUpgrades;
  target.activeUpgradesCount += delta.activeUpgradesCount;
  target.totalTimeSeconds += delta.totalTimeSeconds;
  target.completedTimeSeconds += delta.completedTimeSeconds;
  target.remainingTimeSeconds += delta.remainingTimeSeconds;
  addSeparatedCosts(target.resourceTotals, delta.resourceTotals);
}

/**
 * Calcula a projeção completa até 100% do QG máximo (QG 29) sem alterar o QG atual do usuário,
 * separando as 3 filas paralelas do Boom Beach (Construções + QG, Arsenal, Heróis) e por categoria.
 */
export function computeMaxHqProjection(
  catalog: TrackerCatalogItem[],
  progressMap: TrackerProgressMap,
  currentHqLevel: number,
  activeUpgrades: ActiveUpgradesMap = {},
  nowMs: number = Date.now(),
): MaxHqProjection {
  const hqItem = catalog.find((item) => item.id === HQ_ITEM_ID);
  const maxHqLevel = hqItem?.maxLevel ?? 29;
  const maxArmoryAtMaxHq = getMaxArmoryForHq(catalog, maxHqLevel);

  const overall = createEmptyBucket('overall', `Total até QG ${maxHqLevel}`);
  const queues: Record<MaxHqQueueKey, MaxHqBucketSummary> = {
    buildings: createEmptyBucket(
      'buildings',
      'Construções + QG',
      'Fila do Construtor',
    ),
    armory: createEmptyBucket(
      'armory',
      'Arsenal',
      'Tropas, Canhoneira e Minas',
    ),
    heroes: createEmptyBucket('heroes', 'Heróis', 'Fila dos Heróis'),
  };

  const categoryMap: Record<string, MaxHqBucketSummary> = {
    headquarters: createEmptyBucket('headquarters', 'Quartel-General'),
    defense: createEmptyBucket('defense', 'Defesas'),
    army: createEmptyBucket('army', 'Exército'),
    resource: createEmptyBucket('resource', 'Recursos'),
    support: createEmptyBucket('support', 'Suporte'),
    troops: createEmptyBucket('troops', 'Tropas e Minas'),
    gunboat_abilities: createEmptyBucket('gunboat_abilities', 'Canhoneira'),
    heroes: createEmptyBucket('heroes', 'Heróis'),
  };

  for (const item of catalog) {
    if (item.id === HQ_ITEM_ID) {
      const clampedHq = Math.max(1, Math.min(maxHqLevel, currentHqLevel));
      const rawActive = activeUpgrades[getActiveUpgradeKey(item.id, 0)] ?? null;
      const activeHq =
        rawActive &&
        rawActive.targetLevel === clampedHq + 1 &&
        rawActive.targetLevel <= maxHqLevel
          ? rawActive
          : null;
      const activeRemSec = activeHq
        ? Math.max(0, Math.ceil((activeHq.endsAt - nowMs) / 1000))
        : 0;
      const activeElapsedSec = activeHq
        ? Math.max(0, activeHq.totalDurationSeconds - activeRemSec)
        : 0;

      let totalUpgrades = 0;
      let completedUpgrades = 0;
      let remainingUpgrades = 0;
      let totalTimeSeconds = 0;
      let completedTimeSeconds = 0;
      let remainingTimeSeconds = 0;
      const resourceTotals: SeparatedResourceTotals = {};

      for (const lv of item.levels) {
        if (lv.level <= 1 || lv.level > maxHqLevel) continue;
        totalUpgrades += 1;
        totalTimeSeconds += lv.build_time;
        if (lv.level <= clampedHq) {
          completedUpgrades += 1;
          completedTimeSeconds += lv.build_time;
        } else if (activeHq && lv.level === activeHq.targetLevel) {
          completedTimeSeconds += activeElapsedSec;
          remainingTimeSeconds += activeRemSec;
        } else {
          remainingUpgrades += 1;
          remainingTimeSeconds += lv.build_time;
          addSeparatedCosts(resourceTotals, lv.build_cost);
        }
      }

      const delta = {
        totalUpgrades,
        completedUpgrades,
        remainingUpgrades,
        activeUpgradesCount: activeHq ? 1 : 0,
        totalTimeSeconds,
        completedTimeSeconds,
        remainingTimeSeconds,
        resourceTotals,
      };
      accumulateIntoBucket(overall, delta);
      accumulateIntoBucket(queues.buildings, delta);
      accumulateIntoBucket(categoryMap.headquarters, delta);
      continue;
    }

    const plan = computeItemGroupPlan(
      item,
      progressMap,
      maxHqLevel,
      maxArmoryAtMaxHq,
      maxArmoryAtMaxHq,
      activeUpgrades,
      nowMs,
    );
    if (!plan.unlocked) continue;

    const queueKey: MaxHqQueueKey =
      item.category === 'buildings'
        ? 'buildings'
        : item.category === 'heroes'
          ? 'heroes'
          : 'armory';

    const relevantLevels = item.levels.filter(
      (lv) => lv.level > item.initialLevel && lv.level <= plan.maxAllowedLevel,
    );

    let totalUpgrades = 0;
    let completedUpgrades = 0;
    let remainingUpgrades = 0;
    let activeUpgradesCount = 0;
    let totalTimeSeconds = 0;
    let completedTimeSeconds = 0;
    let remainingTimeSeconds = 0;
    const resourceTotals: SeparatedResourceTotals = {};

    for (const inst of plan.instances) {
      if (inst.activeUpgrade) {
        activeUpgradesCount += 1;
      }
      const activeElapsedSec = inst.activeUpgrade
        ? Math.max(
            0,
            inst.activeUpgrade.totalDurationSeconds - inst.activeRemainingSeconds,
          )
        : 0;

      for (const lv of relevantLevels) {
        totalUpgrades += 1;
        totalTimeSeconds += lv.build_time;

        if (lv.level <= inst.currentLevel) {
          completedUpgrades += 1;
          completedTimeSeconds += lv.build_time;
        } else if (
          inst.activeUpgrade &&
          lv.level === inst.activeUpgrade.targetLevel
        ) {
          completedTimeSeconds += activeElapsedSec;
          remainingTimeSeconds += inst.activeRemainingSeconds;
        } else {
          remainingUpgrades += 1;
          remainingTimeSeconds += lv.build_time;
          addSeparatedCosts(resourceTotals, lv.build_cost);
        }
      }
    }

    const delta = {
      totalUpgrades,
      completedUpgrades,
      remainingUpgrades,
      activeUpgradesCount,
      totalTimeSeconds,
      completedTimeSeconds,
      remainingTimeSeconds,
      resourceTotals,
    };

    accumulateIntoBucket(overall, delta);
    accumulateIntoBucket(queues[queueKey], delta);
    const catBucket = categoryMap[item.section];
    if (catBucket) {
      accumulateIntoBucket(catBucket, delta);
    }
  }

  finalizeBucketPercentages(overall);
  finalizeBucketPercentages(queues.buildings);
  finalizeBucketPercentages(queues.armory);
  finalizeBucketPercentages(queues.heroes);

  const categories = [
    categoryMap.headquarters,
    categoryMap.defense,
    categoryMap.army,
    categoryMap.resource,
    categoryMap.support,
    categoryMap.troops,
    categoryMap.gunboat_abilities,
    categoryMap.heroes,
  ];
  for (const cat of categories) {
    finalizeBucketPercentages(cat);
  }

  return {
    maxHqLevel,
    overall,
    queues,
    categories,
  };
}

