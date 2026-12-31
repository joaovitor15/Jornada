import type {
  CocCatalogItem,
  CocCostMap,
  CocInstancePlan,
  CocItemGroupPlan,
  CocLanguage,
} from '../../types/coc';
import { getPresentCocResourceKeys } from '../../utils/cocData';

export type CraftedStatKind =
  | 'hp'
  | 'attack'
  | 'duration'
  | 'poison'
  | 'splash'
  | 'range'
  | 'cooldown'
  | 'goblin'
  | 'barrels'
  | 'effect';

export type CraftedDefenseKind = 'candle' | 'hunter' | 'catapult' | 'default';

export interface CraftedModuleRow {
  group: CocItemGroupPlan;
  instance: CocInstancePlan;
  shortLabel: string;
  statKind: CraftedStatKind;
}

export interface CraftedDefenseGroup {
  key: string;
  defenseName: string;
  defenseKind: CraftedDefenseKind;
  totalCurrentLevel: number;
  totalMaxLevel: number;
  totalRemainingUpgrades: number;
  activeUpgradeCount: number;
  totalBuildTimeSeconds: number;
  resourceTotals: CocCostMap;
  modules: CraftedModuleRow[];
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function getCraftedDefenseKind(
  subSectionEn?: string,
  firstTidName?: string,
): CraftedDefenseKind {
  const haystack = `${subSectionEn ?? ''} ${firstTidName ?? ''}`.toUpperCase();
  if (haystack.includes('ROCKET_ARTILLERY') || haystack.includes('ROCKET ARTILLERY') || haystack.includes('CANDLE')) {
    return 'candle';
  }
  if (
    haystack.includes('MINI_MINION_HIVE') ||
    haystack.includes('MINI-MINION HIVE') ||
    haystack.includes('HEADHUNTER') ||
    haystack.includes('HERO HUNTER')
  ) {
    return 'hunter';
  }
  if (
    haystack.includes('GOBLIN_THROWER') ||
    haystack.includes('GOBLIN THROWER') ||
    haystack.includes('CAKE') ||
    haystack.includes('SNOW_MORTAR') ||
    haystack.includes('CAKE-A-PULT')
  ) {
    return 'catapult';
  }
  return 'default';
}

export function getCraftedModuleStatKind(item: CocCatalogItem): CraftedStatKind {
  const tid = (item.tidName ?? '').toUpperCase();
  const text = `${item.nameEn} ${item.namePt}`.toLowerCase();

  if (
    tid.endsWith('_MODULE_HP') ||
    text.includes('hitpoints') ||
    text.includes('pontos de vida') ||
    /\bhp\b/.test(text)
  ) {
    return 'hp';
  }
  if (
    tid.endsWith('_MODULE_RANGE') ||
    text.includes('range') ||
    text.includes('alcance')
  ) {
    return 'range';
  }
  if (
    tid.endsWith('_MODULE_COOLDOWN') ||
    text.includes('cooldown') ||
    text.includes('recarga')
  ) {
    return 'cooldown';
  }
  if (
    tid.endsWith('_MODULE_GOBLIN_LEVEL') ||
    text.includes('spear goblin') ||
    text.includes('goblin lanceiro')
  ) {
    return 'goblin';
  }
  if (
    tid.endsWith('_MODULE_BARRELS') ||
    text.includes('barrels') ||
    text.includes('barris')
  ) {
    return 'barrels';
  }
  if (
    tid.endsWith('_MODULE_ATTACK') ||
    text.includes('damage') ||
    text.includes('dano') ||
    /\bdps\b/.test(text) ||
    /\bdph\b/.test(text)
  ) {
    if (text.includes('splash') || text.includes('área') || text.includes('area')) {
      return 'splash';
    }
    return 'attack';
  }
  if (text.includes('poison') || text.includes('veneno')) {
    return 'poison';
  }
  if (text.includes('splash') || text.includes('área') || text.includes('area')) {
    return 'splash';
  }
  if (text.includes('duration') || text.includes('duração')) {
    return 'duration';
  }
  return 'effect';
}

export function getCraftedDefenseImageSrc(
  kind: CraftedDefenseKind,
): string | null {
  switch (kind) {
    case 'candle':
      return '/assets/aistudio/314_2_ba91ea1f.webp';
    case 'hunter':
      return '/assets/aistudio/315_1_555c6f4e.webp';
    case 'catapult':
      return '/assets/aistudio/316_1_2ec6df2e.webp';
    default:
      return null;
  }
}

export function getCraftedStatIconSrc(kind: CraftedStatKind): string | null {
  switch (kind) {
    case 'hp':
      return '/assets/aistudio/hp_7896f3f9.webp';
    case 'attack':
    case 'splash':
      return '/assets/aistudio/damage_fae7ecf3.webp';
    case 'range':
      return '/assets/aistudio/attack-range_09ace6d5.webp';
    case 'goblin':
      return '/assets/aistudio/Spear_Goblin_Level_6a41bb17.webp';
    case 'cooldown':
    case 'barrels':
      return '/assets/aistudio/Attack_Cooldown_e_Barrels__acee8828.webp';
    default:
      return null;
  }
}

export function getCraftedModuleShortLabel(
  item: CocCatalogItem,
  defenseName: string,
  language: CocLanguage,
): string {
  const raw = (language === 'pt' ? item.namePt : item.nameEn).trim();
  const defName = defenseName.trim();
  if (!raw) return raw;

  if (defName) {
    const escaped = escapeRegex(defName);
    if (language === 'pt') {
      const strippedPt = raw
        .replace(new RegExp(`\\s+(?:d[aoe]|dos|das)\\s+${escaped}$`, 'i'), '')
        .replace(new RegExp(`^${escaped}\\s+`, 'i'), '')
        .trim();
      if (strippedPt && strippedPt !== raw) {
        return strippedPt;
      }
    } else {
      const strippedEn = raw
        .replace(new RegExp(`^${escaped}\\s+`, 'i'), '')
        .replace(new RegExp(`\\s+of\\s+${escaped}$`, 'i'), '')
        .trim();
      if (strippedEn && strippedEn !== raw) {
        return strippedEn;
      }
    }
  }

  return raw;
}

export function groupCraftedDefenses(
  groups: CocItemGroupPlan[],
  language: CocLanguage,
): CraftedDefenseGroup[] {
  const byKey = new Map<string, CraftedDefenseGroup>();
  const ordered: CraftedDefenseGroup[] = [];

  for (const group of groups) {
    const instance = group.instances[0];
    if (!instance) continue;

    const defenseName =
      language === 'pt'
        ? group.item.subSectionPt || group.item.subSectionEn || group.item.namePt
        : group.item.subSectionEn || group.item.subSectionPt || group.item.nameEn;
    const key = group.item.subSectionEn || group.item.subSectionPt || String(group.item.id);

    let bucket = byKey.get(key);
    if (!bucket) {
      bucket = {
        key,
        defenseName,
        defenseKind: getCraftedDefenseKind(group.item.subSectionEn, group.item.tidName),
        totalCurrentLevel: 0,
        totalMaxLevel: 0,
        totalRemainingUpgrades: 0,
        activeUpgradeCount: 0,
        totalBuildTimeSeconds: 0,
        resourceTotals: {},
        modules: [],
      };
      byKey.set(key, bucket);
      ordered.push(bucket);
    }

    bucket.totalCurrentLevel += instance.currentLevel;
    bucket.totalMaxLevel += instance.maxAllowedLevel;
    bucket.totalRemainingUpgrades += group.totalRemainingUpgrades;
    bucket.activeUpgradeCount += group.activeUpgradeCount;
    bucket.totalBuildTimeSeconds +=
      group.totalBuildTimeSeconds + group.activeRemainingSeconds;
    for (const rk of getPresentCocResourceKeys(group.resourceTotals)) {
      bucket.resourceTotals[rk] =
        (bucket.resourceTotals[rk] ?? 0) + (group.resourceTotals[rk] ?? 0);
    }

    bucket.modules.push({
      group,
      instance,
      shortLabel: getCraftedModuleShortLabel(group.item, defenseName, language),
      statKind: getCraftedModuleStatKind(group.item),
    });
  }

  return ordered;
}
