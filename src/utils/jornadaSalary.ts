/**
 * Calculadora de Salário Líquido CLT — Tabelas Oficiais 2026
 * - INSS progressivo 2026 (salário mínimo R$ 1.621,00 | teto R$ 8.475,55)
 * - IRRF 2026 + Desconto Simplificado (R$ 607,20) vs Deduções Legais
 * - Redutor Lei nº 15.270/2025 (isenção até R$ 5.000,00; redução linear até R$ 7.350,00)
 *
 * Todos os valores de entrada e saída são em centavos inteiros.
 */

export interface SalaryInput {
  grossCents: number;
  dependents: number;
  alimonyCents: number;
  applyVt6Pct: boolean;
  otherAdditionsCents: number;
  otherDeductionsCents: number;
}

export interface InssBracketDetail {
  label: string;
  ratePct: number;
  sliceCents: number;
  taxCents: number;
}

export interface SalaryBreakdown {
  grossCents: number;
  otherAdditionsCents: number;
  inssCents: number;
  inssEffectivePct: number;
  inssBrackets: InssBracketDetail[];
  inssCapped: boolean;
  dependentsDeductionCents: number;
  alimonyCents: number;
  irrfMethod: 'legal' | 'simplificado';
  irrfBaseCents: number;
  irrfRawCents: number;
  irrfRedutorCents: number;
  irrfCents: number;
  irrfEffectivePct: number;
  irrfBracketPct: number;
  vtDeductionCents: number;
  otherDeductionsCents: number;
  totalDeductionsCents: number;
  netCents: number;
  fgtsEmployerCents: number;
  thirteenthMonthlyEstimateCents: number;
}

const INSS_BRACKETS_2026 = [
  { minCents: 0, maxCents: 162100, rate: 0.075, label: 'Até R$ 1.621,00' },
  { minCents: 162100, maxCents: 290284, rate: 0.09, label: 'R$ 1.621,01 – R$ 2.902,84' },
  { minCents: 290284, maxCents: 435427, rate: 0.12, label: 'R$ 2.902,85 – R$ 4.354,27' },
  { minCents: 435427, maxCents: 847555, rate: 0.14, label: 'R$ 4.354,28 – R$ 8.475,55' },
] as const;

const INSS_CEILING_CENTS = 847555;
const DEPENDENT_DEDUCTION_CENTS = 18959; // R$ 189,59 por dependente
const SIMPLIFIED_DISCOUNT_CENTS = 60720; // R$ 607,20 mensal

const IRRF_BRACKETS_2026 = [
  { max: 2428.8, rate: 0, deduction: 0 },
  { max: 2826.65, rate: 0.075, deduction: 182.16 },
  { max: 3751.05, rate: 0.15, deduction: 394.16 },
  { max: 4664.68, rate: 0.225, deduction: 675.49 },
  { max: Infinity, rate: 0.275, deduction: 908.73 },
] as const;

function calcRawIrrfCents(baseCents: number): {
  rawCents: number;
  bracketPct: number;
} {
  if (baseCents <= 0) return { rawCents: 0, bracketPct: 0 };
  const base = baseCents / 100;
  for (const b of IRRF_BRACKETS_2026) {
    if (base <= b.max) {
      const tax = Math.max(0, base * b.rate - b.deduction);
      return {
        rawCents: Math.round(tax * 100),
        bracketPct: b.rate * 100,
      };
    }
  }
  return { rawCents: 0, bracketPct: 0 };
}

/**
 * Redutor mensal da Lei nº 15.270/2025 (2026):
 * - Até R$ 5.000,00: reduz até R$ 312,89 (zera o imposto devido)
 * - De R$ 5.000,01 a R$ 7.350,00: 978,62 - (0,133145 * rendimento)
 * - Acima de R$ 7.350,00: sem redução
 */
function calcIrrfRedutor2026Cents(
  grossCents: number,
  rawIrrfCents: number,
): number {
  if (rawIrrfCents <= 0) return 0;
  const gross = grossCents / 100;
  if (gross <= 5000) {
    return Math.min(rawIrrfCents, 31289);
  }
  if (gross <= 7350) {
    const redutorReais = Math.max(0, 978.62 - 0.133145 * gross);
    const redutorCents = Math.round(redutorReais * 100);
    return Math.min(rawIrrfCents, redutorCents);
  }
  return 0;
}

export function calculateNetSalary2026(input: SalaryInput): SalaryBreakdown {
  const grossCents = Math.max(0, Math.round(input.grossCents));
  const dependents = Math.max(0, Math.trunc(input.dependents || 0));
  const alimonyCents = Math.max(0, Math.round(input.alimonyCents));
  const otherAdditionsCents = Math.max(0, Math.round(input.otherAdditionsCents));
  const otherDeductionsCents = Math.max(
    0,
    Math.round(input.otherDeductionsCents),
  );

  // 1. INSS progressivo por faixa (truncado a 2 casas por faixa, padrão eSocial)
  const inssBaseCents = Math.min(grossCents, INSS_CEILING_CENTS);
  const inssBrackets: InssBracketDetail[] = [];
  let inssCents = 0;

  for (const b of INSS_BRACKETS_2026) {
    if (inssBaseCents <= b.minCents) break;
    const sliceCents = Math.min(inssBaseCents, b.maxCents) - b.minCents;
    const taxCents = Math.floor(sliceCents * b.rate + 1e-6);
    inssCents += taxCents;
    inssBrackets.push({
      label: b.label,
      ratePct: b.rate * 100,
      sliceCents,
      taxCents,
    });
  }

  // 2. Comparação automática: Deduções Legais vs Desconto Simplificado
  const dependentsDeductionCents = dependents * DEPENDENT_DEDUCTION_CENTS;
  const legalDeductionsCents =
    inssCents + dependentsDeductionCents + alimonyCents;
  const irrfMethod: 'legal' | 'simplificado' =
    SIMPLIFIED_DISCOUNT_CENTS > legalDeductionsCents
      ? 'simplificado'
      : 'legal';
  const chosenDeductionCents =
    irrfMethod === 'simplificado'
      ? SIMPLIFIED_DISCOUNT_CENTS
      : legalDeductionsCents;
  const irrfBaseCents = Math.max(0, grossCents - chosenDeductionCents);

  // 3. IRRF bruto + Redutor 2026
  const { rawCents: irrfRawCents, bracketPct: irrfBracketPct } =
    calcRawIrrfCents(irrfBaseCents);
  const irrfRedutorCents = calcIrrfRedutor2026Cents(grossCents, irrfRawCents);
  const irrfCents = Math.max(0, irrfRawCents - irrfRedutorCents);

  // 4. Descontos adicionais
  const vtDeductionCents = input.applyVt6Pct
    ? Math.round(grossCents * 0.06)
    : 0;
  const totalDeductionsCents =
    inssCents + irrfCents + alimonyCents + vtDeductionCents + otherDeductionsCents;

  const netCents = grossCents + otherAdditionsCents - totalDeductionsCents;
  const fgtsEmployerCents = Math.round(grossCents * 0.08);
  const thirteenthMonthlyEstimateCents = Math.round(grossCents / 12);

  return {
    grossCents,
    otherAdditionsCents,
    inssCents,
    inssEffectivePct: grossCents > 0 ? (inssCents / grossCents) * 100 : 0,
    inssBrackets,
    inssCapped: grossCents > INSS_CEILING_CENTS,
    dependentsDeductionCents,
    alimonyCents,
    irrfMethod,
    irrfBaseCents,
    irrfRawCents,
    irrfRedutorCents,
    irrfCents,
    irrfEffectivePct: grossCents > 0 ? (irrfCents / grossCents) * 100 : 0,
    irrfBracketPct,
    vtDeductionCents,
    otherDeductionsCents,
    totalDeductionsCents,
    netCents,
    fgtsEmployerCents,
    thirteenthMonthlyEstimateCents,
  };
}
