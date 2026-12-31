export type ResourceKey = 'madeira' | 'pedra' | 'ferro' | 'ouro';
export type ConstructionResourceKey = 'madeira' | 'pedra' | 'ferro';
export type TargetTab = 'construcao' | 'arsenal';
export type ComparisonMode = 'base_e_barco' | 'somente_base';
export type AppScreen =
  | 'home'
  | 'calculadora'
  | 'recrutamento'
  | 'tracker'
  | 'coc'
  | 'jornada'
  | 'investimentos';

export interface ResourceInputSet {
  madeira: string;
  pedra: string;
  ferro: string;
  ouro: string;
}

export interface ConstructionCostInputSet {
  madeira: string;
  pedra: string;
  ferro: string;
}

export interface UpgradeTargetInput {
  construcao: string;
  nivel: string;
  custos: ConstructionCostInputSet;
}

export interface ArsenalTargetInput {
  nivelTropa: string;
  custoOuro: string;
}

export interface CalculatorState {
  base: ResourceInputSet;
  barco: ResourceInputSet;
  alvo: UpgradeTargetInput;
  arsenal: ArsenalTargetInput;
}

export interface ResourceCalculationItem {
  chave: ResourceKey;
  rotulo: string;
  base: number;
  barco: number;
  disponivel: number;
  custo: number;
  diferenca: number;
  suficiente: boolean;
  percentualCoberto: number;
}

export interface MissingResourceItem {
  chave: ResourceKey;
  rotulo: string;
  quantidade: number;
}

export interface CalculationResult {
  itens: ResourceCalculationItem[];
  suficiente: boolean;
  faltantes: MissingResourceItem[];
  temCustoDefinido: boolean;
  descricaoAlvo: string;
  aba: TargetTab;
  modoComparacao: ComparisonMode;
}
