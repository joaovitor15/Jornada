import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  JF_STORAGE_KEY,
  createDefaultJfState,
  loadSavedJfState,
  sanitizeJfState,
  saveJfState,
} from '../src/utils/jornadaStorage';

function withMockLocalStorage(fn: (store: Map<string, string>) => void): void {
  const store = new Map<string, string>();
  const descriptor = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, String(v));
      },
      removeItem: (k: string) => {
        store.delete(k);
      },
    },
  });
  try {
    fn(store);
  } finally {
    if (descriptor) {
      Object.defineProperty(globalThis, 'localStorage', descriptor);
    } else {
      delete (globalThis as Record<string, unknown>).localStorage;
    }
  }
}

describe('jornadaStorage - sanitização e recuperação de dados salvos', () => {
  it('retorna estado padrão seguro quando recebe null, primitivo ou objeto vazio', () => {
    for (const bad of [null, undefined, 'texto', 123, {}]) {
      const state = sanitizeJfState(bad);
      assert.equal(state.profiles.length, 1);
      assert.equal(state.activeProfileId, state.profiles[0].id);
      assert.ok(state.categories.length > 0);
      assert.deepEqual(state.transactions, []);
      assert.deepEqual(state.cards, []);
      assert.deepEqual(state.boxes, []);
    }
  });

  it('filtra registros órfãos, datas/cores inválidas e aplica clamps de segurança', () => {
    const raw = {
      activeProfileId: 'perfil-inexistente',
      profiles: [
        {
          id: 'p1',
          name: '  Conta A  ',
          color: 'not-a-hex',
          initialBalanceCents: 1000.9,
        },
        { id: '', name: 'Inválido' },
      ],
      categories: [
        { id: 'c1', name: 'Salário', type: 'income', color: '#059669' },
        { id: 'c2', name: 'Ruim', type: 'invalid', color: '#000000' },
      ],
      cards: [
        {
          id: 'card1',
          profileId: 'p1',
          name: 'Cartão A',
          color: '#7c3aed',
          limitCents: -500,
          closingDay: 35,
          dueDay: 0,
        },
        {
          id: 'card-orphan',
          profileId: 'missing',
          name: 'Órfão',
        },
      ],
      cardPurchases: [
        {
          id: 'cp1',
          cardId: 'card1',
          profileId: 'p1',
          categoryId: 'c1',
          description: 'TV',
          purchaseDate: '2026-04-02',
          startInvoiceYm: '2026-04',
          totalAmountCents: 120000,
          installments: 99,
        },
        {
          id: 'cp-bad-card',
          cardId: 'card-orphan',
          profileId: 'p1',
          purchaseDate: '2026-04-02',
          startInvoiceYm: '2026-04',
          totalAmountCents: 5000,
          installments: 1,
        },
        {
          id: 'cp-bad-date',
          cardId: 'card1',
          profileId: 'p1',
          purchaseDate: '02/04/2026',
          startInvoiceYm: '2026-04',
          totalAmountCents: 5000,
          installments: 1,
        },
      ],
      transactions: [
        {
          id: 'tx-ok',
          profileId: 'p1',
          categoryId: 'c1',
          type: 'expense',
          status: 'unknown',
          amountCents: 2500,
          description: 'Café',
          date: '2026-04-05',
        },
        {
          id: 'tx-zero',
          profileId: 'p1',
          type: 'income',
          amountCents: 0,
          date: '2026-04-05',
        },
        {
          id: 'tx-orphan',
          profileId: 'missing',
          type: 'income',
          amountCents: 1000,
          date: '2026-04-05',
        },
      ],
      boxes: [
        {
          id: 'b1',
          profileId: 'p1',
          name: 'Reserva',
          color: 'bad',
          initialBalanceCents: -10,
          goalCents: 50000,
        },
      ],
      boxMovements: [
        {
          id: 'mv-neg-dep',
          boxId: 'b1',
          profileId: 'p1',
          type: 'deposit',
          amountCents: -100,
          date: '2026-04-10',
        },
        {
          id: 'mv-neg-yield',
          boxId: 'b1',
          profileId: 'p1',
          type: 'yield',
          amountCents: -300,
          date: '2026-04-10',
        },
        {
          id: 'mv-orphan',
          boxId: 'missing',
          profileId: 'p1',
          type: 'deposit',
          amountCents: 100,
          date: '2026-04-10',
        },
      ],
      investments: [
        { ticker: ' bvmf:petr4 ', quantity: 10, currency: 'BRL' },
        { ticker: 'BVMF:PETR4', quantity: 99, currency: 'BRL' },
        { ticker: 'BAD$TICKER', quantity: 5, currency: 'USD' },
        { ticker: 'AAPL', quantity: -1, currency: 'USD' },
      ],
    };

    const state = sanitizeJfState(raw);
    assert.equal(state.activeProfileId, 'p1');
    assert.equal(state.profiles.length, 1);
    assert.equal(state.profiles[0].name, 'Conta A');
    assert.equal(state.profiles[0].color, '#2563eb');
    assert.equal(state.profiles[0].initialBalanceCents, 1000);
    assert.equal(state.categories.length, 1);

    assert.equal(state.cards.length, 1);
    assert.equal(state.cards[0].limitCents, 0);
    assert.equal(state.cards[0].closingDay, 28);
    assert.equal(state.cards[0].dueDay, 1);

    assert.equal(state.cardPurchases.length, 1);
    assert.equal(state.cardPurchases[0].installments, 24);

    assert.equal(state.transactions.length, 1);
    assert.equal(state.transactions[0].status, 'paid');

    assert.equal(state.boxes.length, 1);
    assert.equal(state.boxes[0].color, '#059669');
    assert.equal(state.boxes[0].initialBalanceCents, 0);

    // Somente o yield negativo deve sobreviver
    assert.equal(state.boxMovements.length, 1);
    assert.equal(state.boxMovements[0].id, 'mv-neg-yield');
    assert.equal(state.boxMovements[0].amountCents, -300);

    // Duplicata, ticker inválido e quantidade negativa são descartados
    assert.deepEqual(state.investments, [
      { ticker: 'BVMF:PETR4', quantity: 10, currency: 'BRL' },
    ]);
  });

  it('recupera de JSON corrompido no localStorage e faz round-trip válido', () => {
    withMockLocalStorage((store) => {
      // Sem dados salvos
      const empty = loadSavedJfState();
      assert.equal(empty.profiles.length, 1);

      // JSON quebrado
      store.set(JF_STORAGE_KEY, '{invalid-json');
      const recovered = loadSavedJfState();
      assert.equal(recovered.profiles.length, 1);

      // Round-trip válido preservando activeProfileId === 'all'
      const valid = createDefaultJfState();
      valid.activeProfileId = 'all';
      valid.profiles[0].initialBalanceCents = 42000;
      saveJfState(valid);
      const reloaded = loadSavedJfState();
      assert.equal(reloaded.activeProfileId, 'all');
      assert.equal(reloaded.profiles[0].initialBalanceCents, 42000);
    });
  });
});
