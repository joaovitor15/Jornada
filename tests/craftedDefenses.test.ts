import test from 'node:test';
import assert from 'node:assert/strict';
import type { CocCatalogItem, CocItemGroupPlan } from '../src/types/coc';
import {
  getCraftedDefenseImageSrc,
  getCraftedModuleShortLabel,
  getCraftedModuleStatKind,
  getCraftedStatIconSrc,
  groupCraftedDefenses,
} from '../src/components/coc/craftedDefenseHelpers';

function makeModulePlan(
  id: number,
  subSectionEn: string,
  subSectionPt: string,
  nameEn: string,
  namePt: string,
  tidName: string,
  currentLevel: number,
  maxAllowedLevel = 10,
  costGold = 1000,
): CocItemGroupPlan {
  const item: CocCatalogItem = {
    id,
    nameEn,
    namePt,
    tidName,
    village: 'home',
    category: 'crafted',
    section: 'crafted',
    subSectionEn,
    subSectionPt,
    rawType: 'CraftedDefenseModule',
    levels: [],
    minLevel: 1,
    initialLevel: 1,
    maxLevel: maxAllowedLevel,
    unlockHall: 17,
    hallUnlockSteps: [{ hallLevel: 17, quantity: 1 }],
    usesMultipleInstances: false,
    isWall: false,
    queueKey: 'builders',
  };
  const remaining = Math.max(0, maxAllowedLevel - currentLevel);
  return {
    item,
    unlocked: true,
    unlockHallRequired: 17,
    instanceCount: 1,
    maxAllowedLevel,
    upgradableMaxLevel: maxAllowedLevel,
    instances: [
      {
        instanceIndex: 0,
        currentLevel,
        minSelectableLevel: 1,
        maxAllowedLevel,
        upgradableMaxLevel: maxAllowedLevel,
        nextBlockedCapRequired: null,
        activeUpgrade: null,
        activeRemainingSeconds: 0,
        remainingLevels: [],
        remainingCount: remaining,
        capBlockedCount: 0,
        resourceTotals: remaining > 0 ? { gold: costGold * remaining } : {},
        totalBuildTimeSeconds: remaining * 3600,
      },
    ],
    totalRemainingUpgrades: remaining,
    activeUpgradeCount: 0,
    activeRemainingSeconds: 0,
    capBlockedCount: 0,
    totalCompletedLevels: currentLevel,
    totalTargetLevels: maxAllowedLevel,
    resourceTotals: remaining > 0 ? { gold: costGold * remaining } : {},
    totalBuildTimeSeconds: remaining * 3600,
    isFullyMaxedForCap: remaining === 0,
  };
}

test('craftedDefenses - extrai rótulos curtos e ícones em PT e EN', () => {
  const hp = makeModulePlan(
    102000042,
    'Rocket Artillery',
    'Artilharia de Foguetes',
    'Rocket Artillery HP',
    'HP da Artilharia de Foguetes',
    'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_HP',
    1,
  );
  const dps = makeModulePlan(
    102000043,
    'Rocket Artillery',
    'Artilharia de Foguetes',
    'Rocket Artillery DPS',
    'DPS da Artilharia de Foguetes',
    'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_ATTACK',
    2,
  );
  const range = makeModulePlan(
    102000044,
    'Rocket Artillery',
    'Artilharia de Foguetes',
    'Rocket Artillery Range',
    'Alcance da Artilharia de Foguetes',
    'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_RANGE',
    1,
  );
  const cooldown = makeModulePlan(
    102000047,
    'Mini-Minion Hive',
    'Colmeia de Minisservos',
    'Mini-Minion Hive Attack Cooldown',
    'Recarga de Ataque da Colmeia de Minisservos',
    'TID_SEASONAL_DEFENSE_MINI_MINION_HIVE_MODULE_COOLDOWN',
    1,
  );
  const goblin = makeModulePlan(
    102000049,
    'Goblin Thrower',
    'Lançador de Goblins',
    'Goblin Thrower Spear Goblin Level',
    'Nível do Goblin Lanceiro do Lançador de Goblins',
    'TID_SEASONAL_DEFENSE_GOBLIN_THROWER_MODULE_GOBLIN_LEVEL',
    1,
  );
  const barrels = makeModulePlan(
    102000050,
    'Goblin Thrower',
    'Lançador de Goblins',
    'Goblin Thrower Barrels',
    'Barris do Lançador de Goblins',
    'TID_SEASONAL_DEFENSE_GOBLIN_THROWER_MODULE_BARRELS',
    1,
  );

  assert.equal(getCraftedModuleShortLabel(hp.item, 'Rocket Artillery', 'en'), 'HP');
  assert.equal(
    getCraftedModuleShortLabel(hp.item, 'Artilharia de Foguetes', 'pt'),
    'HP',
  );
  assert.equal(
    getCraftedModuleShortLabel(dps.item, 'Artilharia de Foguetes', 'pt'),
    'DPS',
  );
  assert.equal(
    getCraftedModuleShortLabel(range.item, 'Artilharia de Foguetes', 'pt'),
    'Alcance',
  );
  assert.equal(
    getCraftedModuleShortLabel(cooldown.item, 'Colmeia de Minisservos', 'pt'),
    'Recarga de Ataque',
  );
  assert.equal(
    getCraftedModuleShortLabel(goblin.item, 'Lançador de Goblins', 'pt'),
    'Nível do Goblin Lanceiro',
  );
  assert.equal(
    getCraftedModuleShortLabel(barrels.item, 'Lançador de Goblins', 'pt'),
    'Barris',
  );

  assert.equal(getCraftedModuleStatKind(hp.item), 'hp');
  assert.equal(getCraftedModuleStatKind(dps.item), 'attack');
  assert.equal(getCraftedModuleStatKind(range.item), 'range');
  assert.equal(getCraftedModuleStatKind(cooldown.item), 'cooldown');
  assert.equal(getCraftedModuleStatKind(goblin.item), 'goblin');
  assert.equal(getCraftedModuleStatKind(barrels.item), 'barrels');
});

test('craftedDefenses - agrupa os 3 módulos por defesa e soma nível total', () => {
  const plans = [
    makeModulePlan(
      102000042,
      'Rocket Artillery',
      'Artilharia de Foguetes',
      'Rocket Artillery HP',
      'HP da Artilharia de Foguetes',
      'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_HP',
      2,
    ),
    makeModulePlan(
      102000043,
      'Rocket Artillery',
      'Artilharia de Foguetes',
      'Rocket Artillery DPS',
      'DPS da Artilharia de Foguetes',
      'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_ATTACK',
      1,
    ),
    makeModulePlan(
      102000044,
      'Rocket Artillery',
      'Artilharia de Foguetes',
      'Rocket Artillery Range',
      'Alcance da Artilharia de Foguetes',
      'TID_SEASONAL_DEFENSE_ROCKET_ARTILLERY_MODULE_RANGE',
      3,
    ),
    makeModulePlan(
      102000045,
      'Mini-Minion Hive',
      'Colmeia de Minisservos',
      'Mini-Minion Hive HP',
      'HP da Colmeia de Minisservos',
      'TID_SEASONAL_DEFENSE_MINI_MINION_HIVE_MODULE_HP',
      1,
    ),
    makeModulePlan(
      102000048,
      'Goblin Thrower',
      'Lançador de Goblins',
      'Goblin Thrower HP',
      'HP do Lançador de Goblins',
      'TID_SEASONAL_DEFENSE_GOBLIN_THROWER_MODULE_HP',
      1,
    ),
  ];

  const grouped = groupCraftedDefenses(plans, 'pt');
  assert.equal(grouped.length, 3);

  assert.equal(grouped[0].defenseName, 'Artilharia de Foguetes');
  assert.equal(grouped[0].defenseKind, 'candle');
  assert.equal(grouped[0].modules.length, 3);
  assert.equal(grouped[0].totalCurrentLevel, 6);
  assert.equal(grouped[0].totalMaxLevel, 30);
  assert.equal(grouped[0].totalRemainingUpgrades, 24);
  assert.equal(grouped[0].resourceTotals.gold, 24000);

  assert.equal(grouped[1].defenseName, 'Colmeia de Minisservos');
  assert.equal(grouped[1].defenseKind, 'hunter');
  assert.equal(grouped[1].modules.length, 1);
  assert.equal(grouped[1].totalCurrentLevel, 1);

  assert.equal(grouped[2].defenseName, 'Lançador de Goblins');
  assert.equal(grouped[2].defenseKind, 'catapult');
  assert.equal(grouped[2].modules.length, 1);
});

test('craftedDefenses - resolve caminhos de imagem para defesas e atributos', () => {
  assert.equal(
    getCraftedDefenseImageSrc('candle'),
    '/assets/aistudio/314_2_ba91ea1f.webp',
  );
  assert.equal(
    getCraftedDefenseImageSrc('hunter'),
    '/assets/aistudio/315_1_555c6f4e.webp',
  );
  assert.equal(
    getCraftedDefenseImageSrc('catapult'),
    '/assets/aistudio/316_1_2ec6df2e.webp',
  );
  assert.equal(getCraftedDefenseImageSrc('default'), null);

  assert.equal(
    getCraftedStatIconSrc('hp'),
    '/assets/aistudio/hp_7896f3f9.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('attack'),
    '/assets/aistudio/damage_fae7ecf3.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('splash'),
    '/assets/aistudio/damage_fae7ecf3.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('range'),
    '/assets/aistudio/attack-range_09ace6d5.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('goblin'),
    '/assets/aistudio/Spear_Goblin_Level_6a41bb17.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('cooldown'),
    '/assets/aistudio/Attack_Cooldown_e_Barrels__acee8828.webp',
  );
  assert.equal(
    getCraftedStatIconSrc('barrels'),
    '/assets/aistudio/Attack_Cooldown_e_Barrels__acee8828.webp',
  );
  assert.equal(getCraftedStatIconSrc('duration'), null);
});
