import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { calculateNetSalary2026 } from '../src/utils/jornadaSalary';

describe('jornadaSalary - tabelas CLT 2026 e redutor Lei 15.270/2025', () => {
  it('calcula salário mínimo 2026 (R$ 1.621,00) com isenção de IRRF', () => {
    const res = calculateNetSalary2026({
      grossCents: 162100,
      dependents: 0,
      alimonyCents: 0,
      applyVt6Pct: false,
      otherAdditionsCents: 0,
      otherDeductionsCents: 0,
    });
    assert.equal(res.inssCents, 12157);
    assert.equal(res.inssCapped, false);
    assert.equal(res.irrfCents, 0);
    assert.equal(res.irrfMethod, 'simplificado');
    assert.equal(res.netCents, 162100 - 12157);
  });

  it('zera o IRRF em R$ 5.000,00 via redutor da Lei nº 15.270/2025', () => {
    const res = calculateNetSalary2026({
      grossCents: 500000,
      dependents: 0,
      alimonyCents: 0,
      applyVt6Pct: false,
      otherAdditionsCents: 0,
      otherDeductionsCents: 0,
    });
    assert.ok(res.irrfRawCents > 0);
    assert.ok(res.irrfRedutorCents > 0 && res.irrfRedutorCents <= 31289);
    assert.equal(res.irrfCents, 0);
    assert.equal(res.inssCapped, false);
  });

  it('aplica redutor linear parcial em R$ 6.000,00', () => {
    const res = calculateNetSalary2026({
      grossCents: 600000,
      dependents: 0,
      alimonyCents: 0,
      applyVt6Pct: false,
      otherAdditionsCents: 0,
      otherDeductionsCents: 0,
    });
    const expectedRedutor = Math.round((978.62 - 0.133145 * 6000) * 100);
    assert.equal(res.irrfRedutorCents, Math.min(res.irrfRawCents, expectedRedutor));
    assert.equal(res.irrfCents, res.irrfRawCents - res.irrfRedutorCents);
    assert.ok(res.irrfCents > 0);
  });

  it('respeita teto do INSS e zera redutor acima de R$ 7.350,00', () => {
    const res = calculateNetSalary2026({
      grossCents: 1000000,
      dependents: 0,
      alimonyCents: 0,
      applyVt6Pct: true,
      otherAdditionsCents: 50000,
      otherDeductionsCents: 20000,
    });
    assert.equal(res.inssCapped, true);
    assert.equal(res.inssCents, 98807);
    assert.equal(res.irrfRedutorCents, 0);
    assert.equal(res.irrfMethod, 'legal');
    assert.equal(res.vtDeductionCents, 60000);
    assert.equal(res.fgtsEmployerCents, 80000);
    assert.equal(res.thirteenthMonthlyEstimateCents, 83333);
    assert.equal(
      res.totalDeductionsCents,
      res.inssCents + res.irrfCents + res.vtDeductionCents + 20000,
    );
    assert.equal(
      res.netCents,
      1000000 + 50000 - res.totalDeductionsCents,
    );
  });

  it('escolhe deduções legais quando dependentes + pensão superam o simplificado', () => {
    const res = calculateNetSalary2026({
      grossCents: 400000,
      dependents: 2,
      alimonyCents: 30000,
      applyVt6Pct: false,
      otherAdditionsCents: 0,
      otherDeductionsCents: 0,
    });
    assert.equal(res.dependentsDeductionCents, 2 * 18959);
    assert.equal(res.irrfMethod, 'legal');
    assert.equal(
      res.irrfBaseCents,
      400000 - (res.inssCents + res.dependentsDeductionCents + 30000),
    );
  });
});
