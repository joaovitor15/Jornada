import { useEffect } from 'react';
import { FileJson, X } from 'lucide-react';
import type { CocLanguage } from '../../../types/coc';

interface CocSettingsModalProps {
  open: boolean;
  language: CocLanguage;
  hideMaxed: boolean;
  onClose: () => void;
  onLanguageChange: (language: CocLanguage) => void;
  onToggleHideMaxed: () => void;
  onOpenImport: () => void;
}

export function CocSettingsModal({
  open,
  language,
  hideMaxed,
  onClose,
  onLanguageChange,
  onToggleHideMaxed,
  onOpenImport,
}: CocSettingsModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Configurações"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-sm bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-slate-200">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            {language === 'pt' ? 'Configurações' : 'Settings'}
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

        <div className="p-4 space-y-3 bg-slate-50">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-2xs">
            <div className="flex items-center justify-between gap-3">
              <span className="text-sm font-semibold text-slate-900">
                {language === 'pt' ? 'Idioma' : 'Language'}
              </span>
              <div
                role="group"
                aria-label={language === 'pt' ? 'Idioma dos nomes' : 'Language'}
                className="inline-flex items-center p-0.5 rounded-xl border border-slate-300 bg-slate-100 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => onLanguageChange('pt')}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    language === 'pt'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  PT
                </button>
                <button
                  type="button"
                  onClick={() => onLanguageChange('en')}
                  className={`min-h-[32px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    language === 'en'
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3.5 shadow-2xs">
            <button
              type="button"
              role="switch"
              aria-checked={hideMaxed}
              onClick={onToggleHideMaxed}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer"
            >
              <span className="text-sm font-semibold text-slate-900">
                {language === 'pt' ? 'Ocultar maximizados' : 'Hide maxed items'}
              </span>
              <span
                aria-hidden="true"
                className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                  hideMaxed ? 'bg-blue-600' : 'bg-slate-300'
                }`}
              >
                <span
                  className={`inline-block h-4 w-4 rounded-full bg-white shadow-xs transition-transform ${
                    hideMaxed ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </span>
            </button>
          </div>

          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
            <div className="text-xs font-semibold text-slate-600">
              {language === 'pt'
                ? 'Dados do Clash of Clans'
                : 'Clash of Clans Data'}
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenImport();
              }}
              className="w-full min-h-[40px] px-3 py-2 rounded-xl text-xs font-semibold inline-flex items-center justify-center gap-1.5 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors cursor-pointer"
            >
              <FileJson
                className="w-4 h-4 text-emerald-700 shrink-0"
                aria-hidden="true"
              />
              <span>
                {language === 'pt'
                  ? 'Importar do jogo (JSON)'
                  : 'Import Game JSON'}
              </span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
