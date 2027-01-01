import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import type { StaticDataFile, TrackerTranslationsMap } from '../types/tracker';
import {
  STATIC_CATEGORIES,
  TRACKER_SECTIONS,
  buildTrackerCatalog,
  getTrackerItemName,
  getTrackerResourceLabel,
  getTrackerSectionColumnHeader,
  getTrackerSectionLabel,
  getTrackerSubSectionLabel,
  getTrackerUnlockName,
} from './trackerData';

const rootDir = process.cwd();
const staticData = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, 'public/assets/aistudio/static_data_atualizado_1019b966.json'),
    'utf8',
  ),
) as StaticDataFile;

const translations = JSON.parse(
  fs.readFileSync(
    path.join(rootDir, 'public/assets/bb/translations_pt_en.json'),
    'utf8',
  ),
) as TrackerTranslationsMap;

const tenentes = JSON.parse(
  fs.readFileSync(path.join(rootDir, 'src/data/tenentes.json'), 'utf8'),
) as {
  normais: Array<{ tropa: string; tropaOriginal: string }>;
  elite: Array<{ tropa: string; tropaOriginal: string }>;
};

test('every Boom Beach item has non-empty PT and EN translations matching source name', () => {
  const allItems = [
    ...staticData.buildings,
    ...staticData.troops,
    ...staticData.gunboat_abilities,
    ...staticData.mines,
    ...staticData.heroes,
  ];
  assert.equal(allItems.length, 59);

  for (const item of allItems) {
    const key = `BB_ITEM_${item._id}`;
    const entry = translations[key];
    assert.ok(entry, `Missing translation entry for ${key} (${item.name})`);
    assert.ok(entry.PT && entry.PT.trim().length > 0, `Empty PT for ${key}`);
    assert.ok(entry.EN && entry.EN.trim().length > 0, `Empty EN for ${key}`);
    assert.equal(
      entry.EN,
      item.name,
      `EN name mismatch for ${key}: expected "${item.name}", got "${entry.EN}"`,
    );
  }
});

test('all categories, sections, column headers, types, and resources exist in translations file', () => {
  for (const cat of STATIC_CATEGORIES) {
    const entry = translations[`BB_CAT_${cat.key.toUpperCase()}`];
    assert.ok(entry?.PT && entry?.EN, `Missing category translation for ${cat.key}`);
  }
  for (const sec of TRACKER_SECTIONS) {
    const secEntry = translations[`BB_SEC_${sec.key.toUpperCase()}`];
    const colEntry = translations[`BB_SEC_COL_${sec.key.toUpperCase()}`];
    assert.ok(secEntry?.PT && secEntry?.EN, `Missing section translation for ${sec.key}`);
    assert.ok(colEntry?.PT && colEntry?.EN, `Missing column header translation for ${sec.key}`);
  }
  for (const rk of ['WOOD', 'STONE', 'IRON', 'GOLD']) {
    const entry = translations[`BB_RES_${rk}`];
    assert.ok(entry?.PT && entry?.EN, `Missing resource translation for ${rk}`);
  }
  assert.ok(translations.BB_SUB_MINES?.PT && translations.BB_SUB_MINES?.EN);
});

test('Boom Beach troop PT names match existing tenentes.json vocabulary', () => {
  const troopMap = new Map(staticData.troops.map((t) => [t.name, t._id]));
  const allTenentes = [...tenentes.normais, ...tenentes.elite];
  for (const t of allTenentes) {
    const troopId = troopMap.get(t.tropaOriginal);
    assert.ok(troopId, `Unknown troop ${t.tropaOriginal} in tenentes.json`);
    const entry = translations[`BB_ITEM_${troopId}`];
    assert.equal(
      entry?.PT,
      t.tropa,
      `Troop PT mismatch for ${t.tropaOriginal}: expected "${t.tropa}", got "${entry?.PT}"`,
    );
  }
});

test('buildTrackerCatalog and getters switch cleanly between PT and EN with safe fallback', () => {
  const catalog = buildTrackerCatalog(staticData, translations);
  const sniper = catalog.find((item) => item.id === 1000021);
  assert.ok(sniper);
  assert.equal(getTrackerItemName(sniper, 'pt'), 'Torre de Franco-Atirador');
  assert.equal(getTrackerItemName(sniper, 'en'), 'Sniper Tower');

  const mine = catalog.find((item) => item.id === 4000001);
  assert.ok(mine);
  assert.equal(getTrackerSubSectionLabel(mine, 'pt'), 'Minas');
  assert.equal(getTrackerSubSectionLabel(mine, 'en'), 'Mines');
  assert.equal(mine.upgradeBuildingNamePt, 'Arsenal');
  assert.equal(mine.upgradeBuildingNameEn, 'Armory');

  assert.equal(
    getTrackerUnlockName({ _id: 1000024, name: 'Cannon' }, translations, 'pt'),
    'Canhão',
  );
  assert.equal(
    getTrackerUnlockName({ _id: 1000024, name: 'Cannon' }, translations, 'en'),
    'Cannon',
  );

  assert.equal(getTrackerResourceLabel('wood', 'pt'), 'Madeira (wood)');
  assert.equal(getTrackerResourceLabel('wood', 'en'), 'Wood');
  assert.equal(getTrackerSectionLabel('defense', 'pt'), 'Defesas');
  assert.equal(getTrackerSectionLabel('defense', 'en'), 'Defense');
  assert.equal(getTrackerSectionColumnHeader('gunboat_abilities', 'pt'), 'Habilidade');
  assert.equal(getTrackerSectionColumnHeader('gunboat_abilities', 'en'), 'Ability');

  // Safe fallback when translations map is empty
  const fallbackCatalog = buildTrackerCatalog(staticData, {});
  const fallbackSniper = fallbackCatalog.find((item) => item.id === 1000021);
  assert.ok(fallbackSniper);
  assert.equal(getTrackerItemName(fallbackSniper, 'pt'), 'Sniper Tower');
  assert.equal(getTrackerItemName(fallbackSniper, 'en'), 'Sniper Tower');
});
