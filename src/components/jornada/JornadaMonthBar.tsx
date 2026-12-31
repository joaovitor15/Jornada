import { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import {
  getCurrentYearMonth,
  shiftYearMonth,
} from '../../utils/jornadaMath';

interface JornadaMonthBarProps {
  yearMonth: string;
  onChange: (ym: string) => void;
}

const FULL_MONTHS = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
] as const;

const SHORT_MONTHS = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
] as const;

function parseYm(ym: string): { year: number; monthIndex: number } {
  const [yStr, mStr] = ym.split('-');
  const year = Number(yStr);
  const month = Number(mStr);
  if (!Number.isInteger(year) || !Number.isInteger(month) || month < 1 || month > 12) {
    const now = new Date();
    return { year: now.getFullYear(), monthIndex: now.getMonth() };
  }
  return { year, monthIndex: month - 1 };
}

function makeYm(year: number, monthIndex: number): string {
  return `${year}-${String(monthIndex + 1).padStart(2, '0')}`;
}

export function JornadaMonthBar({ yearMonth, onChange }: JornadaMonthBarProps) {
  const currentYm = getCurrentYearMonth();
  const isCurrent = yearMonth === currentYm;
  const active = parseYm(yearMonth);

  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerYear, setPickerYear] = useState(active.year);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setPickerYear(active.year);
  }, [active.year]);

  useEffect(() => {
    if (!pickerOpen) return;
    const onPointerDown = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setPickerOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPickerOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [pickerOpen]);

  const neighborOffsets = [-2, -1, 0, 1, 2] as const;

  return (
    <div
      ref={containerRef}
      className="relative flex flex-wrap items-center justify-center gap-2.5"
    >
      <div className="w-full sm:w-auto inline-flex items-center justify-between gap-1 sm:gap-1.5 rounded-2xl border border-slate-200/90 bg-slate-50/90 p-1.5 shadow-2xs">
        {/* Anterior */}
        <button
          type="button"
          onClick={() => onChange(shiftYearMonth(yearMonth, -1))}
          aria-label="Mês anterior"
          className="min-h-[40px] min-w-[40px] rounded-xl border border-transparent hover:border-slate-200 hover:bg-white text-slate-500 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <ChevronLeft className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* Faixa de meses */}
        <div className="flex items-center justify-center gap-1 sm:gap-1.5 flex-1 sm:flex-initial min-w-0">
          {neighborOffsets.map((offset) => {
            const ym = shiftYearMonth(yearMonth, offset);
            const parsed = parseYm(ym);
            const isSelected = offset === 0;
            const isTodayYm = ym === currentYm;

            if (isSelected) {
              return (
                <button
                  key={ym}
                  type="button"
                  onClick={() => setPickerOpen((v) => !v)}
                  aria-expanded={pickerOpen}
                  aria-haspopup="dialog"
                  title="Escolher outro mês ou ano"
                  className="group relative min-h-[40px] px-4 sm:px-5 rounded-xl bg-white border border-blue-200/90 shadow-xs ring-1 ring-blue-600/10 hover:border-blue-300 inline-flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shrink-0"
                >
                  <Calendar
                    className="w-4 h-4 text-blue-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span className="font-display text-lg sm:text-[1.2rem] font-bold tracking-wide text-slate-900 leading-none">
                    {FULL_MONTHS[parsed.monthIndex]}
                  </span>
                  <span className="font-mono tabular-nums text-xs sm:text-sm font-semibold text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded-md leading-none">
                    {parsed.year}
                  </span>
                  {isTodayYm && (
                    <span
                      className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"
                      title="Mês atual"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            }

            const visibilityClass =
              Math.abs(offset) === 2
                ? 'hidden lg:inline-flex'
                : 'hidden md:inline-flex';

            return (
              <button
                key={ym}
                type="button"
                onClick={() => {
                  onChange(ym);
                  setPickerOpen(false);
                }}
                className={`${visibilityClass} relative min-h-[38px] min-w-[78px] px-2.5 rounded-xl border border-transparent hover:border-slate-200 hover:bg-white/90 text-slate-500 hover:text-slate-900 items-center justify-center gap-1 cursor-pointer transition-all active:scale-95 shrink-0`}
              >
                <span className="text-xs font-semibold">
                  {SHORT_MONTHS[parsed.monthIndex]}
                </span>
                <span className="font-mono tabular-nums text-[11px] text-slate-400">
                  {String(parsed.year).slice(2)}
                </span>
                {isTodayYm && (
                  <span
                    className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1.5 h-1.5 rounded-full bg-emerald-500"
                    title="Mês atual"
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Próximo */}
        <button
          type="button"
          onClick={() => onChange(shiftYearMonth(yearMonth, 1))}
          aria-label="Próximo mês"
          className="min-h-[40px] min-w-[40px] rounded-xl border border-transparent hover:border-slate-200 hover:bg-white text-slate-500 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer transition-all active:scale-95 shrink-0"
        >
          <ChevronRight className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>

      {/* Atalho rápido para voltar ao mês atual */}
      {!isCurrent && (
        <button
          type="button"
          onClick={() => {
            onChange(currentYm);
            setPickerOpen(false);
          }}
          className="min-h-[38px] px-3 rounded-xl border border-blue-200 bg-blue-50/80 hover:bg-blue-100 text-blue-700 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          <span>Mês atual</span>
        </button>
      )}

      {/* Seletor rápido de mês/ano (popover) */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-label="Selecionar mês e ano"
          className="absolute top-full mt-2 z-40 w-[290px] sm:w-[310px] rounded-2xl border border-slate-200 bg-white shadow-xl shadow-slate-900/10 p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 px-1">
            <button
              type="button"
              onClick={() => setPickerYear((y) => y - 1)}
              aria-label="Ano anterior"
              className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>
            <span className="font-mono tabular-nums text-base font-bold text-slate-900">
              {pickerYear}
            </span>
            <button
              type="button"
              onClick={() => setPickerYear((y) => y + 1)}
              aria-label="Próximo ano"
              className="min-h-[34px] min-w-[34px] rounded-lg hover:bg-slate-100 text-slate-600 hover:text-slate-900 inline-flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-1.5">
            {SHORT_MONTHS.map((label, idx) => {
              const ym = makeYm(pickerYear, idx);
              const isSelected = ym === yearMonth;
              const isTodayYm = ym === currentYm;
              return (
                <button
                  key={ym}
                  type="button"
                  onClick={() => {
                    onChange(ym);
                    setPickerOpen(false);
                  }}
                  className={`relative min-h-[38px] rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    isSelected
                      ? 'bg-blue-600 text-white shadow-2xs'
                      : isTodayYm
                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                        : 'bg-slate-50 text-slate-700 hover:bg-slate-100 hover:text-slate-900'
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-1 border-t border-slate-100">
            <button
              type="button"
              onClick={() => {
                onChange(currentYm);
                setPickerOpen(false);
              }}
              className="text-xs font-semibold text-blue-700 hover:text-blue-800 cursor-pointer px-1 py-1"
            >
              Ir para mês atual
            </button>
            <button
              type="button"
              onClick={() => setPickerOpen(false)}
              className="text-xs font-semibold text-slate-500 hover:text-slate-800 cursor-pointer px-1 py-1"
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
