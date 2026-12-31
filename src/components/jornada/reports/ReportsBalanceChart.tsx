import { useMemo, useState } from 'react';
import {
  formatCurrencyCents,
  formatYearMonthLabel,
} from '../../../utils/jornadaMath';
import type { JfPeriodMonthPoint } from '../../../utils/jornadaReports';
import { formatCompactAxis } from './reportsHelpers';

interface ReportsBalanceChartProps {
  months: JfPeriodMonthPoint[];
  yearMonth: string;
  onSelectMonth: (ym: string) => void;
}

export function ReportsBalanceChart({
  months,
  yearMonth,
  onSelectMonth,
}: ReportsBalanceChartProps) {
  const [hoveredBalIdx, setHoveredBalIdx] = useState<number | null>(null);

  const balanceChart = useMemo(() => {
    const width = 680;
    const height = 220;
    const padLeft = 58;
    const padRight = 20;
    const padTop = 20;
    const padBottom = 34;
    const innerW = width - padLeft - padRight;
    const innerH = height - padTop - padBottom;

    const allVals = months.flatMap((m) => [
      m.currentBalanceCents,
      m.projectedBalanceCents,
    ]);
    let minVal = Math.min(0, ...allVals);
    let maxVal = Math.max(0, ...allVals);
    if (minVal === maxVal) {
      minVal = 0;
      maxVal = 10000;
    }
    const span = maxVal - minVal;
    const paddedMin = minVal < 0 ? minVal - span * 0.1 : 0;
    const paddedMax = maxVal + span * 0.12;
    const range = Math.max(1, paddedMax - paddedMin);

    const toX = (idx: number) =>
      months.length <= 1
        ? padLeft + innerW / 2
        : padLeft + (idx / (months.length - 1)) * innerW;
    const toY = (cents: number) =>
      padTop + innerH - ((cents - paddedMin) / range) * innerH;

    const tickCount = 4;
    const ticks = Array.from({ length: tickCount + 1 }, (_, i) =>
      Math.round(paddedMin + (range * i) / tickCount),
    );

    const currentPoints = months.map((m, i) => ({
      x: toX(i),
      y: toY(m.currentBalanceCents),
      val: m.currentBalanceCents,
    }));
    const projectedPoints = months.map((m, i) => ({
      x: toX(i),
      y: toY(m.projectedBalanceCents),
      val: m.projectedBalanceCents,
    }));

    const linePath = (pts: { x: number; y: number }[]) =>
      pts
        .map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`)
        .join(' ');

    const baselineY = toY(0);
    const areaPath =
      currentPoints.length > 0
        ? `${linePath(currentPoints)} L ${currentPoints[currentPoints.length - 1].x.toFixed(1)} ${Math.min(padTop + innerH, Math.max(padTop, baselineY)).toFixed(1)} L ${currentPoints[0].x.toFixed(1)} ${Math.min(padTop + innerH, Math.max(padTop, baselineY)).toFixed(1)} Z`
        : '';

    return {
      width,
      height,
      padLeft,
      padRight,
      padTop,
      padBottom,
      innerW,
      innerH,
      ticks,
      toX,
      toY,
      baselineY,
      showZeroLine: paddedMin < 0 && paddedMax > 0,
      currentPoints,
      projectedPoints,
      currentLine: linePath(currentPoints),
      projectedLine: linePath(projectedPoints),
      areaPath,
    };
  }, [months]);

  const hoveredBal =
    hoveredBalIdx !== null ? months[hoveredBalIdx] ?? null : null;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Evolução do saldo
          </h3>
          <p className="text-xs text-slate-500">
            {hoveredBal ? (
              <span className="font-mono tabular-nums text-slate-800">
                <strong>{formatYearMonthLabel(hoveredBal.yearMonth)}</strong>
                {' · Real: '}
                <span className="text-blue-700 font-semibold">
                  {formatCurrencyCents(hoveredBal.currentBalanceCents)}
                </span>
                {' · Previsto: '}
                <span className="text-violet-700 font-semibold">
                  {formatCurrencyCents(hoveredBal.projectedBalanceCents)}
                </span>
              </span>
            ) : (
              'Comparação entre saldo efetivado e previsão considerando pendências.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-0.5 bg-blue-600 rounded-full" />
            Saldo real
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="w-3.5 border-t-2 border-dashed border-violet-600" />
            Previsto
          </span>
        </div>
      </div>

      <div className="w-full overflow-x-auto">
        <svg
          viewBox={`0 0 ${balanceChart.width} ${balanceChart.height}`}
          className="w-full min-w-[460px] h-auto select-none"
          role="img"
          aria-label="Gráfico de linha de evolução do saldo real e previsto"
        >
          <defs>
            <linearGradient id="jfBalanceGrad" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#2563eb" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#2563eb" stopOpacity="0.01" />
            </linearGradient>
          </defs>

          {balanceChart.ticks.map((t) => {
            const y = balanceChart.toY(t);
            return (
              <g key={t}>
                <line
                  x1={balanceChart.padLeft}
                  x2={balanceChart.width - balanceChart.padRight}
                  y1={y}
                  y2={y}
                  stroke="#e2e8f0"
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
                <text
                  x={balanceChart.padLeft - 8}
                  y={y + 4}
                  textAnchor="end"
                  className="fill-slate-500 text-[10px] font-mono"
                >
                  {formatCompactAxis(t)}
                </text>
              </g>
            );
          })}

          {balanceChart.showZeroLine && (
            <line
              x1={balanceChart.padLeft}
              x2={balanceChart.width - balanceChart.padRight}
              y1={balanceChart.baselineY}
              y2={balanceChart.baselineY}
              stroke="#94a3b8"
              strokeWidth={1.2}
            />
          )}

          {balanceChart.areaPath && (
            <path d={balanceChart.areaPath} fill="url(#jfBalanceGrad)" />
          )}

          <path
            d={balanceChart.projectedLine}
            fill="none"
            stroke="#7c3aed"
            strokeWidth={2}
            strokeDasharray="5 4"
          />
          <path
            d={balanceChart.currentLine}
            fill="none"
            stroke="#2563eb"
            strokeWidth={2.5}
          />

          {months.map((m, idx) => {
            const cp = balanceChart.currentPoints[idx];
            const pp = balanceChart.projectedPoints[idx];
            const isHovered = hoveredBalIdx === idx;
            const isActive = m.yearMonth === yearMonth;
            return (
              <g
                key={m.yearMonth}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredBalIdx(idx)}
                onMouseLeave={() => setHoveredBalIdx(null)}
                onClick={() => onSelectMonth(m.yearMonth)}
              >
                <circle
                  cx={pp.x}
                  cy={pp.y}
                  r={isHovered ? 4.5 : 2.5}
                  fill="#7c3aed"
                />
                <circle
                  cx={cp.x}
                  cy={cp.y}
                  r={isHovered ? 5 : 3.2}
                  fill="#2563eb"
                  stroke="#ffffff"
                  strokeWidth={1.5}
                />
                <rect
                  x={cp.x - 24}
                  y={balanceChart.padTop}
                  width={48}
                  height={balanceChart.innerH + 20}
                  fill="transparent"
                />
                <text
                  x={cp.x}
                  y={balanceChart.height - 12}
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
