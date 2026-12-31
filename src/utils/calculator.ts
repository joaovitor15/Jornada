import type {
  CalculationResult,
  CalculatorState,
  ComparisonMode,
  ConstructionResourceKey,
  MissingResourceItem,
  ResourceCalculationItem,
  ResourceKey,
  TargetTab,
} from '../types/resources';

export const BASE_RESOURCES: readonly ConstructionResourceKey[] = [
  'madeira',
  'pedra',
  'ferro',
] as const;

export const RESOURCE_ORDER: readonly ResourceKey[] = [
  'ouro',
  'madeira',
  'pedra',
  'ferro',
] as const;

export const RESOURCE_LABELS: Record<ResourceKey, string> = {
  ouro: 'Ouro',
  madeira: 'Madeira',
  pedra: 'Pedra',
  ferro: 'Ferro',
};

const MAX_SAFE_RESOURCE_DIGITS = 12;

const brNumberFormatter = new Intl.NumberFormat('pt-BR', {
  maximumFractionDigits: 0,
});

/**
 * Formata um número inteiro no padrão brasileiro (ex: 1.520.000).
 */
export function formatarNumeroBR(valor: number): string {
  if (!Number.isFinite(valor)) {
    return '0';
  }
  return brNumberFormatter.format(Math.trunc(valor));
}

/**
 * Remove caracteres não numéricos (impedindo negativos e decimais)
 * e normaliza zeros à esquerda. Campo vazio retorna "".
 */
export function sanitizarEntradaNumerica(
  valorBruto: string,
  maxDigitos: number = MAX_SAFE_RESOURCE_DIGITS,
): string {
  const apenasDigitos = valorBruto.replace(/\D/g, '').slice(0, maxDigitos);
  if (apenasDigitos === '') {
    return '';
  }
  const semZerosEsquerda = apenasDigitos.replace(/^0+(?=\d)/, '');
  return semZerosEsquerda;
}

/**
 * Formata uma string contendo apenas dígitos com separador de milhar BR para exibição em inputs.
 */
export function formatarEntradaNumerica(digitos: string): string {
  if (digitos === '') {
    return '';
  }
  const numero = parseEntradaNumerica(digitos);
  return formatarNumeroBR(numero);
}

/**
 * Converte uma string de entrada para inteiro não-negativo. Campos vazios contam como 0.
 */
export function parseEntradaNumerica(valor: string): number {
  const limpo = sanitizarEntradaNumerica(valor);
  if (limpo === '') {
    return 0;
  }
  const parsed = Number.parseInt(limpo, 10);
  return Number.isNaN(parsed) || parsed < 0 ? 0 : parsed;
}

/**
 * Monta a descrição legível do alvo da aba Construção (ex: "Quartel-General nível 20").
 */
export function formatarDescricaoAlvo(construcao: string, nivel: string): string {
  const nomeLimpo = construcao.trim();
  const nivelLimpo = sanitizarEntradaNumerica(nivel, 4);

  if (nomeLimpo && nivelLimpo) {
    return `${nomeLimpo} nível ${nivelLimpo}`;
  }
  if (nomeLimpo) {
    return nomeLimpo;
  }
  if (nivelLimpo) {
    return `a evolução nível ${nivelLimpo}`;
  }
  return 'esta evolução';
}

/**
 * Monta a descrição legível do alvo da aba Arsenal (ex: "tropa nível 15 no Arsenal").
 */
export function formatarDescricaoArsenal(nivelTropa: string): string {
  const nivelLimpo = sanitizarEntradaNumerica(nivelTropa, 4);
  return nivelLimpo
    ? `tropa nível ${nivelLimpo} no Arsenal`
    : 'evolução no Arsenal';
}

function criarItemCalculo(
  chave: ResourceKey,
  base: number,
  barco: number,
  custo: number,
  modoComparacao: ComparisonMode,
): ResourceCalculationItem {
  const disponivel = modoComparacao === 'somente_base' ? base : base + barco;
  const diferenca = disponivel - custo;
  const suficiente = diferenca >= 0;

  let percentualCoberto = 100;
  if (custo > 0) {
    percentualCoberto = Math.min(100, Math.round((disponivel / custo) * 100));
  }

  return {
    chave,
    rotulo: RESOURCE_LABELS[chave],
    base,
    barco,
    disponivel,
    custo,
    diferenca,
    suficiente,
    percentualCoberto,
  };
}

/**
 * Função pura de cálculo de recursos do Boom Beach.
 * - Na aba "construcao": compara Madeira, Pedra e Ferro com os custos da construção.
 * - Na aba "arsenal": compara apenas Ouro com o custo de Ouro do Arsenal.
 * - No modo "base_e_barco": soma Base + Barco dos nativos.
 * - No modo "somente_base": considera apenas os recursos da Base.
 */
export function calcularRecursos(
  estado: CalculatorState,
  aba: TargetTab = 'construcao',
  modoComparacao: ComparisonMode = 'base_e_barco',
): CalculationResult {
  const itens: ResourceCalculationItem[] =
    aba === 'arsenal'
      ? [
          criarItemCalculo(
            'ouro',
            parseEntradaNumerica(estado.base.ouro),
            parseEntradaNumerica(estado.barco.ouro),
            parseEntradaNumerica(estado.arsenal.custoOuro),
            modoComparacao,
          ),
        ]
      : BASE_RESOURCES.map((chave) =>
          criarItemCalculo(
            chave,
            parseEntradaNumerica(estado.base[chave]),
            parseEntradaNumerica(estado.barco[chave]),
            parseEntradaNumerica(estado.alvo.custos[chave]),
            modoComparacao,
          ),
        );

  const faltantes: MissingResourceItem[] = itens
    .filter((item) => item.diferenca < 0)
    .map((item) => ({
      chave: item.chave,
      rotulo: item.rotulo,
      quantidade: Math.abs(item.diferenca),
    }));

  const suficiente = faltantes.length === 0;
  const temCustoDefinido = itens.some((item) => item.custo > 0);
  const descricaoAlvo =
    aba === 'arsenal'
      ? formatarDescricaoArsenal(estado.arsenal.nivelTropa)
      : formatarDescricaoAlvo(estado.alvo.construcao, estado.alvo.nivel);

  return {
    itens,
    suficiente,
    faltantes,
    temCustoDefinido,
    descricaoAlvo,
    aba,
    modoComparacao,
  };
}
