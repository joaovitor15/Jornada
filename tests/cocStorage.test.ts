import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { CocCatalogItem } from '../src/types/coc';
import {
  COC_BUILDER_HALL_ID,
  COC_HOME_WALL_ID,
  COC_TOWN_HALL_ID,
  getCocSuperchargeItemId,
} from '../src/utils/cocData';
import {
  createDefaultCocState,
  loadSavedCocState,
  parseCocImportJson,
  sanitizeCocBoostPct,
  sanitizeVillageState,
  saveCocState,
} from '../src/utils/cocStorage';

function withMockLocalStorage(fn: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  });
  try {
    fn(store);
  } finally {
    if (descriptor) {
      Object.defineProperty(globalThis, 'localStorage', descriptor);
    } else {
      delete (globalThis as Record<string, unknown>).localStorage;
    }
  }
}

const CANNON_ID = 1000008;
const CANNON_SC_ID = getCocSuperchargeItemId(CANNON_ID);
const BB_BABY_DRAGON_ID = 4000041;

const TEST_CATALOG: CocCatalogItem[] = [
  {
    id: COC_TOWN_HALL_ID,
    nameEn: 'Town Hall',
    namePt: 'Centro da Vila',
    village: 'home',
    category: 'buildings',
    section: 'defenses',
    rawType: 'Building',
    levels: [
      { level: 12, timeSeconds: 1000, cost: { gold: 1000 }, requiredHall: 11 },
    ],
    minLevel: 1,
    initialLevel: 1,
    maxLevel: 17,
    unlockHall: 1,
    hallUnlockSteps: [{ hallLevel: 1, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'builders',
  },
  {
    id: CANNON_ID,
    nameEn: 'Cannon',
    namePt: 'Canhão',
    village: 'home',
    category: 'buildings',
    section: 'defenses',
    rawType: 'Building',
    levels: [
      { level: 1, timeSeconds: 60, cost: { gold: 250 }, requiredHall: 1 },
      { level: 21, timeSeconds: 7200, cost: { gold: 10000 }, requiredHall: 15 },
    ],
    minLevel: 1,
    initialLevel: 0,
    maxLevel: 21,
    unlockHall: 1,
    hallUnlockSteps: [{ hallLevel: 1, quantity: 2 }],
    usesMultipleInstances: true,
    isWall: false,
    queueKey: 'builders',
  },
  {
    id: CANNON_SC_ID,
    nameEn: 'Cannon Supercharge',
    namePt: 'Canhão Supercarga',
    village: 'home',
    category: 'supercharge',
    section: 'defenses',
    rawType: 'Supercharge',
    levels: [
      { level: 1, timeSeconds: 3600, cost: { gold: 5000 }, requiredHall: 16 },
      { level: 2, timeSeconds: 3600, cost: { gold: 5000 }, requiredHall: 16 },
    ],
    minLevel: 1,
    initialLevel: 0,
    maxLevel: 2,
    unlockHall: 16,
    hallUnlockSteps: [{ hallLevel: 16, quantity: 2 }],
    usesMultipleInstances: true,
    isWall: false,
    queueKey: 'builders',
    parentBuildingId: CANNON_ID,
    parentRequiredLevel: 21,
  },
  {
    id: COC_BUILDER_HALL_ID,
    nameEn: 'Builder Hall',
    namePt: 'Casa do Construtor',
    village: 'builderBase',
    category: 'buildings',
    section: 'defenses',
    rawType: 'Building',
    levels: [
      { level: 5, timeSeconds: 3600, cost: { gold: 1000 }, requiredHall: 4 },
    ],
    minLevel: 1,
    initialLevel: 1,
    maxLevel: 10,
    unlockHall: 1,
    hallUnlockSteps: [{ hallLevel: 1, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'builders',
  },
  {
    id: BB_BABY_DRAGON_ID,
    nameEn: 'Baby Dragon',
    namePt: 'Bebê Dragão',
    village: 'builderBase',
    category: 'troops',
    section: 'troops',
    rawType: 'Troop',
    levels: [
      { level: 5, timeSeconds: 0, cost: {}, requiredHall: 4 },
      { level: 10, timeSeconds: 3600, cost: { elixir: 1000 }, requiredHall: 5 },
    ],
    minLevel: 5,
    initialLevel: 5,
    levelOffset: 4,
    maxLevel: 20,
    unlockHall: 4,
    hallUnlockSteps: [{ hallLevel: 4, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'lab',
  },
  {
    id: 1000097,
    nameEn: 'Crafting Station',
    namePt: 'Estação de Criação',
    village: 'home',
    category: 'buildings',
    section: 'defenses',
    rawType: 'Building',
    levels: [{ level: 1, timeSeconds: 0, cost: {}, requiredHall: 12 }],
    minLevel: 0,
    initialLevel: 0,
    maxLevel: 1,
    unlockHall: 12,
    hallUnlockSteps: [{ hallLevel: 12, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'builders',
  },
  {
    id: 102000042,
    nameEn: 'Rocket Artillery HP',
    namePt: 'HP da Artilharia de Foguetes',
    village: 'home',
    category: 'crafted',
    section: 'crafted',
    rawType: 'CraftedDefenseModule',
    levels: [
      { level: 1, timeSeconds: 0, cost: {}, requiredHall: 12 },
      { level: 2, timeSeconds: 21600, cost: { elixir: 3500000 }, requiredHall: 13 },
    ],
    minLevel: 1,
    initialLevel: 1,
    maxLevel: 2,
    unlockHall: 12,
    hallUnlockSteps: [{ hallLevel: 12, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'builders',
  },
];

describe('cocStorage - sanitização e recuperação de dados salvos', () => {
  it('valida percentuais de boost do Passe Dourado', () => {
    assert.equal(sanitizeCocBoostPct(0), 0);
    assert.equal(sanitizeCocBoostPct(10), 10);
    assert.equal(sanitizeCocBoostPct(15), 15);
    assert.equal(sanitizeCocBoostPct(20), 20);
    assert.equal(sanitizeCocBoostPct(25, 10), 10);
    assert.equal(sanitizeCocBoostPct('20'), 0);
  });

  it('sanitiza níveis, muros, timers e hallLevel por vila', () => {
    const empty = sanitizeVillageState(null, 'home', TEST_CATALOG);
    assert.equal(empty.hallLevel, 1);
    assert.deepEqual(empty.levels, {});

    const home = sanitizeVillageState(
      {
        hallLevel: 99,
        levels: {
          [CANNON_ID]: [5, 999, 'bad', -3],
          99999999: [5],
        },
        walls: {
          '5': 10.7,
          '0': 2,
          '30': 5,
          '-1': 4,
          '7': 0,
        },
        activeUpgrades: {
          ok: {
            itemId: CANNON_ID,
            instanceIndex: 0,
            targetLevel: 6,
            startedAt: 1000,
            endsAt: 2000,
            totalDurationSeconds: 100,
          },
          badDuration: {
            itemId: CANNON_ID,
            instanceIndex: 1,
            targetLevel: 6,
            startedAt: 1000,
            endsAt: 2000,
            totalDurationSeconds: 0,
          },
        },
      },
      'home',
      TEST_CATALOG,
    );

    assert.equal(home.hallLevel, 19);
    assert.deepEqual(home.levels[String(CANNON_ID)], [5, 21, 0]);
    assert.equal(home.levels['99999999'], undefined);
    assert.deepEqual(home.walls, { '0': 2, '5': 10 });
    assert.deepEqual(Object.keys(home.activeUpgrades), ['ok']);

    const bb = sanitizeVillageState({ hallLevel: 15 }, 'builderBase', TEST_CATALOG);
    assert.equal(bb.hallLevel, 10);
  });

  it('recupera de JSON corrompido no localStorage e faz round-trip válido', () => {
    withMockLocalStorage((store) => {
      store.set('coc-progress-tracker-state-v1', '{not-valid');
      const fallback = loadSavedCocState(TEST_CATALOG);
      assert.equal(fallback.home.hallLevel, 1);
      assert.equal(fallback.language, 'pt');

      const state = createDefaultCocState();
      state.playerTag = '#TEST123';
      state.language = 'en';
      state.activeVillage = 'builderBase';
      state.home.hallLevel = 14;
      state.boosts = { builderBoostPct: 20, researchBoostPct: 15 };
      saveCocState(state);

      const loaded = loadSavedCocState(TEST_CATALOG);
      assert.equal(loaded.playerTag, '#TEST123');
      assert.equal(loaded.language, 'en');
      assert.equal(loaded.activeVillage, 'builderBase');
      assert.equal(loaded.home.hallLevel, 14);
      assert.deepEqual(loaded.boosts, {
        builderBoostPct: 20,
        researchBoostPct: 15,
      });
    });
  });
});

describe('cocStorage - parseCocImportJson', () => {
  it('rejeita JSON inválido ou sem campos reconhecidos', () => {
    const base = createDefaultCocState();
    const invalidJson = parseCocImportJson('{broken', TEST_CATALOG, base);
    assert.equal(invalidJson.ok, false);

    const unknownObj = parseCocImportJson('{"foo":"bar"}', TEST_CATALOG, base);
    assert.equal(unknownObj.ok, false);
  });

  it('importa backup próprio do app sanitizando campos inválidos', () => {
    const base = createDefaultCocState();
    const payload = JSON.stringify({
      format: 'clash-of-clans-progress-tracker',
      version: 1,
      state: {
        playerTag: '#BACKUP',
        language: 'en',
        activeVillage: 'builderBase',
        builderCountHome: 99,
        boosts: { builderBoostPct: 15, researchBoostPct: 99 },
        home: { hallLevel: 15, levels: { [CANNON_ID]: [18] } },
        builderBase: { hallLevel: 8, levels: {} },
      },
    });

    const result = parseCocImportJson(payload, TEST_CATALOG, base);
    assert.equal(result.ok, true);
    assert.equal(result.source, 'tracker-backup');
    assert.equal(result.state?.playerTag, '#BACKUP');
    assert.equal(result.state?.builderCountHome, 6);
    assert.deepEqual(result.state?.boosts, {
      builderBoostPct: 15,
      researchBoostPct: 0,
    });
    assert.deepEqual(result.state?.home.levels[String(CANNON_ID)], [18]);
  });

  it('importa exportação oficial do Clash of Clans (timers ativos, expirados, supercarga e offset BB)', () => {
    const base = createDefaultCocState();
    const nowSec = Math.floor(Date.now() / 1000);
    const payload = JSON.stringify({
      tag: '#CLASH99',
      timestamp: nowSec - 1000,
      buildings: [
        // CV 11 com timer expirado (1000s atrás + 200s < agora) -> deve avançar para 12
        { data: COC_TOWN_HALL_ID, lvl: 11, timer: 200 },
        // Canhão no máximo (21) com timer de supercarga ativo (5000s - 1000s > 0)
        { data: CANNON_ID, lvl: 21, supercharge: 0, timer: 5000 },
        // Muros
        { data: COC_HOME_WALL_ID, lvl: 12, cnt: 10 },
        // Cabanas do Construtor para contagem
        { data: 1000015, lvl: 1, cnt: 5 },
      ],
      units2: [
        // Nível interno 3 (abaixo de initialLevel 5, com levelOffset 4 -> nível real 7)
        { data: BB_BABY_DRAGON_ID, lvl: 3 },
      ],
    });

    const result = parseCocImportJson(payload, TEST_CATALOG, base);
    assert.equal(result.ok, true);
    assert.equal(result.source, 'supercell-game-export');
    assert.equal(result.playerTag, '#CLASH99');
    assert.equal(result.homeHallLevel, 12);
    assert.equal(result.state?.builderCountHome, 5);
    assert.deepEqual(result.state?.home.walls, { '12': 10 });
    assert.equal(result.importedTimers, 1);
    assert.ok(result.state?.home.activeUpgrades[`${CANNON_SC_ID}:0`]);
    assert.equal(
      result.state?.home.activeUpgrades[`${CANNON_SC_ID}:0`].targetLevel,
      1,
    );
    assert.deepEqual(
      result.state?.builderBase.levels[String(BB_BABY_DRAGON_ID)],
      [7],
    );
  });

  it('importa Estação de Criação (1000097) sem lvl e módulos de Crafted Defenses', () => {
    const base = createDefaultCocState();
    const payload = JSON.stringify({
      tag: '#R0YY9VQRJ',
      buildings: [
        { data: COC_TOWN_HALL_ID, lvl: 15 },
        {
          data: 1000097,
          types: [
            {
              data: 103000014,
              modules: [{ data: 102000042, lvl: 2 }],
            },
          ],
        },
      ],
    });

    const result = parseCocImportJson(payload, TEST_CATALOG, base);
    assert.equal(result.ok, true);
    assert.deepEqual(result.state?.home.levels['1000097'], [1]);
    assert.deepEqual(result.state?.home.levels['102000042'], [2]);
  });
});
