import type {
  CocActiveUpgrade,
  CocActiveUpgradesMap,
  CocBoostPercent,
  CocCatalogItem,
  CocCostMap,
  CocGearUpKey,
  CocGoldPassBoosts,
  CocInstancePlan,
  CocItemGroupPlan,
  CocLanguage,
  CocLevelEntry,
  CocMaxProjection,
  CocMaxProjectionBucket,
  CocMergeConsumeRule,
  CocProgressBarKey,
  CocResourceKey,
  CocSectionKey,
  CocSectionProgressItem,
  CocSectionTotals,
  CocTranslationsMap,
  CocUnlockStep,
  CocVillageKey,
  CocVillageState,
  CocWallCountsMap,
} from '../types/coc';
import {
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
} from './trackerData';

export {
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  formatNumber,
};

export const COC_STATIC_DATA_URL = '/assets/coc/static_data.json';
export const COC_TRANSLATIONS_URL = '/assets/coc/translations_pt_en.json';

export const COC_TOWN_HALL_ID = 1000001;
export const COC_BUILDER_HALL_ID = 1000034;
export const COC_HOME_WALL_ID = 1000010;
export const COC_BB_WALL_ID = 1000033;
export const COC_HOME_LAB_ID = 1000007;
export const COC_BB_LAB_ID = 1000046;
export const COC_HERO_HALL_ID = 1000071;
export const COC_PET_HOUSE_ID = 1000068;
export const COC_BLACKSMITH_ID = 1000070;
export const COC_OTTO_OUTPOST_ID = 1000078;
export const COC_CRAFTING_STATION_ID = 1000097;
export const COC_SUPERCHARGE_ID_OFFSET = 200000000;

export function getCocSuperchargeItemId(buildingId: number): number {
  return COC_SUPERCHARGE_ID_OFFSET + buildingId;
}

export interface CocResourceMeta {
  key: CocResourceKey;
  labelPt: string;
  labelEn: string;
  textClass: string;
}

export const COC_RESOURCE_ORDER: readonly CocResourceKey[] = [
  'gold',
  'elixir',
  'dark_elixir',
  'builder_gold',
  'builder_elixir',
  'shiny_ore',
  'glowy_ore',
  'starry_ore',
  'gems',
];

export const COC_RESOURCE_META: Record<CocResourceKey, CocResourceMeta> = {
  gold: {
    key: 'gold',
    labelPt: 'Ouro',
    labelEn: 'Gold',
    textClass: 'text-amber-700',
  },
  elixir: {
    key: 'elixir',
    labelPt: 'Elixir',
    labelEn: 'Elixir',
    textClass: 'text-fuchsia-700',
  },
  dark_elixir: {
    key: 'dark_elixir',
    labelPt: 'Elixir Negro',
    labelEn: 'Dark Elixir',
    textClass: 'text-slate-800',
  },
  builder_gold: {
    key: 'builder_gold',
    labelPt: 'Ouro do Construtor',
    labelEn: 'Builder Gold',
    textClass: 'text-amber-700',
  },
  builder_elixir: {
    key: 'builder_elixir',
    labelPt: 'Elixir do Construtor',
    labelEn: 'Builder Elixir',
    textClass: 'text-sky-700',
  },
  shiny_ore: {
    key: 'shiny_ore',
    labelPt: 'Minério Brilhante',
    labelEn: 'Shiny Ore',
    textClass: 'text-sky-700',
  },
  glowy_ore: {
    key: 'glowy_ore',
    labelPt: 'Minério Reluzente',
    labelEn: 'Glowy Ore',
    textClass: 'text-purple-700',
  },
  starry_ore: {
    key: 'starry_ore',
    labelPt: 'Minério Estelar',
    labelEn: 'Starry Ore',
    textClass: 'text-amber-600',
  },
  gems: {
    key: 'gems',
    labelPt: 'Gemas',
    labelEn: 'Gems',
    textClass: 'text-emerald-700',
  },
};

export interface CocSectionMeta {
  key: CocSectionKey;
  labelPt: string;
  labelEn: string;
  columnHeaderPt: string;
  columnHeaderEn: string;
}

export const COC_SECTIONS: readonly CocSectionMeta[] = [
  {
    key: 'defenses',
    labelPt: 'Defesas',
    labelEn: 'Defenses',
    columnHeaderPt: 'Defesa',
    columnHeaderEn: 'Defense',
  },
  {
    key: 'gear_up',
    labelPt: 'Gear-Up',
    labelEn: 'Gear Up',
    columnHeaderPt: 'Aprimoramento',
    columnHeaderEn: 'Gear Up',
  },
  {
    key: 'guardians',
    labelPt: 'Guardiões',
    labelEn: 'Guardians',
    columnHeaderPt: 'Guardião',
    columnHeaderEn: 'Guardian',
  },
  {
    key: 'crafted',
    labelPt: 'Def. Criadas',
    labelEn: 'Crafted Def.',
    columnHeaderPt: 'Módulo',
    columnHeaderEn: 'Module',
  },
  {
    key: 'traps',
    labelPt: 'Armadilhas',
    labelEn: 'Traps',
    columnHeaderPt: 'Armadilha',
    columnHeaderEn: 'Trap',
  },
  {
    key: 'army',
    labelPt: 'Exército',
    labelEn: 'Army',
    columnHeaderPt: 'Exército',
    columnHeaderEn: 'Army',
  },
  {
    key: 'resources',
    labelPt: 'Recursos',
    labelEn: 'Resources',
    columnHeaderPt: 'Recurso',
    columnHeaderEn: 'Resource',
  },
  {
    key: 'troops',
    labelPt: 'Tropas',
    labelEn: 'Troops',
    columnHeaderPt: 'Tropa',
    columnHeaderEn: 'Troop',
  },
  {
    key: 'dark_troops',
    labelPt: 'Tropas Sombrias',
    labelEn: 'Dark Troops',
    columnHeaderPt: 'Tropa Sombria',
    columnHeaderEn: 'Dark Troop',
  },
  {
    key: 'spells',
    labelPt: 'Feitiços',
    labelEn: 'Spells',
    columnHeaderPt: 'Feitiço',
    columnHeaderEn: 'Spell',
  },
  {
    key: 'sieges',
    labelPt: 'Máq. de Cerco',
    labelEn: 'Sieges',
    columnHeaderPt: 'Máq. de Cerco',
    columnHeaderEn: 'Siege',
  },
  {
    key: 'squads',
    labelPt: 'Equipes',
    labelEn: 'Squads',
    columnHeaderPt: 'Equipe',
    columnHeaderEn: 'Squad',
  },
  {
    key: 'lab',
    labelPt: 'Laboratório',
    labelEn: 'Laboratory',
    columnHeaderPt: 'Pesquisa',
    columnHeaderEn: 'Research',
  },
  {
    key: 'heroes',
    labelPt: 'Heróis',
    labelEn: 'Heroes',
    columnHeaderPt: 'Herói',
    columnHeaderEn: 'Hero',
  },
  {
    key: 'equipment',
    labelPt: 'Equipamentos',
    labelEn: 'Equipment',
    columnHeaderPt: 'Equipamento',
    columnHeaderEn: 'Equipment',
  },
  {
    key: 'pets',
    labelPt: 'Animais',
    labelEn: 'Pets',
    columnHeaderPt: 'Animal',
    columnHeaderEn: 'Pet',
  },
  {
    key: 'walls',
    labelPt: 'Muros',
    labelEn: 'Walls',
    columnHeaderPt: 'Muros',
    columnHeaderEn: 'Walls',
  },
  {
    key: 'supercharge',
    labelPt: 'Supercargas',
    labelEn: 'Supercharge',
    columnHeaderPt: 'Supercarga',
    columnHeaderEn: 'Supercharge',
  },
];

export function getCocSectionsForVillage(
  village: CocVillageKey,
): readonly CocSectionMeta[] {
  if (village === 'home') {
    return COC_SECTIONS.filter(
      (s) => s.key !== 'lab' && s.key !== 'gear_up' && s.key !== 'supercharge',
    );
  }
  return COC_SECTIONS.filter(
    (s) =>
      s.key !== 'guardians' &&
      s.key !== 'crafted' &&
      s.key !== 'troops' &&
      s.key !== 'spells' &&
      s.key !== 'dark_troops' &&
      s.key !== 'sieges' &&
      s.key !== 'squads' &&
      s.key !== 'equipment' &&
      s.key !== 'pets' &&
      s.key !== 'supercharge',
  ).map((s) =>
    s.key === 'lab'
      ? {
          ...s,
          labelPt: 'Tropas',
          labelEn: 'Troops',
          columnHeaderPt: 'Tropa',
          columnHeaderEn: 'Troop',
        }
      : s,
  );
}

export function getCocSectionMeta(key: CocSectionKey): CocSectionMeta {
  return COC_SECTIONS.find((s) => s.key === key) ?? COC_SECTIONS[0];
}

export function getCocItemLabel(
  item: Pick<CocCatalogItem, 'namePt' | 'nameEn'>,
  language: CocLanguage,
): string {
  return language === 'pt' ? item.namePt : item.nameEn;
}

export function getCocActiveUpgradeKey(
  itemId: number,
  instanceIndex: number,
): string {
  return `${itemId}:${instanceIndex}`;
}

export function getCocUpgradeProgressPercent(
  timer: CocActiveUpgrade,
  nowMs: number,
): number {
  const totalMs = Math.max(1000, timer.totalDurationSeconds * 1000);
  const remainingMs = Math.max(0, timer.endsAt - nowMs);
  const elapsedMs = Math.max(0, totalMs - remainingMs);
  const pct = Math.round((elapsedMs / totalMs) * 100);
  return Math.max(0, Math.min(100, pct));
}

export function getPresentCocResourceKeys(costs: CocCostMap): CocResourceKey[] {
  return COC_RESOURCE_ORDER.filter((key) => {
    const val = costs[key];
    return typeof val === 'number' && val > 0;
  });
}

export function addCocCosts(target: CocCostMap, source: CocCostMap): void {
  for (const key of COC_RESOURCE_ORDER) {
    const val = source[key];
    if (typeof val === 'number' && val > 0) {
      target[key] = (target[key] ?? 0) + val;
    }
  }
}

export const COC_GOLD_PASS_STEPS: readonly CocBoostPercent[] = [0, 10, 15, 20];

export function getCocItemBoostPercent(
  item: Pick<CocCatalogItem, 'category'>,
  boosts?: CocGoldPassBoosts,
): CocBoostPercent {
  if (!boosts) return 0;
  if (
    item.category === 'troops' ||
    item.category === 'spells' ||
    item.category === 'pets'
  ) {
    return boosts.researchBoostPct;
  }
  if (
    item.category === 'buildings' ||
    item.category === 'traps' ||
    item.category === 'walls' ||
    item.category === 'heroes' ||
    item.category === 'guardians' ||
    item.category === 'supercharge' ||
    item.category === 'crafted'
  ) {
    return boosts.builderBoostPct;
  }
  return 0;
}

export function applyCocBoostToCost(
  cost: CocCostMap,
  boostPct: number,
): CocCostMap {
  if (!boostPct || boostPct <= 0) return cost;
  const factor = Math.max(0, 1 - boostPct / 100);
  const out: CocCostMap = {};
  for (const rk of COC_RESOURCE_ORDER) {
    const val = cost[rk];
    if (typeof val !== 'number' || val <= 0) continue;
    // Gemas e Minérios não recebem desconto do Passe Dourado
    if (
      rk === 'gems' ||
      rk === 'shiny_ore' ||
      rk === 'glowy_ore' ||
      rk === 'starry_ore'
    ) {
      out[rk] = val;
    } else {
      out[rk] = Math.round(val * factor);
    }
  }
  return out;
}

export function applyCocBoostToTime(
  timeSeconds: number,
  boostPct: number,
): number {
  if (!boostPct || boostPct <= 0 || timeSeconds <= 0) return timeSeconds;
  return Math.max(1, Math.round(timeSeconds * (1 - boostPct / 100)));
}

export function applyCocBoostsToCatalog(
  catalog: CocCatalogItem[],
  boosts: CocGoldPassBoosts,
): CocCatalogItem[] {
  if (boosts.builderBoostPct === 0 && boosts.researchBoostPct === 0) {
    return catalog;
  }
  return catalog.map((item) => {
    const pct = getCocItemBoostPercent(item, boosts);
    if (pct === 0) return item;
    return {
      ...item,
      levels: item.levels.map((lv) => ({
        ...lv,
        cost: applyCocBoostToCost(lv.cost, pct),
        timeSeconds: applyCocBoostToTime(lv.timeSeconds, pct),
      })),
    };
  });
}

function mapRawResource(raw: string | undefined): CocResourceKey | null {
  switch (raw) {
    case 'Gold':
      return 'gold';
    case 'Elixir':
      return 'elixir';
    case 'Dark Elixir':
      return 'dark_elixir';
    case 'Builder Gold':
      return 'builder_gold';
    case 'Builder Elixir':
      return 'builder_elixir';
    case 'Gems':
      return 'gems';
    default:
      return null;
  }
}

function makeSingleCost(
  resource: CocResourceKey | null,
  amount: unknown,
): CocCostMap {
  if (!resource || typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) {
    return {};
  }
  return { [resource]: amount };
}

function resolveName(
  rawName: string,
  tidName: string | undefined,
  translations: CocTranslationsMap,
): { namePt: string; nameEn: string } {
  const entry = tidName ? translations[tidName] : undefined;
  return {
    namePt: entry?.PT?.trim() || rawName,
    nameEn: entry?.EN?.trim() || rawName,
  };
}

interface RawStaticSupercharge {
  upgrade_resource?: string;
  required_townhall?: number | null;
  levels: Array<{
    level: number;
    build_cost?: number;
    build_time?: number;
  }>;
}

interface RawStaticSeasonalDefenseModule {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  levels: Array<{
    level: number;
    required_townhall?: number | null;
    build_cost?: number;
    build_time?: number;
  }>;
}

interface RawStaticSeasonalDefense {
  _id: number;
  name: string;
  TID?: { name?: string };
  modules?: RawStaticSeasonalDefenseModule[];
}

interface RawStaticBuilding {
  _id: number;
  name: string;
  TID?: { name?: string };
  type: string;
  upgrade_resource?: string;
  village?: string;
  levels: Array<{
    level: number;
    build_cost?: number;
    build_time?: number;
    required_townhall?: number | null;
    unlocks?: Array<{ name: string; _id: number; quantity: number }>;
    merge_requirement?: Array<{
      name: string;
      _id: number;
      level?: number;
      geared_up?: boolean;
    }>;
    supercharge?: RawStaticSupercharge;
  }>;
  seasonal_defenses?: RawStaticSeasonalDefense[];
}

interface RawStaticTrap {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  village?: string;
  levels: Array<{
    level: number;
    build_cost?: number;
    build_time?: number;
    required_townhall?: number | null;
  }>;
}

interface RawStaticTroopOrSpell {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  village?: string;
  production_building?: string;
  production_building_level?: number;
  is_seasonal?: boolean;
  super_troop?: boolean;
  levels: Array<{
    level: number;
    upgrade_cost?: number;
    upgrade_time?: number;
    required_lab_level?: number | null;
    required_townhall?: number | null;
  }>;
}

interface RawStaticHero {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  village?: string;
  levels: Array<{
    level: number;
    upgrade_cost?: number;
    upgrade_time?: number;
    required_townhall?: number | null;
    required_hero_tavern_level?: number | null;
  }>;
}

interface RawStaticPet {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  production_building_level?: number;
  levels: Array<{
    level: number;
    upgrade_cost?: number;
    upgrade_time?: number;
    required_townhall?: number | null;
    required_pet_house_level?: number | null;
  }>;
}

interface RawStaticEquipment {
  _id: number;
  name: string;
  TID?: { name?: string };
  hero?: string;
  rarity?: 'Common' | 'Epic' | 'Legendary';
  levels: Array<{
    level: number;
    upgrade_cost?: {
      shiny_ore?: number;
      glowy_ore?: number;
      starry_ore?: number;
    };
    required_blacksmith_level?: number | null;
    required_townhall?: number | null;
  }>;
}

interface RawStaticGuardian {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  levels: Array<{
    level: number;
    upgrade_cost?: number;
    upgrade_time?: number;
    required_townhall?: number | null;
  }>;
}

interface RawStaticHelper {
  _id: number;
  name: string;
  TID?: { name?: string };
  upgrade_resource?: string;
  required_townhall?: number;
  levels: Array<{
    level: number;
    upgrade_cost?: number;
    required_townhall?: number | null;
  }>;
}

export interface RawCocStaticData {
  buildings: RawStaticBuilding[];
  traps: RawStaticTrap[];
  troops: RawStaticTroopOrSpell[];
  spells: RawStaticTroopOrSpell[];
  heroes: RawStaticHero[];
  pets: RawStaticPet[];
  equipment: RawStaticEquipment[];
  guardians: RawStaticGuardian[];
  helpers: RawStaticHelper[];
}

export interface CocLoadedBundle {
  catalog: CocCatalogItem[];
  translations: CocTranslationsMap;
}

let cachedBundlePromise: Promise<CocLoadedBundle> | null = null;

export async function loadCocStaticBundle(): Promise<CocLoadedBundle> {
  if (!cachedBundlePromise) {
    cachedBundlePromise = (async () => {
      const [staticRes, transRes] = await Promise.all([
        fetch(COC_STATIC_DATA_URL),
        fetch(COC_TRANSLATIONS_URL),
      ]);
      if (!staticRes.ok) {
        throw new Error(
          `Não foi possível carregar static_data.json do Clash of Clans (HTTP ${staticRes.status}).`,
        );
      }
      if (!transRes.ok) {
        throw new Error(
          `Não foi possível carregar translations_pt_en.json do Clash of Clans (HTTP ${transRes.status}).`,
        );
      }
      const rawData = (await staticRes.json()) as RawCocStaticData;
      const translations = (await transRes.json()) as CocTranslationsMap;
      const catalog = buildCocCatalog(rawData, translations);
      return { catalog, translations };
    })().catch((err) => {
      cachedBundlePromise = null;
      throw err;
    });
  }
  return cachedBundlePromise;
}

function buildUnlockIndex(hallBuilding: RawStaticBuilding | undefined): Map<number, CocUnlockStep[]> {
  const map = new Map<number, CocUnlockStep[]>();
  if (!hallBuilding) return map;
  for (const lv of hallBuilding.levels) {
    for (const u of lv.unlocks ?? []) {
      const list = map.get(u._id) ?? [];
      list.push({ hallLevel: lv.level, quantity: u.quantity });
      map.set(u._id, list);
    }
  }
  for (const [, list] of map) {
    list.sort((a, b) => a.hallLevel - b.hallLevel);
  }
  return map;
}

function getBuildingUnlockHallForLevel(
  buildingByName: Map<string, RawStaticBuilding>,
  buildingName: string | undefined,
  requiredBuildingLevel: number | undefined,
): number {
  if (!buildingName) return 1;
  const b = buildingByName.get(buildingName);
  if (!b || !b.levels.length) return 1;
  const targetLv = Math.max(1, requiredBuildingLevel ?? 1);
  const entry = b.levels.find((l) => l.level === targetLv) ?? b.levels[0];
  return entry?.required_townhall ?? 1;
}

function extractMergeConsumes(
  b: RawStaticBuilding,
): CocMergeConsumeRule[] | undefined {
  const rules: CocMergeConsumeRule[] = [];
  for (const lv of b.levels) {
    const reqs = lv.merge_requirement;
    if (!Array.isArray(reqs) || reqs.length === 0) continue;
    const grouped = new Map<
      string,
      { id: number; count: number; gearedUp?: boolean; requiredBaseLevel?: number }
    >();
    for (const r of reqs) {
      if (typeof r._id !== 'number') continue;
      const gearedUp =
        typeof r.geared_up === 'boolean' ? r.geared_up : undefined;
      const key = `${r._id}:${gearedUp === undefined ? 'any' : gearedUp ? 'g' : 'n'}`;
      const existing = grouped.get(key);
      if (existing) {
        existing.count += 1;
        if (
          typeof r.level === 'number' &&
          (existing.requiredBaseLevel === undefined ||
            r.level > existing.requiredBaseLevel)
        ) {
          existing.requiredBaseLevel = r.level;
        }
      } else {
        grouped.set(key, {
          id: r._id,
          count: 1,
          gearedUp,
          requiredBaseLevel: typeof r.level === 'number' ? r.level : undefined,
        });
      }
    }
    for (const entry of grouped.values()) {
      rules.push({
        id: entry.id,
        count: entry.count,
        minLevel: lv.level,
        gearedUp: entry.gearedUp,
        requiredBaseLevel: entry.requiredBaseLevel,
      });
    }
  }
  return rules.length > 0 ? rules : undefined;
}

export function buildCocCatalog(
  raw: RawCocStaticData,
  translations: CocTranslationsMap,
): CocCatalogItem[] {
  const catalog: CocCatalogItem[] = [];

  const homeHall = raw.buildings.find((b) => b._id === COC_TOWN_HALL_ID);
  const bbHall = raw.buildings.find((b) => b._id === COC_BUILDER_HALL_ID);
  const homeUnlocks = buildUnlockIndex(homeHall);
  const bbUnlocks = buildUnlockIndex(bbHall);

  const homeBuildingByName = new Map<string, RawStaticBuilding>();
  const bbBuildingByName = new Map<string, RawStaticBuilding>();
  for (const b of raw.buildings) {
    if (b.village === 'home') homeBuildingByName.set(b.name, b);
    if (b.village === 'builderBase') bbBuildingByName.set(b.name, b);
  }

  // Mapa de TH mínimo para cada nível do Laboratório, Salão dos Heróis, Casa de Animais e Ferreiro
  const buildingLevelToMinHall = (buildingId: number, village: CocVillageKey) => {
    const b = raw.buildings.find((x) => x._id === buildingId && x.village === village);
    const map = new Map<number, number>();
    if (!b) return map;
    for (const lv of b.levels) {
      map.set(lv.level, lv.required_townhall ?? 1);
    }
    return map;
  };
  const homeLabHallMap = buildingLevelToMinHall(COC_HOME_LAB_ID, 'home');
  const bbLabHallMap = buildingLevelToMinHall(COC_BB_LAB_ID, 'builderBase');
  const heroHallMap = buildingLevelToMinHall(COC_HERO_HALL_ID, 'home');
  const petHouseHallMap = buildingLevelToMinHall(COC_PET_HOUSE_ID, 'home');
  const blacksmithHallMap = buildingLevelToMinHall(COC_BLACKSMITH_ID, 'home');

  // 1. Buildings (Home + Builder Base)
  for (const b of raw.buildings) {
    if (b.village !== 'home' && b.village !== 'builderBase') continue;
    const village: CocVillageKey = b.village;
    const isHall = b._id === COC_TOWN_HALL_ID || b._id === COC_BUILDER_HALL_ID;
    const isWall = b.type === 'Wall';
    const unlockMap = village === 'home' ? homeUnlocks : bbUnlocks;
    const unlockSteps = isHall
      ? [{ hallLevel: 1, quantity: 1 }]
      : b._id === COC_OTTO_OUTPOST_ID
        ? [{ hallLevel: b.levels[0]?.required_townhall ?? 6, quantity: 1 }]
        : b._id === COC_CRAFTING_STATION_ID
          ? [{ hallLevel: b.levels[0]?.required_townhall ?? 17, quantity: 1 }]
          : (unlockMap.get(b._id) ?? []);

    if (!isHall && unlockSteps.length === 0) continue;

    const firstUnlockHall =
      unlockSteps[0]?.hallLevel ?? b.levels[0]?.required_townhall ?? 1;
    const resource = mapRawResource(b.upgrade_resource);
    const { namePt, nameEn } = resolveName(b.name, b.TID?.name, translations);

    const levels: CocLevelEntry[] = b.levels.map((lv) => {
      const reqHall =
        typeof lv.required_townhall === 'number' && lv.required_townhall > 0
          ? lv.required_townhall
          : isHall
            ? lv.level
            : firstUnlockHall;
      return {
        level: lv.level,
        cost: makeSingleCost(resource, lv.build_cost),
        timeSeconds: Math.max(0, lv.build_time ?? 0),
        requiredHall: reqHall,
        unlocks: lv.unlocks?.map((u) => ({
          id: u._id,
          nameEn: u.name,
          quantity: u.quantity,
        })),
      };
    });

    let section: CocSectionKey = 'defenses';
    let subSectionPt: string | undefined;
    let subSectionEn: string | undefined;
    if (isWall) {
      section = 'walls';
    } else if (b.type === 'Defense') {
      section = 'defenses';
    } else if (b.type === 'Army' || b.type === 'Town Hall' || b.type === 'BB Builder Hall') {
      section = 'army';
    } else if (b.type === 'Resource') {
      section = 'resources';
    } else {
      // Worker, Worker2, Helper
      section = 'resources';
      subSectionPt = 'Cabanas e Auxiliares';
      subSectionEn = 'Huts & Helpers';
    }

    const totalUnlocked = unlockSteps.reduce((acc, s) => acc + s.quantity, 0);

    catalog.push({
      id: b._id,
      nameEn,
      namePt,
      tidName: b.TID?.name,
      village,
      category: isWall ? 'walls' : 'buildings',
      section,
      subSectionPt,
      subSectionEn,
      rawType: b.type,
      levels,
      minLevel: levels[0]?.level ?? 1,
      initialLevel: isHall ? 1 : 0,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall: firstUnlockHall,
      hallUnlockSteps: unlockSteps,
      usesMultipleInstances: !isHall && !isWall && totalUnlocked > 1,
      isWall,
      mergeConsumes: extractMergeConsumes(b),
      queueKey: isWall ? 'instant' : 'builders',
    });

    // 1b. Supercargas (Supercharge) da construção, quando presentes no static_data
    const superchargeLevelEntry = [...b.levels]
      .reverse()
      .find((lv) => lv.supercharge && lv.supercharge.levels?.length > 0);
    if (village === 'home' && superchargeLevelEntry?.supercharge) {
      const sc = superchargeLevelEntry.supercharge;
      const scRes = mapRawResource(sc.upgrade_resource ?? b.upgrade_resource);
      const scReqHall = Math.max(
        superchargeLevelEntry.required_townhall ?? 18,
        sc.required_townhall ?? 18,
      );
      const scLevels: CocLevelEntry[] = sc.levels.map((slv) => ({
        level: slv.level,
        cost: makeSingleCost(scRes, slv.build_cost),
        timeSeconds: Math.max(0, slv.build_time ?? 0),
        requiredHall: scReqHall,
      }));
      catalog.push({
        id: getCocSuperchargeItemId(b._id),
        nameEn,
        namePt,
        tidName: b.TID?.name,
        village: 'home',
        category: 'supercharge',
        section: 'supercharge',
        rawType: 'Supercharge',
        levels: scLevels,
        minLevel: 1,
        initialLevel: 0,
        maxLevel: scLevels[scLevels.length - 1]?.level ?? 1,
        unlockHall: scReqHall,
        hallUnlockSteps: unlockSteps,
        usesMultipleInstances: totalUnlocked > 1,
        isWall: false,
        parentBuildingId: b._id,
        parentRequiredLevel: superchargeLevelEntry.level,
        parentLabelPt: namePt,
        parentLabelEn: nameEn,
        capBuildingLabelPt: namePt,
        capBuildingLabelEn: nameEn,
        queueKey: 'builders',
      });
    }

    // 1c. Defesas Criadas (Crafted Defenses / seasonal_defenses) dentro da Estação de Criação
    if (
      village === 'home' &&
      b._id === COC_CRAFTING_STATION_ID &&
      Array.isArray(b.seasonal_defenses)
    ) {
      const stationUnlockHall = b.levels[0]?.required_townhall ?? 17;
      for (const sd of b.seasonal_defenses) {
        const { namePt: defNamePt, nameEn: defNameEn } = resolveName(
          sd.name,
          sd.TID?.name,
          translations,
        );
        for (const mod of sd.modules ?? []) {
          if (!mod.levels || mod.levels.length === 0) continue;
          const modRes = mapRawResource(mod.upgrade_resource);
          const { namePt: modNamePt, nameEn: modNameEn } = resolveName(
            mod.name,
            mod.TID?.name,
            translations,
          );
          const modLevels: CocLevelEntry[] = mod.levels.map((mlv) => ({
            level: mlv.level,
            cost: makeSingleCost(modRes, mlv.build_cost),
            timeSeconds: Math.max(0, mlv.build_time ?? 0),
            requiredHall: Math.max(
              stationUnlockHall,
              mlv.required_townhall ?? stationUnlockHall,
            ),
          }));
          catalog.push({
            id: mod._id,
            nameEn: modNameEn,
            namePt: modNamePt,
            tidName: mod.TID?.name,
            village: 'home',
            category: 'crafted',
            section: 'crafted',
            subSectionPt: defNamePt,
            subSectionEn: defNameEn,
            rawType: 'CraftedDefenseModule',
            levels: modLevels,
            minLevel: 1,
            initialLevel: 1,
            maxLevel: modLevels[modLevels.length - 1]?.level ?? 1,
            unlockHall: stationUnlockHall,
            hallUnlockSteps: [{ hallLevel: stationUnlockHall, quantity: 1 }],
            usesMultipleInstances: false,
            isWall: false,
            queueKey: 'builders',
          });
        }
      }
    }
  }

  // 2. Traps (Home + Builder Base) -> sub-seção Armadilhas dentro de Defesas
  for (const trap of raw.traps) {
    if (trap.village !== 'home' && trap.village !== 'builderBase') continue;
    const village: CocVillageKey = trap.village;
    const unlockMap = village === 'home' ? homeUnlocks : bbUnlocks;
    const unlockSteps = unlockMap.get(trap._id) ?? [];
    if (unlockSteps.length === 0) continue;

    const firstUnlockHall =
      unlockSteps[0]?.hallLevel ?? trap.levels[0]?.required_townhall ?? 1;
    const resource = mapRawResource(trap.upgrade_resource);
    const { namePt, nameEn } = resolveName(trap.name, trap.TID?.name, translations);

    const levels: CocLevelEntry[] = trap.levels.map((lv) => ({
      level: lv.level,
      cost: makeSingleCost(resource, lv.build_cost),
      timeSeconds: Math.max(0, lv.build_time ?? 0),
      requiredHall:
        typeof lv.required_townhall === 'number' && lv.required_townhall > 0
          ? lv.required_townhall
          : firstUnlockHall,
    }));

    const totalUnlocked = unlockSteps.reduce((acc, s) => acc + s.quantity, 0);

    catalog.push({
      id: trap._id,
      nameEn,
      namePt,
      tidName: trap.TID?.name,
      village,
      category: 'traps',
      section: 'traps',
      rawType: 'Trap',
      levels,
      minLevel: 1,
      initialLevel: 0,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall: firstUnlockHall,
      hallUnlockSteps: unlockSteps,
      usesMultipleInstances: totalUnlocked > 1,
      isWall: false,
      queueKey: 'builders',
    });
  }

  // 3. Guardians (Home, CV 18+) -> sub-seção Guardiões dentro de Defesas
  for (const g of raw.guardians ?? []) {
    if (!g.levels || g.levels.length === 0) continue;
    const resource = mapRawResource(g.upgrade_resource);
    const { namePt, nameEn } = resolveName(g.name, g.TID?.name, translations);
    const firstUnlockHall = g.levels[0]?.required_townhall ?? 18;

    const levels: CocLevelEntry[] = g.levels.map((lv, idx) => {
      const prev = idx > 0 ? g.levels[idx - 1] : null;
      return {
        level: lv.level,
        cost: prev ? makeSingleCost(resource, prev.upgrade_cost) : {},
        timeSeconds: prev ? Math.max(0, prev.upgrade_time ?? 0) : 0,
        requiredHall: lv.required_townhall ?? firstUnlockHall,
      };
    });

    catalog.push({
      id: g._id,
      nameEn,
      namePt,
      tidName: g.TID?.name,
      village: 'home',
      category: 'guardians',
      section: 'guardians',
      rawType: 'Guardian',
      levels,
      minLevel: 1,
      initialLevel: 1,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall: firstUnlockHall,
      hallUnlockSteps: [{ hallLevel: firstUnlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      queueKey: 'builders',
    });
  }

  // 4. Helpers (Home, Cabana de Auxiliar) -> sub-seção Cabanas e Auxiliares em Recursos
  for (const h of raw.helpers ?? []) {
    if (!h.levels || h.levels.length === 0) continue;
    const resource = mapRawResource(h.upgrade_resource ?? 'Gems') ?? 'gems';
    const { namePt, nameEn } = resolveName(h.name, h.TID?.name, translations);
    const firstUnlockHall = h.levels[0]?.required_townhall ?? h.required_townhall ?? 9;

    const levels: CocLevelEntry[] = h.levels.map((lv) => ({
      level: lv.level,
      cost: makeSingleCost(resource, lv.upgrade_cost),
      timeSeconds: 0,
      requiredHall: lv.required_townhall ?? firstUnlockHall,
    }));

    catalog.push({
      id: h._id,
      nameEn,
      namePt,
      tidName: h.TID?.name,
      village: 'home',
      category: 'helpers',
      section: 'resources',
      subSectionPt: 'Ajudantes',
      subSectionEn: 'Helpers',
      rawType: 'Helper',
      levels,
      minLevel: 1,
      initialLevel: 0,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall: firstUnlockHall,
      hallUnlockSteps: [{ hallLevel: firstUnlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      queueKey: 'instant',
    });
  }

  // 5. Troops (Home + Builder Base, excluindo temporárias e supertropas)
  for (const troop of raw.troops) {
    if (troop.is_seasonal || troop.super_troop) continue;
    if (troop.village !== 'home' && troop.village !== 'builderBase') continue;
    if (!troop.levels || troop.levels.length === 0) continue;

    const village: CocVillageKey = troop.village;
    const resource = mapRawResource(troop.upgrade_resource);
    const { namePt, nameEn } = resolveName(troop.name, troop.TID?.name, translations);

    const bMap = village === 'home' ? homeBuildingByName : bbBuildingByName;
    const prodUnlockHall = getBuildingUnlockHallForLevel(
      bMap,
      troop.production_building,
      troop.production_building_level,
    );
    const rawFirstHall = troop.levels[0]?.required_townhall ?? 1;
    const unlockHall = Math.max(rawFirstHall, prodUnlockHall);
    const labHallMap = village === 'home' ? homeLabHallMap : bbLabHallMap;
    const labId = village === 'home' ? COC_HOME_LAB_ID : COC_BB_LAB_ID;

    // Base do Construtor 2.0: static_data lista 1..N, mas todas as tropas vão até Nv 20
    // (ex.: Bebê Dragão 5..20 => offset +4; Mago Piroelétrico 17..20 => offset +16).
    const levelOffset =
      village === 'builderBase' ? Math.max(0, 20 - troop.levels.length) : 0;

    const levels: CocLevelEntry[] = troop.levels.map((lv, idx) => {
      const prev = idx > 0 ? troop.levels[idx - 1] : null;
      const reqLab =
        typeof lv.required_lab_level === 'number' && lv.required_lab_level > 0
          ? lv.required_lab_level
          : undefined;
      const hallFromLab = reqLab ? (labHallMap.get(reqLab) ?? 1) : 1;
      const reqHall = Math.max(
        unlockHall,
        lv.required_townhall ?? 1,
        hallFromLab,
      );
      return {
        level: lv.level + levelOffset,
        cost: prev ? makeSingleCost(resource, prev.upgrade_cost) : {},
        timeSeconds: prev ? Math.max(0, prev.upgrade_time ?? 0) : 0,
        requiredHall: reqHall,
        requiredLab: idx > 0 ? reqLab : undefined,
      };
    });

    let troopSection: CocSectionKey = 'lab';
    if (village === 'home') {
      if (troop.production_building === 'Dark Barracks') {
        troopSection = 'dark_troops';
      } else if (troop.production_building === 'Workshop') {
        troopSection = 'sieges';
      } else if (troop.production_building === 'Squad Barracks') {
        troopSection = 'squads';
      } else {
        troopSection = 'troops';
      }
    }

    const usesLab = troop.production_building !== 'Squad Barracks';
    const baseLevel = 1 + levelOffset;

    catalog.push({
      id: troop._id,
      nameEn,
      namePt,
      tidName: troop.TID?.name,
      village,
      category: 'troops',
      section: troopSection,
      rawType: troop.production_building ?? 'Troop',
      levels,
      minLevel: baseLevel,
      initialLevel: baseLevel,
      levelOffset: levelOffset > 0 ? levelOffset : undefined,
      maxLevel: levels[levels.length - 1]?.level ?? baseLevel,
      unlockHall,
      hallUnlockSteps: [{ hallLevel: unlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      capBuildingId: usesLab ? labId : undefined,
      capBuildingLabelPt: usesLab
        ? village === 'home'
          ? 'Laboratório'
          : 'Laboratório Estelar'
        : undefined,
      capBuildingLabelEn: usesLab
        ? village === 'home'
          ? 'Laboratory'
          : 'Star Laboratory'
        : undefined,
      queueKey: 'lab',
    });
  }

  // 6. Spells (Home, excluindo temporários) -> agrupados por Elixir primeiro e Sombrios depois
  const elixirSpells: CocCatalogItem[] = [];
  const darkSpells: CocCatalogItem[] = [];
  for (const spell of raw.spells) {
    if (spell.is_seasonal) continue;
    if (!spell.levels || spell.levels.length === 0) continue;
    const resource = mapRawResource(spell.upgrade_resource);
    const { namePt, nameEn } = resolveName(spell.name, spell.TID?.name, translations);

    const prodUnlockHall = getBuildingUnlockHallForLevel(
      homeBuildingByName,
      spell.production_building,
      spell.production_building_level,
    );
    const unlockHall = Math.max(1, prodUnlockHall);

    const levels: CocLevelEntry[] = spell.levels.map((lv, idx) => {
      const prev = idx > 0 ? spell.levels[idx - 1] : null;
      const reqLab =
        typeof lv.required_lab_level === 'number' && lv.required_lab_level > 0
          ? lv.required_lab_level
          : undefined;
      const hallFromLab = reqLab ? (homeLabHallMap.get(reqLab) ?? 1) : 1;
      const reqHall = Math.max(
        unlockHall,
        idx > 0 ? (lv.required_townhall ?? 1) : unlockHall,
        hallFromLab,
      );
      return {
        level: lv.level,
        cost: prev ? makeSingleCost(resource, prev.upgrade_cost) : {},
        timeSeconds: prev ? Math.max(0, prev.upgrade_time ?? 0) : 0,
        requiredHall: reqHall,
        requiredLab: idx > 0 ? reqLab : undefined,
      };
    });

    const isDark = spell.production_building === 'Dark Spell Factory';

    const spellItem: CocCatalogItem = {
      id: spell._id,
      nameEn,
      namePt,
      tidName: spell.TID?.name,
      village: 'home',
      category: 'spells',
      section: 'spells',
      subSectionPt: isDark ? 'Feitiços Sombrios' : 'Feitiços de Elixir',
      subSectionEn: isDark ? 'Dark Spells' : 'Elixir Spells',
      rawType: spell.production_building ?? 'Spell',
      levels,
      minLevel: 1,
      initialLevel: 1,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall,
      hallUnlockSteps: [{ hallLevel: unlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      capBuildingId: COC_HOME_LAB_ID,
      capBuildingLabelPt: 'Laboratório',
      capBuildingLabelEn: 'Laboratory',
      queueKey: 'lab',
    };

    if (isDark) {
      darkSpells.push(spellItem);
    } else {
      elixirSpells.push(spellItem);
    }
  }
  catalog.push(...elixirSpells, ...darkSpells);

  // 7. Heroes (Home + Builder Base)
  for (const hero of raw.heroes) {
    if (hero.village !== 'home' && hero.village !== 'builderBase') continue;
    if (!hero.levels || hero.levels.length === 0) continue;
    const village: CocVillageKey = hero.village;
    const resource = mapRawResource(hero.upgrade_resource);
    const { namePt, nameEn } = resolveName(hero.name, hero.TID?.name, translations);

    const firstReqHH = hero.levels[0]?.required_hero_tavern_level ?? undefined;
    const firstHallFromHH = firstReqHH ? (heroHallMap.get(firstReqHH) ?? 1) : 1;
    const unlockHall = Math.max(
      hero.levels[0]?.required_townhall ?? 1,
      village === 'home' ? firstHallFromHH : 1,
    );

    // Base do Construtor 2.0: Helicóptero de Combate desbloqueia no Nv 15 e vai até Nv 35 (21 níveis => offset +14)
    const levelOffset =
      village === 'builderBase' ? Math.max(0, 35 - hero.levels.length) : 0;

    const levels: CocLevelEntry[] = hero.levels.map((lv, idx) => {
      const prev = idx > 0 ? hero.levels[idx - 1] : null;
      const reqHH =
        village === 'home' &&
        typeof lv.required_hero_tavern_level === 'number' &&
        lv.required_hero_tavern_level > 0
          ? lv.required_hero_tavern_level
          : undefined;
      const hallFromHH = reqHH ? (heroHallMap.get(reqHH) ?? 1) : 1;
      const reqHall = Math.max(unlockHall, lv.required_townhall ?? 1, hallFromHH);
      return {
        level: lv.level + levelOffset,
        cost: prev ? makeSingleCost(resource, prev.upgrade_cost) : {},
        timeSeconds: prev ? Math.max(0, prev.upgrade_time ?? 0) : 0,
        requiredHall: reqHall,
        requiredHeroHall: idx > 0 ? reqHH : undefined,
      };
    });

    const baseLevel = 1 + levelOffset;

    catalog.push({
      id: hero._id,
      nameEn,
      namePt,
      tidName: hero.TID?.name,
      village,
      category: 'heroes',
      section: 'heroes',
      subSectionPt: village === 'home' ? 'Heróis' : undefined,
      subSectionEn: village === 'home' ? 'Heroes' : undefined,
      rawType: 'Hero',
      levels,
      minLevel: baseLevel,
      initialLevel: baseLevel,
      levelOffset: levelOffset > 0 ? levelOffset : undefined,
      maxLevel: levels[levels.length - 1]?.level ?? baseLevel,
      unlockHall,
      hallUnlockSteps: [{ hallLevel: unlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      capBuildingId: village === 'home' ? COC_HERO_HALL_ID : undefined,
      capBuildingLabelPt: village === 'home' ? 'Salão dos Heróis' : undefined,
      capBuildingLabelEn: village === 'home' ? 'Hero Hall' : undefined,
      queueKey: 'heroes',
    });
  }

  // 8. Pets (Home, Casa de Animais CV 14+) -> sub-seção Animais em Heróis
  for (const pet of raw.pets ?? []) {
    if (!pet.levels || pet.levels.length === 0) continue;
    const resource = mapRawResource(pet.upgrade_resource ?? 'Dark Elixir');
    const { namePt, nameEn } = resolveName(pet.name, pet.TID?.name, translations);

    const firstPH = pet.production_building_level ?? pet.levels[0]?.required_pet_house_level ?? 1;
    const hallFromPH = petHouseHallMap.get(firstPH) ?? 14;
    const unlockHall = Math.max(pet.levels[0]?.required_townhall ?? 14, hallFromPH);

    const levels: CocLevelEntry[] = pet.levels.map((lv, idx) => {
      const prev = idx > 0 ? pet.levels[idx - 1] : null;
      const reqPH =
        typeof lv.required_pet_house_level === 'number' && lv.required_pet_house_level > 0
          ? lv.required_pet_house_level
          : firstPH;
      const reqHall = Math.max(
        unlockHall,
        lv.required_townhall ?? unlockHall,
        petHouseHallMap.get(reqPH) ?? unlockHall,
      );
      return {
        level: lv.level,
        cost: prev ? makeSingleCost(resource, prev.upgrade_cost) : {},
        timeSeconds: prev ? Math.max(0, prev.upgrade_time ?? 0) : 0,
        requiredHall: reqHall,
        requiredPetHouse: idx > 0 ? reqPH : undefined,
      };
    });

    catalog.push({
      id: pet._id,
      nameEn,
      namePt,
      tidName: pet.TID?.name,
      village: 'home',
      category: 'pets',
      section: 'pets',
      rawType: 'Pet',
      levels,
      minLevel: 1,
      initialLevel: 1,
      maxLevel: levels[levels.length - 1]?.level ?? 1,
      unlockHall,
      hallUnlockSteps: [{ hallLevel: unlockHall, quantity: 1 }],
      usesMultipleInstances: false,
      isWall: false,
      capBuildingId: COC_PET_HOUSE_ID,
      capBuildingLabelPt: 'Casa de Animais',
      capBuildingLabelEn: 'Pet House',
      queueKey: 'pets',
    });
  }

  // 9. Hero Equipment (Home, Ferreiro CV 8+) -> agrupados por Herói (Rei Bárbaro, Rainha Arqueira, etc.)
  const homeHeroLabelsByEn = new Map<string, { namePt: string; nameEn: string }>();
  for (const hero of raw.heroes) {
    if (hero.village !== 'home') continue;
    homeHeroLabelsByEn.set(
      hero.name,
      resolveName(hero.name, hero.TID?.name, translations),
    );
  }

  const canonicalHeroOrder = [
    'Barbarian King',
    'Archer Queen',
    'Minion Prince',
    'Grand Warden',
    'Royal Champion',
    'Dragon Duke',
  ];
  const getHeroOrderIndex = (heroEn?: string): number => {
    if (!heroEn) return 999;
    const idx = canonicalHeroOrder.indexOf(heroEn);
    return idx >= 0 ? idx : 500;
  };
  const getRarityOrderIndex = (rarity?: 'Common' | 'Epic' | 'Legendary'): number => {
    if (rarity === 'Common') return 0;
    if (rarity === 'Epic') return 1;
    if (rarity === 'Legendary') return 2;
    return 3;
  };

  const equipmentEntries: {
    item: CocCatalogItem;
    heroOrder: number;
    rarityOrder: number;
    originalIndex: number;
  }[] = [];

  for (let eqIdx = 0; eqIdx < (raw.equipment ?? []).length; eqIdx++) {
    const eq = (raw.equipment ?? [])[eqIdx];
    if (!eq.levels || eq.levels.length === 0) continue;
    const { namePt, nameEn } = resolveName(eq.name, eq.TID?.name, translations);
    const firstBS = eq.levels[0]?.required_blacksmith_level ?? 1;
    const unlockHall = Math.max(
      eq.levels[0]?.required_townhall ?? 8,
      blacksmithHallMap.get(firstBS) ?? 8,
    );

    const levels: CocLevelEntry[] = eq.levels.map((lv, idx) => {
      const prev = idx > 0 ? eq.levels[idx - 1] : null;
      const cost: CocCostMap = {};
      if (prev?.upgrade_cost) {
        if ((prev.upgrade_cost.shiny_ore ?? 0) > 0) {
          cost.shiny_ore = prev.upgrade_cost.shiny_ore;
        }
        if ((prev.upgrade_cost.glowy_ore ?? 0) > 0) {
          cost.glowy_ore = prev.upgrade_cost.glowy_ore;
        }
        if ((prev.upgrade_cost.starry_ore ?? 0) > 0) {
          cost.starry_ore = prev.upgrade_cost.starry_ore;
        }
      }
      const reqBS =
        typeof lv.required_blacksmith_level === 'number' && lv.required_blacksmith_level > 0
          ? lv.required_blacksmith_level
          : undefined;
      const reqHall = Math.max(
        unlockHall,
        lv.required_townhall ?? unlockHall,
        reqBS ? (blacksmithHallMap.get(reqBS) ?? unlockHall) : unlockHall,
      );
      return {
        level: lv.level,
        cost,
        timeSeconds: 0,
        requiredHall: reqHall,
        requiredBlacksmith: idx > 0 ? reqBS : undefined,
      };
    });

    const heroLabels = eq.hero ? homeHeroLabelsByEn.get(eq.hero) : undefined;
    const subSectionPt = heroLabels?.namePt ?? eq.hero ?? 'Outros';
    const subSectionEn = heroLabels?.nameEn ?? eq.hero ?? 'Other';

    equipmentEntries.push({
      heroOrder: getHeroOrderIndex(eq.hero),
      rarityOrder: getRarityOrderIndex(eq.rarity),
      originalIndex: eqIdx,
      item: {
        id: eq._id,
        nameEn,
        namePt,
        tidName: eq.TID?.name,
        village: 'home',
        category: 'equipment',
        section: 'equipment',
        subSectionPt,
        subSectionEn,
        rawType: eq.rarity ?? 'Common',
        heroOwnerEn: eq.hero,
        rarity: eq.rarity,
        levels,
        minLevel: 1,
        initialLevel: 0,
        maxLevel: levels[levels.length - 1]?.level ?? 1,
        unlockHall,
        hallUnlockSteps: [{ hallLevel: unlockHall, quantity: 1 }],
        usesMultipleInstances: false,
        isWall: false,
        capBuildingId: COC_BLACKSMITH_ID,
        capBuildingLabelPt: 'Ferreiro',
        capBuildingLabelEn: 'Blacksmith',
        queueKey: 'instant',
      },
    });
  }

  equipmentEntries.sort(
    (a, b) =>
      a.heroOrder - b.heroOrder ||
      a.rarityOrder - b.rarityOrder ||
      a.originalIndex - b.originalIndex,
  );
  for (const entry of equipmentEntries) {
    catalog.push(entry.item);
  }

  return catalog;
}

export function getCocHallId(village: CocVillageKey): number {
  return village === 'home' ? COC_TOWN_HALL_ID : COC_BUILDER_HALL_ID;
}

export function getCocWallId(village: CocVillageKey): number {
  return village === 'home' ? COC_HOME_WALL_ID : COC_BB_WALL_ID;
}

export function getUnlockedQuantityAtHall(
  item: CocCatalogItem,
  hallLevel: number,
): number {
  let total = 0;
  for (const step of item.hallUnlockSteps) {
    if (step.hallLevel <= hallLevel) {
      total += step.quantity;
    }
  }
  return total;
}

export interface CocMergeConsumeDetail {
  nonGearedUp: number;
  gearedUp: number;
  total: number;
}

const HOME_GEAR_UP_KEY_BY_ID: Record<number, CocGearUpKey> = {
  1000008: 'cannon',
  1000009: 'archer_tower',
  1000013: 'mortar',
};

/**
 * Calcula quantas instâncias de cada edifício base foram consumidas por fusões já construídas,
 * separando cópias com Gear-Up (ex.: Torre Multifunção) de cópias normais (ex.: Torre Multiarqueira).
 */
export function getConsumedByMergesDetailed(
  villageCatalog: CocCatalogItem[],
  villageState: CocVillageState,
): Map<number, CocMergeConsumeDetail> {
  const consumed = new Map<number, CocMergeConsumeDetail>();
  for (const item of villageCatalog) {
    if (!item.mergeConsumes || item.mergeConsumes.length === 0) continue;
    const isHall =
      item.id === COC_TOWN_HALL_ID || item.id === COC_BUILDER_HALL_ID;
    const instanceLevels = isHall
      ? [villageState.hallLevel]
      : (villageState.levels[String(item.id)] ?? []);
    for (const req of item.mergeConsumes) {
      const qualifyingCount = instanceLevels.filter(
        (lv) => lv >= req.minLevel,
      ).length;
      if (qualifyingCount <= 0) continue;
      const qty = req.count * qualifyingCount;
      const cur = consumed.get(req.id) ?? {
        nonGearedUp: 0,
        gearedUp: 0,
        total: 0,
      };
      if (req.gearedUp === true) {
        cur.gearedUp += qty;
      } else {
        cur.nonGearedUp += qty;
      }
      cur.total += qty;
      consumed.set(req.id, cur);
    }
  }
  return consumed;
}

/**
 * Calcula quantas instâncias de um edifício base foram consumidas por fusões já construídas
 * (ex.: construir 2 Torres Multiarqueiras consome 4 Torres Arqueiras).
 */
export function getConsumedByMergesMap(
  villageCatalog: CocCatalogItem[],
  villageState: CocVillageState,
): Map<number, number> {
  const detailed = getConsumedByMergesDetailed(villageCatalog, villageState);
  const consumed = new Map<number, number>();
  for (const [id, detail] of detailed.entries()) {
    consumed.set(id, detail.total);
  }
  return consumed;
}

function getActiveGearUpInstanceIndex(
  building: CocCatalogItem,
  gearUps?: Partial<Record<CocGearUpKey, boolean>>,
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>,
): number | undefined {
  if (building.village !== 'home') return undefined;
  const key = HOME_GEAR_UP_KEY_BY_ID[building.id];
  if (!key || !gearUps?.[key]) return undefined;
  const idx = gearUpInstances?.[key];
  return typeof idx === 'number' && Number.isInteger(idx) && idx >= 0
    ? idx
    : undefined;
}

/**
 * Seleciona os índices originais (0-based) das instâncias que sobrevivem após fusões:
 * - Fusões que exigem Gear-Up (ex.: Torre Multifunção) consomem primeiro a cópia com Gear-Up.
 * - Fusões normais (ex.: Torre Multiarqueira, Canhão Ricochete, Torre Supermago) consomem
 *   primeiro as cópias NÃO Gear-Up de MAIOR nível, preservando cópias recém-desbloqueadas (Nv 0)
 *   e preservando a cópia com Gear-Up.
 */
function selectSurvivingBuildingEntries(
  building: CocCatalogItem,
  rawUnlockedQty: number,
  unlockedQty: number,
  savedLevels: number[],
  consumeDetail: CocMergeConsumeDetail | undefined,
  gearUps?: Partial<Record<CocGearUpKey, boolean>>,
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>,
): Array<{ originalIndex: number; currentLevel: number }> {
  const minSelectable = building.initialLevel;
  const gearUpIndex = getActiveGearUpInstanceIndex(
    building,
    gearUps,
    gearUpInstances,
  );
  // Se savedLevels tem mais itens que unlockedQty, OU se a cópia com Gear-Up ainda está
  // na lista enquanto uma fusão exige Gear-Up (ex.: importação pré-fusão do CV 15 subida para CV 17
  // ao fundir a Torre Multifunção), preenche até rawUnlockedQty com nível inicial (0) para não
  // perder torres novas não construídas e garantir que a cópia com Gear-Up seja removida.
  // Se savedLevels <= unlockedQty sem Gear-Up pendente, é importação pós-fusão.
  const hasUnconsumedGearedUp =
    (consumeDetail?.gearedUp ?? 0) > 0 &&
    gearUpIndex !== undefined &&
    gearUpIndex < savedLevels.length;
  const targetLen =
    savedLevels.length > unlockedQty || hasUnconsumedGearedUp
      ? rawUnlockedQty
      : unlockedQty;
  const entries = Array.from({ length: targetLen }, (_, idx) => {
    const rawLv = savedLevels[idx];
    const currentLevel =
      typeof rawLv === 'number' && Number.isFinite(rawLv)
        ? Math.max(minSelectable, Math.min(building.maxLevel, Math.trunc(rawLv)))
        : minSelectable;
    return {
      originalIndex: idx,
      currentLevel,
      gearedUp: gearUpIndex === idx,
    };
  });

  const toRemoveTotal = Math.max(0, entries.length - unlockedQty);
  if (toRemoveTotal === 0) {
    return entries.map(({ originalIndex, currentLevel }) => ({
      originalIndex,
      currentLevel,
    }));
  }

  const removeSet = new Set<number>();
  const wantGearedUp = consumeDetail?.gearedUp ?? 0;

  if (wantGearedUp > 0) {
    const gearedCandidates = entries
      .filter((e) => e.gearedUp)
      .sort((a, b) => b.currentLevel - a.currentLevel || b.originalIndex - a.originalIndex);
    for (const c of gearedCandidates) {
      if (removeSet.size >= wantGearedUp || removeSet.size >= toRemoveTotal) break;
      removeSet.add(c.originalIndex);
    }
  }

  if (removeSet.size < toRemoveTotal) {
    const normalCandidates = entries
      .filter((e) => !removeSet.has(e.originalIndex) && !e.gearedUp)
      .sort((a, b) => b.currentLevel - a.currentLevel || b.originalIndex - a.originalIndex);
    for (const c of normalCandidates) {
      if (removeSet.size >= toRemoveTotal) break;
      removeSet.add(c.originalIndex);
    }
  }

  if (removeSet.size < toRemoveTotal) {
    const fallbackCandidates = entries
      .filter((e) => !removeSet.has(e.originalIndex))
      .sort((a, b) => b.currentLevel - a.currentLevel || b.originalIndex - a.originalIndex);
    for (const c of fallbackCandidates) {
      if (removeSet.size >= toRemoveTotal) break;
      removeSet.add(c.originalIndex);
    }
  }

  return entries
    .filter((e) => !removeSet.has(e.originalIndex))
    .map(({ originalIndex, currentLevel }) => ({ originalIndex, currentLevel }));
}

export function getMaxLevelForHall(
  item: CocCatalogItem,
  hallLevel: number,
): number {
  let maxLv = 0;
  for (const lv of item.levels) {
    if (lv.requiredHall <= hallLevel) {
      if (lv.level > maxLv) maxLv = lv.level;
    }
  }
  return maxLv;
}

export function getCapBuildingCurrentLevel(
  capBuildingId: number | undefined,
  villageCatalog: CocCatalogItem[],
  villageState: CocVillageState,
): number {
  if (!capBuildingId) return 999;
  const saved = villageState.levels[String(capBuildingId)];
  const raw = saved?.[0] ?? 0;
  const capItem = villageCatalog.find((x) => x.id === capBuildingId);
  if (!capItem) return raw;
  const maxForHall = getMaxLevelForHall(capItem, villageState.hallLevel);
  return Math.max(0, Math.min(maxForHall, raw));
}

function getRequiredCapLevelForEntry(
  item: CocCatalogItem,
  lv: CocLevelEntry,
): number | undefined {
  if (item.capBuildingId === COC_HOME_LAB_ID || item.capBuildingId === COC_BB_LAB_ID) {
    return lv.requiredLab;
  }
  if (item.capBuildingId === COC_HERO_HALL_ID) {
    return lv.requiredHeroHall;
  }
  if (item.capBuildingId === COC_PET_HOUSE_ID) {
    return lv.requiredPetHouse;
  }
  if (item.capBuildingId === COC_BLACKSMITH_ID) {
    return lv.requiredBlacksmith;
  }
  return undefined;
}

export interface CocGroupPlanOptions {
  consumedDetailed?: Map<number, CocMergeConsumeDetail>;
  gearUps?: Partial<Record<CocGearUpKey, boolean>>;
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>;
}

export function computeCocItemGroupPlan(
  item: CocCatalogItem,
  villageCatalog: CocCatalogItem[],
  villageState: CocVillageState,
  consumedByMerges: Map<number, number>,
  nowMs: number,
  options?: CocGroupPlanOptions,
): CocItemGroupPlan {
  const hallLevel = villageState.hallLevel;
  const rawUnlockedQty = getUnlockedQuantityAtHall(item, hallLevel);
  const consumedLookupId = item.parentBuildingId ?? item.id;
  const consumed = consumedByMerges.get(consumedLookupId) ?? 0;
  const unlockedQty = Math.max(0, rawUnlockedQty - consumed);
  const maxAllowedLevel = getMaxLevelForHall(item, hallLevel);
  const unlocked =
    hallLevel >= item.unlockHall &&
    maxAllowedLevel > 0 &&
    (item.isWall ? unlockedQty > 0 : unlockedQty > 0);

  if (!unlocked) {
    return {
      item,
      unlocked: false,
      unlockHallRequired: item.unlockHall,
      instanceCount: 0,
      maxAllowedLevel: 0,
      upgradableMaxLevel: 0,
      instances: [],
      totalRemainingUpgrades: 0,
      activeUpgradeCount: 0,
      activeRemainingSeconds: 0,
      capBlockedCount: 0,
      totalCompletedLevels: 0,
      totalTargetLevels: 0,
      resourceTotals: {},
      totalBuildTimeSeconds: 0,
      isFullyMaxedForCap: true,
    };
  }

  const currentCapLevel = getCapBuildingCurrentLevel(
    item.capBuildingId,
    villageCatalog,
    villageState,
  );

  // Calcula o teto que pode ser melhorado agora com o nível atual do prédio de suporte (Lab, Hero Hall, Pet House, Blacksmith)
  let upgradableMaxLevel = item.initialLevel;
  for (const lv of item.levels) {
    if (lv.level > maxAllowedLevel) break;
    const reqCap = getRequiredCapLevelForEntry(item, lv);
    if (reqCap !== undefined && reqCap > currentCapLevel) {
      continue;
    }
    if (lv.level > upgradableMaxLevel) {
      upgradableMaxLevel = lv.level;
    }
  }
  if (item.initialLevel === 0 && upgradableMaxLevel === 0 && !item.capBuildingId) {
    upgradableMaxLevel = maxAllowedLevel;
  }
  if (!item.capBuildingId) {
    upgradableMaxLevel = maxAllowedLevel;
  }

  const parentBuildingItem = item.parentBuildingId
    ? (villageCatalog.find((x) => x.id === item.parentBuildingId) ?? null)
    : null;
  const parentSavedLevels = item.parentBuildingId
    ? (villageState.levels[String(item.parentBuildingId)] ?? [])
    : null;
  const parentRequiredLevel = item.parentRequiredLevel ?? 0;

  const instanceCount = item.isWall ? 1 : unlockedQty;
  const savedLevels = villageState.levels[String(item.id)] ?? [];
  const consumeDetail = options?.consumedDetailed?.get(consumedLookupId);
  const survivingEntries = item.isWall
    ? [{ originalIndex: 0, currentLevel: item.initialLevel }]
    : selectSurvivingBuildingEntries(
        item,
        rawUnlockedQty,
        instanceCount,
        savedLevels,
        parentBuildingItem ? undefined : consumeDetail,
        options?.gearUps,
        options?.gearUpInstances,
      );
  const survivingParentEntries =
    parentBuildingItem && parentSavedLevels
      ? selectSurvivingBuildingEntries(
          parentBuildingItem,
          rawUnlockedQty,
          instanceCount,
          parentSavedLevels,
          consumeDetail,
          options?.gearUps,
          options?.gearUpInstances,
        )
      : null;

  const instances: CocInstancePlan[] = [];
  const groupResourceTotals: CocCostMap = {};
  let groupRemainingUpgrades = 0;
  let groupActiveCount = 0;
  let groupActiveRemainingSec = 0;
  let groupCapBlocked = 0;
  let groupCompleted = 0;
  let groupTarget = 0;
  let groupBuildTime = 0;

  for (let displayIdx = 0; displayIdx < survivingEntries.length; displayIdx++) {
    const entry = survivingEntries[displayIdx];
    const idx = entry.originalIndex;
    const minSelectable = item.initialLevel;
    const currentLevel = entry.currentLevel;

    const parentLevel = survivingParentEntries
      ? (survivingParentEntries[displayIdx]?.currentLevel ?? 0)
      : parentSavedLevels !== null
        ? (parentSavedLevels[idx] ?? 0)
        : 0;
    const parentBlocked =
      parentSavedLevels !== null &&
      parentRequiredLevel > 0 &&
      parentLevel < parentRequiredLevel;
    const instanceUpgradableMax = parentBlocked
      ? currentLevel
      : upgradableMaxLevel;

    const timerKey = getCocActiveUpgradeKey(item.id, idx);
    const rawTimer = villageState.activeUpgrades[timerKey] ?? null;
    const activeUpgrade =
      rawTimer && rawTimer.targetLevel === currentLevel + 1 ? rawTimer : null;
    const activeRemainingSeconds = activeUpgrade
      ? Math.max(0, Math.ceil((activeUpgrade.endsAt - nowMs) / 1000))
      : 0;

    const remainingLevels: CocLevelEntry[] = [];
    const instCosts: CocCostMap = {};
    let instTime = 0;
    let instCapBlocked = 0;
    let nextBlockedCapRequired: number | null = null;

    for (const lv of item.levels) {
      if (lv.level <= currentLevel) continue;
      if (lv.level > maxAllowedLevel) break;
      if (activeUpgrade && lv.level === activeUpgrade.targetLevel) {
        continue;
      }
      remainingLevels.push(lv);
      addCocCosts(instCosts, lv.cost);
      instTime += lv.timeSeconds;

      if (parentBlocked) {
        instCapBlocked++;
        if (nextBlockedCapRequired === null) {
          nextBlockedCapRequired = parentRequiredLevel;
        }
      } else {
        const reqCap = getRequiredCapLevelForEntry(item, lv);
        if (reqCap !== undefined && reqCap > currentCapLevel) {
          instCapBlocked++;
          if (nextBlockedCapRequired === null) {
            nextBlockedCapRequired = reqCap;
          }
        }
      }
    }

    const effectiveUpgradableMax = Math.max(currentLevel, instanceUpgradableMax);
    const levelOffset = item.levelOffset ?? 0;
    const completedForTarget = Math.max(
      0,
      Math.min(currentLevel, maxAllowedLevel) - levelOffset,
    );
    const targetForInstance = Math.max(0, maxAllowedLevel - levelOffset);

    instances.push({
      instanceIndex: idx,
      currentLevel,
      minSelectableLevel: minSelectable,
      maxAllowedLevel,
      upgradableMaxLevel: effectiveUpgradableMax,
      remainingLevels,
      remainingCount: remainingLevels.length,
      capBlockedCount: instCapBlocked,
      nextBlockedCapRequired,
      activeUpgrade,
      activeRemainingSeconds,
      resourceTotals: instCosts,
      totalBuildTimeSeconds: instTime,
    });

    addCocCosts(groupResourceTotals, instCosts);
    groupRemainingUpgrades += remainingLevels.length;
    if (activeUpgrade) {
      groupActiveCount++;
      groupActiveRemainingSec += activeRemainingSeconds;
    }
    groupCapBlocked += instCapBlocked;
    groupCompleted += completedForTarget;
    groupTarget += targetForInstance;
    groupBuildTime += instTime;
  }

  return {
    item,
    unlocked: true,
    unlockHallRequired: item.unlockHall,
    instanceCount,
    maxAllowedLevel,
    upgradableMaxLevel,
    instances,
    totalRemainingUpgrades: groupRemainingUpgrades,
    activeUpgradeCount: groupActiveCount,
    activeRemainingSeconds: groupActiveRemainingSec,
    capBlockedCount: groupCapBlocked,
    totalCompletedLevels: groupCompleted,
    totalTargetLevels: groupTarget,
    resourceTotals: groupResourceTotals,
    totalBuildTimeSeconds: groupBuildTime,
    isFullyMaxedForCap: groupRemainingUpgrades === 0 && groupActiveCount === 0,
  };
}

export interface CocWallSummary {
  wallItem: CocCatalogItem | null;
  unlockedTotal: number;
  maxLevelForHall: number;
  maxLevelGlobal: number;
  countsByLevel: Record<number, number>;
  completedLevels: number;
  targetLevels: number;
  completedCost: number;
  targetCost: number;
  remainingUpgrades: number;
  remainingCost: CocCostMap;
  /** Progresso percentual calculado pelo custo acumulado (Ouro / Ouro do Construtor), igual ao Clash Ninja */
  pct: number;
}

export function normalizeWallCounts(
  rawWalls: CocWallCountsMap,
  unlockedTotal: number,
  maxLevelGlobal: number,
): Record<number, number> {
  const counts: Record<number, number> = {};
  let assigned = 0;

  // Preserva muros de níveis mais altos primeiro para nunca descartar progresso real
  for (let lv = maxLevelGlobal; lv >= 1; lv--) {
    const raw = rawWalls[String(lv)];
    if (typeof raw !== 'number' || !Number.isFinite(raw) || raw <= 0) continue;
    const take = Math.min(Math.trunc(raw), Math.max(0, unlockedTotal - assigned));
    if (take > 0) {
      counts[lv] = take;
      assigned += take;
    }
  }

  const remainingUnbuilt = Math.max(0, unlockedTotal - assigned);
  if (remainingUnbuilt > 0) {
    counts[0] = remainingUnbuilt;
  }
  return counts;
}

function buildWallCumulativeCostMap(wallItem: CocCatalogItem): Map<number, number> {
  const resourceKey: CocResourceKey =
    wallItem.village === 'home' ? 'gold' : 'builder_gold';
  const map = new Map<number, number>([[0, 0]]);
  let acc = 0;
  for (const entry of wallItem.levels) {
    acc += entry.cost[resourceKey] ?? 0;
    map.set(entry.level, acc);
  }
  return map;
}

export function computeCocWallSummary(
  wallItem: CocCatalogItem | null,
  hallLevel: number,
  rawWalls: CocWallCountsMap,
): CocWallSummary {
  if (!wallItem) {
    return {
      wallItem: null,
      unlockedTotal: 0,
      maxLevelForHall: 0,
      maxLevelGlobal: 0,
      countsByLevel: {},
      completedLevels: 0,
      targetLevels: 0,
      completedCost: 0,
      targetCost: 0,
      remainingUpgrades: 0,
      remainingCost: {},
      pct: 0,
    };
  }

  const unlockedTotal = getUnlockedQuantityAtHall(wallItem, hallLevel);
  const maxLevelForHall = getMaxLevelForHall(wallItem, hallLevel);
  const maxLevelGlobal = wallItem.maxLevel;
  const countsByLevel = normalizeWallCounts(rawWalls, unlockedTotal, maxLevelGlobal);

  if (unlockedTotal === 0 || maxLevelForHall === 0) {
    return {
      wallItem,
      unlockedTotal: 0,
      maxLevelForHall: 0,
      maxLevelGlobal,
      countsByLevel: {},
      completedLevels: 0,
      targetLevels: 0,
      completedCost: 0,
      targetCost: 0,
      remainingUpgrades: 0,
      remainingCost: {},
      pct: 0,
    };
  }

  const cumCostByLevel = buildWallCumulativeCostMap(wallItem);
  const maxCostPerPiece = cumCostByLevel.get(maxLevelForHall) ?? 0;

  let completedLevels = 0;
  const targetLevels = unlockedTotal * maxLevelForHall;
  let completedCost = 0;
  const targetCost = unlockedTotal * maxCostPerPiece;
  let remainingUpgrades = 0;
  const remainingCost: CocCostMap = {};

  // Pré-calcula custo acumulado de cada nível até maxLevelForHall
  const costFromLevelToCap = (fromLv: number): CocCostMap => {
    const acc: CocCostMap = {};
    for (const entry of wallItem.levels) {
      if (entry.level <= fromLv) continue;
      if (entry.level > maxLevelForHall) break;
      addCocCosts(acc, entry.cost);
    }
    return acc;
  };

  for (const [lvStr, qty] of Object.entries(countsByLevel)) {
    const lv = Number(lvStr);
    if (qty <= 0) continue;
    const cappedLv = Math.min(lv, maxLevelForHall);
    completedLevels += cappedLv * qty;
    completedCost += (cumCostByLevel.get(cappedLv) ?? 0) * qty;
    if (lv < maxLevelForHall) {
      remainingUpgrades += (maxLevelForHall - lv) * qty;
      const perPiece = costFromLevelToCap(lv);
      for (const rk of getPresentCocResourceKeys(perPiece)) {
        remainingCost[rk] = (remainingCost[rk] ?? 0) + (perPiece[rk] ?? 0) * qty;
      }
    }
  }

  const pct =
    targetCost > 0 ? Math.min(100, (completedCost / targetCost) * 100) : 0;

  return {
    wallItem,
    unlockedTotal,
    maxLevelForHall,
    maxLevelGlobal,
    countsByLevel,
    completedLevels,
    targetLevels,
    completedCost,
    targetCost,
    remainingUpgrades,
    remainingCost,
    pct,
  };
}

export function computeCocSectionTotals(
  groups: CocItemGroupPlan[],
): CocSectionTotals {
  const resourceTotals: CocCostMap = {};
  let totalRemainingUpgrades = 0;
  let activeUpgradeCount = 0;
  let activeRemainingSeconds = 0;
  let capBlockedCount = 0;
  let totalCompletedLevels = 0;
  let totalTargetLevels = 0;
  let totalBuildTimeSeconds = 0;

  for (const g of groups) {
    if (!g.unlocked) continue;
    addCocCosts(resourceTotals, g.resourceTotals);
    totalRemainingUpgrades += g.totalRemainingUpgrades;
    activeUpgradeCount += g.activeUpgradeCount;
    activeRemainingSeconds += g.activeRemainingSeconds;
    capBlockedCount += g.capBlockedCount;
    totalCompletedLevels += g.totalCompletedLevels;
    totalTargetLevels += g.totalTargetLevels;
    totalBuildTimeSeconds += g.totalBuildTimeSeconds;
  }

  return {
    groups,
    totalRemainingUpgrades,
    activeUpgradeCount,
    activeRemainingSeconds,
    capBlockedCount,
    totalCompletedLevels,
    totalTargetLevels,
    resourceTotals,
    totalBuildTimeSeconds,
  };
}

const COC_PROGRESS_RESOURCE_WEIGHTS: Partial<Record<CocResourceKey, number>> = {
  gold: 1,
  elixir: 1,
  dark_elixir: 100,
  builder_gold: 1,
  builder_elixir: 1,
  shiny_ore: 1,
  glowy_ore: 14,
  starry_ore: 100,
};

function getCocWeightedCost(cost: CocCostMap): number {
  let sum = 0;
  for (const rk of COC_RESOURCE_ORDER) {
    const weight = COC_PROGRESS_RESOURCE_WEIGHTS[rk];
    if (!weight) continue;
    const val = cost[rk];
    if (typeof val === 'number' && val > 0) {
      sum += val * weight;
    }
  }
  return sum;
}

function buildCostBasedGroupProgress(
  key: CocProgressBarKey,
  labelPt: string,
  labelEn: string,
  groups: CocItemGroupPlan[],
): CocSectionProgressItem {
  let completedCost = 0;
  let targetCost = 0;
  let completedLevels = 0;
  let targetLevels = 0;
  let remainingUpgrades = 0;
  let remainingTimeSeconds = 0;
  const resourceTotals: CocCostMap = {};

  for (const g of groups) {
    if (!g.unlocked) continue;
    completedLevels += g.totalCompletedLevels;
    targetLevels += g.totalTargetLevels;
    remainingUpgrades += g.totalRemainingUpgrades;
    remainingTimeSeconds += g.totalBuildTimeSeconds + g.activeRemainingSeconds;
    addCocCosts(resourceTotals, g.resourceTotals);

    // Exclui Ajudantes (custo apenas em Gemas) do peso percentual de custo
    if (g.item.category === 'helpers') continue;

    const maxLv = g.maxAllowedLevel;
    const lvCostPrefix = new Map<number, number>();
    let running = 0;
    for (const lv of g.item.levels) {
      if (lv.level > maxLv) break;
      running += getCocWeightedCost(lv.cost);
      lvCostPrefix.set(lv.level, running);
    }

    const totalForInst = running;
    for (const inst of g.instances) {
      const cappedLv = Math.min(inst.currentLevel, maxLv);
      let doneForInst = lvCostPrefix.get(cappedLv) ?? 0;
      if (doneForInst === 0 && cappedLv > 0) {
        // Caso o nível atual não exista exatamente como chave, soma níveis <= cappedLv
        let acc = 0;
        for (const lv of g.item.levels) {
          if (lv.level <= cappedLv && lv.level <= maxLv) {
            acc += getCocWeightedCost(lv.cost);
          }
        }
        doneForInst = acc;
      }
      completedCost += doneForInst;
      targetCost += totalForInst;
    }
  }

  const pct =
    targetCost > 0
      ? Math.min(100, (completedCost / targetCost) * 100)
      : targetLevels > 0
        ? Math.min(100, (completedLevels / targetLevels) * 100)
        : 0;

  return {
    key,
    labelPt,
    labelEn,
    unlockedCount: groups.length,
    completedLevels,
    targetLevels,
    pct,
    isCostBased: true,
    completedCost,
    targetCost,
    remainingUpgrades,
    remainingTimeSeconds,
    resourceTotals,
  };
}

export function computeCocSectionProgressList(
  allGroups: CocItemGroupPlan[],
  wallSummary: CocWallSummary,
  hallId: number,
  village: CocVillageKey,
): CocSectionProgressItem[] {
  const unlockedNonHall = allGroups.filter(
    (g) => g.item.id !== hallId && g.unlocked,
  );

  // Sub-seções de Estruturas (para exibir no popup ao clicar em Estruturas)
  const defenseGroups = unlockedNonHall.filter(
    (g) =>
      g.item.section === 'defenses' ||
      g.item.section === 'guardians' ||
      g.item.section === 'traps',
  );
  const armyGroups = unlockedNonHall.filter((g) => g.item.section === 'army');
  const resourceGroups = unlockedNonHall.filter((g) => g.item.section === 'resources');

  const defensesItem = buildCostBasedGroupProgress(
    'defenses',
    'Defesas',
    'Defenses',
    defenseGroups,
  );
  const armyItem = buildCostBasedGroupProgress(
    'army',
    'Exército',
    'Army',
    armyGroups,
  );
  const resourcesItem = buildCostBasedGroupProgress(
    'resources',
    'Recursos',
    'Resources',
    resourceGroups,
  );

  const structureGroups = [...defenseGroups, ...armyGroups, ...resourceGroups];
  const structuresItem = buildCostBasedGroupProgress(
    'structures',
    'Estruturas',
    'Structures',
    structureGroups,
  );
  structuresItem.children = [defensesItem, armyItem, resourcesItem];

  const wallsItem: CocSectionProgressItem = {
    key: 'walls',
    labelPt: 'Muros',
    labelEn: 'Walls',
    unlockedCount: wallSummary.unlockedTotal > 0 ? 1 : 0,
    completedLevels: wallSummary.completedLevels,
    targetLevels: wallSummary.targetLevels,
    pct: wallSummary.pct,
    isCostBased: true,
    isDecimalPct: true,
    completedCost: wallSummary.completedCost,
    targetCost: wallSummary.targetCost,
    remainingUpgrades: wallSummary.remainingUpgrades,
    remainingTimeSeconds: 0,
    resourceTotals: wallSummary.remainingCost,
  };

  const labGroups = unlockedNonHall.filter(
    (g) =>
      g.item.section === 'lab' ||
      g.item.section === 'troops' ||
      g.item.section === 'spells' ||
      g.item.section === 'dark_troops' ||
      g.item.section === 'sieges' ||
      g.item.section === 'squads',
  );
  const labItem = buildCostBasedGroupProgress(
    'lab',
    'Laboratório',
    'Lab',
    labGroups,
  );

  const heroOnlyGroups = unlockedNonHall.filter(
    (g) => g.item.category === 'heroes',
  );
  const heroesItem = buildCostBasedGroupProgress(
    'heroes',
    'Heróis',
    'Heroes',
    heroOnlyGroups,
  );

  if (village === 'builderBase') {
    return [structuresItem, wallsItem, labItem, heroesItem];
  }

  const equipmentGroups = unlockedNonHall.filter(
    (g) => g.item.category === 'equipment',
  );
  const equipmentItem = buildCostBasedGroupProgress(
    'equipment',
    'Equipamentos',
    'Equipment',
    equipmentGroups,
  );

  const petGroups = unlockedNonHall.filter((g) => g.item.category === 'pets');
  const petsItem = buildCostBasedGroupProgress(
    'pets',
    'Animais',
    'Pets',
    petGroups,
  );

  const superchargeGroups = unlockedNonHall.filter(
    (g) => g.item.section === 'supercharge',
  );
  const superchargeItem = buildCostBasedGroupProgress(
    'supercharge',
    'Supercargas',
    'Supercharge',
    superchargeGroups,
  );

  const craftedGroups = unlockedNonHall.filter(
    (g) => g.item.section === 'crafted',
  );
  const craftedItem = buildCostBasedGroupProgress(
    'crafted',
    'Def. Criadas',
    'Crafted Def.',
    craftedGroups,
  );

  return [
    structuresItem,
    craftedItem,
    superchargeItem,
    labItem,
    heroesItem,
    equipmentItem,
    petsItem,
    wallsItem,
  ];
}

function createEmptyBucket(
  key: string,
  labelPt: string,
  labelEn: string,
  subtitlePt?: string,
  subtitleEn?: string,
): CocMaxProjectionBucket {
  return {
    key,
    labelPt,
    labelEn,
    subtitlePt,
    subtitleEn,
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

function finalizeBucket(b: CocMaxProjectionBucket): CocMaxProjectionBucket {
  b.timePct =
    b.totalTimeSeconds > 0
      ? Math.min(100, (b.completedTimeSeconds / b.totalTimeSeconds) * 100)
      : b.totalUpgrades > 0
        ? Math.min(100, (b.completedUpgrades / b.totalUpgrades) * 100)
        : 100;
  b.levelsPct =
    b.totalUpgrades > 0
      ? Math.min(100, (b.completedUpgrades / b.totalUpgrades) * 100)
      : 100;
  return b;
}

export function computeCocMaxProjection(
  villageCatalog: CocCatalogItem[],
  villageState: CocVillageState,
  village: CocVillageKey,
  nowMs: number,
): CocMaxProjection {
  const hallId = getCocHallId(village);
  const hallItem = villageCatalog.find((i) => i.id === hallId);
  const maxHallLevel = hallItem?.maxLevel ?? (village === 'home' ? 19 : 10);

  const overall = createEmptyBucket('overall', 'Progresso Geral', 'Overall Progress');
  const queues: Record<'builders' | 'lab' | 'heroes' | 'pets', CocMaxProjectionBucket> = {
    builders: createEmptyBucket(
      'builders',
      village === 'home' ? 'Construções + CV + Heróis' : 'Construções + CC + Heróis',
      village === 'home' ? 'Buildings + TH + Heroes' : 'Buildings + BH + Heroes',
      'Fila dos Construtores',
      'Builder Queue',
    ),
    lab: createEmptyBucket(
      'lab',
      village === 'home' ? 'Laboratório' : 'Laboratório Estelar',
      village === 'home' ? 'Laboratory' : 'Star Laboratory',
      village === 'home'
        ? 'Tropas, Máquinas de Cerco e Feitiços'
        : 'Tropas da Base do Construtor',
      village === 'home'
        ? 'Troops, Siege Machines & Spells'
        : 'Builder Base Troops',
    ),
    heroes: createEmptyBucket(
      'heroes',
      'Heróis',
      'Heroes',
      'Níveis de Heróis',
      'Hero Levels',
    ),
    pets: createEmptyBucket(
      'pets',
      'Casa de Animais',
      'Pet House',
      'Fila dos Animais (Pets)',
      'Pet Queue',
    ),
  };

  const projectionKeys: CocSectionKey[] =
    village === 'home'
      ? [
          'defenses',
          'army',
          'resources',
          'walls',
          'lab',
          'heroes',
          'equipment',
          'pets',
          'supercharge',
          'crafted',
        ]
      : ['defenses', 'army', 'resources', 'walls', 'lab', 'heroes'];
  const categoryOrder: Array<{ key: string; labelPt: string; labelEn: string }> = [];
  const categoryMap = new Map<string, CocMaxProjectionBucket>();
  for (const key of projectionKeys) {
    const sec = getCocSectionMeta(key);
    categoryOrder.push({
      key: sec.key,
      labelPt: sec.labelPt,
      labelEn: sec.labelEn,
    });
    categoryMap.set(sec.key, createEmptyBucket(sec.key, sec.labelPt, sec.labelEn));
  }

  // Consome construções que serão fundidas até o CV máximo para não contar duplicado na projeção final
  const maxConsumed = new Map<number, number>();
  for (const item of villageCatalog) {
    if (!item.mergeConsumes) continue;
    const isHall = item.id === hallId;
    const maxQty = isHall ? 1 : getUnlockedQuantityAtHall(item, maxHallLevel);
    for (const req of item.mergeConsumes) {
      if (isHall && maxHallLevel < req.minLevel) continue;
      maxConsumed.set(req.id, (maxConsumed.get(req.id) ?? 0) + req.count * maxQty);
    }
  }

  const addToBucket = (
    bucket: CocMaxProjectionBucket,
    isCompleted: boolean,
    isActive: boolean,
    lv: CocLevelEntry,
    activeElapsedSec: number,
    activeRemSec: number,
  ) => {
    bucket.totalUpgrades += 1;
    bucket.totalTimeSeconds += lv.timeSeconds;
    if (isCompleted) {
      bucket.completedUpgrades += 1;
      bucket.completedTimeSeconds += lv.timeSeconds;
    } else if (isActive) {
      bucket.activeUpgradesCount += 1;
      bucket.completedTimeSeconds += activeElapsedSec;
      bucket.remainingTimeSeconds += activeRemSec;
    } else {
      bucket.remainingUpgrades += 1;
      bucket.remainingTimeSeconds += lv.timeSeconds;
      addCocCosts(bucket.resourceTotals, lv.cost);
    }
  };

  let equipmentCompletedCost = 0;
  let equipmentTotalCost = 0;

  for (const item of villageCatalog) {
    if (item.isWall) {
      const maxWallQty = getUnlockedQuantityAtHall(item, maxHallLevel);
      const maxWallLv = item.maxLevel;
      const wallCat = categoryMap.get('walls')!;
      const cumCostByLevel = buildWallCumulativeCostMap(item);
      const maxCostPerPiece = cumCostByLevel.get(maxWallLv) ?? 0;
      const normWalls = normalizeWallCounts(
        villageState.walls,
        getUnlockedQuantityAtHall(item, villageState.hallLevel),
        maxWallLv,
      );

      // Muros ainda não liberados no CV atual contam como nível 0
      const ununlockedPieces = Math.max(
        0,
        maxWallQty - getUnlockedQuantityAtHall(item, villageState.hallLevel),
      );
      const allPiecesByLv: Record<number, number> = { ...normWalls };
      if (ununlockedPieces > 0) {
        allPiecesByLv[0] = (allPiecesByLv[0] ?? 0) + ununlockedPieces;
      }

      let wallCompletedCost = 0;
      const wallTotalCost = maxWallQty * maxCostPerPiece;

      for (const [lvStr, qty] of Object.entries(allPiecesByLv)) {
        const curLv = Number(lvStr);
        if (qty <= 0) continue;
        wallCompletedCost += (cumCostByLevel.get(Math.min(curLv, maxWallLv)) ?? 0) * qty;
        for (const entry of item.levels) {
          const done = entry.level <= curLv;
          wallCat.totalUpgrades += qty;
          overall.totalUpgrades += qty;
          if (done) {
            wallCat.completedUpgrades += qty;
            overall.completedUpgrades += qty;
          } else {
            wallCat.remainingUpgrades += qty;
            overall.remainingUpgrades += qty;
            for (const rk of getPresentCocResourceKeys(entry.cost)) {
              const addVal = (entry.cost[rk] ?? 0) * qty;
              wallCat.resourceTotals[rk] = (wallCat.resourceTotals[rk] ?? 0) + addVal;
              overall.resourceTotals[rk] = (overall.resourceTotals[rk] ?? 0) + addVal;
            }
          }
        }
      }

      wallCat.completedCost = wallCompletedCost;
      wallCat.totalCost = wallTotalCost;
      wallCat.costPct =
        wallTotalCost > 0
          ? Math.min(100, (wallCompletedCost / wallTotalCost) * 100)
          : 100;
      continue;
    }

    const isHall = item.id === hallId;
    const rawMaxQty = isHall ? 1 : getUnlockedQuantityAtHall(item, maxHallLevel);
    const consumedLookupId = item.parentBuildingId ?? item.id;
    const maxQty = Math.max(0, rawMaxQty - (maxConsumed.get(consumedLookupId) ?? 0));
    if (maxQty <= 0) continue;

    const saved = villageState.levels[String(item.id)] ?? [];
    const catKey =
      item.section === 'guardians' || item.section === 'traps'
        ? 'defenses'
        : item.section === 'troops' ||
            item.section === 'spells' ||
            item.section === 'dark_troops' ||
            item.section === 'sieges' ||
            item.section === 'squads'
          ? 'lab'
          : item.section;
    const catBucket = categoryMap.get(catKey);
    // No Clash of Clans, Heróis ocupam Construtores, então entram na fila dos Construtores
    const parallelQueueKey =
      item.queueKey === 'heroes' ? 'builders' : item.queueKey;
    const queueBucket =
      parallelQueueKey !== 'instant' ? queues[parallelQueueKey] : null;

    for (let idx = 0; idx < maxQty; idx++) {
      const curLv = isHall
        ? villageState.hallLevel
        : Math.max(
            item.initialLevel,
            Math.min(item.maxLevel, saved[idx] ?? item.initialLevel),
          );
      const timer = villageState.activeUpgrades[getCocActiveUpgradeKey(item.id, idx)] ?? null;

      for (const lv of item.levels) {
        if (lv.level <= item.initialLevel) continue;
        const isCompleted = lv.level <= curLv;
        const isActive = Boolean(timer && timer.targetLevel === lv.level && !isCompleted);
        const activeRem = isActive && timer
          ? Math.max(0, Math.ceil((timer.endsAt - nowMs) / 1000))
          : 0;
        const activeElapsed = isActive
          ? Math.max(0, lv.timeSeconds - activeRem)
          : 0;

        addToBucket(overall, isCompleted, isActive, lv, activeElapsed, activeRem);
        if (catBucket) {
          addToBucket(catBucket, isCompleted, isActive, lv, activeElapsed, activeRem);
        }
        if (catKey === 'equipment') {
          const wCost = getCocWeightedCost(lv.cost);
          equipmentTotalCost += wCost;
          if (isCompleted) {
            equipmentCompletedCost += wCost;
          }
        }
        if (queueBucket) {
          addToBucket(queueBucket, isCompleted, isActive, lv, activeElapsed, activeRem);
        }
        if (item.queueKey === 'heroes') {
          addToBucket(queues.heroes, isCompleted, isActive, lv, activeElapsed, activeRem);
        }
      }
    }
  }

  const equipmentCat = categoryMap.get('equipment');
  if (equipmentCat) {
    equipmentCat.completedCost = equipmentCompletedCost;
    equipmentCat.totalCost = equipmentTotalCost;
    equipmentCat.costPct =
      equipmentTotalCost > 0
        ? Math.min(100, (equipmentCompletedCost / equipmentTotalCost) * 100)
        : 100;
  }

  return {
    maxHallLevel,
    overall: finalizeBucket(overall),
    queues: {
      builders: finalizeBucket(queues.builders),
      lab: finalizeBucket(queues.lab),
      heroes: finalizeBucket(queues.heroes),
      pets: finalizeBucket(queues.pets),
    },
    categories: categoryOrder.map((c) => finalizeBucket(categoryMap.get(c.key)!)),
  };
}

export interface CocGearUpItemDef {
  key: CocGearUpKey;
  namePt: string;
  nameEn: string;
  effectPt: string;
  effectEn: string;
  homeBuildingId: number;
  homeNamePt: string;
  homeNameEn: string;
  homeRequiredLevel: number;
  homeHallRequired: number;
  bbBuildingId: number;
  bbNamePt: string;
  bbNameEn: string;
  bbRequiredLevel: number;
  bbHallRequired: number;
  costGold: number;
  timeSeconds: number;
}

export const COC_GEAR_UP_ITEMS: readonly CocGearUpItemDef[] = [
  {
    key: 'cannon',
    namePt: 'Canhão Duplo',
    nameEn: 'Double Cannon',
    effectPt: 'Modo rajada no Canhão',
    effectEn: 'Burst mode on Cannon',
    homeBuildingId: 1000008,
    homeNamePt: 'Canhão',
    homeNameEn: 'Cannon',
    homeRequiredLevel: 7,
    homeHallRequired: 6,
    bbBuildingId: 1000041,
    bbNamePt: 'Canhão Duplo',
    bbNameEn: 'Double Cannon',
    bbRequiredLevel: 4,
    bbHallRequired: 4,
    costGold: 1_500_000,
    timeSeconds: 2 * 86_400,
  },
  {
    key: 'archer_tower',
    namePt: 'Torre Arqueira',
    nameEn: 'Archer Tower',
    effectPt: 'Modo ataque rápido na Torre',
    effectEn: 'Fast attack mode on Tower',
    homeBuildingId: 1000009,
    homeNamePt: 'Torre Arqueira',
    homeNameEn: 'Archer Tower',
    homeRequiredLevel: 10,
    homeHallRequired: 8,
    bbBuildingId: 1000048,
    bbNamePt: 'Torre Arqueira',
    bbNameEn: 'Archer Tower',
    bbRequiredLevel: 6,
    bbHallRequired: 6,
    costGold: 3_000_000,
    timeSeconds: 7 * 86_400,
  },
  {
    key: 'mortar',
    namePt: 'Morteiro Múltiplo',
    nameEn: 'Multi Mortar',
    effectPt: 'Rajada tripla no Morteiro',
    effectEn: 'Triple burst on Mortar',
    homeBuildingId: 1000013,
    homeNamePt: 'Morteiro',
    homeNameEn: 'Mortar',
    homeRequiredLevel: 8,
    homeHallRequired: 10,
    bbBuildingId: 1000045,
    bbNamePt: 'Morteiro Múltiplo',
    bbNameEn: 'Multi Mortar',
    bbRequiredLevel: 8,
    bbHallRequired: 8,
    costGold: 8_000_000,
    timeSeconds: 14 * 86_400,
  },
];

export interface CocGearUpEntryStatus {
  def: CocGearUpItemDef;
  done: boolean;
  homeMaxLevel: number;
  bbMaxLevel: number;
  homeReady: boolean;
  bbReady: boolean;
  boostedCostGold: number;
  boostedTimeSeconds: number;
}

export interface CocGearUpSummary {
  entries: CocGearUpEntryStatus[];
  completedCount: number;
  totalCount: number;
  remainingCount: number;
  remainingCost: CocCostMap;
  remainingTimeSeconds: number;
}

export function computeCocGearUpSummary(
  homeLevels: Record<string, number[]>,
  bbLevels: Record<string, number[]>,
  gearUps: Partial<Record<CocGearUpKey, boolean>> | undefined,
  boosts: CocGoldPassBoosts,
): CocGearUpSummary {
  const maxOf = (map: Record<string, number[]>, id: number): number => {
    const arr = map[String(id)];
    if (!arr || arr.length === 0) return 0;
    return Math.max(0, ...arr);
  };

  let completedCount = 0;
  let remainingCount = 0;
  let remainingGold = 0;
  let remainingTimeSeconds = 0;

  const entries: CocGearUpEntryStatus[] = COC_GEAR_UP_ITEMS.map((def) => {
    const homeMaxLevel = maxOf(homeLevels, def.homeBuildingId);
    const bbMaxLevel = maxOf(bbLevels, def.bbBuildingId);
    const done = Boolean(gearUps?.[def.key]);
    const boostedCost = applyCocBoostToCost(
      { gold: def.costGold },
      boosts.builderBoostPct,
    );
    const boostedCostGold = boostedCost.gold ?? def.costGold;
    const boostedTimeSeconds = applyCocBoostToTime(
      def.timeSeconds,
      boosts.builderBoostPct,
    );

    if (done) {
      completedCount++;
    } else {
      remainingCount++;
      remainingGold += boostedCostGold;
      remainingTimeSeconds += boostedTimeSeconds;
    }

    return {
      def,
      done,
      homeMaxLevel,
      bbMaxLevel,
      homeReady: homeMaxLevel >= def.homeRequiredLevel,
      bbReady: bbMaxLevel >= def.bbRequiredLevel,
      boostedCostGold,
      boostedTimeSeconds,
    };
  });

  return {
    entries,
    completedCount,
    totalCount: COC_GEAR_UP_ITEMS.length,
    remainingCount,
    remainingCost: remainingGold > 0 ? { gold: remainingGold } : {},
    remainingTimeSeconds,
  };
}

