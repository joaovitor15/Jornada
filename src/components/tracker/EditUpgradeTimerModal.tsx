import { useEffect, useState } from 'react';
import { Check, Clock, X } from 'lucide-react';
import type { ActiveUpgradeTimer } from '../../types/tracker';
import {
  formatBuildTimeSeconds,
  formatCountdownSeconds,
} from '../../utils/trackerData';

interface EditUpgradeTimerModalProps {
  open: boolean;
  label: string;
  timer: ActiveUpgradeTimer | null;
  nowMs: number;
  onClose: () => void;
  onUpdateRemainingSeconds: (
    timer: ActiveUpgradeTimer,
    remainingSeconds: number,
  ) => void;
  onCompleteNow: (timer: ActiveUpgradeTimer) => void;
}

function splitSeconds(totalSec: number) {
  const safe = Math.max(0, Math.ceil(totalSec));
  const days = Math.floor(safe / 86400);
  const hours = Math.floor((safe % 86400) / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  return { days, hours, minutes, seconds };
}

export function EditUpgradeTimerModal({
  open,
  label,
  timer,
  nowMs,
  onClose,
  onUpdateRemainingSeconds,
  onCompleteNow,
}: EditUpgradeTimerModalProps) {
  const [days, setDays] = useState(0);
  const [hours, setHours] = useState(0);
  const [minutes, setMinutes] = useState(0);
  const [seconds, setSeconds] = useState(0);

  useEffect(() => {
    if (!open || !timer) return;
    const remSec = Math.max(0, Math.ceil((timer.endsAt - nowMs) / 1000));
    const parts = splitSeconds(remSec);
    setDays(parts.days);
    setHours(parts.hours);
    setMinutes(parts.minutes);
    setSeconds(parts.seconds);
    // Sincroniza apenas ao abrir o modal para o usuário poder digitar livremente
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, timer?.itemId, timer?.instanceIndex, timer?.targetLevel]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open || !timer) return null;

  const liveRemSec = Math.max(0, Math.ceil((timer.endsAt - nowMs) / 1000));
  const inputTotalSec = Math.max(
    0,
    Math.trunc(days) * 86400 +
      Math.trunc(hours) * 3600 +
      Math.trunc(minutes) * 60 +
      Math.trunc(seconds),
  );
  const clampedInputSec = Math.min(timer.totalDurationSeconds, inputTotalSec);

  const handleSave = () => {
    if (clampedInputSec <= 0) {
      onCompleteNow(timer);
    } else {
      onUpdateRemainingSeconds(timer, clampedInputSec);
    }
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Ajustar tempo de melhoria de ${label}`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <div className="min-w-0">
            <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
              {label}
            </h3>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              Nv {timer.targetLevel - 1} → Nv {timer.targetLevel} · Restante:{' '}
              {formatCountdownSeconds(liveRemSec)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-4 space-y-4 bg-slate-50">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700 inline-flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                <span>Ajustar tempo restante</span>
              </span>
              <span className="font-mono tabular-nums text-slate-500">
                Máx: {formatBuildTimeSeconds(timer.totalDurationSeconds)}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-2">
              <label className="space-y-1 text-center">
                <span className="block text-[11px] font-medium text-slate-600">
                  Dias
                </span>
                <input
                  type="number"
                  min={0}
                  max={99}
                  value={days}
                  onChange={(e) => setDays(Math.max(0, Number(e.target.value) || 0))}
                  className="w-full min-h-[38px] px-2 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-center text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </label>

              <label className="space-y-1 text-center">
                <span className="block text-[11px] font-medium text-slate-600">
                  Horas
                </span>
                <input
                  type="number"
                  min={0}
                  max={23}
                  value={hours}
                  onChange={(e) =>
                    setHours(Math.max(0, Math.min(23, Number(e.target.value) || 0)))
                  }
                  className="w-full min-h-[38px] px-2 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-center text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </label>

              <label className="space-y-1 text-center">
                <span className="block text-[11px] font-medium text-slate-600">
                  Min
                </span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={minutes}
                  onChange={(e) =>
                    setMinutes(
                      Math.max(0, Math.min(59, Number(e.target.value) || 0)),
                    )
                  }
                  className="w-full min-h-[38px] px-2 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-center text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </label>

              <label className="space-y-1 text-center">
                <span className="block text-[11px] font-medium text-slate-600">
                  Seg
                </span>
                <input
                  type="number"
                  min={0}
                  max={59}
                  value={seconds}
                  onChange={(e) =>
                    setSeconds(
                      Math.max(0, Math.min(59, Number(e.target.value) || 0)),
                    )
                  }
                  className="w-full min-h-[38px] px-2 rounded-xl bg-white border border-slate-300 font-mono tabular-nums text-sm font-bold text-center text-slate-900 focus:outline-none focus:border-slate-900"
                />
              </label>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <button
              type="button"
              onClick={handleSave}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold transition-colors cursor-pointer"
            >
              Salvar tempo restante
            </button>

            <button
              type="button"
              onClick={() => {
                onCompleteNow(timer);
                onClose();
              }}
              className="w-full min-h-[40px] px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>Concluir agora</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
