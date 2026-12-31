import { formatCurrencyCents } from '../../utils/jornadaMath';
import type { ClassSummaryItem, GroupFilter } from './investmentsHelpers';

interface InvestmentsSummaryProps {
  totalValueBrlCents: number;
  positionedCount: number;
  totalAssetsCount: number;
  classes: ClassSummaryItem[];
  filter: GroupFilter;
  onFilterChange: (nextFilter: GroupFilter) => void;
}

export function InvestmentsSummary({
  totalValueBrlCents,
  positionedCount,
  totalAssetsCount,
  classes,
  filter,
  onFilterChange,
}: InvestmentsSummaryProps) {
  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
      <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs flex flex-col justify-between">
        <div>
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total na carteira
          </p>
          <p className="font-mono tabular-nums text-3xl font-bold text-slate-900 mt-1">
            {formatCurrencyCents(totalValueBrlCents)}
          </p>
        </div>
        <p className="text-xs text-slate-500 mt-2">
          {positionedCount === 0
            ? `Informe a quantidade nos ativos (${totalAssetsCount} na planilha)`
            : `${positionedCount} ${positionedCount === 1 ? 'ativo na carteira' : 'ativos na carteira'} · ${totalAssetsCount} na planilha`}
        </p>
      </div>

      <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wide">
            Total por classe
          </p>
          <span className="text-xs text-slate-500">
            Clique em uma classe para filtrar
          </span>
        </div>

        {/* Barra proporcional */}
        <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden flex">
          {totalValueBrlCents > 0 &&
            classes.map((cls) =>
              cls.valueBrlCents > 0 ? (
                <div
                  key={cls.group}
                  className={`${cls.barClass} h-full transition-all`}
                  style={{ width: `${cls.pct}%` }}
                  title={`${cls.label}: ${formatCurrencyCents(cls.valueBrlCents)} (${cls.pct.toFixed(1).replace('.', ',')}%)`}
                />
              ) : null,
            )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {classes.map((cls) => {
            const active = filter === cls.group;
            return (
              <button
                key={cls.group}
                type="button"
                onClick={() => onFilterChange(active ? 'all' : cls.group)}
                className={`text-left rounded-xl border px-3 py-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-blue-300 bg-blue-50/50 ring-1 ring-blue-600/15'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-1.5">
                  <span
                    className={`w-2 h-2 rounded-full shrink-0 ${cls.dotClass}`}
                    aria-hidden="true"
                  />
                  <span className="text-[11px] font-semibold text-slate-600 truncate">
                    {cls.label}
                  </span>
                </div>
                <p className="font-mono tabular-nums text-sm font-bold text-slate-900 mt-1">
                  {formatCurrencyCents(cls.valueBrlCents)}
                </p>
                <p className="font-mono tabular-nums text-[11px] text-slate-500">
                  {totalValueBrlCents > 0
                    ? `${cls.pct.toFixed(1).replace('.', ',')}%`
                    : '0,0%'}
                  {cls.count > 0 ? ` · ${cls.count}` : ''}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
