import { useEffect, useState } from 'react';
import { Check, FlaskConical, Hammer, Ticket, X } from 'lucide-react';
import type {
  CocBoostPercent,
  CocGoldPassBoosts,
  CocLanguage,
} from '../../../types/coc';
import { COC_GOLD_PASS_STEPS } from '../../../utils/cocData';

interface CocGoldPassModalProps {
  open: boolean;
  boosts: CocGoldPassBoosts;
  language: CocLanguage;
  onClose: () => void;
  onSave: (nextBoosts: CocGoldPassBoosts) => void;
}

export function CocGoldPassModal({
  open,
  boosts,
  language,
  onClose,
  onSave,
}: CocGoldPassModalProps) {
  const [draftBuilder, setDraftBuilder] = useState<CocBoostPercent>(
    boosts.builderBoostPct,
  );
  const [draftResearch, setDraftResearch] = useState<CocBoostPercent>(
    boosts.researchBoostPct,
  );

  useEffect(() => {
    if (!open) return;
    setDraftBuilder(boosts.builderBoostPct);
    setDraftResearch(boosts.researchBoostPct);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, boosts.builderBoostPct, boosts.researchBoostPct, onClose]);

  if (!open) return null;

  const handleSave = () => {
    onSave({
      builderBoostPct: draftBuilder,
      researchBoostPct: draftResearch,
    });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={language === 'pt' ? 'Passe Dourado' : 'Gold Pass Boosts'}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-md bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <Ticket className="w-5 h-5 text-amber-600 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
              {language === 'pt' ? 'Passe Dourado' : 'Gold Pass'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'pt' ? 'Fechar' : 'Close'}
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-slate-50">
          <p className="text-xs text-slate-600 leading-relaxed">
            {language === 'pt'
              ? 'Salve os descontos de tempo e custo do seu passe atual. Eles são aplicados automaticamente na Vila Principal e na Base do Construtor.'
              : 'Save your current Gold Pass time and cost discounts. They apply automatically to both Home Village and Builder Base.'}
          </p>

          {/* Reforço de Construtor */}
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <Hammer
                    className="w-4 h-4 text-amber-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {language === 'pt'
                      ? 'Reforço de Construtor'
                      : 'Builder Boost'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {language === 'pt'
                    ? 'Construções, Heróis, Muros, Supercargas e Def. Criadas'
                    : 'Buildings, Heroes, Walls, Supercharges & Crafted Def.'}
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-amber-700 shrink-0">
                {draftBuilder > 0 ? `-${draftBuilder}%` : '0%'}
              </span>
            </div>

            <div
              role="group"
              aria-label={
                language === 'pt' ? 'Reforço de Construtor' : 'Builder Boost'
              }
              className="grid grid-cols-4 gap-1.5"
            >
              {COC_GOLD_PASS_STEPS.map((pct) => {
                const active = draftBuilder === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDraftBuilder(pct)}
                    className={`min-h-[38px] rounded-xl text-xs font-mono tabular-nums font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-amber-500 border-amber-600 text-white shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reforço de Pesquisa */}
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 space-y-2.5 shadow-2xs">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
                  <FlaskConical
                    className="w-4 h-4 text-blue-600 shrink-0"
                    aria-hidden="true"
                  />
                  <span>
                    {language === 'pt'
                      ? 'Reforço de Pesquisa'
                      : 'Research Boost'}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  {language === 'pt'
                    ? 'Laboratório, Laboratório Estelar e Animais (Pets)'
                    : 'Laboratory, Star Laboratory & Hero Pets'}
                </p>
              </div>
              <span className="font-mono tabular-nums text-xs font-bold text-blue-700 shrink-0">
                {draftResearch > 0 ? `-${draftResearch}%` : '0%'}
              </span>
            </div>

            <div
              role="group"
              aria-label={
                language === 'pt' ? 'Reforço de Pesquisa' : 'Research Boost'
              }
              className="grid grid-cols-4 gap-1.5"
            >
              {COC_GOLD_PASS_STEPS.map((pct) => {
                const active = draftResearch === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => setDraftResearch(pct)}
                    className={`min-h-[38px] rounded-xl text-xs font-mono tabular-nums font-bold border transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 border-blue-700 text-white shadow-2xs'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100 hover:border-slate-300'
                    }`}
                  >
                    {pct}%
                  </button>
                );
              })}
            </div>
          </div>

          {/* Atalhos rápidos */}
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                setDraftBuilder(0);
                setDraftResearch(0);
              }}
              className="text-slate-600 hover:text-slate-900 font-medium underline underline-offset-2 cursor-pointer"
            >
              {language === 'pt' ? 'Sem passe (0%)' : 'No pass (0%)'}
            </button>
            <button
              type="button"
              onClick={() => {
                setDraftBuilder(20);
                setDraftResearch(20);
              }}
              className="text-amber-700 hover:text-amber-800 font-semibold underline underline-offset-2 cursor-pointer"
            >
              {language === 'pt' ? 'Passe máximo (20%)' : 'Max pass (20%)'}
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {language === 'pt' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="min-h-[40px] rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'pt' ? 'Salvar passe' : 'Save pass'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
