export type LeaderCategory = 'sargento' | 'tenente';
export type LeaderRarity = 'normal' | 'elite';

export type RarityFilter = 'todos' | LeaderRarity;

export interface LeaderDefinition {
  id: string;
  legacyId?: string;
  nome: string;
  categoria: LeaderCategory;
  raridade: LeaderRarity;
  tropa: string;
  tropaOriginal: string;
}

export interface LeaderRaritySectionDefinition {
  raridade: LeaderRarity;
  titulo: string;
}

export type LeaderCopiesMap = Record<string, number>;
