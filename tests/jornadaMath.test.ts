import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import type { JfCard, JfState } from '../src/types/jornada';
import {
  computeBoxBalanceCents,
  computeCardInvoiceSummary,
  computeCardUsedLimitCents,
  computeDefaultStartInvoiceYm,
  computeInvoiceClosingDate,
  computeInvoiceCycleStatus,
  computeInvoiceDueDate,
  computeMonthlySummary,
  computeProfileCurrentBalanceCents,
  diffIsoDays,
  diffYearMonths,
  getInstallmentAmountCents,
  makeInvoiceKey,
  maskCurrencyInput,
  parseCurrencyToCents,
  shiftYearMonth,
} from '../src/utils/jornadaMath';

function makeBaseState(overrides: Partial<JfState> = {}): JfState {
  return {
    activeProfileId: 'p1',
    profiles: [
      {
        id: 'p1',
        name: 'Principal',
        color: '#2563eb',
        initialBalanceCents: 100000,
        createdAt: '2026-01-01T00:00:00.000Z',
      },
    ],
    categories: [
      { id: 'c-sal', name: 'Salário', type: 'income', color: '#16a34a' },
      { id: 'c-food', name: 'Mercado', type: 'expense', color: '#ea580c' },
      { id: 'c-card', name: 'Cartão', type: 'expense', color: '#7c3aed' },
    ],
    transactions: [],
    cards: [],
    cardPurchases: [],
    paidInvoices: {},
    recurring: [],
    boxes: [],
    boxMovements: [],
    investments: [],
    ...overrides,
  };
}

const SAMPLE_CARD: JfCard = {
  id: 'card1',
  profileId: 'p1',
  name: 'Nubank',
  color: '#7c3aed',
  limitCents: 500000,
  closingDay: 10,
  dueDay: 17,
  createdAt: '2026-01-01T00:00:00.000Z',
};

describe('jornadaMath - parsing e máscara monetária', () => {
  it('converte formatos pt-BR e en-US para centavos inteiros', () => {
    assert.equal(parseCurrencyToCents('R$ 1.234,56'), 123456);
    assert.equal(parseCurrencyToCents('1234.56'), 123456);
    assert.equal(parseCurrencyToCents('1,5'), 150);
    assert.equal(parseCurrencyToCents('1.000.000'), 100000000);
    assert.equal(parseCurrencyToCents('  12,34  '), 1234);
  });

  it('respeita allowNegative e rejeita entradas inválidas', () => {
    assert.equal(parseCurrencyToCents('-50,25'), null);
    assert.equal(parseCurrencyToCents('-50,25', true), -5025);
    assert.equal(parseCurrencyToCents(''), null);
    assert.equal(parseCurrencyToCents('abc'), null);
    assert.equal(parseCurrencyToCents('12,345'), null);
  });

  it('aplica máscara estilo caixa eletrônico', () => {
    assert.equal(maskCurrencyInput(''), '0,00');
    assert.equal(maskCurrencyInput('1'), '0,01');
    assert.equal(maskCurrencyInput('111'), '1,11');
    assert.equal(maskCurrencyInput('100000'), '1.000,00');
    assert.equal(maskCurrencyInput('-500', true), '-5,00');
    assert.equal(maskCurrencyInput('-0', true), '-0,00');
    assert.equal(maskCurrencyInput('-+500', true), '5,00');
  });
});

describe('jornadaMath - datas e ciclos de fatura', () => {
  it('desloca e calcula diferenças de meses e dias', () => {
    assert.equal(shiftYearMonth('2026-12', 1), '2027-01');
    assert.equal(shiftYearMonth('2026-01', -1), '2025-12');
    assert.equal(diffYearMonths('2026-01', '2026-05'), 4);
    assert.equal(diffYearMonths('2026-12', '2027-02'), 2);
    assert.equal(diffIsoDays('2026-03-01', '2026-03-11'), 10);
  });

  it('calcula fechamento, vencimento e mês inicial da fatura', () => {
    assert.equal(computeInvoiceClosingDate('2026-04', 10), '2026-04-10');
    assert.equal(computeInvoiceClosingDate('2026-04', 31), '2026-04-28');
    // dueDay > closingDay: mesmo mês
    assert.equal(computeInvoiceDueDate('2026-04', 10, 17), '2026-04-17');
    // dueDay <= closingDay: próximo mês (incluindo virada de ano)
    assert.equal(computeInvoiceDueDate('2026-12', 25, 2), '2027-01-02');
    assert.equal(computeDefaultStartInvoiceYm('2026-04-10', 10), '2026-04');
    assert.equal(computeDefaultStartInvoiceYm('2026-04-11', 10), '2026-05');
  });

  it('determina status do ciclo da fatura corretamente', () => {
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 0,
        paidCents: 0,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-25',
      }),
      'open',
    );
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 10000,
        paidCents: 0,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-05',
      }),
      'open',
    );
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 10000,
        paidCents: 0,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-12',
      }),
      'closed',
    );
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 10000,
        paidCents: 4000,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-12',
      }),
      'partial',
    );
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 10000,
        paidCents: 0,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-18',
      }),
      'overdue',
    );
    assert.equal(
      computeInvoiceCycleStatus({
        totalCents: 10000,
        paidCents: 10000,
        closingDate: '2026-04-10',
        dueDate: '2026-04-17',
        todayIso: '2026-04-20',
      }),
      'paid',
    );
  });
});

describe('jornadaMath - parcelas, faturas e limite utilizado', () => {
  it('conserva 100% dos centavos na divisão de parcelas', () => {
    const p1 = getInstallmentAmountCents(10000, 3, 1);
    const p2 = getInstallmentAmountCents(10000, 3, 2);
    const p3 = getInstallmentAmountCents(10000, 3, 3);
    assert.equal(p1, 3334);
    assert.equal(p2, 3333);
    assert.equal(p3, 3333);
    assert.equal(p1 + p2 + p3, 10000);
  });

  it('calcula pagamento parcial, quitação, excedente e fallback legado', () => {
    const key = makeInvoiceKey(SAMPLE_CARD.id, '2026-04');
    const state = makeBaseState({
      cards: [SAMPLE_CARD],
      cardPurchases: [
        {
          id: 'cp1',
          cardId: SAMPLE_CARD.id,
          profileId: 'p1',
          categoryId: 'c-food',
          description: 'Notebook',
          purchaseDate: '2026-04-02',
          totalAmountCents: 10000,
          installments: 2,
          startInvoiceYm: '2026-04',
          createdAt: '2026-04-02T10:00:00.000Z',
        },
      ],
      transactions: [
        {
          id: 'tx-pay-1',
          profileId: 'p1',
          categoryId: 'c-card',
          type: 'expense',
          status: 'paid',
          amountCents: 2000,
          description: 'Pagamento parcial',
          date: '2026-04-15',
          invoiceKey: key,
          createdAt: '2026-04-15T10:00:00.000Z',
          updatedAt: '2026-04-15T10:00:00.000Z',
        },
      ],
    });

    const partial = computeCardInvoiceSummary(
      state,
      SAMPLE_CARD,
      '2026-04',
      '2026-04-16',
    );
    assert.equal(partial.totalCents, 5000);
    assert.equal(partial.paidCents, 2000);
    assert.equal(partial.remainingCents, 3000);
    assert.equal(partial.isPartiallyPaid, true);
    assert.equal(partial.cycleStatus, 'partial');
    // Limite usado = 3000 (restante de abr) + 5000 (parcela de mai)
    assert.equal(computeCardUsedLimitCents(state, SAMPLE_CARD.id), 8000);

    // Pagamento excedente
    state.transactions.push({
      id: 'tx-pay-2',
      profileId: 'p1',
      categoryId: 'c-card',
      type: 'expense',
      status: 'paid',
      amountCents: 4000,
      description: 'Restante + adiantamento',
      date: '2026-04-16',
      invoiceKey: key,
      createdAt: '2026-04-16T10:00:00.000Z',
      updatedAt: '2026-04-16T10:00:00.000Z',
    });
    const overpaid = computeCardInvoiceSummary(
      state,
      SAMPLE_CARD,
      '2026-04',
      '2026-04-16',
    );
    assert.equal(overpaid.paidCents, 6000);
    assert.equal(overpaid.remainingCents, 0);
    assert.equal(overpaid.overpaidCents, 1000);
    assert.equal(overpaid.isPaid, true);
    assert.equal(overpaid.cycleStatus, 'paid');
    assert.equal(computeCardUsedLimitCents(state, SAMPLE_CARD.id), 5000);

    // Fallback legado via paidInvoices quando não há transação vinculada
    const legacyState = makeBaseState({
      cards: [SAMPLE_CARD],
      cardPurchases: state.cardPurchases,
      paidInvoices: {
        [key]: {
          key,
          cardId: SAMPLE_CARD.id,
          invoiceYm: '2026-04',
          amountCents: 5000,
          transactionId: 'missing',
          paidAt: '2026-04-17T00:00:00.000Z',
        },
      },
    });
    const legacy = computeCardInvoiceSummary(
      legacyState,
      SAMPLE_CARD,
      '2026-04',
      '2026-04-20',
    );
    assert.equal(legacy.isPaid, true);
    assert.equal(legacy.remainingCents, 0);
  });
});

describe('jornadaMath - caixinhas e invariantes do resumo mensal', () => {
  it('calcula saldo de caixinha e conta sem misturar rendimentos', () => {
    const state = makeBaseState({
      boxes: [
        {
          id: 'b1',
          profileId: 'p1',
          name: 'Reserva',
          color: '#0ea5e9',
          initialBalanceCents: 50000,
          goalCents: 200000,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      boxMovements: [
        {
          id: 'm1',
          boxId: 'b1',
          profileId: 'p1',
          type: 'deposit',
          amountCents: 20000,
          description: 'Aporte',
          date: '2026-04-05',
          createdAt: '2026-04-05T10:00:00.000Z',
        },
        {
          id: 'm2',
          boxId: 'b1',
          profileId: 'p1',
          type: 'yield',
          amountCents: 1500,
          description: 'Rendimento',
          date: '2026-04-10',
          createdAt: '2026-04-10T10:00:00.000Z',
        },
        {
          id: 'm3',
          boxId: 'b1',
          profileId: 'p1',
          type: 'withdraw',
          amountCents: 5000,
          description: 'Resgate',
          date: '2026-04-20',
          createdAt: '2026-04-20T10:00:00.000Z',
        },
      ],
    });

    assert.equal(computeBoxBalanceCents(state, 'b1', '2026-04-06'), 70000);
    assert.equal(computeBoxBalanceCents(state, 'b1'), 66500);
    // Conta: 100000 - 20000 + 5000 = 85000 (rendimento não entra na conta)
    assert.equal(computeProfileCurrentBalanceCents(state, 'p1'), 85000);
  });

  it('garante rollover entre meses, ausência de dupla contagem no cartão e neutralidade de aportes', () => {
    const state = makeBaseState({
      cards: [SAMPLE_CARD],
      cardPurchases: [
        {
          id: 'cp1',
          cardId: SAMPLE_CARD.id,
          profileId: 'p1',
          categoryId: 'c-food',
          description: 'Supermercado',
          purchaseDate: '2026-04-03',
          totalAmountCents: 30000,
          installments: 1,
          startInvoiceYm: '2026-04',
          createdAt: '2026-04-03T10:00:00.000Z',
        },
      ],
      transactions: [
        {
          id: 'tx1',
          profileId: 'p1',
          categoryId: 'c-sal',
          type: 'income',
          status: 'paid',
          amountCents: 50000,
          description: 'Freela',
          date: '2026-04-05',
          createdAt: '2026-04-05T10:00:00.000Z',
          updatedAt: '2026-04-05T10:00:00.000Z',
        },
        {
          id: 'tx2',
          profileId: 'p1',
          categoryId: 'c-food',
          type: 'expense',
          status: 'pending',
          amountCents: 10000,
          description: 'Conta de luz',
          date: '2026-04-28',
          createdAt: '2026-04-05T10:00:00.000Z',
          updatedAt: '2026-04-05T10:00:00.000Z',
        },
      ],
      recurring: [
        {
          id: 'r1',
          profileId: 'p1',
          categoryId: 'c-food',
          type: 'expense',
          description: 'Internet',
          amountCents: 12000,
          dayOfMonth: 15,
          startYm: '2026-04',
          active: true,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      boxes: [
        {
          id: 'b1',
          profileId: 'p1',
          name: 'Reserva',
          color: '#0ea5e9',
          initialBalanceCents: 0,
          goalCents: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      boxMovements: [
        {
          id: 'm1',
          boxId: 'b1',
          profileId: 'p1',
          type: 'deposit',
          amountCents: 20000,
          description: 'Aporte',
          date: '2026-04-10',
          createdAt: '2026-04-10T10:00:00.000Z',
        },
        {
          id: 'm2',
          boxId: 'b1',
          profileId: 'p1',
          type: 'yield',
          amountCents: 500,
          description: 'Rendimento',
          date: '2026-04-20',
          createdAt: '2026-04-20T10:00:00.000Z',
        },
      ],
    });

    const april = computeMonthlySummary(state, '2026-04', 'p1');
    const may = computeMonthlySummary(state, '2026-05', 'p1');

    // Aporte não altera monthResultCents; compra no cartão não reduz saldo real
    assert.equal(april.monthResultCents, 50000);
    // Saldo real abr = 100000 (inicial) + 50000 (receita) - 20000 (aporte)
    assert.equal(april.currentBalanceCents, 130000);
    // Patrimônio líquido = 130000 (conta) + 20500 (caixinha + rendimento)
    assert.equal(april.boxesBalanceCents, 20500);
    assert.equal(april.netWorthCents, 150500);
    // Projetado inclui pendente (10000) + fatura aberta (30000) + recorrente não lançado (12000)
    assert.equal(april.unpaidInvoicesCents, 30000);
    assert.equal(april.virtualRecurringExpenseCents, 12000);
    assert.equal(april.projectedBalanceCents, 130000 - 10000 - 30000 - 12000);
    // Invariante de rollover
    assert.equal(may.previousBalanceCents, april.currentBalanceCents);
  });
});
