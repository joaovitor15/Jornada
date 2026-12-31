import { useMemo, useState } from 'react';
import { BarChart3, Download } from 'lucide-react';
import type { JfState } from '../../types/jornada';
import {
  buildTransactionsCsv,
  computePeriodReport,
} from '../../utils/jornadaReports';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import { ReportsBalanceChart } from './reports/ReportsBalanceChart';
import { ReportsBreakdown } from './reports/ReportsBreakdown';
import { ReportsFlowChart } from './reports/ReportsFlowChart';
import { ReportsKpiRow } from './reports/ReportsKpiRow';

const PERIOD_OPTIONS: readonly SegmentedTabOption<'6' | '12'>[] = [
  { value: '6', label: '6 meses' },
  { value: '12', label: '12 meses' },
];

const REPORT_MODE_OPTIONS: readonly SegmentedTabOption<'paid' | 'projected'>[] = [
  { value: 'paid', label: 'Realizado' },
  { value: 'projected', label: 'Com previsto' },
];

interface JornadaReportsProps {
  state: JfState;
  yearMonth: string;
  onSelectMonth: (ym: string) => void;
}

export function JornadaReports({
  state,
  yearMonth,
  onSelectMonth,
}: JornadaReportsProps) {
  const [monthCount, setMonthCount] = useState<6 | 12>(6);
  const [mode, setMode] = useState<'paid' | 'projected'>('paid');

  const report = useMemo(
    () =>
      computePeriodReport(state, yearMonth, monthCount, state.activeProfileId),
    [state, yearMonth, monthCount, state.activeProfileId],
  );

  const displayIncomeCents =
    mode === 'paid' ? report.totalIncomeCents : report.totalProjectedIncomeCents;
  const displayExpenseCents =
    mode === 'paid'
      ? report.totalExpenseCents
      : report.totalProjectedExpenseCents;
  const displayResultCents = displayIncomeCents - displayExpenseCents;
  const displaySavingsPct =
    displayIncomeCents > 0
      ? ((displayIncomeCents - displayExpenseCents) / displayIncomeCents) * 100
      : null;

  const hasAnyData =
    report.months.some(
      (m) =>
        m.projectedIncomeCents > 0 ||
        m.projectedExpenseCents > 0 ||
        m.currentBalanceCents !== 0,
    ) || report.periodTransactions.length > 0;

  const categoryNameById = useMemo(
    () => new Map(state.categories.map((c) => [c.id, c.name])),
    [state.categories],
  );

  const handleExportCsv = () => {
    const csv = buildTransactionsCsv(report.periodTransactions, state);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `jornada-financeira-${monthCount}m-${yearMonth}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      {/* Barra de controles */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3">
          <SegmentedTabs
            options={PERIOD_OPTIONS}
            value={String(monthCount) as '6' | '12'}
            onChange={(val) => setMonthCount(val === '12' ? 12 : 6)}
            ariaLabel="Período do relatório"
            roleMode="group"
            align="start"
            fullWidth={false}
          />

          <SegmentedTabs
            options={REPORT_MODE_OPTIONS}
            value={mode}
            onChange={setMode}
            ariaLabel="Modo de cálculo do relatório"
            roleMode="group"
            align="start"
            fullWidth={false}
          />
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={report.periodTransactions.length === 0}
          className="min-h-[38px] px-3.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed text-slate-800 text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <Download className="w-4 h-4" aria-hidden="true" />
          <span>Exportar CSV</span>
        </button>
      </div>

      <ReportsKpiRow
        monthCount={monthCount}
        mode={mode}
        displayIncomeCents={displayIncomeCents}
        displayExpenseCents={displayExpenseCents}
        displayResultCents={displayResultCents}
        displaySavingsPct={displaySavingsPct}
      />

      {!hasAnyData ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/50 p-8 sm:p-10 text-center space-y-2">
          <BarChart3
            className="w-8 h-8 text-slate-400 mx-auto"
            aria-hidden="true"
          />
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            Sem dados suficientes neste período
          </h3>
          <p className="text-sm text-slate-600 max-w-md mx-auto">
            Registre receitas, despesas, faturas ou contas fixas para visualizar os gráficos de evolução mensal.
          </p>
        </div>
      ) : (
        <>
          <ReportsFlowChart
            months={report.months}
            yearMonth={yearMonth}
            mode={mode}
            onSelectMonth={onSelectMonth}
          />

          <ReportsBalanceChart
            months={report.months}
            yearMonth={yearMonth}
            onSelectMonth={onSelectMonth}
          />

          <ReportsBreakdown
            monthCount={monthCount}
            expenseCategories={report.expenseCategories}
            incomeCategories={report.incomeCategories}
            topExpenses={report.topExpenses}
            categoryNameById={categoryNameById}
          />
        </>
      )}
    </div>
  );
}
