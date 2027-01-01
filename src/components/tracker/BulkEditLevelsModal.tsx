import { Fragment, useEffect, useMemo, useState } from 'react';
import { Bomb, Check, Minus, Plus, Search, X } from 'lucide-react';
import type {
  ItemGroupPlan,
  TrackerCatalogItem,
  TrackerLanguage,
  TrackerProgressMap,
  TrackerSectionKey,
} from '../../types/tracker';
import {
  HQ_ITEM_ID,
  TRACKER_SECTIONS,
  computeItemGroupPlan,
  getCurrentArmoryLevel,
  getMaxArmoryForHq,
  getTrackerItemName,
  getTrackerSubSectionLabel,
} from '../../utils/trackerData';

interface BulkEditLevelsModalProps {
  open: boolean;
  catalog: TrackerCatalogItem[];
  language: TrackerLanguage;
  hqLevel: number;
  hqMaxLevel: number;
  progressMap: TrackerProgressMap;
  initialSection: TrackerSectionKey;
  onClose: () => void;
  onSave: (
    nextHqLevel: number,
    nextProgress: TrackerProgressMap,
    changedCount: number,
  ) => void;
}

function cloneProgressMap(map: TrackerProgressMap): TrackerProgressMap {
  const copy: TrackerProgressMap = {};
  for (const [key, val] of Object.entries(map)) {
    copy[key] = {
      instanceLevels: [...val.instanceLevels],
      customTargetLevel: val.customTargetLevel,
    };
  }
  return copy;
}

export function BulkEditLevelsModal({
  open,
  catalog,
  language,
  hqLevel,
  hqMaxLevel,
  progressMap,
  initialSection,
  onClose,
  onSave,
}: BulkEditLevelsModalProps) {
  const [draftHqLevel, setDraftHqLevel] = useState<number>(hqLevel);
  const [draftProgress, setDraftProgress] = useState<TrackerProgressMap>({});
  const [sectionFilter, setSectionFilter] = useState<TrackerSectionKey>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraftHqLevel(hqLevel);
    setDraftProgress(cloneProgressMap(progressMap));
    setSectionFilter(initialSection);
    setQuery('');
  }, [open, hqLevel, progressMap, initialSection]);

  const draftMaxArmoryForHq = useMemo(
    () => getMaxArmoryForHq(catalog, draftHqLevel),
    [catalog, draftHqLevel],
  );

  const draftArmoryLevel = useMemo(
    () => getCurrentArmoryLevel(draftProgress, draftMaxArmoryForHq),
    [draftProgress, draftMaxArmoryForHq],
  );

  const draftGroups = useMemo<ItemGroupPlan[]>(
    () =>
      catalog
        .filter((item) => item.id !== HQ_ITEM_ID)
        .map((item) =>
          computeItemGroupPlan(
            item,
            draftProgress,
            draftHqLevel,
            draftMaxArmoryForHq,
            draftArmoryLevel,
          ),
        )
        .filter((group) => group.unlocked),
    [catalog, draftProgress, draftHqLevel, draftMaxArmoryForHq, draftArmoryLevel],
  );

  const visibleGroups = useMemo(() => {
    const q = query.trim().toLowerCase();
    return draftGroups.filter((group) => {
      if (sectionFilter !== 'all' && group.item.section !== sectionFilter) {
        return false;
      }
      if (!q) return true;
      return (
        group.item.name.toLowerCase().includes(q) ||
        group.item.namePt.toLowerCase().includes(q) ||
        group.item.nameEn.toLowerCase().includes(q) ||
        group.item.type.toLowerCase().includes(q) ||
        group.item.typePt.toLowerCase().includes(q) ||
        group.item.typeEn.toLowerCase().includes(q)
      );
    });
  }, [draftGroups, sectionFilter, query]);

  const changedItemsCount = useMemo(() => {
    const origArmory = getCurrentArmoryLevel(progressMap, draftMaxArmoryForHq);
    let changed = draftHqLevel !== hqLevel ? 1 : 0;
    for (const draftGroup of draftGroups) {
      const origGroup = computeItemGroupPlan(
        draftGroup.item,
        progressMap,
        draftHqLevel,
        draftMaxArmoryForHq,
        origArmory,
      );
      const differs = draftGroup.instances.some(
        (inst, idx) => inst.currentLevel !== origGroup.instances[idx]?.currentLevel,
      );
      if (differs) changed += 1;
    }
    return changed;
  }, [draftGroups, progressMap, draftHqLevel, hqLevel, draftMaxArmoryForHq]);

  if (!open) return null;

  const setInstanceLevel = (
    group: ItemGroupPlan,
    instanceIndex: number,
    nextLevel: number,
  ) => {
    const minLv =
      group.instances[instanceIndex]?.minSelectableLevel ??
      group.item.initialLevel;
    const clamped = Math.max(
      minLv,
      Math.min(group.upgradableMaxLevel, nextLevel),
    );
    const key = String(group.item.id);
    setDraftProgress((prev) => {
      const existing = prev[key] ?? {
        instanceLevels: [],
        customTargetLevel: null,
      };
      const nextInstances = [...existing.instanceLevels];
      while (nextInstances.length < group.instanceCount) {
        nextInstances.push(group.item.initialLevel);
      }
      nextInstances[instanceIndex] = clamped;
      return {
        ...prev,
        [key]: {
          instanceLevels: nextInstances,
          customTargetLevel: existing.customTargetLevel,
        },
      };
    });
  };

  const setAllCopiesLevel = (group: ItemGroupPlan, nextLevel: number) => {
    const minLv = group.instances[0]?.minSelectableLevel ?? group.item.initialLevel;
    const clamped = Math.max(
      minLv,
      Math.min(group.upgradableMaxLevel, nextLevel),
    );
    const key = String(group.item.id);
    setDraftProgress((prev) => {
      const existing = prev[key] ?? {
        instanceLevels: [],
        customTargetLevel: null,
      };
      const nextInstances = [...existing.instanceLevels];
      for (let i = 0; i < group.instanceCount; i++) {
        nextInstances[i] = clamped;
      }
      return {
        ...prev,
        [key]: {
          instanceLevels: nextInstances,
          customTargetLevel: existing.customTargetLevel,
        },
      };
    });
  };

  const handleMaxVisible = () => {
    setDraftProgress((prev) => {
      const next = cloneProgressMap(prev);
      for (const group of visibleGroups) {
        const key = String(group.item.id);
        const existing = next[key] ?? {
          instanceLevels: [],
          customTargetLevel: null,
        };
        const nextInstances = [...existing.instanceLevels];
        for (let i = 0; i < group.instanceCount; i++) {
          nextInstances[i] = group.upgradableMaxLevel;
        }
        next[key] = {
          instanceLevels: nextInstances,
          customTargetLevel: existing.customTargetLevel,
        };
      }
      return next;
    });
  };

  const handleSaveClick = () => {
    onSave(draftHqLevel, draftProgress, changedItemsCount);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Editar níveis rapidamente"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/50 backdrop-blur-xs"
    >
      <div className="w-full max-w-4xl max-h-[90dvh] bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        {/* Cabeçalho */}
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 bg-white">
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-tight">
                Editar níveis
              </h2>
              <select
                aria-label="Nível do Quartel-General na edição rápida"
                value={draftHqLevel}
                onChange={(e) => setDraftHqLevel(Number(e.target.value))}
                className="min-h-[34px] px-2.5 rounded-lg bg-slate-50 border border-slate-300 font-mono tabular-nums text-xs sm:text-sm font-bold text-blue-700 hover:border-slate-400 focus:outline-none focus:border-slate-900 cursor-pointer"
              >
                {Array.from({ length: hqMaxLevel }, (_, idx) => idx + 1).map(
                  (lv) => (
                    <option key={lv} value={lv}>
                      QG {lv}
                    </option>
                  ),
                )}
              </select>
            </div>
            <p className="text-xs text-slate-500 font-mono tabular-nums">
              {draftMaxArmoryForHq > 0
                ? `Armory atual: Nv ${draftArmoryLevel}/${draftMaxArmoryForHq} (altere na aba Exército para liberar níveis extras)`
                : 'Armory desbloqueia no QG 4'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Filtros de categoria e busca */}
        <div className="px-5 py-3 bg-slate-50 border-b border-slate-200 space-y-2.5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div className="relative flex-1 sm:max-w-xs">
              <Search
                className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filtrar item..."
                aria-label="Filtrar item na edição rápida"
                className="w-full min-h-[38px] pl-9 pr-8 py-1 rounded-xl bg-white border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery('')}
                  aria-label="Limpar filtro"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleMaxVisible}
              disabled={visibleGroups.length === 0}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl text-xs font-semibold border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 disabled:opacity-40 whitespace-nowrap transition-colors cursor-pointer"
            >
              Maximizar exibidos
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {TRACKER_SECTIONS.map((sec) => {
              const count =
                sec.key === 'all'
                  ? draftGroups.length
                  : draftGroups.filter((g) => g.item.section === sec.key).length;
              const active = sectionFilter === sec.key;
              return (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSectionFilter(sec.key)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                    active
                      ? 'bg-blue-600 text-white font-semibold'
                      : 'bg-white border border-slate-200 text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {language === 'pt' ? sec.labelPt : sec.labelEn} ({count})
                </button>
              );
            })}
          </div>
        </div>

        {/* Lista editável */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3 bg-white">
          {visibleGroups.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500">
              Nenhum item desbloqueado nesta categoria para o QG {draftHqLevel}.
            </div>
          ) : (
            visibleGroups.map((group, groupIndex) => {
              const prevSubSection =
                groupIndex > 0
                  ? visibleGroups[groupIndex - 1].item.subSection
                  : undefined;
              const showSubHeader =
                Boolean(group.item.subSection) &&
                group.item.subSection !== prevSubSection;
              const isMulti = group.instanceCount > 1;
              const minLv =
                group.instances[0]?.minSelectableLevel ??
                group.item.initialLevel;
              const options: number[] = [];
              for (let lv = minLv; lv <= group.upgradableMaxLevel; lv++) {
                options.push(lv);
              }
              const allSameLevel =
                isMulti &&
                group.instances.every(
                  (inst) => inst.currentLevel === group.instances[0].currentLevel,
                );
              const allAtUpgradableMax = group.instances.every(
                (inst) => inst.currentLevel >= group.upgradableMaxLevel,
              );

              const itemName = getTrackerItemName(group.item, language);
              const subSectionLabel = getTrackerSubSectionLabel(
                group.item,
                language,
              );
              return (
                <Fragment key={group.item.id}>
                  {showSubHeader && (
                    <div className="pt-2 pb-0.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600">
                      <Bomb
                        className="w-3.5 h-3.5 text-slate-500"
                        aria-hidden="true"
                      />
                      <span>{subSectionLabel}</span>
                    </div>
                  )}
                  <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 sm:p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-slate-900">
                          {itemName}
                        </span>
                        {isMulti && (
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            ×{group.instanceCount}
                          </span>
                        )}
                        <span className="text-xs font-mono tabular-nums text-slate-500">
                          · Máx. QG: Nv {group.maxAllowedLevel}
                        </span>
                        {group.usesArmoryCap &&
                          group.upgradableMaxLevel < group.maxAllowedLevel && (
                            <span className="text-xs font-medium text-rose-700">
                              · Armory {draftArmoryLevel}: até Nv{' '}
                              {group.upgradableMaxLevel}
                            </span>
                          )}
                      </div>
                    </div>

                    {isMulti ? (
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`bulk-all-${group.item.id}`}
                          className="text-xs text-slate-600 font-medium"
                        >
                          Todas:
                        </label>
                        <select
                          id={`bulk-all-${group.item.id}`}
                          value={
                            allSameLevel ? group.instances[0].currentLevel : ''
                          }
                          onChange={(e) => {
                            if (e.target.value !== '') {
                              setAllCopiesLevel(group, Number(e.target.value));
                            }
                          }}
                          className="min-h-[34px] px-2 rounded-lg bg-white border border-slate-300 font-mono tabular-nums text-xs font-semibold text-slate-900 cursor-pointer"
                        >
                          {!allSameLevel && <option value="">Misto</option>}
                          {options.map((lv) => (
                            <option key={lv} value={lv}>
                              Nv {lv}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          disabled={allAtUpgradableMax}
                          onClick={() =>
                            setAllCopiesLevel(group, group.upgradableMaxLevel)
                          }
                          className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          Máx
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={
                            group.instances[0].currentLevel <=
                            group.instances[0].minSelectableLevel
                          }
                          onClick={() =>
                            setInstanceLevel(
                              group,
                              0,
                              group.instances[0].currentLevel - 1,
                            )
                          }
                          aria-label={
                            language === 'pt'
                              ? `Diminuir nível de ${itemName}`
                              : `Decrease ${itemName} level`
                          }
                          className="min-h-[34px] min-w-[34px] rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <select
                          aria-label={
                            language === 'pt'
                              ? `Nível de ${itemName}`
                              : `${itemName} level`
                          }
                          value={group.instances[0].currentLevel}
                          onChange={(e) =>
                            setInstanceLevel(group, 0, Number(e.target.value))
                          }
                          className="min-h-[34px] px-2.5 rounded-lg bg-white border border-slate-300 font-mono tabular-nums text-xs font-bold text-slate-900 cursor-pointer"
                        >
                          {options.map((lv) => (
                            <option key={lv} value={lv}>
                              {lv}/{group.maxAllowedLevel}
                            </option>
                          ))}
                        </select>

                        <button
                          type="button"
                          disabled={
                            group.instances[0].currentLevel >=
                            group.upgradableMaxLevel
                          }
                          onClick={() =>
                            setInstanceLevel(
                              group,
                              0,
                              group.instances[0].currentLevel + 1,
                            )
                          }
                          aria-label={
                            language === 'pt'
                              ? `Aumentar nível de ${itemName}`
                              : `Increase ${itemName} level`
                          }
                          className="min-h-[34px] min-w-[34px] rounded-lg bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-35 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          disabled={allAtUpgradableMax}
                          onClick={() =>
                            setInstanceLevel(group, 0, group.upgradableMaxLevel)
                          }
                          className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                        >
                          Máx
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Cópias individuais para construções múltiplas */}
                  {isMulti && (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1">
                      {group.instances.map((inst) => (
                        <div
                          key={inst.instanceIndex}
                          className="flex items-center justify-between gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5"
                        >
                          <span className="text-xs font-mono tabular-nums text-slate-500">
                            #{inst.instanceIndex + 1}
                          </span>
                          <select
                            aria-label={
                              language === 'pt'
                                ? `Nível de ${itemName} #${inst.instanceIndex + 1}`
                                : `${itemName} #${inst.instanceIndex + 1} level`
                            }
                            value={inst.currentLevel}
                            onChange={(e) =>
                              setInstanceLevel(
                                group,
                                inst.instanceIndex,
                                Number(e.target.value),
                              )
                            }
                            className="px-1.5 py-0.5 rounded bg-slate-50 border border-slate-200 font-mono tabular-nums text-xs font-bold text-slate-900 cursor-pointer"
                          >
                            {options.map((lv) => (
                              <option key={lv} value={lv}>
                                {lv}/{group.maxAllowedLevel}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
                </Fragment>
              );
            })
          )}
        </div>

        {/* Rodapé */}
        <div className="px-5 py-3.5 border-t border-slate-200 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
          <span className="text-xs text-slate-600 font-mono tabular-nums">
            {changedItemsCount === 0
              ? 'Nenhuma alteração pendente'
              : `${changedItemsCount} ${
                  changedItemsCount === 1
                    ? 'item alterado'
                    : 'itens alterados'
                }`}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleSaveClick}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold bg-blue-600 hover:bg-blue-700 text-white inline-flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
              <span>Salvar alterações</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
