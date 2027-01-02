import type {
  LeaderCategory,
  LeaderDefinition,
  LeaderRarity,
  LeaderRaritySectionDefinition,
} from '../types/leaders';
import tenentesJson from './tenentes.json';

export const MAX_LEADER_COPIES = 5;

export function criarIdLiderEstavel(
  categoria: LeaderCategory,
  raridade: LeaderRarity,
  slug: string,
): string {
  return `${categoria}_${raridade}:${slug}`;
}

interface TenenteJsonEntry {
  slug: string;
  legacyId?: string;
  nome: string;
  tropa: string;
  tropaOriginal: string;
}

interface TenentesJsonSchema {
  normais: TenenteJsonEntry[];
  elite: TenenteJsonEntry[];
}

const TENENTES_DATA = tenentesJson as TenentesJsonSchema;

function definirLider(entrada: {
  slug: string;
  legacyId?: string;
  nome: string;
  categoria: LeaderCategory;
  raridade: LeaderRarity;
  tropa: string;
  tropaOriginal: string;
}): LeaderDefinition {
  return {
    id: criarIdLiderEstavel(entrada.categoria, entrada.raridade, entrada.slug),
    legacyId: entrada.legacyId,
    nome: entrada.nome,
    categoria: entrada.categoria,
    raridade: entrada.raridade,
    tropa: entrada.tropa,
    tropaOriginal: entrada.tropaOriginal,
  };
}

export const LEADER_RARITY_SECTIONS: readonly LeaderRaritySectionDefinition[] =
  [
    {
      raridade: 'normal',
      titulo: 'Normais',
    },
    {
      raridade: 'elite',
      titulo: 'Elite',
    },
  ] as const;

const SARGENTOS_NORMAIS: readonly LeaderDefinition[] = [
  definirLider({
    slug: 'rf-cmd-001',
    legacyId: 'rf-cmd-001',
    nome: 'RF-CMD-001',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Fuzileiro',
    tropaOriginal: 'Rifleman',
  }),
  definirLider({
    slug: 'sgt-antti-pylkas',
    legacyId: 'sgt-antti-pylkas',
    nome: 'Sgt. Antti Pylkäs',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Fuzileiro',
    tropaOriginal: 'Rifleman',
  }),
  definirLider({
    slug: 'sgt-amani-kapata',
    legacyId: 'sgt-amani-kapata',
    nome: 'Sgt. Amani Kapata',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Fuzileiro',
    tropaOriginal: 'Rifleman',
  }),
  definirLider({
    slug: 'hv-cmd-002',
    legacyId: 'hv-cmd-002',
    nome: 'HV-CMD-002',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Peso-Pesado',
    tropaOriginal: 'Heavy',
  }),
  definirLider({
    slug: 'sgt-torstein-bjornsen',
    legacyId: 'sgt-torstein-bjornsen',
    nome: 'Sgt. Torstein Bjørnsen',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Peso-Pesado',
    tropaOriginal: 'Heavy',
  }),
  definirLider({
    slug: 'sgt-boomaroo-bruce',
    legacyId: 'sgt-boomaroo-bruce',
    nome: 'Sgt. Boomaroo Bruce',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Peso-Pesado',
    tropaOriginal: 'Heavy',
  }),
  definirLider({
    slug: 'zk-cmd-003',
    legacyId: 'zk-cmd-003',
    nome: 'ZK-CMD-003',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Zooka',
    tropaOriginal: 'Zooka',
  }),
  definirLider({
    slug: 'sgt-sayo-shinobu',
    legacyId: 'sgt-sayo-shinobu',
    nome: 'Sgt. Sayo Shinobu',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Zooka',
    tropaOriginal: 'Zooka',
  }),
  definirLider({
    slug: 'sgt-amelie-mooka',
    legacyId: 'sgt-amelie-mooka',
    nome: 'Sgt. Amélie Mooka',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Zooka',
    tropaOriginal: 'Zooka',
  }),
  definirLider({
    slug: 'sgt-julia-weights',
    legacyId: 'sgt-julia-weights',
    nome: 'Sgt. Julia Weights',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Zooka',
    tropaOriginal: 'Zooka',
  }),
  definirLider({
    slug: 'sgt-koa',
    legacyId: 'sgt-koa',
    nome: 'Sgt. Koa',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Guerreiro',
    tropaOriginal: 'Warrior',
  }),
  definirLider({
    slug: 'tn-cmd-005',
    legacyId: 'tn-cmd-005',
    nome: 'TN-CMD-005',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Tanque',
    tropaOriginal: 'Tank',
  }),
  definirLider({
    slug: 'ts-26-spawnpoint',
    legacyId: 'ts-26-spawnpoint',
    nome: 'TS-26 Spawnpoint',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Tanque',
    tropaOriginal: 'Tank',
  }),
  definirLider({
    slug: 'sgt-kaimana',
    legacyId: 'sgt-kaimana',
    nome: 'Sgt. Kaimana',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Médico',
    tropaOriginal: 'Medic',
  }),
  definirLider({
    slug: 'gr-cmd-007',
    legacyId: 'gr-cmd-007',
    nome: 'GR-CMD-007',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Granadeiro',
    tropaOriginal: 'Grenadier',
  }),
  definirLider({
    slug: 'sg-63-firecrab',
    legacyId: 'sg-63-firecrab',
    nome: 'SG-63 Firecrab',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Incendiário',
    tropaOriginal: 'Scorcher',
  }),
  definirLider({
    slug: 'sgt-freja-rydgaard',
    legacyId: 'sgt-freja-rydgaard',
    nome: 'Sgt. Freja Rydgaard',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Guarda Laser',
    tropaOriginal: 'Laser Ranger',
  }),
  definirLider({
    slug: 'cr-cmd-010',
    legacyId: 'cr-cmd-010',
    nome: 'CR-CMD-010',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Criogênea',
    tropaOriginal: 'Cryoneer',
  }),
  definirLider({
    slug: 'bm-cmd-011',
    legacyId: 'bm-cmd-011',
    nome: 'BM-CMD-011',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Bombardeiro',
    tropaOriginal: 'Bombardier',
  }),
  definirLider({
    slug: 'sgt-alejandro-guardia',
    legacyId: 'sgt-alejandro-guardia',
    nome: 'Sgt. Alejandro Guardia',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Bombardeiro',
    tropaOriginal: 'Bombardier',
  }),
  definirLider({
    slug: 'sgt-giuseppe-sciagura',
    legacyId: 'sgt-giuseppe-sciagura',
    nome: 'Sgt. Giuseppe Sciagura',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Bombardeiro',
    tropaOriginal: 'Bombardier',
  }),
  definirLider({
    slug: 'mc-cmd-012',
    legacyId: 'mc-cmd-012',
    nome: 'MC-CMD-012',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Meca',
    tropaOriginal: 'Mech',
  }),
  definirLider({
    slug: 'rc-cmd-013',
    legacyId: 'rc-cmd-013',
    nome: 'RC-CMD-013',
    categoria: 'sargento',
    raridade: 'normal',
    tropa: 'Helicóptero Foguete',
    tropaOriginal: 'Rocket Choppa',
  }),
];

const TENENTES_NORMAIS: readonly LeaderDefinition[] = TENENTES_DATA.normais.map(
  (item) =>
    definirLider({
      ...item,
      categoria: 'tenente',
      raridade: 'normal',
    }),
);

const TENENTES_ELITE: readonly LeaderDefinition[] = TENENTES_DATA.elite.map(
  (item) =>
    definirLider({
      ...item,
      categoria: 'tenente',
      raridade: 'elite',
    }),
);

/**
 * Catálogo completo de Líderes de Esquadrão de Boom Beach.
 * Tenentes Normais e Elite são carregados de src/data/tenentes.json;
 * cada registro usa um ID estável incluindo categoria e raridade
 * para impedir qualquer mistura de cópias entre Normais e Elite.
 */
export const LEADERS_CATALOG: readonly LeaderDefinition[] = [
  ...TENENTES_NORMAIS,
  ...SARGENTOS_NORMAIS,
  ...TENENTES_ELITE,
] as const;

export const LEADER_IDS_SET: ReadonlySet<string> = new Set(
  LEADERS_CATALOG.map((lider) => lider.id),
);

/**
 * Mapeamento seguro de IDs antigos (sem prefixo de categoria/raridade) para os IDs canônicos atuais,
 * garantindo que cópias já salvas sejam preservadas sem nunca misturar Normal e Elite.
 */
export const LEGACY_TO_CANONICAL_LEADER_ID: ReadonlyMap<string, string> =
  (() => {
    const ocorrencias = new Map<string, string[]>();

    for (const lider of LEADERS_CATALOG) {
      if (!lider.legacyId) continue;
      const lista = ocorrencias.get(lider.legacyId) ?? [];
      lista.push(lider.id);
      ocorrencias.set(lider.legacyId, lista);
    }

    const unicos = new Map<string, string>();
    for (const [legacyId, ids] of ocorrencias.entries()) {
      if (ids.length === 1) {
        unicos.set(legacyId, ids[0]);
      }
    }
    return unicos;
  })();
