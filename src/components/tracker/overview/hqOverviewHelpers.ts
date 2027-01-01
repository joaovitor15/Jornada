import type {
  ItemGroupPlan,
  TrackerCatalogItem,
  TrackerLanguage,
  TrackerSectionKey,
} from '../../../types/tracker';
import {
  TRACKER_SECTIONS,
  getTrackerItemName,
} from '../../../utils/trackerData';

export interface SectionProgressItem {
  key: Exclude<TrackerSectionKey, 'all'>;
  labelPt: string;
  labelEn: string;
  unlockedCount: number;
  completedLevels: number;
  targetLevels: number;
  pct: number;
}

export function computeSectionProgressList(
  allGroups: ItemGroupPlan[],
  hqItemId: number,
): SectionProgressItem[] {
  const sections = TRACKER_SECTIONS.filter(
    (s) => s.key !== 'all',
  ) as Array<{
    key: Exclude<TrackerSectionKey, 'all'>;
    labelPt: string;
    labelEn: string;
    columnHeader: string;
    columnHeaderEn: string;
  }>;

  return sections.map((sec) => {
    const groups = allGroups.filter(
      (g) => g.item.id !== hqItemId && g.item.section === sec.key && g.unlocked,
    );
    let completed = 0;
    let target = 0;
    for (const g of groups) {
      completed += g.totalCompletedLevels;
      target += g.totalTargetLevels;
    }
    const pct = target > 0 ? Math.round((completed / target) * 100) : 0;
    return {
      key: sec.key,
      labelPt: sec.labelPt,
      labelEn: sec.labelEn,
      unlockedCount: groups.length,
      completedLevels: completed,
      targetLevels: target,
      pct,
    };
  });
}

export function getNextHqExtraUnlockNames(
  catalog: TrackerCatalogItem[],
  nextHqLevel: number,
  hqUnlocksIds: Set<number>,
  language: TrackerLanguage = 'pt',
): string[] {
  const names: string[] = [];
  for (const item of catalog) {
    if (item.category === 'buildings') continue;
    if (hqUnlocksIds.has(item.id)) continue;
    const req = item.unlockHq ?? item.levels[0]?.required_hq;
    if (req === nextHqLevel) {
      names.push(getTrackerItemName(item, language));
    }
  }
  return names;
}

const AVAILABLE_HQ_IMAGES: Partial<Record<number, string>> = {
  1: '/assets/bb/hq/qg1.webp',
  2: '/assets/bb/hq/qg2.webp',
  3: '/assets/bb/hq/qg3.webp',
  4: '/assets/bb/hq/qg4.webp',
  5: '/assets/bb/hq/qg5.webp',
  6: '/assets/bb/hq/qg6.webp',
  7: '/assets/bb/hq/qg7_10.webp',
  8: '/assets/bb/hq/qg7_10.webp',
  9: '/assets/bb/hq/qg7_10.webp',
  10: '/assets/bb/hq/qg7_10.webp',
  11: '/assets/bb/hq/qg11_16.webp',
  12: '/assets/bb/hq/qg11_16.webp',
  13: '/assets/bb/hq/qg11_16.webp',
  14: '/assets/bb/hq/qg11_16.webp',
  15: '/assets/bb/hq/qg11_16.webp',
  16: '/assets/bb/hq/qg11_16.webp',
  17: '/assets/bb/hq/qg17_20.webp',
  18: '/assets/bb/hq/qg17_20.webp',
  19: '/assets/bb/hq/qg17_20.webp',
  20: '/assets/bb/hq/qg17_20.webp',
  21: '/assets/bb/hq/qg21.webp',
  22: '/assets/bb/hq/qg22.webp',
  23: '/assets/bb/hq/qg23.webp',
  24: '/assets/bb/hq/qg24.webp',
  25: '/assets/bb/hq/qg25.webp',
  26: '/assets/bb/hq/qg26.webp',
  27: '/assets/bb/hq/qg27.webp',
  28: '/assets/bb/hq/qg28.webp',
  29: '/assets/bb/hq/qg29.webp',
};

export function getHqImageSrc(level: number): string | null {
  return AVAILABLE_HQ_IMAGES[level] ?? null;
}

