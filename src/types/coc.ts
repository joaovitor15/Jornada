export type CocLanguage = 'pt' | 'en';

export type CocVillageKey = 'home' | 'builderBase';

export type CocSectionKey =
  | 'defenses'
  | 'guardians'
  | 'crafted'
  | 'traps'
  | 'army'
  | 'resources'
  | 'troops'
  | 'spells'
  | 'dark_troops'
  | 'sieges'
  | 'squads'
  | 'lab'
  | 'heroes'
  | 'equipment'
  | 'pets'
  | 'walls'
  | 'gear_up'
  | 'supercharge';

export type CocTabKey = CocSectionKey | 'max_hall';

export type CocResourceKey =
  | 'gold'
  | 'elixir'
  | 'dark_elixir'
  | 'builder_gold'
  | 'builder_elixir'
  | 'gems'
  | 'shiny_ore'
  | 'glowy_ore'
  | 'starry_ore';

export type CocCategoryKey =
  | 'buildings'
  | 'traps'
  | 'guardians'
  | 'supercharge'
  | 'crafted'
  | 'walls'
  | 'troops'
  | 'spells'
  | 'heroes'
  | 'pets'
  | 'equipment'
  | 'helpers';

export type CocCostMap = Partial<Record<CocResourceKey, number>>;

export interface CocTranslationEntry {
  PT?: string;
  EN?: string;
}

export type CocTranslationsMap = Record<string, CocTranslationEntry>;

export interface CocUnlockStep {
  hallLevel: number;
  quantity: number;
}

export interface CocLevelEntry {
  level: number;
  cost: CocCostMap;
  timeSeconds: number;
  requiredHall: number;
  requiredLab?: number;
  requiredHeroHall?: number;
  requiredPetHouse?: number;
  requiredBlacksmith?: number;
  unlocks?: Array<{
    id: number;
    nameEn: string;
    quantity: number;
  }>;
}

export interface CocMergeConsumeRule {
  id: number;
  count: number;
  /** Nível mínimo desta construção para que a fusão consuma o edifício base (1 para fusões normais, 17 para Artilharia Águia no CV 17) */
  minLevel: number;
  /** true = exige a cópia com Gear-Up; false = exige cópia normal sem Gear-Up */
  gearedUp?: boolean;
  /** Nível mínimo exigido da construção base (ex.: 21 para Torre Arqueira / Canhão) */
  requiredBaseLevel?: number;
}

export interface CocCatalogItem {
  id: number;
  nameEn: string;
  namePt: string;
  tidName?: string;
  village: CocVillageKey;
  category: CocCategoryKey;
  section: CocSectionKey;
  subSectionPt?: string;
  subSectionEn?: string;
  rawType: string;
  heroOwnerEn?: string;
  rarity?: 'Common' | 'Epic' | 'Legendary';
  levels: CocLevelEntry[];
  minLevel: number;
  /** 0 = precisa construir/desbloquear (construções, armadilhas, ajudantes, supercargas); >= 1 = nível inicial ao liberar (ex.: Bebê Dragão BB começa no Nv 5, Mago Piroelétrico no Nv 17, Helicóptero de Combate no Nv 15). */
  initialLevel: number;
  /** Deslocamento de nível na Base do Construtor 2.0 (static_data lista 1..N, mas no jogo começa em 1 + levelOffset). */
  levelOffset?: number;
  maxLevel: number;
  unlockHall: number;
  hallUnlockSteps: CocUnlockStep[];
  usesMultipleInstances: boolean;
  isWall: boolean;
  /** Requisitos de fusão (ex.: Torre Multiarqueira consome 2 Torres Arqueiras; CV 17 consome 1 Artilharia Águia) */
  mergeConsumes?: CocMergeConsumeRule[];
  /** Para Supercargas: ID da construção base correspondente (espelha quantidade/fusões e exige o nível máximo da instância) */
  parentBuildingId?: number;
  parentRequiredLevel?: number;
  parentLabelPt?: string;
  parentLabelEn?: string;
  /** Edifício limitador no cálculo de bloqueio (Laboratório, Salão dos Heróis, Casa de Animais, Ferreiro) */
  capBuildingId?: number;
  capBuildingLabelPt?: string;
  capBuildingLabelEn?: string;
  /** Fila de melhoria para projeção até CV/CC máximo */
  queueKey: 'builders' | 'lab' | 'heroes' | 'pets' | 'instant';
}

export interface CocActiveUpgrade {
  itemId: number;
  instanceIndex: number;
  targetLevel: number;
  startedAt: number;
  endsAt: number;
  totalDurationSeconds: number;
}

export type CocActiveUpgradesMap = Record<string, CocActiveUpgrade>;

/** Mapa de distribuição de muros: chave = nível do muro ("0", "1", ..., "20"), valor = quantidade de peças */
export type CocWallCountsMap = Record<string, number>;

export interface CocVillageState {
  hallLevel: number;
  /** Chave = String(itemId), valor = array de níveis por instância */
  levels: Record<string, number[]>;
  /** Quantidade de muros por nível */
  walls: CocWallCountsMap;
  /** Timers de melhorias ativas */
  activeUpgrades: CocActiveUpgradesMap;
}

export type CocBoostPercent = 0 | 10 | 15 | 20;

export interface CocGoldPassBoosts {
  builderBoostPct: CocBoostPercent;
  researchBoostPct: CocBoostPercent;
}

export type CocGearUpKey = 'cannon' | 'archer_tower' | 'mortar';

export interface CocTrackerState {
  playerTag: string;
  language: CocLanguage;
  activeVillage: CocVillageKey;
  hideMaxed: boolean;
  builderCountHome: number;
  builderCountBB: number;
  boosts: CocGoldPassBoosts;
  home: CocVillageState;
  builderBase: CocVillageState;
  gearUps?: Partial<Record<CocGearUpKey, boolean>>;
  /** Índice 0-based da cópia exata na Vila Principal que possui Gear-Up (detectado do JSON). */
  gearUpInstances?: Partial<Record<CocGearUpKey, number>>;
  lastImportedAt?: string | null;
}

export interface CocInstancePlan {
  instanceIndex: number;
  currentLevel: number;
  minSelectableLevel: number;
  maxAllowedLevel: number;
  upgradableMaxLevel: number;
  remainingLevels: CocLevelEntry[];
  remainingCount: number;
  capBlockedCount: number;
  nextBlockedCapRequired: number | null;
  activeUpgrade: CocActiveUpgrade | null;
  activeRemainingSeconds: number;
  resourceTotals: CocCostMap;
  totalBuildTimeSeconds: number;
}

export interface CocItemGroupPlan {
  item: CocCatalogItem;
  unlocked: boolean;
  unlockHallRequired: number;
  instanceCount: number;
  maxAllowedLevel: number;
  upgradableMaxLevel: number;
  instances: CocInstancePlan[];
  totalRemainingUpgrades: number;
  activeUpgradeCount: number;
  activeRemainingSeconds: number;
  capBlockedCount: number;
  totalCompletedLevels: number;
  totalTargetLevels: number;
  resourceTotals: CocCostMap;
  totalBuildTimeSeconds: number;
  isFullyMaxedForCap: boolean;
}

export interface CocSectionTotals {
  groups: CocItemGroupPlan[];
  totalRemainingUpgrades: number;
  activeUpgradeCount: number;
  activeRemainingSeconds: number;
  capBlockedCount: number;
  totalCompletedLevels: number;
  totalTargetLevels: number;
  resourceTotals: CocCostMap;
  totalBuildTimeSeconds: number;
}

export type CocProgressBarKey =
  | 'structures'
  | 'defenses'
  | 'army'
  | 'resources'
  | 'walls'
  | 'lab'
  | 'heroes'
  | 'equipment'
  | 'pets'
  | 'supercharge'
  | 'crafted';

export interface CocSectionProgressItem {
  key: CocProgressBarKey;
  labelPt: string;
  labelEn: string;
  unlockedCount: number;
  completedLevels: number;
  targetLevels: number;
  pct: number;
  isCostBased?: boolean;
  isDecimalPct?: boolean;
  completedCost?: number;
  targetCost?: number;
  remainingUpgrades?: number;
  remainingTimeSeconds?: number;
  resourceTotals?: CocCostMap;
  /** Quando key === 'structures', contém as barras separadas (Defesas, Exército, Recursos) para exibir no popup */
  children?: CocSectionProgressItem[];
}

export interface CocMaxProjectionBucket {
  key: string;
  labelPt: string;
  labelEn: string;
  subtitlePt?: string;
  subtitleEn?: string;
  totalUpgrades: number;
  completedUpgrades: number;
  remainingUpgrades: number;
  activeUpgradesCount: number;
  totalTimeSeconds: number;
  completedTimeSeconds: number;
  remainingTimeSeconds: number;
  timePct: number;
  levelsPct: number;
  /** Quando definido (ex.: Muros), o progresso percentual usa custo acumulado em vez de contagem de níveis */
  costPct?: number;
  completedCost?: number;
  totalCost?: number;
  resourceTotals: CocCostMap;
}

export interface CocMaxProjection {
  maxHallLevel: number;
  overall: CocMaxProjectionBucket;
  queues: Record<'builders' | 'lab' | 'heroes' | 'pets', CocMaxProjectionBucket>;
  categories: CocMaxProjectionBucket[];
}

export interface CocImportResult {
  ok: boolean;
  source: 'supercell-game-export' | 'tracker-backup';
  state?: CocTrackerState;
  playerTag?: string;
  homeHallLevel?: number;
  bbHallLevel?: number;
  importedHomeItems: number;
  importedBbItems: number;
  importedTimers: number;
  error?: string;
}
