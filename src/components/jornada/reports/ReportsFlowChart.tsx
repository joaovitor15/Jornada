import { useMemo, useState } from 'react';
import {
  formatCurrencyCents,
  formatYearMonthLabel,
} from '../../../utils/jornadaMath';
import type { JfPeriodMonthPoint } from '../../../utils/jornadaReports';
import { formatCompactAxis } from './reportsHelpers';

interface ReportsFlowChartProps {
  months: JfPeriodMonthPoint[];
  yearMonth: string;
  mode: 'paid' | 'projected';
  onSelectMonth: (ym: string) => void;
}

export function ReportsFlowChart({
  months,
  yearMonth,
  mode,
  onSelectMonth,
}: ReportsFlowChartProps) {
  const [hoveredFlowIdx, setHoveredFlowIdx] = useState<number | null>(null);

  const flowChart = useMemo(() => {
    const width = 680;
    const height = 240;
    const padLeft = 56;
    const padRight = 16;
    const padTop = 18;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const maxVal = Math.max(
      10000,
      ...months.map((m) =>
        Math.max(
          mode === 'paid' ? m.paidIncomeCents : m.projectedIncomeCents,
          mode === 'paid' ? m.paidExpenseCents : m.projectedExpenseCents,
        ),
      ),
    );
    const niceMax = Math.ceil(maxVal / 10000) * 10000;
    const ticks = [0, 0.25, 0.5, 0.75, 1].map((t) => Math.round(niceMax * t));

    const slotW = innerW / months.length;
    const barW = Math.max(6, Math.min(22, slotW * 0.34));
    const gap = Math.max(2, Math.min(6, slotW * 0.06));

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      innerW,
      innerH,
      niceMax,
      ticks,
      slotW,
      barW,
      gap,
      toY: (cents: number) => padTop + innerH - (cents / niceMax) * innerH,
    };
  }, [months, mode]);

  const hoveredFlow =
    hoveredFlowIdx !== null ? months[hoveredFlowIdx] ?? null : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Fluxo de caixa mensal
          </h3>
          <p className="text-xs text-slate-500">
            {hoveredFlow ? (
              <span className="font-mono tabular-nums text-slate-800">
                <strong>{formatYearMonthLabel(hoveredFlow.yearMonth)}</strong>
                {' · '}
                <span className="text-emerald-700">
                  +
                  {formatCurrencyCents(
                    mode === 'paid'
                      ? hoveredFlow.paidIncomeCents
                      : hoveredFlow.projectedIncomeCents,
                  )}
                </span>
                {' · '}
                <span className="text-rose-700">
                  −
                  {formatCurrencyCents(
                    mode === 'paid'
                      ? hoveredFlow.paidExpenseCents
                      : hoveredFlow.projectedExpenseCents,
                  )}
                </span>
              </span>
            ) : (
              'Passe o mouse ou clique em um mês para ir direto ao Resumo.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-emerald-500" />
            Receitas
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Despesas
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${flowChart.width} ${flowChart.height}`}
          className="w-full min-w-[460px] h-auto select-none"
          role="img"
          aria-label="Gráfico de barras de receitas e despesas mensais"
        >
          {flowChart.ticks.map((t) => {
            const y = flowChart.toY(t);
            return (
              <g key={t}>
                <line
                  x1={flowChart.padLeft}
                  x2={flowChart.width - flowChart.padRight}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth={1}
                  strokeDasharray={t === 0 ? undefined : '3 3'}
                />
                <text
                  x={flowChart.padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {formatCompactAxis(t)}
                </text>
              </g>
            );
          })}

          {months.map((m, idx) => {
            const inc =
              mode === 'paid' ? m.paidIncomeCents : m.projectedIncomeCents;
            const exp =
              mode === 'paid' ? m.paidExpenseCents : m.projectedExpenseCents;
            const cx =
              flowChart.padLeft + idx * flowChart.slotW + flowChart.slotW / 2;
            const incY = flowChart.toY(inc);
            const expY = flowChart.toY(exp);
            const baseY = flowChart.toY(0);
            const isActive = m.yearMonth === yearMonth;
            const isHovered = hoveredFlowIdx === idx;

            return (
              <g
                key={m.yearMonth}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredFlowIdx(idx)}
                onMouseLeave={() => setHoveredFlowIdx(null)}
                onClick={() => onSelectMonth(m.yearMonth)}
              >
                <rect
                  x={flowChart.padLeft + idx * flowChart.slotW + 2}
                  y={flowChart.padTop}
                  width={flowChart.slotW - 4}
                  height={flowChart.innerH}
                  rx={6}
                  fill={
                    isHovered
                      ? 'rgba(37, 99, 235, 0.06)'
                      : isActive
                        ? 'rgba(15, 23, 42, 0.03)'
                        : 'transparent'
                  }
                />
                <rect
                  x={cx - flowChart.gap / 2 - flowChart.barW}
                  y={incY}
                  width={flowChart.barW}
                  height={Math.max(0, baseY - incY)}
                  rx={3}
                  fill="#10b981"
                />
                <rect
                  x={cx + flowChart.gap / 2}
                  y={expY}
                  width={flowChart.barW}
                  height={Math.max(0, baseY - expY)}
                  rx={3}
                  fill="#f43f5e"
                />
                <text
                  x={cx}
                  y={flowChart.height - 12}
                  textAnchor="middle"
                  className={`text-[10px] font-mono ${
                    isActive ? 'fill-blue-700 font-bold' : 'fill-slate-500'
                  }`}
                >
                  {m.shortLabel}
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
}
