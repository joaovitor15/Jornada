import { useMemo, useState } from 'react';
import {
  Calculator,
  Check,
  ChevronDown,
  ChevronUp,
  Plus,
  Repeat,
} from 'lucide-react';
import type { JfState } from '../../types/jornada';
import {
  formatCurrencyCents,
  formatYearMonthLabel,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../../utils/jornadaMath';
import { calculateNetSalary2026 } from '../../utils/jornadaSalary';

interface JornadaSalaryCalculatorProps {
  state: JfState;
  yearMonth: string;
  onLaunchSalary: (params: {
    amountCents: number;
    description: string;
    profileId: string;
    categoryId: string;
    dayOfMonth: number;
    yearMonth: string;
  }) => void;
  onCreateRecurringSalary: (params: {
    amountCents: number;
    description: string;
    profileId: string;
    categoryId: string;
    dayOfMonth: number;
    startYm: string;
  }) => void;
}

export function JornadaSalaryCalculator({
  state,
  yearMonth,
  onLaunchSalary,
  onCreateRecurringSalary,
}: JornadaSalaryCalculatorProps) {
  const [grossInput, setGrossInput] = useState('4.000,00');
  const [dependentsInput, setDependentsInput] = useState('0');
  const [alimonyInput, setAlimonyInput] = useState('0,00');
  const [applyVt6Pct, setApplyVt6Pct] = useState(false);
  const [otherAdditionsInput, setOtherAdditionsInput] = useState('0,00');
  const [otherDeductionsInput, setOtherDeductionsInput] = useState('0,00');
  const [showInssDetails, setShowInssDetails] = useState(false);

  const incomeCategories = useMemo(
    () => state.categories.filter((c) => c.type === 'income'),
    [state.categories],
  );
  const defaultSalaryCategory =
    incomeCategories.find((c) => c.name.toLowerCase().includes('sal'))?.id ??
    incomeCategories[0]?.id ??
    '';

  const [targetProfileId, setTargetProfileId] = useState(
    state.activeProfileId === 'all'
      ? state.profiles[0]?.id ?? ''
      : state.activeProfileId,
  );
  const [targetCategoryId, setTargetCategoryId] = useState(
    defaultSalaryCategory,
  );
  const [payDay, setPayDay] = useState('5');
  const [description, setDescription] = useState('Salário líquido');
  const [actionDone, setActionDone] = useState<'tx' | 'rec' | null>(null);

  const result = useMemo(() => {
    const grossCents = parseCurrencyToCents(grossInput, false) ?? 0;
    const alimonyCents = parseCurrencyToCents(alimonyInput, false) ?? 0;
    const otherAdditionsCents =
      parseCurrencyToCents(otherAdditionsInput, false) ?? 0;
    const otherDeductionsCents =
      parseCurrencyToCents(otherDeductionsInput, false) ?? 0;
    const dependents = Math.max(0, Math.trunc(Number(dependentsInput) || 0));

    return calculateNetSalary2026({
      grossCents,
      dependents,
      alimonyCents,
      applyVt6Pct,
      otherAdditionsCents,
      otherDeductionsCents,
    });
  }, [
    grossInput,
    dependentsInput,
    alimonyInput,
    applyVt6Pct,
    otherAdditionsInput,
    otherDeductionsInput,
  ]);

  const validProfileId = state.profiles.some((p) => p.id === targetProfileId)
    ? targetProfileId
    : state.profiles[0]?.id ?? '';
  const validCategoryId = incomeCategories.some(
    (c) => c.id === targetCategoryId,
  )
    ? targetCategoryId
    : defaultSalaryCategory;
  const clampedDay = Math.max(1, Math.min(28, Math.trunc(Number(payDay) || 5)));

  const canLaunch = result.netCents > 0 && Boolean(validProfileId);

  const handleLaunch = () => {
    if (!canLaunch) return;
    onLaunchSalary({
      amountCents: result.netCents,
      description: description.trim() || 'Salário líquido',
      profileId: validProfileId,
      categoryId: validCategoryId,
      dayOfMonth: clampedDay,
      yearMonth,
    });
    setActionDone('tx');
    window.setTimeout(() => setActionDone(null), 2500);
  };

  const handleCreateRecurring = () => {
    if (!canLaunch) return;
    onCreateRecurringSalary({
      amountCents: result.netCents,
      description: description.trim() || 'Salário líquido',
      profileId: validProfileId,
      categoryId: validCategoryId,
      dayOfMonth: clampedDay,
      startYm: yearMonth,
    });
    setActionDone('rec');
    window.setTimeout(() => setActionDone(null), 2500);
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Entradas */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-4 h-4 text-blue-600" aria-hidden="true" />
            <h2 className="text-xs font-bold uppercase tracking-wide text-slate-800">
              Simulação CLT (Tabelas 2026)
            </h2>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-slate-700">
              Salário bruto mensal (R$)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={grossInput}
              onChange={(e) => setGrossInput(maskCurrencyInput(e.target.value))}
              className="w-full min-h-[42px] rounded-xl border border-slate-300 bg-white px-3.5 text-base font-mono tabular-nums font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Dependentes (IRRF)
              </span>
              <input
                type="number"
                min={0}
                max={20}
                value={dependentsInput}
                onChange={(e) => setDependentsInput(e.target.value)}
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Pensão (R$)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={alimonyInput}
                onChange={(e) =>
                  setAlimonyInput(maskCurrencyInput(e.target.value))
                }
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Outros acréscimos (R$)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={otherAdditionsInput}
                onChange={(e) =>
                  setOtherAdditionsInput(maskCurrencyInput(e.target.value))
                }
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Outros descontos (R$)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={otherDeductionsInput}
                onChange={(e) =>
                  setOtherDeductionsInput(maskCurrencyInput(e.target.value))
                }
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>
          </div>

          <label className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 cursor-pointer">
            <div>
              <div className="text-xs font-semibold text-slate-800">
                Descontar Vale-Transporte (6%)
              </div>
              <div className="text-[11px] font-mono tabular-nums text-slate-500">
                {applyVt6Pct
                  ? `−${formatCurrencyCents(Math.round(result.grossCents * 0.06))}/mês`
                  : 'Desativado'}
              </div>
            </div>
            <input
              type="checkbox"
              checked={applyVt6Pct}
              onChange={(e) => setApplyVt6Pct(e.target.checked)}
              className="w-4 h-4 accent-blue-600 cursor-pointer"
            />
          </label>
        </div>

        {/* Demonstrativo líquido */}
        <div className="lg:col-span-7 space-y-4">
          <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
            <div className="p-5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Salário líquido estimado
                </div>
                <div className="font-mono tabular-nums text-3xl font-bold text-emerald-700 tracking-tight">
                  {formatCurrencyCents(result.netCents)}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums text-xs text-slate-600 space-y-0.5">
                <div>
                  Descontos:{' '}
                  <strong className="text-rose-700">
                    −{formatCurrencyCents(result.totalDeductionsCents)}
                  </strong>
                </div>
                <div>
                  {result.grossCents > 0
                    ? `${((result.netCents / (result.grossCents + result.otherAdditionsCents)) * 100).toFixed(1)}% do total bruto`
                    : '—'}
                </div>
              </div>
            </div>

            <div className="divide-y divide-slate-200 text-sm">
              <div className="px-5 py-3 flex items-center justify-between">
                <span className="font-medium text-slate-700">Salário bruto</span>
                <span className="font-mono tabular-nums font-semibold text-slate-900">
                  {formatCurrencyCents(result.grossCents)}
                </span>
              </div>

              {result.otherAdditionsCents > 0 && (
                <div className="px-5 py-3 flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    Outros acréscimos
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-emerald-700">
                    +{formatCurrencyCents(result.otherAdditionsCents)}
                  </span>
                </div>
              )}

              {/* INSS */}
              <div>
                <button
                  type="button"
                  onClick={() => setShowInssDetails((v) => !v)}
                  className="w-full px-5 py-3 flex items-center justify-between hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <span className="font-medium text-slate-700 inline-flex items-center gap-1.5">
                    <span>
                      INSS ({result.inssEffectivePct.toFixed(2)}% efetivo
                      {result.inssCapped ? ' · teto' : ''})
                    </span>
                    {showInssDetails ? (
                      <ChevronUp className="w-4 h-4 text-slate-400" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-slate-400" />
                    )}
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-rose-700">
                    −{formatCurrencyCents(result.inssCents)}
                  </span>
                </button>

                {showInssDetails && result.inssBrackets.length > 0 && (
                  <div className="px-5 pb-3 space-y-1.5 bg-slate-50/60 text-xs font-mono tabular-nums text-slate-600">
                    {result.inssBrackets.map((b) => (
                      <div
                        key={b.label}
                        className="flex items-center justify-between gap-2"
                      >
                        <span>
                          {b.label} ({b.ratePct.toFixed(1)}%)
                        </span>
                        <span>{formatCurrencyCents(b.taxCents)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* IRRF */}
              <div className="px-5 py-3 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    IRRF ({result.irrfEffectivePct.toFixed(2)}% efetivo)
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      result.irrfCents === 0
                        ? 'text-emerald-700'
                        : 'text-rose-700'
                    }`}
                  >
                    {result.irrfCents === 0
                      ? 'Isento'
                      : `−${formatCurrencyCents(result.irrfCents)}`}
                  </span>
                </div>
                <div className="text-[11px] text-slate-500 flex flex-wrap gap-x-2 gap-y-0.5">
                  <span>
                    Base:{' '}
                    <strong className="font-mono tabular-nums">
                      {formatCurrencyCents(result.irrfBaseCents)}
                    </strong>{' '}
                    ({result.irrfMethod === 'simplificado'
                      ? 'desconto simplificado R$ 607,20'
                      : 'deduções legais'})
                  </span>
                  {result.irrfRedutorCents > 0 && (
                    <span className="text-emerald-700 font-semibold">
                      · Redutor 2026: −{formatCurrencyCents(result.irrfRedutorCents)}
                    </span>
                  )}
                </div>
              </div>

              {result.alimonyCents > 0 && (
                <div className="px-5 py-3 flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    Pensão alimentícia
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-rose-700">
                    −{formatCurrencyCents(result.alimonyCents)}
                  </span>
                </div>
              )}

              {result.vtDeductionCents > 0 && (
                <div className="px-5 py-3 flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    Vale-Transporte (6%)
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-rose-700">
                    −{formatCurrencyCents(result.vtDeductionCents)}
                  </span>
                </div>
              )}

              {result.otherDeductionsCents > 0 && (
                <div className="px-5 py-3 flex items-center justify-between">
                  <span className="font-medium text-slate-700">
                    Outros descontos
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-rose-700">
                    −{formatCurrencyCents(result.otherDeductionsCents)}
                  </span>
                </div>
              )}
            </div>

            {/* Informações extras (não alteram o líquido) */}
            <div className="px-5 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-600">
              <span>
                FGTS (8% empresa):{' '}
                <strong className="text-slate-900">
                  {formatCurrencyCents(result.fgtsEmployerCents)}
                </strong>
              </span>
              <span>
                13º (1/12 avo bruto):{' '}
                <strong className="text-slate-900">
                  {formatCurrencyCents(result.thirteenthMonthlyEstimateCents)}
                </strong>
              </span>
            </div>
          </div>

          {/* Ação direta: enviar para Lançamentos ou Recorrentes */}
          <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
              Enviar para a Jornada ({formatYearMonthLabel(yearMonth)})
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
              <label className="sm:col-span-5 block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Descrição
                </span>
                <input
                  type="text"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900"
                />
              </label>

              <label className="sm:col-span-3 block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Categoria
                </span>
                <select
                  value={validCategoryId}
                  onChange={(e) => setTargetCategoryId(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:text-sm text-slate-900"
                >
                  {incomeCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2 block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Perfil
                </span>
                <select
                  value={validProfileId}
                  onChange={(e) => setTargetProfileId(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-2.5 text-xs sm:text-sm text-slate-900"
                >
                  {state.profiles.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>

              <label className="sm:col-span-2 block space-y-1">
                <span className="text-[11px] font-semibold text-slate-600">
                  Dia
                </span>
                <input
                  type="number"
                  min={1}
                  max={28}
                  value={payDay}
                  onChange={(e) => setPayDay(e.target.value)}
                  className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white px-2.5 text-sm font-mono tabular-nums text-slate-900"
                />
              </label>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pt-0.5">
              <button
                type="button"
                onClick={handleLaunch}
                disabled={!canLaunch}
                className="min-h-[40px] px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
              >
                {actionDone === 'tx' ? (
                  <Check className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Plus className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {actionDone === 'tx' ? 'Lançado!' : 'Lançar neste mês'}
                </span>
              </button>

              <button
                type="button"
                onClick={handleCreateRecurring}
                disabled={!canLaunch}
                className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-50 text-slate-800 text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
              >
                {actionDone === 'rec' ? (
                  <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                ) : (
                  <Repeat className="w-4 h-4" aria-hidden="true" />
                )}
                <span>
                  {actionDone === 'rec'
                    ? 'Salvo em Recorrentes!'
                    : 'Salvar como recorrente'}
                </span>
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Cálculo estimado com as faixas 2026 de INSS (teto R$ 8.475,55) e IRRF com redutor da Lei nº 15.270/2025 (isenção até R$ 5.000,00).
          </p>
        </div>
      </div>
    </div>
  );
}
