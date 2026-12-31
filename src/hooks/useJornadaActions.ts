import { useCallback, type Dispatch, type SetStateAction } from 'react';
import type {
  JfBoxMovement,
  JfCard,
  JfCardInvoiceSummary,
  JfCardPurchase,
  JfCategory,
  JfProfile,
  JfRecurringRule,
  JfSavingsBox,
  JfState,
  JfTransaction,
} from '../types/jornada';
import {
  computeCardInvoiceSummary,
  computeDefaultStartInvoiceYm,
  formatYearMonthLabel,
  getTodayIsoDate,
} from '../utils/jornadaMath';
import { createId } from '../utils/jornadaStorage';
import type { JfTransactionDraft } from '../components/jornada/JornadaTransactionModal';

interface UseJornadaActionsParams {
  setState: Dispatch<SetStateAction<JfState>>;
  setYearMonth: Dispatch<SetStateAction<string>>;
  yearMonth: string;
  showNotice: (msg: string, withUndo?: JfState) => void;
}

export function useJornadaActions({
  setState,
  setYearMonth,
  yearMonth,
  showNotice,
}: UseJornadaActionsParams) {
  const handleSaveTransaction = useCallback(
    (draft: JfTransactionDraft) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        if (draft.id) {
          return {
            ...prev,
            transactions: prev.transactions.map((tx) =>
              tx.id === draft.id
                ? {
                    ...tx,
                    profileId: draft.profileId,
                    categoryId: draft.categoryId,
                    type: draft.type,
                    status: draft.status,
                    amountCents: draft.amountCents,
                    description: draft.description,
                    date: draft.date,
                    notes: draft.notes,
                    updatedAt: nowIso,
                  }
                : tx,
            ),
          };
        }
        const nextTx: JfTransaction = {
          id: createId('tx'),
          profileId: draft.profileId,
          categoryId: draft.categoryId,
          type: draft.type,
          status: draft.status,
          amountCents: draft.amountCents,
          description: draft.description,
          date: draft.date,
          notes: draft.notes,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        return {
          ...prev,
          transactions: [nextTx, ...prev.transactions],
        };
      });
      // Ajusta o mês exibido automaticamente se o usuário lançou em outro mês
      setYearMonth(draft.date.slice(0, 7));
    },
    [setState, setYearMonth],
  );

  const handleToggleStatus = useCallback(
    (txId: string) => {
      const nowIso = new Date().toISOString();
      setState((prev) => ({
        ...prev,
        transactions: prev.transactions.map((tx) =>
          tx.id === txId
            ? {
                ...tx,
                status: tx.status === 'paid' ? 'pending' : 'paid',
                updatedAt: nowIso,
              }
            : tx,
        ),
      }));
    },
    [setState],
  );

  const handleDeleteTransaction = useCallback(
    (tx: JfTransaction) => {
      setState((prev) => {
        showNotice(`Lançamento "${tx.description}" removido.`, prev);
        const nextTransactions = prev.transactions.filter(
          (item) => item.id !== tx.id,
        );
        const nextPaidInvoices = { ...prev.paidInvoices };
        if (tx.invoiceKey) {
          const remainingPayments = nextTransactions.filter(
            (item) => item.invoiceKey === tx.invoiceKey && item.status === 'paid',
          );
          if (remainingPayments.length === 0) {
            delete nextPaidInvoices[tx.invoiceKey];
          } else {
            const sumPaid = remainingPayments.reduce(
              (s, item) => s + item.amountCents,
              0,
            );
            const prevRec = nextPaidInvoices[tx.invoiceKey];
            if (prevRec) {
              nextPaidInvoices[tx.invoiceKey] = {
                ...prevRec,
                amountCents: sumPaid,
                transactionId: remainingPayments[0].id,
              };
            }
          }
        }
        return {
          ...prev,
          transactions: nextTransactions,
          paidInvoices: nextPaidInvoices,
        };
      });
    },
    [setState, showNotice],
  );

  const handleSaveCard = useCallback(
    (card: JfCard) => {
      setState((prev) => {
        const exists = prev.cards.some((c) => c.id === card.id);
        return {
          ...prev,
          cards: exists
            ? prev.cards.map((c) => (c.id === card.id ? card : c))
            : [...prev.cards, card],
        };
      });
    },
    [setState],
  );

  const handleDeleteCard = useCallback(
    (cardId: string) => {
      setState((prev) => {
        const hasPurchases = prev.cardPurchases.some((p) => p.cardId === cardId);
        if (hasPurchases) return prev;
        const nextPaidInvoices = { ...prev.paidInvoices };
        for (const [key, rec] of Object.entries(nextPaidInvoices)) {
          if (rec.cardId === cardId) delete nextPaidInvoices[key];
        }
        return {
          ...prev,
          cards: prev.cards.filter((c) => c.id !== cardId),
          recurring: prev.recurring.map((r) =>
            r.cardId === cardId ? { ...r, cardId: undefined } : r,
          ),
          paidInvoices: nextPaidInvoices,
        };
      });
    },
    [setState],
  );

  const handleSavePurchase = useCallback(
    (purchase: JfCardPurchase) => {
      setState((prev) => ({
        ...prev,
        cardPurchases: [purchase, ...prev.cardPurchases],
      }));
      showNotice(
        purchase.installments > 1
          ? `Compra "${purchase.description}" lançada em ${purchase.installments}x.`
          : `Compra "${purchase.description}" lançada no cartão.`,
      );
    },
    [setState, showNotice],
  );

  const handleDeletePurchase = useCallback(
    (purchase: JfCardPurchase) => {
      setState((prev) => {
        showNotice(`Compra "${purchase.description}" removida.`, prev);
        return {
          ...prev,
          cardPurchases: prev.cardPurchases.filter((p) => p.id !== purchase.id),
        };
      });
    },
    [setState, showNotice],
  );

  const handlePayInvoice = useCallback(
    (
      invoice: JfCardInvoiceSummary,
      amountCents?: number,
      paymentDate?: string,
    ) => {
      const safeAmount = Math.trunc(amountCents ?? invoice.remainingCents);
      if (safeAmount <= 0) return;
      const safeDate =
        paymentDate && /^\d{4}-\d{2}-\d{2}$/.test(paymentDate)
          ? paymentDate
          : getTodayIsoDate();
      const nowIso = new Date().toISOString();

      setState((prev) => {
        const txId = createId('tx');
        const monthLabel = formatYearMonthLabel(invoice.invoiceYm);
        const isPartial =
          invoice.remainingCents > 0 && safeAmount < invoice.remainingCents;
        const isAdvance =
          safeAmount > invoice.remainingCents || invoice.totalCents === 0;
        const label = isAdvance
          ? `Adiantamento fatura ${invoice.card.name} (${monthLabel})`
          : isPartial
            ? `Pagamento parcial ${invoice.card.name} (${monthLabel})`
            : `Fatura ${invoice.card.name} (${monthLabel})`;

        const nextTx: JfTransaction = {
          id: txId,
          profileId: invoice.card.profileId,
          categoryId: '',
          type: 'expense',
          status: 'paid',
          amountCents: safeAmount,
          description: label,
          date: safeDate,
          invoiceKey: invoice.key,
          createdAt: nowIso,
          updatedAt: nowIso,
        };

        const nextTransactions = [nextTx, ...prev.transactions];
        const totalPaidNow = nextTransactions
          .filter((tx) => tx.invoiceKey === invoice.key && tx.status === 'paid')
          .reduce((sum, tx) => sum + tx.amountCents, 0);

        const nextPaidInvoices = { ...prev.paidInvoices };
        if (totalPaidNow >= invoice.totalCents) {
          nextPaidInvoices[invoice.key] = {
            key: invoice.key,
            cardId: invoice.card.id,
            invoiceYm: invoice.invoiceYm,
            amountCents: totalPaidNow,
            transactionId: txId,
            paidAt: nowIso,
          };
        } else {
          delete nextPaidInvoices[invoice.key];
        }

        showNotice(
          isAdvance
            ? `Adiantamento registrado em ${invoice.card.name}.`
            : isPartial
              ? `Pagamento parcial registrado em ${invoice.card.name}.`
              : `${label} marcada como paga.`,
          prev,
        );
        return {
          ...prev,
          transactions: nextTransactions,
          paidInvoices: nextPaidInvoices,
        };
      });
    },
    [setState, showNotice],
  );

  const handleSaveRecurring = useCallback(
    (rule: JfRecurringRule) => {
      setState((prev) => {
        const exists = prev.recurring.some((r) => r.id === rule.id);
        return {
          ...prev,
          recurring: exists
            ? prev.recurring.map((r) => (r.id === rule.id ? rule : r))
            : [...prev.recurring, rule],
        };
      });
    },
    [setState],
  );

  const handleDeleteRecurring = useCallback(
    (ruleId: string) => {
      setState((prev) => {
        const target = prev.recurring.find((r) => r.id === ruleId);
        if (target) {
          showNotice(`Recorrente "${target.description}" removida.`, prev);
        }
        return {
          ...prev,
          recurring: prev.recurring.filter((r) => r.id !== ruleId),
        };
      });
    },
    [setState, showNotice],
  );

  const handleToggleRecurringActive = useCallback(
    (ruleId: string) => {
      setState((prev) => ({
        ...prev,
        recurring: prev.recurring.map((r) =>
          r.id === ruleId ? { ...r, active: !r.active } : r,
        ),
      }));
    },
    [setState],
  );

  const handlePayRecurringInMonth = useCallback(
    (rule: JfRecurringRule, ym: string) => {
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const existing = prev.transactions.find(
          (tx) => tx.recurringId === rule.id && tx.recurringYm === ym,
        );
        if (existing) {
          if (existing.status === 'paid') return prev;
          showNotice(
            rule.type === 'income'
              ? `"${rule.description}" marcada como recebida.`
              : `"${rule.description}" marcada como paga.`,
          );
          return {
            ...prev,
            transactions: prev.transactions.map((tx) =>
              tx.id === existing.id
                ? { ...tx, status: 'paid', updatedAt: nowIso }
                : tx,
            ),
          };
        }
        const dayStr = String(
          Math.min(28, Math.max(1, rule.dayOfMonth)),
        ).padStart(2, '0');
        const nextTx: JfTransaction = {
          id: createId('tx'),
          profileId: rule.profileId,
          categoryId: rule.categoryId,
          type: rule.type,
          status: 'paid',
          amountCents: rule.amountCents,
          description: rule.description,
          date: `${ym}-${dayStr}`,
          notes: rule.notes,
          recurringId: rule.id,
          recurringYm: ym,
          createdAt: nowIso,
          updatedAt: nowIso,
        };
        showNotice(
          rule.type === 'income'
            ? `"${rule.description}" recebida em ${formatYearMonthLabel(ym)}.`
            : `"${rule.description}" paga em ${formatYearMonthLabel(ym)}.`,
        );
        return {
          ...prev,
          transactions: [nextTx, ...prev.transactions],
        };
      });
    },
    [setState, showNotice],
  );

  const handlePayRecurringOnCard = useCallback(
    (rule: JfRecurringRule, ym: string, cardId: string) => {
      if (rule.type !== 'expense') return;
      const nowIso = new Date().toISOString();
      setState((prev) => {
        const card = prev.cards.find((c) => c.id === cardId);
        if (!card) return prev;
        const alreadyInTx = prev.transactions.some(
          (tx) => tx.recurringId === rule.id && tx.recurringYm === ym,
        );
        const alreadyInCard = prev.cardPurchases.some(
          (cp) => cp.recurringId === rule.id && cp.recurringYm === ym,
        );
        if (alreadyInTx || alreadyInCard) return prev;

        const dayStr = String(
          Math.min(28, Math.max(1, rule.dayOfMonth)),
        ).padStart(2, '0');
        const purchaseDate = `${ym}-${dayStr}`;
        const targetInvoiceYm = computeDefaultStartInvoiceYm(
          purchaseDate,
          card.closingDay,
        );
        const nextPurchase: JfCardPurchase = {
          id: createId('cp'),
          cardId: card.id,
          profileId: card.profileId,
          categoryId: rule.categoryId,
          description: rule.description,
          purchaseDate,
          totalAmountCents: rule.amountCents,
          installments: 1,
          startInvoiceYm: targetInvoiceYm,
          recurringId: rule.id,
          recurringYm: ym,
          notes: rule.notes,
          createdAt: nowIso,
        };
        const invoiceBefore = computeCardInvoiceSummary(
          prev,
          card,
          targetInvoiceYm,
        );
        showNotice(
          invoiceBefore.isPaid && invoiceBefore.overpaidCents < rule.amountCents
            ? `"${rule.description}" lançada em ${card.name} (${formatYearMonthLabel(targetInvoiceYm)}). O restante voltou para Pendentes.`
            : `"${rule.description}" lançada na fatura de ${formatYearMonthLabel(targetInvoiceYm)} (${card.name}).`,
          prev,
        );
        return {
          ...prev,
          cardPurchases: [nextPurchase, ...prev.cardPurchases],
        };
      });
    },
    [setState, showNotice],
  );

  const handleSaveCategory = useCallback(
    (cat: JfCategory) => {
      setState((prev) => {
        const exists = prev.categories.some((c) => c.id === cat.id);
        return {
          ...prev,
          categories: exists
            ? prev.categories.map((c) => (c.id === cat.id ? cat : c))
            : [...prev.categories, cat],
        };
      });
    },
    [setState],
  );

  const handleDeleteCategory = useCallback(
    (catId: string) => {
      setState((prev) => ({
        ...prev,
        categories: prev.categories.filter((c) => c.id !== catId),
      }));
    },
    [setState],
  );

  const handleSaveProfile = useCallback(
    (profile: JfProfile) => {
      setState((prev) => {
        const exists = prev.profiles.some((p) => p.id === profile.id);
        return {
          ...prev,
          profiles: exists
            ? prev.profiles.map((p) => (p.id === profile.id ? profile : p))
            : [...prev.profiles, profile],
        };
      });
    },
    [setState],
  );

  const handleDeleteProfile = useCallback(
    (profileId: string) => {
      setState((prev) => {
        const nextProfiles = prev.profiles.filter((p) => p.id !== profileId);
        if (nextProfiles.length === 0) return prev;
        const nextActive =
          prev.activeProfileId === profileId
            ? nextProfiles[0].id
            : prev.activeProfileId;
        return {
          ...prev,
          profiles: nextProfiles,
          activeProfileId: nextActive,
        };
      });
    },
    [setState],
  );

  const handleLaunchSalary = useCallback(
    (params: {
      amountCents: number;
      description: string;
      profileId: string;
      categoryId: string;
      dayOfMonth: number;
      yearMonth: string;
    }) => {
      const nowIso = new Date().toISOString();
      const dayStr = String(
        Math.min(28, Math.max(1, params.dayOfMonth)),
      ).padStart(2, '0');
      const nextTx: JfTransaction = {
        id: createId('tx'),
        profileId: params.profileId,
        categoryId: params.categoryId,
        type: 'income',
        status: 'pending',
        amountCents: params.amountCents,
        description: params.description,
        date: `${params.yearMonth}-${dayStr}`,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      setState((prev) => ({
        ...prev,
        transactions: [nextTx, ...prev.transactions],
      }));
      showNotice(
        `"${params.description}" lançado em ${formatYearMonthLabel(params.yearMonth)} como pendente.`,
      );
    },
    [setState, showNotice],
  );

  const handleCreateRecurringSalary = useCallback(
    (params: {
      amountCents: number;
      description: string;
      profileId: string;
      categoryId: string;
      dayOfMonth: number;
      startYm: string;
    }) => {
      const nextRule: JfRecurringRule = {
        id: createId('rec'),
        profileId: params.profileId,
        categoryId: params.categoryId,
        type: 'income',
        description: params.description,
        amountCents: params.amountCents,
        dayOfMonth: Math.min(28, Math.max(1, params.dayOfMonth)),
        startYm: params.startYm,
        active: true,
        createdAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        recurring: [nextRule, ...prev.recurring],
      }));
      showNotice(`"${params.description}" adicionado em Recorrentes.`);
    },
    [setState, showNotice],
  );

  const handleQuickInvest = useCallback(
    (amountCents: number, type: 'deposit' | 'withdraw') => {
      if (amountCents <= 0) return;
      const nowIso = new Date().toISOString();
      const today = getTodayIsoDate();
      const date = today.startsWith(yearMonth) ? today : `${yearMonth}-01`;

      setState((prev) => {
        const targetProfileId =
          prev.activeProfileId === 'all'
            ? prev.profiles[0]?.id
            : prev.activeProfileId;
        if (!targetProfileId) return prev;

        // Reaproveita automaticamente o primeiro registro interno de investimentos do perfil (sem exigir criar caixinha)
        let box = prev.boxes.find((b) => b.profileId === targetProfileId);
        let nextBoxes = prev.boxes;
        if (!box) {
          box = {
            id: `box_invest_${targetProfileId}`,
            profileId: targetProfileId,
            name: 'Investimentos',
            color: '#059669',
            initialBalanceCents: 0,
            goalCents: 0,
            createdAt: nowIso,
          } satisfies JfSavingsBox;
          nextBoxes = [...prev.boxes, box];
        }

        const movement: JfBoxMovement = {
          id: createId('bmv'),
          boxId: box.id,
          profileId: targetProfileId,
          type,
          amountCents,
          description:
            type === 'deposit' ? 'Investimentos' : 'Resgate investimentos',
          date,
          createdAt: nowIso,
        };

        showNotice(
          type === 'deposit'
            ? 'Saída rápida registrada em Investimentos.'
            : 'Valor resgatado de volta para a conta.',
        );

        return {
          ...prev,
          boxes: nextBoxes,
          boxMovements: [movement, ...prev.boxMovements],
        };
      });
    },
    [setState, yearMonth, showNotice],
  );

  const handleDeleteBoxMovement = useCallback(
    (movement: JfBoxMovement) => {
      setState((prev) => {
        showNotice(`Saída "${movement.description}" removida.`, prev);
        return {
          ...prev,
          boxMovements: prev.boxMovements.filter((mv) => mv.id !== movement.id),
        };
      });
    },
    [setState, showNotice],
  );

  return {
    handleSaveTransaction,
    handleToggleStatus,
    handleDeleteTransaction,
    handleSaveCard,
    handleDeleteCard,
    handleSavePurchase,
    handleDeletePurchase,
    handlePayInvoice,
    handleSaveRecurring,
    handleDeleteRecurring,
    handleToggleRecurringActive,
    handlePayRecurringInMonth,
    handlePayRecurringOnCard,
    handleSaveCategory,
    handleDeleteCategory,
    handleSaveProfile,
    handleDeleteProfile,
    handleLaunchSalary,
    handleCreateRecurringSalary,
    handleQuickInvest,
    handleDeleteBoxMovement,
  };
}
