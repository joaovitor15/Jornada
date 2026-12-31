import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  classifyTicker,
  computePositionValuation,
  findUsdBrlRate,
  isValidTicker,
  normalizeTicker,
  parseQuantityInput,
} from '../src/utils/jornadaInvestments';

describe('jornadaInvestments - tickers, quantidades e conversão cambial', () => {
  it('normaliza e valida tickers', () => {
    assert.equal(normalizeTicker('  bvmf: petr4 '), 'BVMF:PETR4');
    assert.equal(isValidTicker('BVMF:PETR4'), true);
    assert.equal(isValidTicker('CRYPTO:BTC'), true);
    assert.equal(isValidTicker('INVALID$TICKER'), false);
    assert.equal(isValidTicker(''), false);
  });

  it('classifica ações BR, units/ETFs final 11, FIIs, exterior, cripto e câmbio', () => {
    assert.equal(classifyTicker('BVMF:PETR4').group, 'acao_br');
    assert.equal(classifyTicker('BVMF:TAEE11').group, 'acao_br');
    assert.equal(classifyTicker('BVMF:IVVB11').group, 'acao_br');
    assert.equal(classifyTicker('BVMF:MXRF11').group, 'fii');
    assert.equal(classifyTicker('AAPL').group, 'exterior');
    assert.equal(classifyTicker('AAPL').currency, 'USD');
    assert.equal(classifyTicker('CURRENCY:USDBRL').group, 'cambio');
    assert.equal(classifyTicker('BTCBRL').group, 'cripto');
    assert.equal(classifyTicker('CRYPTO:ETH').group, 'cripto');
  });

  it('converte quantidades decimais pt-BR e rejeita inválidos', () => {
    assert.equal(parseQuantityInput(''), 0);
    assert.equal(parseQuantityInput('10,5'), 10.5);
    assert.equal(parseQuantityInput('1.234,5678'), 1234.5678);
    assert.equal(parseQuantityInput('0.00012345'), 0.00012345);
    assert.equal(parseQuantityInput('-2'), null);
    assert.equal(parseQuantityInput('10abc'), null);
  });

  it('localiza taxa USD/BRL válida e calcula valuation em BRL e USD', () => {
    assert.equal(
      findUsdBrlRate([
        { ticker: 'CURRENCY:USDBRL', price: 0, updatedAt: '2026-04-01' },
      ]),
      null,
    );
    const fx = findUsdBrlRate([
      { ticker: 'BVMF:PETR4', price: 38.5, updatedAt: '2026-04-01' },
      { ticker: 'CURRENCY:USDBRL', price: 5.5, updatedAt: '2026-04-01' },
    ]);
    assert.equal(fx, 5.5);

    const brl = computePositionValuation(
      { ticker: 'BVMF:PETR4', price: 38.5, updatedAt: '2026-04-01' },
      { ticker: 'BVMF:PETR4', quantity: 10, currency: 'BRL' },
      fx,
    );
    assert.equal(brl.currentPriceBrlCents, 3850);
    assert.equal(brl.currentValueBrlCents, 38500);
    assert.equal(brl.convertedFromUsd, false);
    assert.equal(brl.missingFxRate, false);

    const usd = computePositionValuation(
      { ticker: 'AAPL', price: 200, updatedAt: '2026-04-01' },
      { ticker: 'AAPL', quantity: 2, currency: 'USD' },
      fx,
    );
    assert.equal(usd.currentPriceBrlCents, 110000);
    assert.equal(usd.currentValueBrlCents, 220000);
    assert.equal(usd.convertedFromUsd, true);
    assert.equal(usd.missingFxRate, false);

    const usdNoFx = computePositionValuation(
      { ticker: 'AAPL', price: 200, updatedAt: '2026-04-01' },
      { ticker: 'AAPL', quantity: 2, currency: 'USD' },
      null,
    );
    assert.equal(usdNoFx.missingFxRate, true);
    assert.equal(usdNoFx.currentValueBrlCents, 0);
  });
});
