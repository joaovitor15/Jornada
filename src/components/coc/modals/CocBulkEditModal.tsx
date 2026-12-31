import { useEffect, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import type {
  CocCatalogItem,
  CocLanguage,
  CocSectionKey,
  CocVillageKey,
  CocVillageState,
} from '../../../types/coc';
import {
  getCocHallId,
  getCocItemLabel,
  getCocSectionsForVillage,
  getConsumedByMergesMap,
  getMaxLevelForHall,
  getUnlockedQuantityAtHall,
} from '../../../utils/cocData';

interface CocBulkEditModalProps {
  open: boolean;
  village: CocVillageKey;
  language: CocLanguage;
  villageCatalog: CocCatalogItem[];
  villageState: CocVillageState;
  hallMaxLevel: number;
  initialSection: CocSectionKey | 'all';
  onClose: () => void;
  onSave: (
    nextHallLevel: number,
    nextLevels: Record<string, number[]>,
    changedCount: number,
  ) => void;
}

export function CocBulkEditModal({
  open,
  village,
  language,
  villageCatalog,
  villageState,
  hallMaxLevel,
  initialSection,
  onClose,
  onSave,
}: CocBulkEditModalProps) {
  const hallId = getCocHallId(village);
  const hallShort =
    language === 'pt'
      ? village === 'home'
        ? 'CV'
        : 'CC'
      : village === 'home'
        ? 'TH'
        : 'BH';

  const [draftHall, setDraftHall] = useState(villageState.hallLevel);
  const [draftLevels, setDraftLevels] = useState<Record<string, number[]>>({});
  const [sectionFilter, setSectionFilter] = useState<CocSectionKey | 'all'>(
    initialSection === 'walls' ? 'defenses' : initialSection,
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!open) return;
    setDraftHall(villageState.hallLevel);
    const cloned: Record<string, number[]> = {};
    for (const [k, arr] of Object.entries(villageState.levels)) {
      cloned[k] = [...arr];
    }
    setDraftLevels(cloned);
    setSectionFilter(initialSection === 'walls' ? 'defenses' : initialSection);
    setSearchQuery('');
  }, [open, villageState, initialSection]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const draftVillageState = useMemo<CocVillageState>(
    () => ({
      ...villageState,
      hallLevel: draftHall,
      levels: draftLevels,
    }),
    [villageState, draftHall, draftLevels],
  );

  const consumedMap = useMemo(
    () => getConsumedByMergesMap(villageCatalog, draftVillageState),
    [villageCatalog, draftVillageState],
  );

  const editableItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return villageCatalog.filter((item) => {
      if (item.id === hallId || item.isWall) return false;
      if (draftHall < item.unlockHall) return false;
      const qty = Math.max(
        0,
        getUnlockedQuantityAtHall(item, draftHall) -
          (consumedMap.get(item.parentBuildingId ?? item.id) ?? 0),
      );
      if (qty <= 0) return false;
      if (sectionFilter !== 'all' && item.section !== sectionFilter) return false;
      if (q) {
        return (
          item.namePt.toLowerCase().includes(q) ||
          item.nameEn.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [villageCatalog, hallId, draftHall, consumedMap, sectionFilter, searchQuery]);

  if (!open) return null;

  const setItemInstanceLevel = (
    item: CocCatalogItem,
    qty: number,
    instIdx: number,
    nextLv: number,
  ) => {
    const key = String(item.id);
    const maxForHall = getMaxLevelForHall(item, draftHall);
    const clamped = Math.max(item.initialLevel, Math.min(maxForHall, nextLv));
    setDraftLevels((prev) => {
      const existing = [...(prev[key] ?? [])];
      while (existing.length < qty) existing.push(item.initialLevel);
      existing[instIdx] = clamped;
      return { ...prev, [key]: existing };
    });
  };

  const setAllInstancesOfItem = (item: CocCatalogItem, qty: number, nextLv: number) => {
    const key = String(item.id);
    const maxForHall = getMaxLevelForHall(item, draftHall);
    const clamped = Math.max(item.initialLevel, Math.min(maxForHall, nextLv));
    setDraftLevels((prev) => ({
      ...prev,
      [key]: Array.from({ length: qty }, () => clamped),
    }));
  };

  const handleSave = () => {
    let changed = draftHall !== villageState.hallLevel ? 1 : 0;
    const allKeys = new Set([
      ...Object.keys(villageState.levels),
      ...Object.keys(draftLevels),
    ]);
    for (const k of allKeys) {
      const a = villageState.levels[k] ?? [];
      const b = draftLevels[k] ?? [];
      if (a.length !== b.length || a.some((v, idx) => v !== b[idx])) {
        changed++;
      }
    }
    onSave(draftHall, draftLevels, changed);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Edição rápida de níveis"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-3xl max-h-[88vh] flex flex-col bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200 shrink-0">
          <h3 className="font-display text-xl font-bold tracking-wide text-slate-900">
            {language === 'pt' ? 'Editar níveis' : 'Edit levels'}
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

        <div className="p-4 border-b border-slate-200 bg-slate-50 space-y-3 shrink-0">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-slate-800">
              <span>
                {village === 'home'
                  ? language === 'pt'
                    ? 'Centro da Vila:'
                    : 'Town Hall:'
                  : language === 'pt'
                    ? 'Casa do Construtor:'
                    : 'Builder Hall:'}
              </span>
              <select
                value={draftHall}
                onChange={(e) => setDraftHall(Number(e.target.value))}
                className="min-h-[36px] rounded-lg border border-slate-300 bg-white px-2.5 text-sm font-mono font-bold text-blue-700"
              >
                {Array.from({ length: hallMaxLevel }, (_, i) => i + 1).map((lv) => (
                  <option key={lv} value={lv}>
                    {hallShort} {lv}
                  </option>
                ))}
              </select>
            </label>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                language === 'pt' ? 'Buscar item...' : 'Search item...'
              }
              className="min-h-[36px] w-full sm:w-56 rounded-lg border border-slate-300 bg-white px-3 text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => setSectionFilter('all')}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                sectionFilter === 'all'
                  ? 'bg-blue-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              {language === 'pt' ? 'Todos' : 'All'}
            </button>
            {getCocSectionsForVillage(village)
              .filter(
                (s) =>
                  s.key !== 'walls' &&
                  villageCatalog.some(
                    (item) =>
                      item.section === s.key &&
                      item.id !== hallId &&
                      !item.isWall &&
                      draftHall >= item.unlockHall,
                  ),
              )
              .map((sec) => (
                <button
                  key={sec.key}
                  type="button"
                  onClick={() => setSectionFilter(sec.key)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                    sectionFilter === sec.key
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {language === 'pt' ? sec.labelPt : sec.labelEn}
                </button>
              ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 divide-y divide-slate-200">
          {editableItems.map((item) => {
            const qty = Math.max(
              0,
              getUnlockedQuantityAtHall(item, draftHall) -
                (consumedMap.get(item.parentBuildingId ?? item.id) ?? 0),
            );
            const maxForHall = getMaxLevelForHall(item, draftHall);
            const currentArr = draftLevels[String(item.id)] ?? [];

            return (
              <div key={item.id} className="py-3 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-bold text-slate-900">
                    {getCocItemLabel(item, language)}{' '}
                    {qty > 1 && (
                      <span className="font-mono text-xs font-medium text-slate-500">
                        ×{qty}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setAllInstancesOfItem(item, qty, maxForHall)}
                      className="px-2 py-1 rounded-lg text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100 cursor-pointer"
                    >
                      {language === 'pt' ? `Máx (${maxForHall})` : `Max (${maxForHall})`}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {Array.from({ length: qty }, (_, idx) => {
                    const lv = Math.max(
                      item.initialLevel,
                      Math.min(maxForHall, currentArr[idx] ?? item.initialLevel),
                    );
                    return (
                      <label
                        key={idx}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs"
                      >
                        {qty > 1 && (
                          <span className="font-mono text-slate-500">
                            #{idx + 1}
                          </span>
                        )}
                        <input
                          type="number"
                          min={item.initialLevel}
                          max={maxForHall}
                          value={lv}
                          onChange={(e) =>
                            setItemInstanceLevel(
                              item,
                              qty,
                              idx,
                              Number(e.target.value),
                            )
                          }
                          className="w-14 rounded bg-white border border-slate-300 px-1.5 py-0.5 text-center font-mono font-bold text-slate-900"
                        />
                        <span className="font-mono text-slate-400">
                          /{maxForHall}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-end gap-2 px-5 py-3.5 border-t border-slate-200 bg-slate-50 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold cursor-pointer"
          >
            {language === 'pt' ? 'Cancelar' : 'Cancel'}
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold cursor-pointer shadow-2xs"
          >
            {language === 'pt' ? 'Salvar alterações' : 'Save changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
