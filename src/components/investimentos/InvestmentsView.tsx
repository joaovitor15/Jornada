import { useCallback, useEffect, useRef, useState } from 'react';
import type { User } from '@supabase/supabase-js';
import { useJornadaSync } from '../../hooks/useJornadaSync';
import type { JfInvestmentPosition, JfState } from '../../types/jornada';
import { loadSavedJfState, saveJfState } from '../../utils/jornadaStorage';
import { ScreenHeader } from '../ScreenHeader';
import { ToastNotice } from '../ToastNotice';
import { JornadaInvestments } from './InvestmentsPanel';

interface InvestmentsViewProps {
  user: User | null;
  onVoltar: () => void;
}

export function InvestmentsView({ user, onVoltar }: InvestmentsViewProps) {
  const [state, setState] = useState<JfState>(() => loadSavedJfState());
  const [noticeText, setNoticeText] = useState<string | null>(null);
  const noticeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    saveJfState(state);
  }, [state]);

  useEffect(() => {
    return () => {
      if (noticeTimerRef.current !== null) {
        window.clearTimeout(noticeTimerRef.current);
      }
    };
  }, []);

  const showNotice = useCallback((msg: string) => {
    if (noticeTimerRef.current !== null) {
      window.clearTimeout(noticeTimerRef.current);
    }
    setNoticeText(msg);
    noticeTimerRef.current = window.setTimeout(() => {
      setNoticeText(null);
      noticeTimerRef.current = null;
    }, 6000);
  }, []);

  const handleHydrateFromCloud = useCallback((cloudState: JfState) => {
    saveJfState(cloudState);
    setState(cloudState);
  }, []);

  useJornadaSync(user, true, state, handleHydrateFromCloud, 'investments');

  const handleSaveInvestmentPosition = useCallback(
    (position: JfInvestmentPosition) => {
      setState((prev) => {
        const rest = prev.investments.filter(
          (item) => item.ticker !== position.ticker,
        );
        return {
          ...prev,
          investments: position.quantity > 0 ? [...rest, position] : rest,
        };
      });
    },
    [],
  );

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      <ScreenHeader title="Investimentos" onVoltar={onVoltar} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <JornadaInvestments
          positions={state.investments}
          onSavePosition={handleSaveInvestmentPosition}
          onNotify={showNotice}
        />
      </main>

      {noticeText && <ToastNotice message={noticeText} />}
    </div>
  );
}
