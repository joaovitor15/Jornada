export type StaticCategoryKey =
  | 'buildings'
  | 'troops'
  | 'gunboat_abilities'
  | 'mines'
  | 'heroes';

export type StaticResourceKey = 'wood' | 'stone' | 'iron' | 'gold';

export type TrackerSectionKey =
  | 'defense'
  | 'army'
  | 'resource'
  | 'support'
  | 'troops'
  | 'gunboat_abilities'
  | 'heroes'
  | 'all';

export type ArmoryCapMode = 'hq_max_armory' | 'current_armory';

export interface StaticBuildCost {
  wood?: number;
  stone?: number;
  iron?: number;
  gold?: number;
}

export interface StaticUnlockEntry {
  name: string;
  _id: number;
  quantity: number;
}

export interface StaticLevelData {
  level: number;
  build_cost: StaticBuildCost;
  build_time: number;
  required_hq?: number;
  required_armory?: number;
  unlocks?: StaticUnlockEntry[];
}

export interface StaticItemData {
  _id: number;
  id?: number;
  name: string;
  type: string;
  upgrade_building?: number;
  unlock_hq?: number;
  levels: StaticLevelData[];
}

export interface StaticDataFile {
  buildings: StaticItemData[];
  troops: StaticItemData[];
  gunboat_abilities: StaticItemData[];
  mines: StaticItemData[];
  heroes: StaticItemData[];
}

export interface HqUnlockStep {
  hqLevel: number;
  quantity: number;
}

export type TrackerLanguage = 'pt' | 'en';

export interface TrackerTranslationEntry {
  PT?: string;
  EN?: string;
}

export type TrackerTranslationsMap = Record<string, TrackerTranslationEntry>;

export interface TrackerCatalogItem {
  id: number;
  extraId?: number;
  name: string;
  namePt: string;
  nameEn: string;
  type: string;
  typePt: string;
  typeEn: string;
  category: StaticCategoryKey;
  section: Exclude<TrackerSectionKey, 'all'>;
  /** Subtipo exibido em seção própria dentro de uma aba (ex.: Minas dentro de Tropas). */
  subSection?: string;
  subSectionEn?: string;
  upgradeBuildingId?: number;
  upgradeBuildingName?: string;
  upgradeBuildingNamePt?: string;
  upgradeBuildingNameEn?: string;
  levels: StaticLevelData[];
  minLevel: number;
  /** Nível inicial ao desbloquear (0 para construções a construir; minLevel=1 para QG, tropas, canhoneira, minas e heróis). */
  initialLevel: number;
  maxLevel: number;
  costKeys: StaticResourceKey[];
  requirementField: 'required_hq' | 'required_armory' | null;
  unlockHq?: number;
  hqUnlockSteps: HqUnlockStep[];
  totalUnlockedAcrossHq: number;
  /** true apenas para construções (exceto QG) que têm múltiplas cópias desbloqueadas no QG */
  usesMultipleInstances: boolean;
}

export interface TrackerItemProgress {
  /** Nível por unidade/cópia (para itens únicos, apenas 1 elemento). */
  instanceLevels: number[];
  /** Nível-alvo opcional (null = usar o limite máximo permitido pelo QG/Arsenal atual). */
  customTargetLevel: number | null;
}

export type TrackerProgressMap = Record<string, TrackerItemProgress>;

export interface ActiveUpgradeTimer {
  itemId: number;
  instanceIndex: number;
  targetLevel: number;
  startedAt: number;
  endsAt: number;
  totalDurationSeconds: number;
}

export type ActiveUpgradesMap = Record<string, ActiveUpgradeTimer>;

export interface SeparatedResourceTotals {
  wood?: number;
  stone?: number;
  iron?: number;
  gold?: number;
}

export interface InstanceUpgradePlan {
  instanceIndex: number;
  currentLevel: number;
  /** Menor nível selecionável para esta instância (0 para construções não-QG ou item ainda bloqueado no Armory 0; 1 para itens desbloqueados no nível 1). */
  minSelectableLevel: number;
  /** Limite máximo liberado pelo QG atual (para itens do Armory, usa o Armory máximo do QG). */
  maxAllowedLevel: number;
  /** Limite máximo que pode ser melhorado agora com o nível atual do Armory. */
  upgradableMaxLevel: number;
  effectiveTargetLevel: number;
  remainingLevels: StaticLevelData[];
  remainingCount: number;
  /** Quantidade de níveis restantes que exigem subir o Armory atual (exibidos em vermelho). */
  armoryBlockedCount: number;
  /** Nível de Armory exigido pelo próximo upgrade bloqueado, quando atingiu o teto do Armory atual. */
  nextBlockedArmoryRequired: number | null;
  activeUpgrade: ActiveUpgradeTimer | null;
  activeRemainingSeconds: number;
  resourceTotals: SeparatedResourceTotals;
  totalBuildTimeSeconds: number;
}

export interface ItemGroupPlan {
  item: TrackerCatalogItem;
  unlocked: boolean;
  /** true para tropas, minas e habilidades da canhoneira (limitadas pelo Armory atual dentro do teto do QG). */
  usesArmoryCap: boolean;
  unlockHqRequired: number | null;
  unlockArmoryRequired: number | null;
  /** Quantidade de instâncias rastreadas na tabela (para buildings: quantidade desbloqueada no QG; para outros: 1) */
  instanceCount: number;
  /** Quantidade total de minas desbloqueadas pelo QG (informativo, quando categoria === 'mines') */
  unlockedMineQuantity: number | null;
  maxAllowedLevel: number;
  upgradableMaxLevel: number;
  customTargetLevel: number | null;
  effectiveTargetLevel: number;
  instances: InstanceUpgradePlan[];
  totalRemainingUpgrades: number;
  activeUpgradeCount: number;
  activeRemainingSeconds: number;
  armoryBlockedCount: number;
  totalCompletedLevels: number;
  totalTargetLevels: number;
  resourceTotals: SeparatedResourceTotals;
  totalBuildTimeSeconds: number;
  isFullyMaxedForCap: boolean;
}

export interface SectionAggregateTotals {
  groups: ItemGroupPlan[];
  totalRemainingUpgrades: number;
  activeUpgradeCount: number;
  activeRemainingSeconds: number;
  armoryBlockedCount: number;
  totalCompletedLevels: number;
  totalTargetLevels: number;
  resourceTotals: SeparatedResourceTotals;
  totalBuildTimeSeconds: number;
}

export interface TrackerExportPayload {
  format: 'boom-beach-progress-tracker';
  version: 2;
  exportedAt: string;
  sourceFile: 'static_data.json';
  hqLevel: number;
  armoryCapMode: ArmoryCapMode;
  progress: TrackerProgressMap;
  activeUpgrades?: ActiveUpgradesMap;
}

export interface TrackerImportResult {
  ok: boolean;
  hqLevel?: number;
  armoryCapMode?: ArmoryCapMode;
  progress?: TrackerProgressMap;
  activeUpgrades?: ActiveUpgradesMap;
  importedCount: number;
  activeItemsCount: number;
  ignoredUnknownIds: string[];
  clampedCount: number;
  error?: string;
}

export type MaxHqQueueKey = 'buildings' | 'armory' | 'heroes';

export interface MaxHqBucketSummary {
  key: string;
  labelPt: string;
  subtitlePt?: string;
  totalUpgrades: number;
  completedUpgrades: number;
  remainingUpgrades: number;
  activeUpgradesCount: number;
  totalTimeSeconds: number;
  completedTimeSeconds: number;
  remainingTimeSeconds: number;
  timePct: number;
  levelsPct: number;
  resourceTotals: SeparatedResourceTotals;
}

export interface MaxHqProjection {
  maxHqLevel: number;
  overall: MaxHqBucketSummary;
  queues: Record<MaxHqQueueKey, MaxHqBucketSummary>;
  categories: MaxHqBucketSummary[];
}

