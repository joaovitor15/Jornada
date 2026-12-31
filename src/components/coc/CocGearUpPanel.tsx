import { Check, Wrench } from 'lucide-react';
import type {
  CocGearUpKey,
  CocLanguage,
} from '../../types/coc';
import {
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  type CocGearUpSummary,
} from '../../utils/cocData';
import {
  getCocEntityImageSrc,
  getCocGearUpImageSrc,
} from './cocBuildingImages';
import { CocResourceIcon } from './CocResourceIcons';

interface CocGearUpPanelProps {
  summary: CocGearUpSummary;
  language: CocLanguage;
  onToggleGearUp: (key: CocGearUpKey) => void;
}

function RequirementChip({
  label,
  currentLevel,
  requiredLevel,
  ready,
}: {
  label: string;
  currentLevel: number;
  requiredLevel: number;
  ready: boolean;
}) {
  return (
    <span
      className={
        ready
          ? 'inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-800'
          : 'inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-800'
      }
    >
      <span>{label}:</span>
      <span className="font-mono tabular-nums font-bold">
        {currentLevel}/{requiredLevel}
      </span>
      {ready && <Check className="w-3.5 h-3.5 stroke-[2.75]" aria-hidden="true" />}
    </span>
  );
}

export function CocGearUpPanel({
  summary,
  language,
  onToggleGearUp,
}: CocGearUpPanelProps) {
  return (
    <div className="space-y-3">
      {/* Desktop/Tablet */}
      <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[220px] border-r border-slate-200">
                {language === 'pt' ? 'Aprimoramento' : 'Gear Up'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[195px] border-r border-slate-200">
                {language === 'pt' ? 'Status' : 'Status'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase">
                {language === 'pt' ? 'Requisitos e Custo' : 'Requirements & Cost'}
              </th>
            </tr>
          </thead>

          <tbody>
            {summary.entries.map((entry, idx) => {
              const { def } = entry;
              const name = language === 'pt' ? def.namePt : def.nameEn;
              const desc = language === 'pt' ? def.effectPt : def.effectEn;
              const homeLabel = language === 'pt' ? def.homeNamePt : def.homeNameEn;
              const bbLabel = language === 'pt' ? def.bbNamePt : def.bbNameEn;
              const imgSrc =
                getCocGearUpImageSrc(def.key, entry.homeMaxLevel) ??
                getCocEntityImageSrc(def.bbBuildingId, def.bbRequiredLevel) ??
                getCocEntityImageSrc(def.homeBuildingId, def.homeRequiredLevel);

              return (
                <tr
                  key={def.key}
                  className={idx === 0 ? '' : 'border-t-2 border-slate-200'}
                >
                  <td className="align-middle bg-slate-50/70 border-r border-slate-200 px-4 py-4">
                    <div className="flex flex-col items-center text-center gap-2">
                      {imgSrc ? (
                        <img
                          src={imgSrc}
                          alt={name}
                          draggable={false}
                          className="w-16 h-16 object-contain select-none drop-shadow-2xs"
                        />
                      ) : (
                        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center text-slate-700">
                          <Wrench className="w-5 h-5" aria-hidden="true" />
                        </div>
                      )}
                      <div className="space-y-0.5">
                        <div className="text-sm font-bold text-slate-900 leading-snug">
                          {name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {desc}
                        </div>
                      </div>
                    </div>
                  </td>

                  <td className="align-middle bg-white border-r border-slate-200 px-4 py-4">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleGearUp(def.key)}
                        className={
                          entry.done
                            ? 'min-h-[38px] px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold inline-flex items-center gap-1.5 border border-emerald-700/25 shadow-2xs transition-colors cursor-pointer'
                            : 'min-h-[38px] px-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold inline-flex items-center gap-1.5 border border-slate-300 shadow-2xs transition-colors cursor-pointer'
                        }
                      >
                        <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                        <span>
                          {entry.done
                            ? language === 'pt'
                              ? 'Concluído'
                              : 'Completed'
                            : language === 'pt'
                              ? 'Marcar feito'
                              : 'Mark done'}
                        </span>
                      </button>
                    </div>
                  </td>

                  <td className="align-middle bg-white px-4 py-4">
                    <div className="space-y-2.5">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        <RequirementChip
                          label={`${homeLabel} (${language === 'pt' ? 'CV' : 'TH'} ${def.homeHallRequired}+)`}
                          currentLevel={entry.homeMaxLevel}
                          requiredLevel={def.homeRequiredLevel}
                          ready={entry.homeReady}
                        />
                        <RequirementChip
                          label={`${bbLabel} (${language === 'pt' ? 'CC' : 'BH'} ${def.bbHallRequired}+)`}
                          currentLevel={entry.bbMaxLevel}
                          requiredLevel={def.bbRequiredLevel}
                          ready={entry.bbReady}
                        />
                      </div>

                      {entry.done ? (
                        <div className="text-center text-xs sm:text-sm font-semibold text-emerald-700">
                          {language === 'pt'
                            ? 'Aprimoramento concluído na Vila Principal'
                            : 'Gear Up completed in Home Village'}
                        </div>
                      ) : (
                        <div className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-700">
                          <span
                            title={`${language === 'pt' ? 'Ouro' : 'Gold'}: ${formatNumber(entry.boostedCostGold)}`}
                            className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-amber-700"
                          >
                            <CocResourceIcon resource="gold" className="w-3.5 h-3.5 shrink-0" />
                            <span>{formatCompactCost(entry.boostedCostGold)}</span>
                          </span>
                          <span className="text-slate-400" aria-hidden="true">
                            –
                          </span>
                          <span className="font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap">
                            {formatBuildTimeSeconds(entry.boostedTimeSeconds)}
                          </span>
                        </div>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile */}
      <div className="md:hidden space-y-3">
        {summary.entries.map((entry) => {
          const { def } = entry;
          const name = language === 'pt' ? def.namePt : def.nameEn;
          const desc = language === 'pt' ? def.effectPt : def.effectEn;
          const homeLabel = language === 'pt' ? def.homeNamePt : def.homeNameEn;
          const bbLabel = language === 'pt' ? def.bbNamePt : def.bbNameEn;
          const imgSrc =
            getCocGearUpImageSrc(def.key, entry.homeMaxLevel) ??
            getCocEntityImageSrc(def.bbBuildingId, def.bbRequiredLevel) ??
            getCocEntityImageSrc(def.homeBuildingId, def.homeRequiredLevel);

          return (
            <section
              key={def.key}
              className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
            >
              <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-3 border-b border-slate-200">
                <div className="flex items-center gap-2.5 min-w-0">
                  {imgSrc ? (
                    <img
                      src={imgSrc}
                      alt={name}
                      draggable={false}
                      className="w-11 h-11 object-contain shrink-0 select-none drop-shadow-2xs"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-slate-700 shrink-0">
                      <Wrench className="w-4 h-4" aria-hidden="true" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <h3 className="text-sm font-bold text-slate-900 truncate">
                      {name}
                    </h3>
                    <div className="text-[11px] text-slate-500">{desc}</div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleGearUp(def.key)}
                  className={
                    entry.done
                      ? 'min-h-[36px] px-3 rounded-xl bg-emerald-600 text-white text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer'
                      : 'min-h-[36px] px-3 rounded-xl bg-white border border-slate-300 text-slate-700 text-xs font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer'
                  }
                >
                  <Check className="w-3.5 h-3.5 stroke-[2.5]" aria-hidden="true" />
                  <span>
                    {entry.done
                      ? language === 'pt'
                        ? 'Feito'
                        : 'Done'
                      : language === 'pt'
                        ? 'Pendente'
                        : 'Pending'}
                  </span>
                </button>
              </div>

              <div className="p-3.5 space-y-2.5">
                <div className="flex flex-wrap gap-2">
                  <RequirementChip
                    label={homeLabel}
                    currentLevel={entry.homeMaxLevel}
                    requiredLevel={def.homeRequiredLevel}
                    ready={entry.homeReady}
                  />
                  <RequirementChip
                    label={bbLabel}
                    currentLevel={entry.bbMaxLevel}
                    requiredLevel={def.bbRequiredLevel}
                    ready={entry.bbReady}
                  />
                </div>

                {!entry.done && (
                  <div className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex items-center justify-center gap-2.5 text-xs text-slate-700">
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums font-bold text-amber-700">
                      <CocResourceIcon resource="gold" className="w-3.5 h-3.5 shrink-0" />
                      <span>{formatCompactCost(entry.boostedCostGold)}</span>
                    </span>
                    <span className="text-slate-400" aria-hidden="true">
                      –
                    </span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {formatBuildTimeSeconds(entry.boostedTimeSeconds)}
                    </span>
                  </div>
                )}
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
}
