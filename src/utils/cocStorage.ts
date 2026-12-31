import type {
  CocActiveUpgradesMap,
  CocBoostPercent,
  CocCatalogItem,
  CocGearUpKey,
  CocGoldPassBoosts,
  CocImportResult,
  CocLanguage,
  CocTrackerState,
  CocVillageKey,
  CocVillageState,
  CocWallCountsMap,
} from '../types/coc';
import {
  COC_BB_WALL_ID,
  COC_BUILDER_HALL_ID,
  COC_HOME_WALL_ID,
  COC_TOWN_HALL_ID,
  getCocActiveUpgradeKey,
  getCocSuperchargeItemId,
} from './cocData';

const COC_STORAGE_KEY = 'coc-progress-tracker-state-v1';

export function createEmptyVillageState(hallLevel = 1): CocVillageState {
  return {
    hallLevel,
    levels: {},
    walls: {},
    activeUpgrades: {},
  };
}

export function createDefaultCocState(): CocTrackerState {
  return {
    playerTag: '',
    language: 'pt',
    activeVillage: 'home',
    hideMaxed: false,
    builderCountHome: 5,
    builderCountBB: 2,
    boosts: {
      builderBoostPct: 0,
      researchBoostPct: 0,
    },
    home: createEmptyVillageState(1),
    builderBase: createEmptyVillageState(1),
    gearUps: {},
    gearUpInstances: {},
    lastImportedAt: null,
  };
}

export function sanitizeGearUps(
  raw: unknown,
): Partial<Record<CocGearUpKey, boolean>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<CocGearUpKey, boolean>> = {};
  if (obj.cannon === true) out.cannon = true;
  if (obj.archer_tower === true) out.archer_tower = true;
  if (obj.mortar === true) out.mortar = true;
  return out;
}

export function sanitizeGearUpInstances(
  raw: unknown,
): Partial<Record<CocGearUpKey, number>> {
  if (!raw || typeof raw !== 'object') return {};
  const obj = raw as Record<string, unknown>;
  const out: Partial<Record<CocGearUpKey, number>> = {};
  const keys: CocGearUpKey[] = ['cannon', 'archer_tower', 'mortar'];
  for (const key of keys) {
    const val = obj[key];
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      out[key] = Math.trunc(val);
    }
  }
  return out;
}

export function sanitizeCocBoostPct(
  val: unknown,
  fallback: CocBoostPercent = 0,
): CocBoostPercent {
  if (val === 0 || val === 10 || val === 15 || val === 20) return val;
  return fallback;
}

function sanitizeBoosts(
  raw: unknown,
  fallback: CocGoldPassBoosts = { builderBoostPct: 0, researchBoostPct: 0 },
): CocGoldPassBoosts {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const obj = raw as Record<string, unknown>;
  return {
    builderBoostPct: sanitizeCocBoostPct(obj.builderBoostPct, fallback.builderBoostPct),
    researchBoostPct: sanitizeCocBoostPct(obj.researchBoostPct, fallback.researchBoostPct),
  };
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  const n = Math.trunc(val);
  if (n < min) return min;
  if (n > max) return max;
  return n;
}

export function sanitizeVillageState(
  raw: unknown,
  village: CocVillageKey,
  catalog: CocCatalogItem[],
): CocVillageState {
  const maxHall = village === 'home' ? 19 : 10;
  if (!raw || typeof raw !== 'object') {
    return createEmptyVillageState(1);
  }
  const obj = raw as Record<string, unknown>;
  const hallLevel = clampInt(obj.hallLevel, 1, maxHall, 1);

  const itemById = new Map(
    catalog.filter((c) => c.village === village).map((c) => [c.id, c]),
  );

  const levels: Record<string, number[]> = {};
  if (obj.levels && typeof obj.levels === 'object') {
    for (const [k, arr] of Object.entries(obj.levels as Record<string, unknown>)) {
      const id = Number(k);
      const item = itemById.get(id);
      if (!item || !Array.isArray(arr)) continue;
      levels[k] = arr
        .filter((v): v is number => typeof v === 'number' && Number.isFinite(v))
        .map((v) => clampInt(v, item.initialLevel, item.maxLevel, item.initialLevel));
    }
  }

  const walls: CocWallCountsMap = {};
  if (obj.walls && typeof obj.walls === 'object') {
    for (const [k, qty] of Object.entries(obj.walls as Record<string, unknown>)) {
      const lv = Number(k);
      if (!Number.isInteger(lv) || lv < 0 || lv > 25) continue;
      if (typeof qty === 'number' && Number.isFinite(qty) && qty > 0) {
        walls[String(lv)] = Math.trunc(qty);
      }
    }
  }

  const activeUpgrades: CocActiveUpgradesMap = {};
  if (obj.activeUpgrades && typeof obj.activeUpgrades === 'object') {
    for (const [k, rawTimer] of Object.entries(
      obj.activeUpgrades as Record<string, unknown>,
    )) {
      if (!rawTimer || typeof rawTimer !== 'object') continue;
      const t = rawTimer as Record<string, unknown>;
      if (
        typeof t.itemId === 'number' &&
        typeof t.instanceIndex === 'number' &&
        typeof t.targetLevel === 'number' &&
        typeof t.startedAt === 'number' &&
        typeof t.endsAt === 'number' &&
        typeof t.totalDurationSeconds === 'number' &&
        t.totalDurationSeconds > 0
      ) {
        activeUpgrades[k] = {
          itemId: t.itemId,
          instanceIndex: Math.max(0, Math.trunc(t.instanceIndex)),
          targetLevel: Math.max(1, Math.trunc(t.targetLevel)),
          startedAt: t.startedAt,
          endsAt: t.endsAt,
          totalDurationSeconds: Math.max(1, Math.trunc(t.totalDurationSeconds)),
        };
      }
    }
  }

  return { hallLevel, levels, walls, activeUpgrades };
}

export function loadSavedCocState(catalog: CocCatalogItem[]): CocTrackerState {
  try {
    const rawStr = localStorage.getItem(COC_STORAGE_KEY);
    if (!rawStr) return createDefaultCocState();
    const parsed = JSON.parse(rawStr) as Record<string, unknown>;
    const language: CocLanguage = parsed.language === 'en' ? 'en' : 'pt';
    const activeVillage: CocVillageKey =
      parsed.activeVillage === 'builderBase' ? 'builderBase' : 'home';

    return {
      playerTag: typeof parsed.playerTag === 'string' ? parsed.playerTag : '',
      language,
      activeVillage,
      hideMaxed: Boolean(parsed.hideMaxed),
      builderCountHome: clampInt(parsed.builderCountHome, 1, 6, 5),
      builderCountBB: clampInt(parsed.builderCountBB, 1, 3, 2),
      boosts: sanitizeBoosts(parsed.boosts),
      home: sanitizeVillageState(parsed.home, 'home', catalog),
      builderBase: sanitizeVillageState(parsed.builderBase, 'builderBase', catalog),
      gearUps: sanitizeGearUps(parsed.gearUps),
      gearUpInstances: sanitizeGearUpInstances(parsed.gearUpInstances),
      lastImportedAt:
        typeof parsed.lastImportedAt === 'string' ? parsed.lastImportedAt : null,
    };
  } catch {
    return createDefaultCocState();
  }
}

export function saveCocState(state: CocTrackerState): void {
  try {
    localStorage.setItem(COC_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora falha de cota do localStorage
  }
}

export function downloadCocBackupJson(state: CocTrackerState): void {
  const payload = {
    format: 'clash-of-clans-progress-tracker',
    version: 1,
    exportedAt: new Date().toISOString(),
    state,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  const tagSlug = state.playerTag
    ? state.playerTag.replace(/[^a-zA-Z0-9]/g, '').toLowerCase()
    : `cv${state.home.hallLevel}`;
  a.href = url;
  a.download = `clash-of-clans-${tagSlug}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

interface SupercellExportModuleEntry {
  data?: number;
  lvl?: number;
  timer?: number;
}

interface SupercellExportCraftedTypeEntry {
  data?: number;
  modules?: SupercellExportModuleEntry[];
}

interface SupercellExportEntry {
  data?: number;
  lvl?: number;
  cnt?: number;
  timer?: number;
  gear_up?: number;
  supercharge?: number;
  helper_cooldown?: number;
  types?: SupercellExportCraftedTypeEntry[];
}

/**
 * Importa tanto o JSON oficial de "Exportar dados" de dentro do Clash of Clans
 * (Configurações → Mais configurações → Exportar dados) quanto o backup JSON deste app.
 */
export function parseCocImportJson(
  rawText: string,
  catalog: CocCatalogItem[],
  currentState: CocTrackerState,
): CocImportResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText.trim());
  } catch {
    return {
      ok: false,
      source: 'supercell-game-export',
      importedHomeItems: 0,
      importedBbItems: 0,
      importedTimers: 0,
      error: 'JSON inválido. Copie o texto completo da exportação do jogo ou do backup.',
    };
  }

  if (!parsed || typeof parsed !== 'object') {
    return {
      ok: false,
      source: 'supercell-game-export',
      importedHomeItems: 0,
      importedBbItems: 0,
      importedTimers: 0,
      error: 'Formato de arquivo não reconhecido.',
    };
  }

  const obj = parsed as Record<string, unknown>;

  // Caso 1: Backup exportado pelo próprio app
  if (obj.format === 'clash-of-clans-progress-tracker' && obj.state && typeof obj.state === 'object') {
    const rawState = obj.state as Record<string, unknown>;
    const nextState: CocTrackerState = {
      playerTag: typeof rawState.playerTag === 'string' ? rawState.playerTag : currentState.playerTag,
      language: rawState.language === 'en' ? 'en' : rawState.language === 'pt' ? 'pt' : currentState.language,
      activeVillage:
        rawState.activeVillage === 'builderBase' ? 'builderBase' : 'home',
      hideMaxed: Boolean(rawState.hideMaxed),
      builderCountHome: clampInt(rawState.builderCountHome, 1, 6, currentState.builderCountHome),
      builderCountBB: clampInt(rawState.builderCountBB, 1, 3, currentState.builderCountBB),
      boosts: sanitizeBoosts(rawState.boosts, currentState.boosts),
      home: sanitizeVillageState(rawState.home, 'home', catalog),
      builderBase: sanitizeVillageState(rawState.builderBase, 'builderBase', catalog),
      gearUps: sanitizeGearUps(rawState.gearUps),
      gearUpInstances: sanitizeGearUpInstances(rawState.gearUpInstances),
      lastImportedAt: new Date().toISOString(),
    };
    return {
      ok: true,
      source: 'tracker-backup',
      state: nextState,
      playerTag: nextState.playerTag,
      homeHallLevel: nextState.home.hallLevel,
      bbHallLevel: nextState.builderBase.hallLevel,
      importedHomeItems: Object.keys(nextState.home.levels).length,
      importedBbItems: Object.keys(nextState.builderBase.levels).length,
      importedTimers:
        Object.keys(nextState.home.activeUpgrades).length +
        Object.keys(nextState.builderBase.activeUpgrades).length,
    };
  }

  // Caso 2: JSON oficial de Exportação de Dados do Clash of Clans
  const hasHomeArrays =
    Array.isArray(obj.buildings) ||
    Array.isArray(obj.units) ||
    Array.isArray(obj.heroes);
  const hasBbArrays =
    Array.isArray(obj.buildings2) ||
    Array.isArray(obj.units2) ||
    Array.isArray(obj.heroes2);

  if (!hasHomeArrays && !hasBbArrays) {
    return {
      ok: false,
      source: 'supercell-game-export',
      importedHomeItems: 0,
      importedBbItems: 0,
      importedTimers: 0,
      error:
        'Não encontrei os campos da exportação oficial do Clash of Clans (buildings, units, heroes, buildings2...).',
    };
  }

  const nowMs = Date.now();
  const exportTimestampSec =
    typeof obj.timestamp === 'number' && Number.isFinite(obj.timestamp)
      ? obj.timestamp
      : Math.floor(nowMs / 1000);
  const exportBaseMs = exportTimestampSec * 1000;

  const homeCatalogById = new Map(
    catalog.filter((c) => c.village === 'home').map((c) => [c.id, c]),
  );
  const bbCatalogById = new Map(
    catalog.filter((c) => c.village === 'builderBase').map((c) => [c.id, c]),
  );

  const nextHome = createEmptyVillageState(1);
  const nextBb = createEmptyVillageState(1);
  const detectedGearUps: Partial<Record<CocGearUpKey, boolean>> = {};
  const detectedGearUpInstances: Partial<Record<CocGearUpKey, number>> = {};
  let importedTimers = 0;
  let detectedBuildersHome = 0;

  const processVillageArrays = (
    arrays: Array<unknown>,
    catalogById: Map<number, CocCatalogItem>,
    target: CocVillageState,
    hallId: number,
    wallId: number,
    isHome: boolean,
  ) => {
    // Agrupa instâncias por itemId preservando timers individuais, supercarga e flag gear_up
    const instancesByItem = new Map<
      number,
      Array<{ lvl: number; scLvl?: number; remainingSec?: number; gearUp?: boolean }>
    >();

    for (const arr of arrays) {
      if (!Array.isArray(arr)) continue;
      for (const rawEntry of arr) {
        if (!rawEntry || typeof rawEntry !== 'object') continue;
        const entry = rawEntry as SupercellExportEntry;

        // Defesas Criadas (módulos aninhados dentro da Estação de Criação em entry.types)
        if (isHome && Array.isArray(entry.types)) {
          if (typeof entry.data === 'number' && typeof entry.lvl !== 'number') {
            const stationId = Math.trunc(entry.data);
            if (catalogById.has(stationId) && !instancesByItem.has(stationId)) {
              instancesByItem.set(stationId, [{ lvl: 1 }]);
            }
          }
          for (const craftedType of entry.types) {
            if (!craftedType || !Array.isArray(craftedType.modules)) continue;
            for (const mod of craftedType.modules) {
              if (
                !mod ||
                typeof mod.data !== 'number' ||
                typeof mod.lvl !== 'number'
              ) {
                continue;
              }
              const modId = Math.trunc(mod.data);
              if (!catalogById.has(modId)) continue;
              const modLvl = Math.max(0, Math.trunc(mod.lvl));
              const modTimer =
                typeof mod.timer === 'number' &&
                Number.isFinite(mod.timer) &&
                mod.timer > 0
                  ? Math.trunc(mod.timer)
                  : undefined;
              const modList = instancesByItem.get(modId) ?? [];
              modList.push({ lvl: modLvl, remainingSec: modTimer });
              instancesByItem.set(modId, modList);
            }
          }
        }

        if (typeof entry.data !== 'number' || typeof entry.lvl !== 'number') {
          continue;
        }
        const id = Math.trunc(entry.data);
        const lvl = Math.max(0, Math.trunc(entry.lvl));
        const cnt =
          typeof entry.cnt === 'number' && Number.isFinite(entry.cnt) && entry.cnt > 0
            ? Math.trunc(entry.cnt)
            : 1;
        const rawTimerSec =
          typeof entry.timer === 'number' && Number.isFinite(entry.timer) && entry.timer > 0
            ? Math.trunc(entry.timer)
            : undefined;
        const scLvl =
          typeof entry.supercharge === 'number' &&
          Number.isFinite(entry.supercharge) &&
          entry.supercharge > 0
            ? Math.trunc(entry.supercharge)
            : 0;

        if (isHome && (id === 1000015 || id === 1000064)) {
          detectedBuildersHome += cnt;
        }
        if (isHome && entry.gear_up === 1) {
          if (id === 1000008) detectedGearUps.cannon = true;
          else if (id === 1000009) detectedGearUps.archer_tower = true;
          else if (id === 1000013) detectedGearUps.mortar = true;
        }
        // A Torre Multifunção (1000079) só existe após fundir o Canhão e a Torre Arqueira com Gear-Up.
        if (isHome && id === 1000079 && lvl >= 1) {
          detectedGearUps.cannon = true;
          detectedGearUps.archer_tower = true;
        }

        // Centro da Vila / Casa do Construtor
        if (id === hallId) {
          const item = catalogById.get(hallId);
          const maxHall = item?.maxLevel ?? (isHome ? 19 : 10);
          target.hallLevel = clampInt(lvl, 1, maxHall, 1);
          if (rawTimerSec && item && target.hallLevel < maxHall) {
            const endsAt = exportBaseMs + rawTimerSec * 1000;
            const targetLv = target.hallLevel + 1;
            const lvMeta = item.levels.find((l) => l.level === targetLv);
            const fullDur = Math.max(rawTimerSec, lvMeta?.timeSeconds ?? rawTimerSec);
            if (endsAt > nowMs) {
              target.activeUpgrades[getCocActiveUpgradeKey(hallId, 0)] = {
                itemId: hallId,
                instanceIndex: 0,
                targetLevel: targetLv,
                startedAt: endsAt - fullDur * 1000,
                endsAt,
                totalDurationSeconds: fullDur,
              };
              importedTimers++;
            } else {
              // O upgrade já terminou desde a exportação!
              target.hallLevel = targetLv;
            }
          }
          continue;
        }

        // Muros (armazenados por nível -> quantidade)
        if (id === wallId) {
          const prev = target.walls[String(lvl)] ?? 0;
          target.walls[String(lvl)] = prev + cnt;
          continue;
        }

        if (!catalogById.has(id)) continue;

        const list = instancesByItem.get(id) ?? [];
        for (let i = 0; i < cnt; i++) {
          list.push({
            lvl,
            scLvl,
            remainingSec: i === 0 ? rawTimerSec : undefined,
            gearUp: isHome && i === 0 && entry.gear_up === 1,
          });
        }
        instancesByItem.set(id, list);
      }
    }

    // Detecta se a exportação JSON da Base do Construtor traz níveis internos (1..N)
    // ou níveis exibidos no jogo (ex.: Bebê Dragão 5..20, Mago Piroelétrico 17..20, Helicóptero 15..35).
    let usesInternalBbLevels = false;
    if (!isHome) {
      let anyAboveInternalMax = false;
      let anyBelowInitial = false;
      for (const [id, list] of instancesByItem) {
        const item = catalogById.get(id);
        const offset = item?.levelOffset ?? 0;
        if (!item || offset <= 0) continue;
        const internalMax = item.maxLevel - offset;
        for (const inst of list) {
          if (inst.lvl > internalMax) anyAboveInternalMax = true;
          if (inst.lvl > 0 && inst.lvl < item.initialLevel) anyBelowInitial = true;
        }
      }
      usesInternalBbLevels = !anyAboveInternalMax && anyBelowInitial;
    }

    for (const [id, list] of instancesByItem) {
      const item = catalogById.get(id);
      if (!item) continue;

      const scId = isHome ? getCocSuperchargeItemId(id) : -1;
      const scItem = isHome ? catalogById.get(scId) : undefined;
      const offset = item.levelOffset ?? 0;

      // Ordena do maior nível (e maior supercarga / cópia com Gear-Up em empate) para o menor
      list.sort(
        (a, b) =>
          b.lvl - a.lvl ||
          (b.scLvl ?? 0) - (a.scLvl ?? 0) ||
          (b.gearUp ? 1 : 0) - (a.gearUp ? 1 : 0),
      );

      const resolvedLevels: number[] = [];
      const resolvedScLevels: number[] = [];

      list.forEach((inst, idx) => {
        if (isHome && inst.gearUp) {
          if (id === 1000008) detectedGearUpInstances.cannon = idx;
          else if (id === 1000009) detectedGearUpInstances.archer_tower = idx;
          else if (id === 1000013) detectedGearUpInstances.mortar = idx;
        }
        const adjustedLvl =
          usesInternalBbLevels && offset > 0 && inst.lvl > 0
            ? inst.lvl + offset
            : inst.lvl;
        let clampedLv = clampInt(
          adjustedLvl,
          item.initialLevel,
          item.maxLevel,
          item.initialLevel,
        );
        let clampedScLv = scItem
          ? clampInt(inst.scLvl ?? 0, 0, scItem.maxLevel, 0)
          : 0;

        if (inst.remainingSec) {
          if (clampedLv < item.maxLevel) {
            // Timer de melhoria normal da construção/item
            const endsAt = exportBaseMs + inst.remainingSec * 1000;
            const targetLv = clampedLv + 1;
            const lvMeta = item.levels.find((l) => l.level === targetLv);
            const fullDur = Math.max(inst.remainingSec, lvMeta?.timeSeconds ?? inst.remainingSec);
            if (endsAt > nowMs) {
              target.activeUpgrades[getCocActiveUpgradeKey(id, idx)] = {
                itemId: id,
                instanceIndex: idx,
                targetLevel: targetLv,
                startedAt: endsAt - fullDur * 1000,
                endsAt,
                totalDurationSeconds: fullDur,
              };
              importedTimers++;
            } else {
              clampedLv = targetLv;
            }
          } else if (
            scItem &&
            clampedLv >= (scItem.parentRequiredLevel ?? item.maxLevel) &&
            clampedScLv < scItem.maxLevel
          ) {
            // Timer de Supercarga (construção já está no nível máximo exigido)
            const endsAt = exportBaseMs + inst.remainingSec * 1000;
            const targetScLv = clampedScLv + 1;
            const scMeta = scItem.levels.find((l) => l.level === targetScLv);
            const fullDur = Math.max(inst.remainingSec, scMeta?.timeSeconds ?? inst.remainingSec);
            if (endsAt > nowMs) {
              target.activeUpgrades[getCocActiveUpgradeKey(scId, idx)] = {
                itemId: scId,
                instanceIndex: idx,
                targetLevel: targetScLv,
                startedAt: endsAt - fullDur * 1000,
                endsAt,
                totalDurationSeconds: fullDur,
              };
              importedTimers++;
            } else {
              clampedScLv = targetScLv;
            }
          }
        }

        resolvedLevels.push(clampedLv);
        if (scItem) {
          resolvedScLevels.push(clampedScLv);
        }
      });

      target.levels[String(id)] = resolvedLevels;
      if (scItem && resolvedScLevels.some((v) => v > 0)) {
        target.levels[String(scId)] = resolvedScLevels;
      }
    }
  };

  if (hasHomeArrays) {
    processVillageArrays(
      [
        obj.buildings,
        obj.traps,
        obj.units,
        obj.siege_machines,
        obj.spells,
        obj.heroes,
        obj.pets,
        obj.equipment,
        obj.guardians,
        obj.helpers,
      ],
      homeCatalogById,
      nextHome,
      COC_TOWN_HALL_ID,
      COC_HOME_WALL_ID,
      true,
    );
  }

  if (hasBbArrays) {
    processVillageArrays(
      [obj.buildings2, obj.traps2, obj.units2, obj.heroes2],
      bbCatalogById,
      nextBb,
      COC_BUILDER_HALL_ID,
      COC_BB_WALL_ID,
      false,
    );
  }

  const playerTag =
    typeof obj.tag === 'string' && obj.tag.trim()
      ? obj.tag.trim()
      : currentState.playerTag;

  const nextState: CocTrackerState = {
    ...currentState,
    playerTag,
    builderCountHome:
      detectedBuildersHome > 0
        ? clampInt(detectedBuildersHome, 1, 6, currentState.builderCountHome)
        : currentState.builderCountHome,
    home: hasHomeArrays ? nextHome : currentState.home,
    builderBase: hasBbArrays ? nextBb : currentState.builderBase,
    gearUps: hasHomeArrays ? detectedGearUps : (currentState.gearUps ?? {}),
    gearUpInstances: hasHomeArrays
      ? detectedGearUpInstances
      : (currentState.gearUpInstances ?? {}),
    lastImportedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    source: 'supercell-game-export',
    state: nextState,
    playerTag,
    homeHallLevel: nextState.home.hallLevel,
    bbHallLevel: nextState.builderBase.hallLevel,
    importedHomeItems: Object.keys(nextState.home.levels).length,
    importedBbItems: Object.keys(nextState.builderBase.levels).length,
    importedTimers,
  };
}
