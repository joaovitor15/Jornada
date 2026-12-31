import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { CalculatorState } from '../src/types/resources';
import {
  calcularRecursos,
  formatarDescricaoAlvo,
  formatarDescricaoArsenal,
  parseEntradaNumerica,
  sanitizarEntradaNumerica,
} from '../src/utils/calculator';
import {
  formatBuildTimeSeconds,
  formatCompactCost,
  formatCountdownSeconds,
  getActiveUpgradeKey,
  getUpgradeProgressPercent,
} from '../src/utils/trackerData';
import {
  applyCocBoostToCost,
  applyCocBoostToTime,
  getCocActiveUpgradeKey,
  getCocItemBoostPercent,
  getCocUpgradeProgressPercent,
} from '../src/utils/cocData';

function makeCalcState(): CalculatorState {
  return {
    base: { ouro: '50000', madeira: '10000', pedra: '5000', ferro: '2000' },
    barco: { ouro: '20000', madeira: '5000', pedra: '1000', ferro: '3000' },
    alvo: {
      construcao: 'Quartel-General',
      nivel: '20',
      custos: { madeira: '12000', pedra: '8000', ferro: '5000' },
    },
    arsenal: {
      nivelTropa: '15',
      custoOuro: '80000',
    },
  };
}

describe('calculator - Boom Beach recursos', () => {
  it('sanitiza e converte entradas numéricas sem permitir negativos', () => {
    assert.equal(sanitizarEntradaNumerica('00123abc'), '123');
    assert.equal(sanitizarEntradaNumerica('-50.000'), '50000');
    assert.equal(sanitizarEntradaNumerica(''), '');
    assert.equal(parseEntradaNumerica('1.500'), 1500);
    assert.equal(parseEntradaNumerica(''), 0);
    assert.equal(
      formatarDescricaoAlvo('Quartel-General', '20'),
      'Quartel-General nível 20',
    );
    assert.equal(formatarDescricaoArsenal('15'), 'tropa nível 15 no Arsenal');
  });

  it('compara madeira/pedra/ferro em construção nos modos base_e_barco e somente_base', () => {
    const state = makeCalcState();
    const comBarco = calcularRecursos(state, 'construcao', 'base_e_barco');
    assert.equal(comBarco.itens.length, 3);
    assert.equal(comBarco.suficiente, false);
    assert.deepEqual(comBarco.faltantes, [
      { chave: 'pedra', rotulo: 'Pedra', quantidade: 2000 },
    ]);
    // Madeira: 15000 >= 12000 -> percentual limitado a 100%
    assert.equal(comBarco.itens[0].percentualCoberto, 100);
    assert.equal(comBarco.itens[1].percentualCoberto, 75);
    assert.equal(comBarco.itens[2].diferenca, 0);
    assert.equal(comBarco.itens[2].suficiente, true);

    const somenteBase = calcularRecursos(state, 'construcao', 'somente_base');
    assert.equal(somenteBase.faltantes.length, 3);
    assert.equal(somenteBase.itens[0].disponivel, 10000);
  });

  it('compara apenas ouro na aba arsenal', () => {
    const state = makeCalcState();
    const res = calcularRecursos(state, 'arsenal', 'base_e_barco');
    assert.equal(res.itens.length, 1);
    assert.equal(res.itens[0].chave, 'ouro');
    assert.equal(res.itens[0].disponivel, 70000);
    assert.deepEqual(res.faltantes, [
      { chave: 'ouro', rotulo: 'Ouro', quantidade: 10000 },
    ]);
  });
});

describe('trackerData e cocData - helpers puros de tempo, formato e boost', () => {
  it('formata custos compactos, durações e contagens regressivas do Boom Beach', () => {
    assert.equal(formatCompactCost(0), '0');
    assert.equal(formatCompactCost(950), '950');
    assert.equal(formatCompactCost(270_000), '270K');
    assert.equal(formatCompactCost(1_400_000), '1.4M');
    assert.equal(formatBuildTimeSeconds(0), '0s');
    assert.equal(formatBuildTimeSeconds(-1), '—');
    assert.equal(formatBuildTimeSeconds(90061), '1d 1h 1m');
    assert.equal(formatCountdownSeconds(0), '0s');
    assert.equal(formatCountdownSeconds(125), '2m 5s');
    assert.equal(getActiveUpgradeKey(1000001, 2), '1000001:2');
  });

  it('calcula percentual de progresso dos timers de Boom Beach e Clash of Clans', () => {
    const bbTimer = {
      itemId: 1000001,
      instanceIndex: 0,
      targetLevel: 5,
      startedAt: 1000,
      endsAt: 101_000,
      totalDurationSeconds: 100,
    };
    assert.equal(getUpgradeProgressPercent(bbTimer, 26_000), 25);
    assert.equal(getUpgradeProgressPercent(bbTimer, 200_000), 100);

    const cocTimer = {
      itemId: 1000001,
      instanceIndex: 1,
      targetLevel: 12,
      startedAt: 0,
      endsAt: 200_000,
      totalDurationSeconds: 200,
    };
    assert.equal(getCocActiveUpgradeKey(1000001, 1), '1000001:1');
    assert.equal(getCocUpgradeProgressPercent(cocTimer, 100_000), 50);
    assert.equal(getCocUpgradeProgressPercent(cocTimer, 500_000), 100);
  });

  it('aplica desconto do Passe Dourado no CoC preservando gemas e minérios', () => {
    const boosts = { builderBoostPct: 20 as const, researchBoostPct: 10 as const };
    assert.equal(getCocItemBoostPercent({ category: 'buildings' }, boosts), 20);
    assert.equal(getCocItemBoostPercent({ category: 'troops' }, boosts), 10);

    const discounted = applyCocBoostToCost(
      { gold: 1000, elixir: 500, gems: 100, shiny_ore: 400, starry_ore: 20 },
      20,
    );
    assert.deepEqual(discounted, {
      gold: 800,
      elixir: 400,
      gems: 100,
      shiny_ore: 400,
      starry_ore: 20,
    });
    assert.equal(applyCocBoostToTime(1000, 20), 800);
    assert.equal(applyCocBoostToTime(1, 90), 1);
  });
});
