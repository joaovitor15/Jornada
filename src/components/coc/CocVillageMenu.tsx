import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Hammer, Home } from 'lucide-react';
import type { CocLanguage, CocVillageKey } from '../../types/coc';

interface CocVillageMenuProps {
  activeVillage: CocVillageKey;
  language: CocLanguage;
  homeHallLevel: number;
  builderBaseHallLevel: number;
  onSelectVillage: (village: CocVillageKey) => void;
}

export function CocVillageMenu({
  activeVillage,
  language,
  homeHallLevel,
  builderBaseHallLevel,
  onSelectVillage,
}: CocVillageMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={language === 'pt' ? 'Selecionar vila' : 'Select village'}
        className="min-h-[40px] px-3 py-1.5 rounded-xl text-xs sm:text-sm font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 hover:text-slate-900 hover:border-slate-400 transition-colors cursor-pointer"
      >
        {activeVillage === 'home' ? (
          <Home className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
        ) : (
          <Hammer className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
        )}
        <span>
          {activeVillage === 'home'
            ? language === 'pt'
              ? 'Vila Principal'
              : 'Home Village'
            : language === 'pt'
              ? 'Base do Construtor'
              : 'Builder Base'}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${
            open ? 'rotate-180' : ''
          }`}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label={language === 'pt' ? 'Alternar vila' : 'Switch village'}
          className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white shadow-lg py-1.5 z-40"
        >
          <button
            type="button"
            role="menuitemradio"
            aria-checked={activeVillage === 'home'}
            onClick={() => {
              setOpen(false);
              onSelectVillage('home');
            }}
            className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
              activeVillage === 'home'
                ? 'bg-slate-50 text-slate-900'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Home className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-tight">
                  {language === 'pt' ? 'Vila Principal' : 'Home Village'}
                </span>
                <span className="block text-[11px] font-mono tabular-nums text-slate-500">
                  {language === 'pt'
                    ? `CV ${homeHallLevel}`
                    : `TH ${homeHallLevel}`}
                </span>
              </span>
            </span>
            {activeVillage === 'home' && (
              <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            role="menuitemradio"
            aria-checked={activeVillage === 'builderBase'}
            onClick={() => {
              setOpen(false);
              onSelectVillage('builderBase');
            }}
            className={`w-full px-3 py-2 text-left flex items-center justify-between gap-2 transition-colors cursor-pointer ${
              activeVillage === 'builderBase'
                ? 'bg-slate-50 text-slate-900'
                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <span className="flex items-center gap-2.5 min-w-0">
              <Hammer className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-sm font-semibold leading-tight">
                  {language === 'pt' ? 'Base do Construtor' : 'Builder Base'}
                </span>
                <span className="block text-[11px] font-mono tabular-nums text-slate-500">
                  {language === 'pt'
                    ? `CC ${builderBaseHallLevel}`
                    : `BH ${builderBaseHallLevel}`}
                </span>
              </span>
            </span>
            {activeVillage === 'builderBase' && (
              <Check className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
            )}
          </button>
        </div>
      )}
    </div>
  );
}
