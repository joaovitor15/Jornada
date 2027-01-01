import type {
  ActiveUpgradesMap,
  ArmoryCapMode,
  TrackerCatalogItem,
  TrackerExportPayload,
  TrackerImportResult,
  TrackerLanguage,
  TrackerProgressMap,
} from '../types/tracker';
import { HQ_ITEM_ID, getActiveUpgradeKey } from './trackerData';

const TRACKER_STORAGE_KEY = 'boom-beach-static-tracker-state-v2';
const LEGACY_V1_STORAGE_KEY = 'boom-beach-static-tracker-progress-v1';
const TRACKER_LANGUAGE_STORAGE_KEY = 'boom-beach-static-tracker-language-v1';

export function loadTrackerLanguage(): TrackerLanguage {
  if (typeof window === 'undefined') {
    return 'pt';
  }
  try {
    return window.localStorage.getItem(TRACKER_LANGUAGE_STORAGE_KEY) === 'en'
      ? 'en'
      : 'pt';
  } catch {
    return 'pt';
  }
}

export function saveTrackerLanguage(language: TrackerLanguage): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.setItem(TRACKER_LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Ignora falhas de acesso ao storage
  }
}

export interface SavedTrackerState {
  hqLevel: number;
  armoryCapMode: ArmoryCapMode;
  progress: TrackerProgressMap;
  activeUpgrades: ActiveUpgradesMap;
}

function buildCatalogLookup(
  catalog: TrackerCatalogItem[],
): Map<string, TrackerCatalogItem> {
  const map = new Map<string, TrackerCatalogItem>();
  for (const item of catalog) {
    map.set(String(item.id), item);
  }
  return map;
}

function clampInteger(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  const rounded = Math.trunc(value);
  if (rounded < min) return min;
  if (rounded > max) return max;
  return rounded;
}

export function sanitizeProgressMap(
  raw: unknown,
  catalog: TrackerCatalogItem[],
): {
  progress: TrackerProgressMap;
  importedCount: number;
  activeItemsCount: number;
  ignoredUnknownIds: string[];
  clampedCount: number;
  extractedHqLevel: number | null;
} {
  const lookup = buildCatalogLookup(catalog);
  const progress: TrackerProgressMap = {};
  const ignoredUnknownIds: string[] = [];
  let importedCount = 0;
  let activeItemsCount = 0;
  let clampedCount = 0;
  let extractedHqLevel: number | null = null;

  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return {
      progress,
      importedCount,
      activeItemsCount,
      ignoredUnknownIds,
      clampedCount,
      extractedHqLevel,
    };
  }

  for (const [key, val] of Object.entries(raw as Record<string, unknown>)) {
    const catalogItem = lookup.get(key);
    if (!catalogItem) {
      ignoredUnknownIds.push(key);
      continue;
    }

    if (!val || typeof val !== 'object' || Array.isArray(val)) {
      continue;
    }

    const entry = val as Record<string, unknown>;
    const maxInstances = catalogItem.usesMultipleInstances
      ? Math.max(1, catalogItem.totalUnlockedAcrossHq)
      : 1;

    let instanceLevels: number[] = [];

    if (Array.isArray(entry.instanceLevels)) {
      instanceLevels = entry.instanceLevels
        .slice(0, maxInstances)
        .map((lv) => {
          const num = typeof lv === 'number' ? lv : 0;
          const clamped = clampInteger(num, 0, catalogItem.maxLevel);
          if (clamped !== num) clampedCount += 1;
          return clamped;
        });
    } else if (typeof entry.currentLevel === 'number') {
      // Compatibilidade com exportação/salvamento v1
      const clamped = clampInteger(entry.currentLevel, 0, catalogItem.maxLevel);
      if (clamped !== entry.currentLevel) clampedCount += 1;
      instanceLevels = [clamped];
    }

    const rawTarget =
      typeof entry.customTargetLevel === 'number'
        ? entry.customTargetLevel
        : typeof entry.targetLevel === 'number'
          ? entry.targetLevel
          : null;

    let customTargetLevel: number | null = null;
    if (rawTarget !== null) {
      const clampedTarget = clampInteger(rawTarget, 1, catalogItem.maxLevel);
      if (clampedTarget !== rawTarget) clampedCount += 1;
      customTargetLevel = clampedTarget;
    }

    if (catalogItem.id === HQ_ITEM_ID && instanceLevels[0] && instanceLevels[0] >= 1) {
      extractedHqLevel = instanceLevels[0];
    }

    importedCount += 1;
    const hasData =
      instanceLevels.some((lv) => lv > 0) || customTargetLevel !== null;
    if (hasData) {
      activeItemsCount += 1;
      progress[key] = {
        instanceLevels,
        customTargetLevel,
      };
    }
  }

  return {
    progress,
    importedCount,
    activeItemsCount,
    ignoredUnknownIds,
    clampedCount,
    extractedHqLevel,
  };
}

export function sanitizeActiveUpgradesMap(
  raw: unknown,
  catalog: TrackerCatalogItem[],
): ActiveUpgradesMap {
  const lookup = buildCatalogLookup(catalog);
  const result: ActiveUpgradesMap = {};
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    return result;
  }

  for (const val of Object.values(raw as Record<string, unknown>)) {
    if (!val || typeof val !== 'object' || Array.isArray(val)) continue;
    const entry = val as Record<string, unknown>;
    const itemId = typeof entry.itemId === 'number' ? entry.itemId : NaN;
    const catalogItem = lookup.get(String(itemId));
    if (!catalogItem) continue;

    const maxInstances = catalogItem.usesMultipleInstances
      ? Math.max(1, catalogItem.totalUnlockedAcrossHq)
      : 1;
    const instanceIndex =
      typeof entry.instanceIndex === 'number'
        ? clampInteger(entry.instanceIndex, 0, maxInstances - 1)
        : 0;
    const targetLevel =
      typeof entry.targetLevel === 'number'
        ? clampInteger(entry.targetLevel, 1, catalogItem.maxLevel)
        : 0;
    const levelData = catalogItem.levels.find((lv) => lv.level === targetLevel);
    if (!levelData || levelData.build_time <= 0) continue;

    const endsAt = typeof entry.endsAt === 'number' ? entry.endsAt : NaN;
    const startedAt =
      typeof entry.startedAt === 'number'
        ? entry.startedAt
        : endsAt - levelData.build_time * 1000;
    if (!Number.isFinite(endsAt) || !Number.isFinite(startedAt)) continue;

    const key = getActiveUpgradeKey(itemId, instanceIndex);
    result[key] = {
      itemId,
      instanceIndex,
      targetLevel,
      startedAt,
      endsAt,
      totalDurationSeconds: levelData.build_time,
    };
  }

  return result;
}

export function loadSavedTrackerState(
  catalog: TrackerCatalogItem[],
): SavedTrackerState {
  const hqMax =
    catalog.find((item) => item.id === HQ_ITEM_ID)?.maxLevel ?? 29;
  const fallback: SavedTrackerState = {
    hqLevel: 1,
    armoryCapMode: 'hq_max_armory',
    progress: {},
    activeUpgrades: {},
  };

  if (typeof window === 'undefined') {
    return fallback;
  }

  try {
    const rawV2 = window.localStorage.getItem(TRACKER_STORAGE_KEY);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Record<string, unknown>;
      const sanitized = sanitizeProgressMap(parsed.progress, catalog);
      const activeUpgrades = sanitizeActiveUpgradesMap(
        parsed.activeUpgrades,
        catalog,
      );
      const rawHq =
        typeof parsed.hqLevel === 'number'
          ? parsed.hqLevel
          : (sanitized.extractedHqLevel ?? 1);
      const armoryCapMode: ArmoryCapMode =
        parsed.armoryCapMode === 'current_armory'
          ? 'current_armory'
          : 'hq_max_armory';

      return {
        hqLevel: clampInteger(rawHq, 1, hqMax),
        armoryCapMode,
        progress: sanitized.progress,
        activeUpgrades,
      };
    }

    // Migração suave do formato v1, caso exista
    const rawV1 = window.localStorage.getItem(LEGACY_V1_STORAGE_KEY);
    if (rawV1) {
      const parsed = JSON.parse(rawV1) as unknown;
      const sanitized = sanitizeProgressMap(parsed, catalog);
      return {
        hqLevel: clampInteger(sanitized.extractedHqLevel ?? 1, 1, hqMax),
        armoryCapMode: 'hq_max_armory',
        progress: sanitized.progress,
        activeUpgrades: {},
      };
    }

    return fallback;
  } catch {
    return fallback;
  }
}

export function saveTrackerState(state: SavedTrackerState): boolean {
  if (typeof window === 'undefined') {
    return false;
  }
  try {
    window.localStorage.setItem(TRACKER_STORAGE_KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export function clearSavedTrackerState(): void {
  if (typeof window === 'undefined') {
    return;
  }
  try {
    window.localStorage.removeItem(TRACKER_STORAGE_KEY);
    window.localStorage.removeItem(LEGACY_V1_STORAGE_KEY);
  } catch {
    // Ignora falhas de acesso ao storage
  }
}

export function createExportPayload(
  state: SavedTrackerState,
): TrackerExportPayload {
  return {
    format: 'boom-beach-progress-tracker',
    version: 2,
    exportedAt: new Date().toISOString(),
    sourceFile: 'static_data.json',
    hqLevel: state.hqLevel,
    armoryCapMode: state.armoryCapMode,
    progress: state.progress,
    activeUpgrades: state.activeUpgrades,
  };
}

export function downloadProgressJson(state: SavedTrackerState): void {
  const payload = createExportPayload(state);
  const content = JSON.stringify(payload, null, 2);
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const dateTag = new Date().toISOString().slice(0, 10);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `boom-beach-progresso-qg${state.hqLevel}-${dateTag}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

export function parseImportedProgressJson(
  jsonText: string,
  catalog: TrackerCatalogItem[],
): TrackerImportResult {
  const hqMax =
    catalog.find((item) => item.id === HQ_ITEM_ID)?.maxLevel ?? 29;

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return {
      ok: false,
      importedCount: 0,
      activeItemsCount: 0,
      ignoredUnknownIds: [],
      clampedCount: 0,
      error: 'O conteúdo não é um JSON válido.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      importedCount: 0,
      activeItemsCount: 0,
      ignoredUnknownIds: [],
      clampedCount: 0,
      error: 'Estrutura de JSON inválida para importação de progresso.',
    };
  }

  const obj = parsed as Record<string, unknown>;

  if (
    Array.isArray(obj.buildings) &&
    Array.isArray(obj.troops) &&
    !('progress' in obj)
  ) {
    return {
      ok: false,
      importedCount: 0,
      activeItemsCount: 0,
      ignoredUnknownIds: [],
      clampedCount: 0,
      error:
        'Este arquivo parece ser o static_data.json original, e não um arquivo exportado de progresso do jogador.',
    };
  }

  const rawProgress =
    obj.progress &&
    typeof obj.progress === 'object' &&
    !Array.isArray(obj.progress)
      ? obj.progress
      : obj;

  const result = sanitizeProgressMap(rawProgress, catalog);

  if (
    result.importedCount === 0 &&
    typeof obj.hqLevel !== 'number' &&
    Object.keys(rawProgress as object).length > 0
  ) {
    return {
      ok: false,
      importedCount: 0,
      activeItemsCount: 0,
      ignoredUnknownIds: result.ignoredUnknownIds,
      clampedCount: result.clampedCount,
      error:
        'Nenhum ID válido de static_data.json foi encontrado no arquivo importado.',
    };
  }

  const rawHq =
    typeof obj.hqLevel === 'number'
      ? obj.hqLevel
      : (result.extractedHqLevel ?? 1);
  const hqLevel = clampInteger(rawHq, 1, hqMax);
  const armoryCapMode: ArmoryCapMode =
    obj.armoryCapMode === 'current_armory' ? 'current_armory' : 'hq_max_armory';

  const activeUpgrades = sanitizeActiveUpgradesMap(obj.activeUpgrades, catalog);

  return {
    ok: true,
    hqLevel,
    armoryCapMode,
    progress: result.progress,
    activeUpgrades,
    importedCount: result.importedCount,
    activeItemsCount: result.activeItemsCount,
    ignoredUnknownIds: result.ignoredUnknownIds,
    clampedCount: result.clampedCount,
  };
}
