import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUp, Check, Plus, X } from 'lucide-react';
import type {
  CocLanguage,
  CocResourceKey,
  CocVillageKey,
  CocWallCountsMap,
} from '../../types/coc';
import {
  COC_RESOURCE_META,
  type CocWallSummary,
  formatCompactCost,
} from '../../utils/cocData';
import { CocResourceIcon } from './CocResourceIcons';

const AVAILABLE_WALL_IMAGES: Record<CocVillageKey, Partial<Record<number, string>>> = {
  home: {
    1: '/assets/coc/walls/hv/wall1.webp',
    2: '/assets/coc/walls/hv/wall2.webp',
    3: '/assets/coc/walls/hv/wall3.webp',
    4: '/assets/coc/walls/hv/wall4.webp',
    5: '/assets/coc/walls/hv/wall5.webp',
    6: '/assets/coc/walls/hv/wall6.webp',
    7: '/assets/coc/walls/hv/wall7.webp',
    8: '/assets/coc/walls/hv/wall8.webp',
    9: '/assets/coc/walls/hv/wall9.webp',
    10: '/assets/coc/walls/hv/wall10.webp',
    11: '/assets/coc/walls/hv/wall11.webp',
    12: '/assets/coc/walls/hv/wall12.webp',
    13: '/assets/coc/walls/hv/wall13.webp',
    14: '/assets/coc/walls/hv/wall14.webp',
    15: '/assets/coc/walls/hv/wall15.webp',
    16: '/assets/coc/walls/hv/wall16.webp',
    17: '/assets/coc/walls/hv/wall17.webp',
    18: '/assets/coc/walls/hv/wall18.webp',
    19: '/assets/coc/walls/hv/wall19.webp',
    20: '/assets/coc/walls/hv/wall20.webp',
  },
  builderBase: {
    1: '/assets/coc/walls/bb/wall1.webp',
    2: '/assets/coc/walls/bb/wall2.webp',
    3: '/assets/coc/walls/bb/wall3.webp',
    4: '/assets/coc/walls/bb/wall4.webp',
    5: '/assets/coc/walls/bb/wall5.webp',
    6: '/assets/coc/walls/bb/wall6.webp',
    7: '/assets/coc/walls/bb/wall7.webp',
    8: '/assets/coc/walls/bb/wall8.webp',
    9: '/assets/coc/walls/bb/wall9.webp',
    10: '/assets/coc/walls/bb/wall10.webp',
  },
};

function getWallImageSrc(village: CocVillageKey, level: number): string | null {
  return AVAILABLE_WALL_IMAGES[village][level] ?? null;
}

function isMixedWallUpgrade(village: CocVillageKey, targetLevel: number): boolean {
  return village === 'builderBase' ? targetLevel >= 7 : targetLevel >= 5;
}

function CocWallCostIcon({
  village,
  isMixed,
  className = 'w-4 h-4',
}: {
  village: CocVillageKey;
  isMixed: boolean;
  className?: string;
}) {
  const goldKey: CocResourceKey = village === 'home' ? 'gold' : 'builder_gold';
  const elixirKey: CocResourceKey = village === 'home' ? 'elixir' : 'builder_elixir';

  if (!isMixed) {
    return <CocResourceIcon resource={goldKey} className={className} />;
  }

  return (
    <span className={`relative inline-block shrink-0 ${className}`} aria-hidden="true">
      <span className="absolute inset-0 [clip-path:polygon(0_0,100%_0,0_100%)]">
        <CocResourceIcon resource={goldKey} className="w-full h-full" />
      </span>
      <span className="absolute inset-0 [clip-path:polygon(100%_0,100%_100%,0_100%)]">
        <CocResourceIcon resource={elixirKey} className="w-full h-full" />
      </span>
    </span>
  );
}

interface WallUpgradeModalProps {
  village: CocVillageKey;
  fromLevel: number;
  maxQty: number;
  unitCost: number;
  isMixed: boolean;
  language: CocLanguage;
  onClose: () => void;
  onConfirm: (amount: number) => void;
}

function WallUpgradeModal({
  village,
  fromLevel,
  maxQty,
  unitCost,
  isMixed,
  language,
  onClose,
  onConfirm,
}: WallUpgradeModalProps) {
  const [upgradeInput, setUpgradeInput] = useState<string>('1');
  const [remainingInput, setRemainingInput] = useState<string>(String(Math.max(0, maxQty - 1)));
  const inputRef = useRef<HTMLInputElement>(null);

  const toLevel = fromLevel + 1;
  const fromImg = getWallImageSrc(village, fromLevel);
  const toImg = getWallImageSrc(village, toLevel);
  const goldKey: CocResourceKey = village === 'home' ? 'gold' : 'builder_gold';
  const resMeta = COC_RESOURCE_META[goldKey];

  const parsedAmount = Number.parseInt(upgradeInput, 10);
  const clampedAmount = Number.isNaN(parsedAmount)
    ? 0
    : Math.min(maxQty, Math.max(0, parsedAmount));
  const totalCost = clampedAmount * unitCost;

  useEffect(() => {
    inputRef.current?.focus();
    inputRef.current?.select();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const handleUpgradeChange = (raw: string) => {
    setUpgradeInput(raw);
    if (raw === '') {
      setRemainingInput('');
      return;
    }
    const n = Number.parseInt(raw, 10);
    if (Number.isNaN(n)) return;
    const clamped = Math.min(maxQty, Math.max(0, n));
    setRemainingInput(String(maxQty - clamped));
  };

  const handleRemainingChange = (raw: string) => {
    setRemainingInput(raw);
    if (raw === '') {
      setUpgradeInput('');
      return;
    }
    const n = Number.parseInt(raw, 10);
    if (Number.isNaN(n)) return;
    const clamped = Math.min(maxQty, Math.max(0, n));
    setUpgradeInput(String(maxQty - clamped));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (clampedAmount <= 0) return;
    onConfirm(clampedAmount);
    onClose();
  };

  const fromLabel =
    fromLevel === 0
      ? language === 'pt'
        ? 'Não constr.'
        : 'Unbuilt'
      : `${language === 'pt' ? 'Nv' : 'Lvl'} ${fromLevel}`;
  const toLabel = `${language === 'pt' ? 'Nv' : 'Lvl'} ${toLevel}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="wall-upgrade-modal-title"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-start justify-between gap-3">
          <h2
            id="wall-upgrade-modal-title"
            className="text-lg font-bold text-slate-900"
          >
            {language === 'pt' ? 'Melhorar vários muros' : 'Upgrade multiple walls'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={language === 'pt' ? 'Fechar' : 'Close'}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="my-5 flex items-center justify-center gap-6">
          <div className="flex flex-col items-center gap-1.5">
            {fromImg ? (
              <img
                src={fromImg}
                alt={fromLabel}
                draggable={false}
                className="w-16 h-16 object-contain select-none drop-shadow-2xs"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 font-mono text-sm font-bold text-slate-700">
                {fromLevel}
              </div>
            )}
            <span className="font-mono text-xs font-semibold text-slate-600">
              {fromLabel}
            </span>
          </div>

          <ArrowRight className="w-5 h-5 text-slate-400 shrink-0" aria-hidden="true" />

          <div className="flex flex-col items-center gap-1.5">
            {toImg ? (
              <img
                src={toImg}
                alt={toLabel}
                draggable={false}
                className="w-16 h-16 object-contain select-none drop-shadow-2xs"
              />
            ) : (
              <div className="flex h-14 w-14 items-center justify-center rounded-xl border border-blue-200 bg-blue-50 font-mono text-sm font-bold text-blue-700">
                {toLevel}
              </div>
            )}
            <span className="font-mono text-xs font-semibold text-blue-700">
              {toLabel}
            </span>
          </div>
        </div>

        <p className="mb-5 text-center text-sm text-slate-600">
          {language === 'pt' ? (
            <>
              Informe a quantidade de <strong className="text-slate-900">muros</strong> para
              melhorar do <strong className="text-slate-900">nível {fromLevel}</strong> para
              o <strong className="text-slate-900">nível {toLevel}</strong> (até:{' '}
              <strong className="text-slate-900">{maxQty}</strong>):
            </>
          ) : (
            <>
              Enter the number of <strong className="text-slate-900">wall</strong> pieces
              to upgrade from <strong className="text-slate-900">level {fromLevel}</strong>{' '}
              to <strong className="text-slate-900">level {toLevel}</strong> (up to:{' '}
              <strong className="text-slate-900">{maxQty}</strong>):
            </>
          )}
        </p>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="flex flex-col items-center gap-1.5">
            <label
              htmlFor="wall-qty-to-upgrade"
              className="text-xs font-bold uppercase tracking-wide text-blue-700"
            >
              {language === 'pt' ? 'Quantidade a melhorar:' : 'Number to upgrade:'}
            </label>
            <input
              ref={inputRef}
              id="wall-qty-to-upgrade"
              type="number"
              inputMode="numeric"
              min={1}
              max={maxQty}
              value={upgradeInput}
              onChange={(e) => handleUpgradeChange(e.target.value)}
              className="w-40 rounded-xl border border-slate-300 bg-white px-3 py-2 text-center font-mono text-lg font-bold text-slate-900 tabular-nums focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          <div className="flex items-center justify-center gap-3 py-0.5">
            <span className="h-px w-10 bg-slate-200" aria-hidden="true" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {language === 'pt' ? 'OU' : 'OR'}
            </span>
            <span className="h-px w-10 bg-slate-200" aria-hidden="true" />
          </div>

          <div className="flex flex-col items-center gap-1.5">
            <label
              htmlFor="wall-qty-remaining"
              className="text-xs font-bold uppercase tracking-wide text-slate-600"
            >
              {language === 'pt' ? 'Restante neste nível:' : 'Total Remaining:'}
            </label>
            <input
              id="wall-qty-remaining"
              type="number"
              inputMode="numeric"
              min={0}
              max={Math.max(0, maxQty - 1)}
              value={remainingInput}
              onChange={(e) => handleRemainingChange(e.target.value)}
              className="w-40 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-center font-mono text-lg font-bold text-slate-800 tabular-nums focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            />
          </div>

          {clampedAmount > 0 && unitCost > 0 && (
            <div className="mt-2 flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs">
              <span className="font-medium text-slate-500">
                {language === 'pt' ? 'Custo total:' : 'Total cost:'}
              </span>
              <span
                className={`inline-flex items-center gap-1.5 font-mono font-bold tabular-nums ${
                  isMixed ? 'text-purple-700' : resMeta.textClass
                }`}
              >
                <CocWallCostIcon
                  village={village}
                  isMixed={isMixed}
                  className="w-4 h-4"
                />
                <span>{formatCompactCost(totalCost)}</span>
              </span>
              {isMixed && (
                <span className="text-[11px] text-slate-500">
                  ({language === 'pt' ? 'Ouro ou Elixir' : 'Gold or Elixir'})
                </span>
              )}
            </div>
          )}

          <div className="mt-5 flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'pt' ? 'Voltar' : 'Back'}</span>
            </button>

            <button
              type="submit"
              disabled={clampedAmount <= 0}
              className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50 transition-colors cursor-pointer"
            >
              <ArrowUp className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'pt' ? 'Melhorar' : 'Upgrade'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface CocWallsPanelProps {
  wallSummary: CocWallSummary;
  language: CocLanguage;
  hallShort: string;
  hallLevel: number;
  onUpdateWalls: (nextWalls: CocWallCountsMap) => void;
}

export function CocWallsPanel({
  wallSummary,
  language,
  hallShort,
  hallLevel,
  onUpdateWalls,
}: CocWallsPanelProps) {
  const [modalLevel, setModalLevel] = useState<number | null>(null);
  const { wallItem, unlockedTotal, maxLevelForHall, countsByLevel } =
    wallSummary;

  if (!wallItem || unlockedTotal === 0 || maxLevelForHall === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center text-sm text-slate-600">
        {language === 'pt'
          ? `Os muros são desbloqueados a partir do ${hallShort} 2.`
          : `Walls unlock starting at ${hallShort} 2.`}
      </div>
    );
  }

  let minOccupiedLevel = 0;
  for (let lv = 0; lv <= maxLevelForHall; lv++) {
    if ((countsByLevel[lv] ?? 0) > 0) {
      minOccupiedLevel = lv;
      break;
    }
  }

  const levelsRange: number[] = [];
  for (let lv = minOccupiedLevel; lv <= maxLevelForHall; lv++) {
    levelsRange.push(lv);
  }

  const moveWalls = (fromLv: number, toLv: number, amount: number) => {
    const available = countsByLevel[fromLv] ?? 0;
    const delta = Math.min(available, Math.max(0, amount));
    if (delta <= 0 || fromLv === toLv) return;

    const next: CocWallCountsMap = {};
    for (const [k, v] of Object.entries(countsByLevel)) {
      if (v > 0) next[k] = v;
    }
    const nextFrom = (next[String(fromLv)] ?? 0) - delta;
    if (nextFrom > 0) {
      next[String(fromLv)] = nextFrom;
    } else {
      delete next[String(fromLv)];
    }
    next[String(toLv)] = (next[String(toLv)] ?? 0) + delta;
    onUpdateWalls(next);
  };

  const resourceKey = wallItem.village === 'home' ? 'gold' : 'builder_gold';
  const resMeta = COC_RESOURCE_META[resourceKey];

  const modalQty = modalLevel !== null ? countsByLevel[modalLevel] ?? 0 : 0;
  const modalNextLvData =
    modalLevel !== null && modalLevel < maxLevelForHall
      ? wallItem.levels.find((l) => l.level === modalLevel + 1)
      : null;
  const modalUnitCost = modalNextLvData?.cost[resourceKey] ?? 0;

  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full min-w-[640px] border-collapse text-left">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide w-[140px] border-r border-slate-200">
                {language === 'pt' ? 'Muro' : 'Wall'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide w-[250px] border-r border-slate-200">
                {language === 'pt' ? 'Quantidade' : 'Quantity'}
              </th>
              <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold uppercase tracking-wide">
                {language === 'pt' ? 'Melhorias' : 'Upgrades'}
              </th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200">
            {levelsRange.map((lv) => {
              const qty = countsByLevel[lv] ?? 0;
              const isMax = lv >= maxLevelForHall;
              const nextLvData = !isMax
                ? wallItem.levels.find((l) => l.level === lv + 1)
                : null;
              const unitCost = nextLvData?.cost[resourceKey] ?? 0;
              const nextIsMixed = isMixedWallUpgrade(wallItem.village, lv + 1);

              const upgradeTargets =
                !isMax && qty > 0
                  ? wallItem.levels.filter(
                      (entry) => entry.level > lv && entry.level <= maxLevelForHall,
                    )
                  : [];

              const wallImgSrc = getWallImageSrc(wallItem.village, lv);

              return (
                <tr
                  key={lv}
                  className={qty > 0 ? 'bg-white' : 'bg-slate-50/40 text-slate-400'}
                >
                  <td className="py-3 px-4 text-center border-r border-slate-200 font-mono tabular-nums text-sm font-bold text-slate-900">
                    <div className="flex flex-col items-center justify-center gap-1.5">
                      {wallImgSrc && (
                        <img
                          src={wallImgSrc}
                          alt={`${language === 'pt' ? 'Muro nível' : 'Wall level'} ${lv}`}
                          draggable={false}
                          className="w-11 h-11 object-contain select-none drop-shadow-2xs"
                        />
                      )}
                      <span>
                        {lv === 0
                          ? language === 'pt'
                            ? 'Não construído'
                            : 'Unbuilt'
                          : `${language === 'pt' ? 'Nível' : 'Level'} ${lv}`}
                      </span>
                    </div>
                  </td>

                  <td className="py-3 px-4 border-r border-slate-200">
                    <div className="flex items-center justify-center gap-3">
                      {!isMax && qty > 0 && unitCost > 0 && (
                        <span
                          className={`inline-flex min-w-[54px] flex-col items-center justify-center font-mono tabular-nums text-xs font-bold ${
                            nextIsMixed ? 'text-purple-700' : resMeta.textClass
                          }`}
                          title={
                            nextIsMixed
                              ? language === 'pt'
                                ? 'Custo por muro (Ouro ou Elixir)'
                                : 'Cost per wall (Gold or Elixir)'
                              : language === 'pt'
                                ? 'Custo por muro'
                                : 'Cost per wall'
                          }
                        >
                          <span>{formatCompactCost(unitCost)}</span>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[10px] font-medium text-slate-500">
                            <CocWallCostIcon
                              village={wallItem.village}
                              isMixed={nextIsMixed}
                              className="w-3.5 h-3.5"
                            />
                            <span>× 1</span>
                          </span>
                        </span>
                      )}

                      <span className="min-w-[40px] text-center font-mono tabular-nums text-sm font-bold text-slate-900">
                        {qty}
                      </span>

                      {!isMax && qty > 0 && (
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => moveWalls(lv, lv + 1, 1)}
                            title={
                              language === 'pt'
                                ? `Subir 1 muro para Nv ${lv + 1}`
                                : `Upgrade 1 wall to Lvl ${lv + 1}`
                            }
                            className="min-h-[34px] px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-mono font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <ArrowUp className="w-3 h-3" aria-hidden="true" />
                            <span>1</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setModalLevel(lv)}
                            aria-label={
                              language === 'pt'
                                ? `Melhorar vários muros do nível ${lv} para o nível ${lv + 1}`
                                : `Upgrade multiple walls from level ${lv} to level ${lv + 1}`
                            }
                            title={
                              language === 'pt'
                                ? 'Melhorar vários muros'
                                : 'Upgrade multiple walls'
                            }
                            className="min-h-[34px] w-[34px] rounded-lg bg-amber-500 hover:bg-amber-600 text-white inline-flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                          </button>
                        </div>
                      )}

                      {isMax && qty > 0 && (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                          <Check className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
                          <span>{language === 'pt' ? 'Máx.' : 'Max'}</span>
                        </span>
                      )}
                    </div>
                  </td>

                  <td className="py-3 px-4 text-xs align-middle">
                    {isMax ? (
                      <div className="text-center font-semibold text-emerald-700">
                        {language === 'pt'
                          ? `Nível máximo do ${hallShort} ${hallLevel}`
                          : `Max level for ${hallShort} ${hallLevel}`}
                      </div>
                    ) : upgradeTargets.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5">
                        {upgradeTargets.map((entry) => {
                          const targetUnitCost = entry.cost[resourceKey] ?? 0;
                          const batchTargetCost = targetUnitCost * qty;
                          const mixed = isMixedWallUpgrade(
                            wallItem.village,
                            entry.level,
                          );

                          return (
                            <div
                              key={entry.level}
                              className="flex items-center justify-between gap-3"
                              title={
                                mixed
                                  ? language === 'pt'
                                    ? 'Ouro ou Elixir podem ser usados'
                                    : 'Either Gold or Elixir can be used'
                                  : undefined
                              }
                            >
                              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700 whitespace-nowrap">
                                <CocWallCostIcon
                                  village={wallItem.village}
                                  isMixed={mixed}
                                  className="w-4 h-4"
                                />
                                <span>
                                  {language === 'pt' ? 'Nv' : 'Lvl'} {entry.level}:
                                </span>
                              </span>
                              <span
                                className={`font-mono tabular-nums font-bold ${
                                  mixed ? 'text-purple-700' : resMeta.textClass
                                }`}
                              >
                                {formatCompactCost(batchTargetCost)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    ) : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {modalLevel !== null && modalQty > 0 && modalLevel < maxLevelForHall && (
        <WallUpgradeModal
          village={wallItem.village}
          fromLevel={modalLevel}
          maxQty={modalQty}
          unitCost={modalUnitCost}
          isMixed={isMixedWallUpgrade(wallItem.village, modalLevel + 1)}
          language={language}
          onClose={() => setModalLevel(null)}
          onConfirm={(amount) => moveWalls(modalLevel, modalLevel + 1, amount)}
        />
      )}
    </>
  );
}

