import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import type { CocActiveUpgrade, CocLanguage } from '../../../types/coc';

interface CocEditTimerModalProps {
  open: boolean;
  label: string;
  timer: CocActiveUpgrade | null;
  nowMs: number;
  language: CocLanguage;
  onClose: () => void;
  onUpdateRemainingSeconds: (timer: CocActiveUpgrade, sec: number) => void;
  onCompleteNow: (timer: CocActiveUpgrade) => void;
}

export function CocEditTimerModal({
  open,
  label,
  timer,
  nowMs,
  language,
  onClose,
  onUpdateRemainingSeconds,
  onCompleteNow,
}: CocEditTimerModalProps) {
  const [days, setDays] = useState(0);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);

  useEffect(() => {
    if (!open || !timer) return;
    const rem = Math.max(0, Math.ceil((timer.endsAt - nowMs) / 1000));
    setDays(Math.floor(rem / 86400));
    setHours(Math.floor((rem % 86400) / 3600));
    setMinutes(Math.floor((rem % 3600) / 60));
  }, [open, timer, nowMs]);

  if (!open || !timer) return null;

  const handleSave = () => {
    const totalSec = Math.max(60, days * 86400 + hours * 3600 + minutes * 60);
    onUpdateRemainingSeconds(timer, totalSec);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ajustar tempo restante"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-lg font-bold tracking-wide text-slate-900 truncate">
            {label} · Nv {timer.targetLevel}
          </h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-4 bg-slate-50">
          <div className="grid grid-cols-3 gap-2">
            <label className="rounded-xl bg-white border border-slate-200 p-2.5 text-center space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block">
                {language === 'pt' ? 'Dias' : 'Days'}
              </span>
              <input
                type="number"
                min={0}
                max={30}
                value={days}
                onChange={(e) => setDays(Math.max(0, Number(e.target.value)))}
                className="w-full text-center font-mono font-bold text-base text-slate-900 focus:outline-none"
              />
            </label>
            <label className="rounded-xl bg-white border border-slate-200 p-2.5 text-center space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block">
                {language === 'pt' ? 'Horas' : 'Hours'}
              </span>
              <input
                type="number"
                min={0}
                max={23}
                value={hours}
                onChange={(e) =>
                  setHours(Math.max(0, Math.min(23, Number(e.target.value))))
                }
                className="w-full text-center font-mono font-bold text-base text-slate-900 focus:outline-none"
              />
            </label>
            <label className="rounded-xl bg-white border border-slate-200 p-2.5 text-center space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block">
                {language === 'pt' ? 'Min' : 'Min'}
              </span>
              <input
                type="number"
                min={0}
                max={59}
                value={minutes}
                onChange={(e) =>
                  setMinutes(Math.max(0, Math.min(59, Number(e.target.value))))
                }
                className="w-full text-center font-mono font-bold text-base text-slate-900 focus:outline-none"
              />
            </label>
          </div>

          <div className="flex flex-col gap-2">
            <button
              type="button"
              onClick={handleSave}
              className="w-full min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {language === 'pt' ? 'Atualizar tempo' : 'Update timer'}
            </button>
            <button
              type="button"
              onClick={() => {
                onCompleteNow(timer);
                onClose();
              }}
              className="w-full min-h-[40px] rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {language === 'pt' ? 'Concluir agora' : 'Complete now'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
