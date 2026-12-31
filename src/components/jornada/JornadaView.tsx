import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import {
  ArrowLeft,
  BarChart3,
  Calculator,
  CreditCard,
  LayoutDashboard,
  ListOrdered,
  Plus,
  Repeat,
  Tag,
  Users,
} from 'lucide-react';
import { useJornadaActions } from '../../hooks/useJornadaActions';
import { useJornadaSync } from '../../hooks/useJornadaSync';
import type {
  JfState,
  JfTabKey,
  JfTransaction,
  JfTransactionType,
} from '../../types/jornada';
import {
  computeMonthlySummary,
  getCurrentYearMonth,
  getTodayIsoDate,
} from '../../utils/jornadaMath';
import { loadSavedJfState, saveJfState } from '../../utils/jornadaStorage';
import { ScreenHeader } from '../ScreenHeader';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import { ToastNotice } from '../ToastNotice';
import { JornadaCards } from './JornadaCards';
import { JornadaCategories } from './JornadaCategories';
import { JornadaDashboard } from './JornadaDashboard';
import { JornadaMonthBar } from './JornadaMonthBar';
import { JornadaProfileMenu } from './JornadaProfileMenu';
import { JornadaProfiles } from './JornadaProfiles';
import { JornadaRecurring } from './JornadaRecurring';
import { JornadaReports } from './JornadaReports';
import { JornadaSalaryCalculator } from './JornadaSalaryCalculator';
import { JornadaTransactionModal } from './JornadaTransactionModal';
import { JornadaTransactions } from './JornadaTransactions';

interface JornadaViewProps {
  user: User | null;
  onVoltar: () => void;
}

const TAB_OPTIONS: readonly SegmentedTabOption<JfTabKey>[] = [
  {
    value: 'dashboard',
    label: 'Resumo',
    icon: <LayoutDashboard className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'lancamentos',
    label: 'Lançamentos',
    icon: <ListOrdered className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'cartoes',
    label: 'Cartões',
    icon: <CreditCard className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'recorrentes',
    label: 'Recorrentes',
    icon: <Repeat className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'relatorios',
    label: 'Relatórios',
    icon: <BarChart3 className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'salario',
    label: 'Salário',
    icon: <Calculator className="w-4 h-4" aria-hidden="true" />,
  },
  {
    value: 'categorias',
    label: 'Categorias',
    icon: <Tag className="w-4 h-4" aria-hidden="true" />,
  },
];

export function JornadaView({ user, onVoltar }: JornadaViewProps) {
  const [state, setState] = useState<JfState>(() => loadSavedJfState());
  const [hydrated] = useState(true);
  const [activeTab, setActiveTab] = useState<JfTabKey>('dashboard');
  const [yearMonth, setYearMonth] = useState<string>(() => getCurrentYearMonth());

  const [txModalOpen, setTxModalOpen] = useState(false);
  const [editingTx, setEditingTx] = useState<JfTransaction | null>(null);
  const [defaultTxType, setDefaultTxType] = useState<JfTransactionType>('expense');

  const [noticeText, setNoticeText] = useState<string | null>(null);
  const [undoState, setUndoState] = useState<JfState | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    saveJfState(state);
  }, [state, hydrated]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = useCallback((msg: string, withUndo?: JfState) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNoticeText(msg);
    setUndoState(withUndo ?? null);
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeText(null);
      setUndoState(null);
      noticeTimerRef.current = null;
    }, 6000);
  }, []);

  const handleHydrateFromCloud = useCallback((cloudState: JfState) => {
    saveJfState(cloudState);
    setState(cloudState);
  }, []);

  useJornadaSync(user, hydrated, state, handleHydrateFromCloud, 'finance');

  const actions = useJornadaActions({
    setState,
    setYearMonth,
    yearMonth,
    showNotice,
  });

  const summary = useMemo(
    () => computeMonthlySummary(state, yearMonth, state.activeProfileId),
    [state, yearMonth],
  );

  const openNewTxModal = useCallback((type: JfTransactionType = 'expense') => {
    setEditingTx(null);
    setDefaultTxType(type);
    setTxModalOpen(true);
  }, []);

  const openEditTxModal = useCallback((tx: JfTransaction) => {
    setEditingTx(tx);
    setDefaultTxType(tx.type);
    setTxModalOpen(true);
  }, []);

  const monthInvestmentMovements = useMemo(() => {
    const start = `${yearMonth}-01`;
    const end = `${yearMonth}-31`;
    return state.boxMovements
      .filter((mv) => {
        if (
          state.activeProfileId !== 'all' &&
          mv.profileId !== state.activeProfileId
        ) {
          return false;
        }
        return mv.type !== 'yield' && mv.date >= start && mv.date <= end;
      })
      .sort(
        (a, b) =>
          b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt),
      );
  }, [state.boxMovements, state.activeProfileId, yearMonth]);

  const defaultModalDate = useMemo(() => {
    const today = getTodayIsoDate();
    return today.startsWith(yearMonth) ? today : `${yearMonth}-01`;
  }, [yearMonth]);

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      <ScreenHeader
        title="Finanças"
        onVoltar={onVoltar}
        actions={
          <>
            <JornadaProfileMenu
              profiles={state.profiles}
              activeProfileId={state.activeProfileId}
              isProfilesTabActive={activeTab === 'perfis'}
              onSelectProfile={(profileId) =>
                setState((p) => ({ ...p, activeProfileId: profileId }))
              }
              onManageProfiles={() => setActiveTab('perfis')}
            />

            <button
              type="button"
              onClick={() => openNewTxModal('expense')}
              className="min-h-[40px] px-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer shadow-2xs whitespace-nowrap"
            >
              <Plus className="w-4 h-4" aria-hidden="true" />
              <span className="hidden sm:inline">Novo lançamento</span>
              <span className="sm:hidden">Novo</span>
            </button>
          </>
        }
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        {/* Abas principais + Navegador de mês */}
        <section className="space-y-4">
          <div className="flex justify-center min-w-0">
            <SegmentedTabs
              options={TAB_OPTIONS}
              value={activeTab}
              onChange={setActiveTab}
              ariaLabel="Seções de Finanças"
              roleMode="tablist"
            />
          </div>

          {activeTab !== 'categorias' && activeTab !== 'perfis' && (
            <JornadaMonthBar yearMonth={yearMonth} onChange={setYearMonth} />
          )}
        </section>

        {/* Conteúdo da aba ativa */}
        {activeTab === 'dashboard' && (
          <JornadaDashboard
            summary={summary}
            categories={state.categories}
            cards={state.cards}
            investmentMovements={monthInvestmentMovements}
            onToggleStatus={actions.handleToggleStatus}
            onEditTransaction={openEditTxModal}
            onNewTransaction={openNewTxModal}
            onPayInvoice={actions.handlePayInvoice}
            onPayRecurring={actions.handlePayRecurringInMonth}
            onPayRecurringOnCard={actions.handlePayRecurringOnCard}
            onQuickInvest={actions.handleQuickInvest}
            onDeleteInvestmentMovement={actions.handleDeleteBoxMovement}
            onOpenLedger={() => setActiveTab('lancamentos')}
            onOpenCards={() => setActiveTab('cartoes')}
            onOpenRecurring={() => setActiveTab('recorrentes')}
          />
        )}

        {activeTab === 'lancamentos' && (
          <JornadaTransactions
            transactions={summary.monthTransactions}
            categories={state.categories}
            profiles={state.profiles}
            showProfileColumn={
              state.activeProfileId === 'all' || state.profiles.length > 1
            }
            onToggleStatus={actions.handleToggleStatus}
            onEdit={openEditTxModal}
            onDelete={actions.handleDeleteTransaction}
          />
        )}

        {activeTab === 'cartoes' && (
          <JornadaCards
            state={state}
            yearMonth={yearMonth}
            onSaveCard={actions.handleSaveCard}
            onDeleteCard={actions.handleDeleteCard}
            onSavePurchase={actions.handleSavePurchase}
            onDeletePurchase={actions.handleDeletePurchase}
            onPayInvoice={actions.handlePayInvoice}
            onDeleteInvoicePayment={actions.handleDeleteTransaction}
          />
        )}

        {activeTab === 'recorrentes' && (
          <JornadaRecurring
            state={state}
            yearMonth={yearMonth}
            onSaveRule={actions.handleSaveRecurring}
            onDeleteRule={actions.handleDeleteRecurring}
            onToggleRuleActive={actions.handleToggleRecurringActive}
            onPayRecurringInMonth={actions.handlePayRecurringInMonth}
            onPayRecurringOnCard={actions.handlePayRecurringOnCard}
            onOpenCards={() => setActiveTab('cartoes')}
            onToggleTransactionStatus={actions.handleToggleStatus}
          />
        )}

        {activeTab === 'relatorios' && (
          <JornadaReports
            state={state}
            yearMonth={yearMonth}
            onSelectMonth={(ym) => {
              setYearMonth(ym);
              setActiveTab('dashboard');
            }}
          />
        )}

        {activeTab === 'salario' && (
          <JornadaSalaryCalculator
            state={state}
            yearMonth={yearMonth}
            onLaunchSalary={actions.handleLaunchSalary}
            onCreateRecurringSalary={actions.handleCreateRecurringSalary}
          />
        )}

        {activeTab === 'categorias' && (
          <JornadaCategories
            categories={state.categories}
            transactions={state.transactions}
            onSaveCategory={actions.handleSaveCategory}
            onDeleteCategory={actions.handleDeleteCategory}
          />
        )}

        {activeTab === 'perfis' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" aria-hidden="true" />
                <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900">
                  Gerenciar perfis
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('dashboard')}
                className="min-h-[40px] px-3 sm:px-3.5 py-1.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 text-xs sm:text-sm font-medium text-slate-700 hover:text-slate-900 inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                <span>Voltar ao Resumo</span>
              </button>
            </div>
            <JornadaProfiles
              state={state}
              onSaveProfile={actions.handleSaveProfile}
              onDeleteProfile={actions.handleDeleteProfile}
            />
          </div>
        )}
      </main>

      <JornadaTransactionModal
        open={txModalOpen}
        editing={editingTx}
        profiles={state.profiles}
        categories={state.categories}
        cards={state.cards}
        defaultProfileId={
          state.activeProfileId === 'all'
            ? state.profiles[0]?.id ?? ''
            : state.activeProfileId
        }
        defaultDate={defaultModalDate}
        defaultType={defaultTxType}
        onClose={() => setTxModalOpen(false)}
        onSave={actions.handleSaveTransaction}
        onSaveCardPurchase={actions.handleSavePurchase}
        onOpenCards={() => setActiveTab('cartoes')}
      />

      {noticeText && (
        <ToastNotice
          message={noticeText}
          onUndo={
            undoState
              ? () => {
                  setState(undoState);
                  setNoticeText(null);
                  setUndoState(null);
                }
              : undefined
          }
        />
      )}
    </div>
  );
}
