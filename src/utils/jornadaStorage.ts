import type {
  JfBoxMovement,
  JfCard,
  JfCardPurchase,
  JfCategory,
  JfInvestmentPosition,
  JfPaidInvoice,
  JfProfile,
  JfRecurringRule,
  JfSavingsBox,
  JfState,
  JfTransaction,
} from '../types/jornada';

export const JF_STORAGE_KEY = 'jornada-financeira-state-v1';

export const JF_COLOR_PALETTE: readonly string[] = [
  '#2563eb', // blue
  '#059669', // emerald
  '#dc2626', // red
  '#d97706', // amber
  '#7c3aed', // violet
  '#0891b2', // cyan
  '#db2777', // pink
  '#475569', // slate
];

export function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function createDefaultCategories(): JfCategory[] {
  return [
    { id: 'cat_inc_salario', name: 'Salário', type: 'income', color: '#059669' },
    { id: 'cat_inc_extra', name: 'Renda Extra', type: 'income', color: '#0891b2' },
    { id: 'cat_inc_rend', name: 'Rendimentos', type: 'income', color: '#2563eb' },
    { id: 'cat_inc_outros', name: 'Outras Receitas', type: 'income', color: '#475569' },
    { id: 'cat_exp_moradia', name: 'Moradia', type: 'expense', color: '#2563eb' },
    { id: 'cat_exp_alim', name: 'Alimentação', type: 'expense', color: '#d97706' },
    { id: 'cat_exp_transp', name: 'Transporte', type: 'expense', color: '#0891b2' },
    { id: 'cat_exp_saude', name: 'Saúde', type: 'expense', color: '#dc2626' },
    { id: 'cat_exp_contas', name: 'Contas e Serviços', type: 'expense', color: '#7c3aed' },
    { id: 'cat_exp_lazer', name: 'Lazer', type: 'expense', color: '#db2777' },
    { id: 'cat_exp_outros', name: 'Outras Despesas', type: 'expense', color: '#475569' },
  ];
}

export function createDefaultJfState(): JfState {
  const defaultProfile: JfProfile = {
    id: 'profile_principal',
    name: 'Principal',
    color: '#2563eb',
    initialBalanceCents: 0,
    createdAt: new Date().toISOString(),
  };

  return {
    activeProfileId: defaultProfile.id,
    profiles: [defaultProfile],
    categories: createDefaultCategories(),
    transactions: [],
    cards: [],
    cardPurchases: [],
    paidInvoices: {},
    recurring: [],
    boxes: [],
    boxMovements: [],
    investments: [],
  };
}

function isValidHexColor(val: unknown): val is string {
  return typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val);
}

function isValidIsoDate(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(val);
}

function isValidYm(val: unknown): val is string {
  return typeof val === 'string' && /^\d{4}-\d{2}$/.test(val);
}

function clampDay(val: unknown, fallback: number): number {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  const n = Math.trunc(val);
  return Math.max(1, Math.min(28, n));
}

export function sanitizeJfState(raw: unknown): JfState {
  const fallback = createDefaultJfState();
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;

  const profiles: JfProfile[] = [];
  if (Array.isArray(obj.profiles)) {
    for (const p of obj.profiles) {
      if (!p || typeof p !== 'object') continue;
      const pr = p as Record<string, unknown>;
      if (typeof pr.id !== 'string' || !pr.id.trim()) continue;
      if (typeof pr.name !== 'string' || !pr.name.trim()) continue;
      profiles.push({
        id: pr.id,
        name: pr.name.trim(),
        color: isValidHexColor(pr.color) ? pr.color : '#2563eb',
        initialBalanceCents:
          typeof pr.initialBalanceCents === 'number' &&
          Number.isFinite(pr.initialBalanceCents)
            ? Math.trunc(pr.initialBalanceCents)
            : 0,
        createdAt:
          typeof pr.createdAt === 'string'
            ? pr.createdAt
            : new Date().toISOString(),
      });
    }
  }
  const safeProfiles = profiles.length > 0 ? profiles : fallback.profiles;
  const profileIds = new Set(safeProfiles.map((p) => p.id));

  const categories: JfCategory[] = [];
  if (Array.isArray(obj.categories)) {
    for (const c of obj.categories) {
      if (!c || typeof c !== 'object') continue;
      const cr = c as Record<string, unknown>;
      if (typeof cr.id !== 'string' || !cr.id.trim()) continue;
      if (typeof cr.name !== 'string' || !cr.name.trim()) continue;
      const type =
        cr.type === 'income'
          ? 'income'
          : cr.type === 'expense'
            ? 'expense'
            : null;
      if (!type) continue;
      categories.push({
        id: cr.id,
        name: cr.name.trim(),
        type,
        color: isValidHexColor(cr.color) ? cr.color : '#475569',
      });
    }
  }
  const safeCategories =
    categories.length > 0 ? categories : fallback.categories;

  const cards: JfCard[] = [];
  if (Array.isArray(obj.cards)) {
    for (const c of obj.cards) {
      if (!c || typeof c !== 'object') continue;
      const cr = c as Record<string, unknown>;
      if (typeof cr.id !== 'string' || !cr.id.trim()) continue;
      if (typeof cr.name !== 'string' || !cr.name.trim()) continue;
      if (typeof cr.profileId !== 'string' || !profileIds.has(cr.profileId)) {
        continue;
      }
      cards.push({
        id: cr.id,
        profileId: cr.profileId,
        name: cr.name.trim(),
        color: isValidHexColor(cr.color) ? cr.color : '#2563eb',
        limitCents:
          typeof cr.limitCents === 'number' && Number.isFinite(cr.limitCents)
            ? Math.max(0, Math.trunc(cr.limitCents))
            : 0,
        closingDay: clampDay(cr.closingDay, 10),
        dueDay: clampDay(cr.dueDay, 17),
        createdAt:
          typeof cr.createdAt === 'string'
            ? cr.createdAt
            : new Date().toISOString(),
      });
    }
  }
  const cardIds = new Set(cards.map((c) => c.id));

  const cardPurchases: JfCardPurchase[] = [];
  if (Array.isArray(obj.cardPurchases)) {
    for (const cp of obj.cardPurchases) {
      if (!cp || typeof cp !== 'object') continue;
      const r = cp as Record<string, unknown>;
      if (typeof r.id !== 'string' || !r.id.trim()) continue;
      if (typeof r.cardId !== 'string' || !cardIds.has(r.cardId)) continue;
      if (typeof r.profileId !== 'string' || !profileIds.has(r.profileId)) {
        continue;
      }
      if (!isValidIsoDate(r.purchaseDate) || !isValidYm(r.startInvoiceYm)) {
        continue;
      }
      const totalAmountCents =
        typeof r.totalAmountCents === 'number' &&
        Number.isFinite(r.totalAmountCents)
          ? Math.max(0, Math.trunc(r.totalAmountCents))
          : 0;
      if (totalAmountCents <= 0) continue;
      const installments =
        typeof r.installments === 'number' && Number.isFinite(r.installments)
          ? Math.max(1, Math.min(24, Math.trunc(r.installments)))
          : 1;
      cardPurchases.push({
        id: r.id,
        cardId: r.cardId,
        profileId: r.profileId,
        categoryId: typeof r.categoryId === 'string' ? r.categoryId : '',
        description:
          typeof r.description === 'string' && r.description.trim()
            ? r.description.trim()
            : 'Compra no cartão',
        purchaseDate: r.purchaseDate,
        totalAmountCents,
        installments,
        startInvoiceYm: r.startInvoiceYm,
        recurringId:
          typeof r.recurringId === 'string' && r.recurringId.trim()
            ? r.recurringId
            : undefined,
        recurringYm: isValidYm(r.recurringYm) ? r.recurringYm : undefined,
        notes:
          typeof r.notes === 'string' && r.notes.trim()
            ? r.notes.trim()
            : undefined,
        createdAt:
          typeof r.createdAt === 'string'
            ? r.createdAt
            : new Date().toISOString(),
      });
    }
  }

  const paidInvoices: Record<string, JfPaidInvoice> = {};
  if (obj.paidInvoices && typeof obj.paidInvoices === 'object') {
    for (const [k, rawRec] of Object.entries(
      obj.paidInvoices as Record<string, unknown>,
    )) {
      if (!rawRec || typeof rawRec !== 'object') continue;
      const r = rawRec as Record<string, unknown>;
      if (typeof r.cardId !== 'string' || !cardIds.has(r.cardId)) continue;
      if (!isValidYm(r.invoiceYm)) continue;
      if (typeof r.transactionId !== 'string' || !r.transactionId) continue;
      paidInvoices[k] = {
        key: k,
        cardId: r.cardId,
        invoiceYm: r.invoiceYm,
        amountCents:
          typeof r.amountCents === 'number' && Number.isFinite(r.amountCents)
            ? Math.max(0, Math.trunc(r.amountCents))
            : 0,
        transactionId: r.transactionId,
        paidAt:
          typeof r.paidAt === 'string' ? r.paidAt : new Date().toISOString(),
      };
    }
  }

  const recurring: JfRecurringRule[] = [];
  if (Array.isArray(obj.recurring)) {
    for (const rr of obj.recurring) {
      if (!rr || typeof rr !== 'object') continue;
      const r = rr as Record<string, unknown>;
      if (typeof r.id !== 'string' || !r.id.trim()) continue;
      if (typeof r.profileId !== 'string' || !profileIds.has(r.profileId)) {
        continue;
      }
      const type =
        r.type === 'income' ? 'income' : r.type === 'expense' ? 'expense' : null;
      if (!type || !isValidYm(r.startYm)) continue;
      const amountCents =
        typeof r.amountCents === 'number' && Number.isFinite(r.amountCents)
          ? Math.max(0, Math.trunc(r.amountCents))
          : 0;
      if (amountCents <= 0) continue;
      recurring.push({
        id: r.id,
        profileId: r.profileId,
        categoryId: typeof r.categoryId === 'string' ? r.categoryId : '',
        type,
        description:
          typeof r.description === 'string' && r.description.trim()
            ? r.description.trim()
            : type === 'income'
              ? 'Receita fixa'
              : 'Despesa fixa',
        amountCents,
        dayOfMonth: clampDay(r.dayOfMonth, 5),
        startYm: r.startYm,
        endYm: isValidYm(r.endYm) ? r.endYm : undefined,
        active: r.active !== false,
        cardId:
          type === 'expense' &&
          typeof r.cardId === 'string' &&
          cardIds.has(r.cardId)
            ? r.cardId
            : undefined,
        notes:
          typeof r.notes === 'string' && r.notes.trim()
            ? r.notes.trim()
            : undefined,
        createdAt:
          typeof r.createdAt === 'string'
            ? r.createdAt
            : new Date().toISOString(),
      });
    }
  }

  const transactions: JfTransaction[] = [];
  if (Array.isArray(obj.transactions)) {
    for (const t of obj.transactions) {
      if (!t || typeof t !== 'object') continue;
      const tr = t as Record<string, unknown>;
      if (typeof tr.id !== 'string' || !tr.id.trim()) continue;
      if (typeof tr.profileId !== 'string' || !profileIds.has(tr.profileId)) {
        continue;
      }
      const type =
        tr.type === 'income'
          ? 'income'
          : tr.type === 'expense'
            ? 'expense'
            : null;
      if (!type) continue;
      const status = tr.status === 'pending' ? 'pending' : 'paid';
      const amountCents =
        typeof tr.amountCents === 'number' && Number.isFinite(tr.amountCents)
          ? Math.max(0, Math.trunc(tr.amountCents))
          : 0;
      if (amountCents <= 0) continue;
      if (!isValidIsoDate(tr.date)) continue;
      transactions.push({
        id: tr.id,
        profileId: tr.profileId,
        categoryId: typeof tr.categoryId === 'string' ? tr.categoryId : '',
        type,
        status,
        amountCents,
        description:
          typeof tr.description === 'string' && tr.description.trim()
            ? tr.description.trim()
            : type === 'income'
              ? 'Receita'
              : 'Despesa',
        date: tr.date,
        notes:
          typeof tr.notes === 'string' && tr.notes.trim()
            ? tr.notes.trim()
            : undefined,
        recurringId:
          typeof tr.recurringId === 'string' ? tr.recurringId : undefined,
        recurringYm: isValidYm(tr.recurringYm) ? tr.recurringYm : undefined,
        invoiceKey:
          typeof tr.invoiceKey === 'string' ? tr.invoiceKey : undefined,
        createdAt:
          typeof tr.createdAt === 'string'
            ? tr.createdAt
            : new Date().toISOString(),
        updatedAt:
          typeof tr.updatedAt === 'string'
            ? tr.updatedAt
            : new Date().toISOString(),
      });
    }
  }

  const boxes: JfSavingsBox[] = [];
  if (Array.isArray(obj.boxes)) {
    for (const bx of obj.boxes) {
      if (!bx || typeof bx !== 'object') continue;
      const r = bx as Record<string, unknown>;
      if (typeof r.id !== 'string' || !r.id.trim()) continue;
      if (typeof r.name !== 'string' || !r.name.trim()) continue;
      if (typeof r.profileId !== 'string' || !profileIds.has(r.profileId)) {
        continue;
      }
      boxes.push({
        id: r.id,
        profileId: r.profileId,
        name: r.name.trim(),
        color: isValidHexColor(r.color) ? r.color : '#059669',
        initialBalanceCents:
          typeof r.initialBalanceCents === 'number' &&
          Number.isFinite(r.initialBalanceCents)
            ? Math.max(0, Math.trunc(r.initialBalanceCents))
            : 0,
        goalCents:
          typeof r.goalCents === 'number' && Number.isFinite(r.goalCents)
            ? Math.max(0, Math.trunc(r.goalCents))
            : 0,
        createdAt:
          typeof r.createdAt === 'string'
            ? r.createdAt
            : new Date().toISOString(),
      });
    }
  }
  const boxIds = new Set(boxes.map((b) => b.id));

  const boxMovements: JfBoxMovement[] = [];
  if (Array.isArray(obj.boxMovements)) {
    for (const mv of obj.boxMovements) {
      if (!mv || typeof mv !== 'object') continue;
      const r = mv as Record<string, unknown>;
      if (typeof r.id !== 'string' || !r.id.trim()) continue;
      if (typeof r.boxId !== 'string' || !boxIds.has(r.boxId)) continue;
      if (typeof r.profileId !== 'string' || !profileIds.has(r.profileId)) {
        continue;
      }
      const type =
        r.type === 'deposit' || r.type === 'withdraw' || r.type === 'yield'
          ? r.type
          : null;
      if (!type || !isValidIsoDate(r.date)) continue;
      if (typeof r.amountCents !== 'number' || !Number.isFinite(r.amountCents)) {
        continue;
      }
      const rawAmount = Math.trunc(r.amountCents);
      if (type !== 'yield' && rawAmount <= 0) continue;
      if (type === 'yield' && rawAmount === 0) continue;
      boxMovements.push({
        id: r.id,
        boxId: r.boxId,
        profileId: r.profileId,
        type,
        amountCents: rawAmount,
        description:
          typeof r.description === 'string' && r.description.trim()
            ? r.description.trim()
            : type === 'deposit'
              ? 'Aporte'
              : type === 'withdraw'
                ? 'Resgate'
                : 'Rendimento',
        date: r.date,
        createdAt:
          typeof r.createdAt === 'string'
            ? r.createdAt
            : new Date().toISOString(),
      });
    }
  }

  const investments: JfInvestmentPosition[] = [];
  if (Array.isArray(obj.investments)) {
    const seenTickers = new Set<string>();
    for (const inv of obj.investments) {
      if (!inv || typeof inv !== 'object') continue;
      const r = inv as Record<string, unknown>;
      if (typeof r.ticker !== 'string') continue;
      const ticker = r.ticker.trim().toUpperCase();
      if (!/^[A-Z0-9.:-]{1,24}$/.test(ticker) || seenTickers.has(ticker)) {
        continue;
      }
      if (
        typeof r.quantity !== 'number' ||
        !Number.isFinite(r.quantity) ||
        r.quantity <= 0
      ) {
        continue;
      }
      const currency: 'BRL' | 'USD' = r.currency === 'USD' ? 'USD' : 'BRL';
      seenTickers.add(ticker);
      investments.push({
        ticker,
        quantity: r.quantity,
        currency,
      });
    }
  }

  const rawActive =
    typeof obj.activeProfileId === 'string' ? obj.activeProfileId : '';
  const activeProfileId =
    rawActive === 'all' || profileIds.has(rawActive)
      ? rawActive
      : safeProfiles[0].id;

  return {
    activeProfileId,
    profiles: safeProfiles,
    categories: safeCategories,
    transactions,
    cards,
    cardPurchases,
    paidInvoices,
    recurring,
    boxes,
    boxMovements,
    investments,
  };
}

export function loadSavedJfState(): JfState {
  try {
    const raw = localStorage.getItem(JF_STORAGE_KEY);
    if (!raw) return createDefaultJfState();
    return sanitizeJfState(JSON.parse(raw));
  } catch {
    return createDefaultJfState();
  }
}

export function saveJfState(state: JfState): void {
  try {
    localStorage.setItem(JF_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignora falha de cota do localStorage
  }
}
