import { useMemo, useState } from 'react';
import {
  Check,
  Crown,
  LayoutGrid,
  Minus,
  Plus,
  Search,
  Shield,
  X,
} from 'lucide-react';
import { ScreenHeader } from './ScreenHeader';
import { SegmentedTabs, type SegmentedTabOption } from './SegmentedTabs';
import {
  LEADER_RARITY_SECTIONS,
  LEADERS_CATALOG,
  MAX_LEADER_COPIES,
} from '../data/leadersCatalog';
import type {
  LeaderCopiesMap,
  LeaderDefinition,
  LeaderRarity,
  RarityFilter,
} from '../types/leaders';
import {
  alterarCopiasLider,
  filtrarLideres,
  ordenarLideresPorProgresso,
  sanitizarCopiasLider,
} from '../utils/leaders';
import { getBbLeaderImageSrc } from '../utils/leaderImages';

interface LeadersViewProps {
  copiasPorLider: LeaderCopiesMap;
  onChange: (proximoMapa: LeaderCopiesMap) => void;
  onVoltar: () => void;
}

const RARITY_TAB_OPTIONS: readonly SegmentedTabOption<RarityFilter>[] = [
  {
    value: 'todos',
    label: 'Todos',
    icon: <LayoutGrid className="w-4 h-4" />,
  },
  {
    value: 'normal',
    label: 'Normais',
    icon: <Shield className="w-4 h-4" />,
  },
  {
    value: 'elite',
    label: 'Elite',
    icon: <Crown className="w-4 h-4" />,
  },
];

function RarityIcon({
  raridade,
  className = 'w-5 h-5',
}: {
  raridade: LeaderRarity;
  className?: string;
}) {
  if (raridade === 'elite') {
    return (
      <Crown className={`${className} text-amber-700`} aria-hidden="true" />
    );
  }
  return <Shield className={`${className} text-sky-700`} aria-hidden="true" />;
}

function LeaderCopiesControls({
  lider,
  copias,
  onAlterar,
}: {
  lider: LeaderDefinition;
  copias: number;
  onAlterar: (delta: number) => void;
}) {
  const completo = copias >= MAX_LEADER_COPIES;

  return (
    <div className="flex items-center justify-between sm:justify-center gap-3">
      <div className="flex items-center gap-2 min-w-0">
        <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-center shrink-0">
          <RarityIcon raridade={lider.raridade} className="w-4 h-4" />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onAlterar(-1)}
          disabled={copias <= 0}
          title={`Remover uma cópia de ${lider.nome}`}
          aria-label={`Remover uma cópia de ${lider.nome}`}
          className="min-h-[40px] min-w-[38px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 hover:text-slate-900 active:scale-[0.96] inline-flex items-center justify-center shadow-2xs transition-all cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed disabled:hover:bg-white disabled:active:scale-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400/50"
        >
          <Minus className="w-4 h-4 stroke-[2.25]" aria-hidden="true" />
        </button>

        <span
          aria-label={`Cópias de ${lider.nome}: ${copias} de ${MAX_LEADER_COPIES}`}
          className={`min-w-[44px] text-center font-mono tabular-nums text-sm font-bold ${
            completo ? 'text-emerald-700' : 'text-slate-900'
          }`}
        >
          {copias}/{MAX_LEADER_COPIES}
        </span>

        {completo ? (
          <span
            title="Todas as habilidades conquistadas"
            aria-label="Todas as habilidades conquistadas"
            className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] inline-flex items-center justify-center text-emerald-600"
          >
            <Check className="w-5 h-5 stroke-[2.75]" aria-hidden="true" />
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onAlterar(1)}
            title={`Adicionar cópia (${copias + 1}/${MAX_LEADER_COPIES})`}
            aria-label={`Adicionar uma cópia de ${lider.nome}`}
            className="min-h-[40px] min-w-[40px] sm:min-h-[38px] sm:min-w-[38px] rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.96] text-white inline-flex items-center justify-center border border-blue-700/20 shadow-2xs transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500/50"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}

function LeaderProgressCellContent({ copias }: { copias: number }) {
  const completo = copias >= MAX_LEADER_COPIES;
  const faltam = Math.max(0, MAX_LEADER_COPIES - copias);
  const pct = Math.round((copias / MAX_LEADER_COPIES) * 100);

  if (completo) {
    return (
      <div className="py-2 px-3 text-center text-xs sm:text-sm font-semibold text-emerald-700">
        Todas as habilidades conquistadas
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      <div className="flex items-center gap-3">
        <div
          className="flex-1 grid grid-cols-5 gap-1.5"
          aria-hidden="true"
        >
          {Array.from({ length: MAX_LEADER_COPIES }, (_, idx) => (
            <span
              key={idx}
              className={`h-2 rounded-full transition-colors ${
                idx < copias ? 'bg-blue-600' : 'bg-slate-200'
              }`}
            />
          ))}
        </div>
        <span className="w-10 text-right font-mono tabular-nums text-xs font-semibold text-slate-800 shrink-0">
          {pct}%
        </span>
      </div>

      <div className="w-full rounded-xl bg-slate-50 border border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-xs text-slate-700">
        <span className="font-semibold font-mono tabular-nums text-slate-800 whitespace-nowrap">
          {faltam === 1 ? 'Falta 1 cópia' : `Faltam ${faltam} cópias`}
        </span>
        <span className="text-slate-400" aria-hidden="true">
          –
        </span>
        <span
          className={`font-medium whitespace-nowrap ${
            copias >= 1 ? 'text-blue-700' : 'text-slate-600'
          }`}
        >
          {copias >= 1 ? 'Liberado' : 'Não liberado'}
        </span>
      </div>
    </div>
  );
}

function LeaderLeftSummary({
  lider,
  copias,
}: {
  lider: LeaderDefinition;
  copias: number;
}) {
  const rotuloCategoria =
    lider.categoria === 'sargento' ? 'Sargento' : 'Tenente';
  const faltam = Math.max(0, MAX_LEADER_COPIES - copias);
  const imgSrc = getBbLeaderImageSrc(lider.id);

  return (
    <div className="flex flex-col items-center text-center gap-2">
      {imgSrc ? (
        <img
          src={imgSrc}
          alt={lider.nome}
          loading="lazy"
          decoding="async"
          className="w-16 h-16 object-contain select-none drop-shadow-2xs"
        />
      ) : (
        <div className="w-11 h-11 rounded-xl bg-white border border-slate-200 shadow-2xs flex items-center justify-center">
          <RarityIcon raridade={lider.raridade} className="w-5 h-5" />
        </div>
      )}

      <div className="space-y-0.5 min-w-0">
        <div className="text-sm font-bold text-slate-900 leading-snug break-words">
          {lider.nome}
        </div>
        <div className="text-xs text-slate-500 flex items-center justify-center gap-1.5 flex-wrap">
          <span
            className={
              lider.categoria === 'tenente'
                ? 'font-semibold text-amber-800'
                : 'font-semibold text-sky-800'
            }
          >
            {rotuloCategoria}
          </span>
          <span aria-hidden="true">·</span>
          <span className="text-slate-600">{lider.tropa}</span>
        </div>
      </div>

      {faltam > 0 && (
        <div className="w-full max-w-[180px] rounded-xl bg-white border border-slate-200 shadow-2xs px-2.5 py-1.5 text-xs font-mono tabular-nums font-semibold text-slate-700">
          {faltam === 1 ? '1 Cópia restante' : `${faltam} Cópias restantes`}
        </div>
      )}
    </div>
  );
}

export function LeadersView({
  copiasPorLider,
  onChange,
  onVoltar,
}: LeadersViewProps) {
  const [busca, setBusca] = useState('');
  const [filtroRaridade, setFiltroRaridade] =
    useState<RarityFilter>('todos');

  const lideresFiltrados = useMemo(
    () => filtrarLideres(LEADERS_CATALOG, busca, filtroRaridade),
    [busca, filtroRaridade],
  );

  const secoesVisiveis = useMemo(() => {
    return LEADER_RARITY_SECTIONS.map((secao) => {
      const daRaridade = lideresFiltrados.filter(
        (lider) => lider.raridade === secao.raridade,
      );
      return {
        secao,
        itens: ordenarLideresPorProgresso(daRaridade, copiasPorLider),
      };
    }).filter(({ itens }) => itens.length > 0);
  }, [lideresFiltrados, copiasPorLider]);

  const temFiltroAtivo =
    busca.trim().length > 0 || filtroRaridade !== 'todos';

  const handleLimparFiltros = () => {
    setBusca('');
    setFiltroRaridade('todos');
  };

  return (
    <div className="flex-1 flex flex-col bg-white text-slate-900">
      <ScreenHeader title="Recrutamento de líderes" onVoltar={onVoltar} />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-8 space-y-5 sm:space-y-6">
        <section className="space-y-3">
          <div className="relative max-w-2xl mx-auto">
            <Search
              className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Buscar líder por nome ou tropa"
              placeholder="Buscar líder por nome ou tropa..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              className="w-full min-h-[44px] pl-10 pr-11 py-2 rounded-xl bg-white border border-slate-300 text-sm sm:text-base text-slate-900 placeholder:text-slate-400 hover:border-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 transition-colors"
            />
            {busca && (
              <button
                type="button"
                onClick={() => setBusca('')}
                aria-label="Limpar busca"
                className="min-h-[40px] min-w-[40px] absolute right-1 top-1/2 -translate-y-1/2 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 inline-flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="flex justify-center min-w-0">
            <SegmentedTabs
              options={RARITY_TAB_OPTIONS}
              value={filtroRaridade}
              onChange={setFiltroRaridade}
              ariaLabel="Filtrar por raridade"
              roleMode="tablist"
            />
          </div>
        </section>

        {secoesVisiveis.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-8 text-center space-y-3">
            <p className="text-sm text-slate-600">
              Nenhum líder encontrado para os filtros aplicados.
            </p>
            {temFiltroAtivo && (
              <button
                type="button"
                onClick={handleLimparFiltros}
                className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                Limpar filtros
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {secoesVisiveis.map(({ secao, itens }) => (
              <section
                key={secao.raridade}
                aria-labelledby={`secao-${secao.raridade}-heading`}
                className="space-y-3"
              >
                <h2
                  id={`secao-${secao.raridade}-heading`}
                  className="sr-only"
                >
                  {secao.titulo}
                </h2>

                {/* Tabela Desktop/Tablet — exatamente igual à tabela do Progresso Boom Beach */}
                <div className="hidden md:block overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
                  <table className="w-full border-collapse text-left">
                    <thead>
                      <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200">
                        <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[230px] border-r border-slate-200">
                          {secao.titulo}
                        </th>
                        <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase w-[240px] border-r border-slate-200">
                          Cópias
                        </th>
                        <th className="py-3 px-4 text-center text-xs sm:text-sm font-bold tracking-wide uppercase">
                          Progresso
                        </th>
                      </tr>
                    </thead>

                    <tbody>
                      {itens.map((lider, idx) => {
                        const copias = sanitizarCopiasLider(
                          copiasPorLider[lider.id] ?? 0,
                        );
                        return (
                          <tr
                            key={lider.id}
                            className={
                              idx === 0 ? '' : 'border-t-2 border-slate-200'
                            }
                          >
                            <td className="align-middle bg-slate-50/70 border-r border-slate-200 px-4 py-4">
                              <LeaderLeftSummary
                                lider={lider}
                                copias={copias}
                              />
                            </td>

                            <td className="align-middle bg-white border-r border-slate-200 px-3.5 py-3.5">
                              <LeaderCopiesControls
                                lider={lider}
                                copias={copias}
                                onAlterar={(delta) =>
                                  onChange(
                                    alterarCopiasLider(
                                      copiasPorLider,
                                      lider.id,
                                      delta,
                                    ),
                                  )
                                }
                              />
                            </td>

                            <td className="align-middle bg-white px-5 py-3.5">
                              <LeaderProgressCellContent copias={copias} />
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Layout Mobile responsivo no mesmo padrão da tabela do Progresso */}
                <div className="md:hidden space-y-3.5">
                  <div className="pt-1 px-1 flex items-center gap-2">
                    <RarityIcon
                      raridade={secao.raridade}
                      className="w-4 h-4 shrink-0"
                    />
                    <span className="text-xs font-bold uppercase tracking-wide text-slate-700">
                      {secao.titulo}
                    </span>
                  </div>

                  {itens.map((lider) => {
                    const copias = sanitizarCopiasLider(
                      copiasPorLider[lider.id] ?? 0,
                    );
                    const completo = copias >= MAX_LEADER_COPIES;
                    const rotuloCategoria =
                      lider.categoria === 'sargento' ? 'Sargento' : 'Tenente';
                    const imgSrc = getBbLeaderImageSrc(lider.id);

                    return (
                      <article
                        key={lider.id}
                        className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden"
                      >
                        <div className="bg-slate-50 px-4 py-3 flex items-center justify-between gap-2 border-b border-slate-200">
                          <div className="flex items-center gap-2.5 min-w-0">
                            {imgSrc ? (
                              <img
                                src={imgSrc}
                                alt={lider.nome}
                                loading="lazy"
                                decoding="async"
                                className="w-10 h-10 object-contain shrink-0 select-none drop-shadow-2xs"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-xl bg-white border border-slate-200 flex items-center justify-center shrink-0">
                                <RarityIcon
                                  raridade={lider.raridade}
                                  className="w-4 h-4"
                                />
                              </div>
                            )}
                            <div className="min-w-0">
                              <h3 className="text-sm font-bold text-slate-900 truncate">
                                {lider.nome}
                              </h3>
                              <div className="text-[11px] text-slate-500 flex items-center gap-1.5">
                                <span
                                  className={
                                    lider.categoria === 'tenente'
                                      ? 'font-semibold text-amber-800'
                                      : 'font-semibold text-sky-800'
                                  }
                                >
                                  {rotuloCategoria}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span className="truncate">{lider.tropa}</span>
                              </div>
                            </div>
                          </div>

                          <span
                            className={`font-mono tabular-nums text-xs font-bold whitespace-nowrap shrink-0 ${
                              completo ? 'text-emerald-700' : 'text-slate-800'
                            }`}
                          >
                            {copias}/{MAX_LEADER_COPIES}
                          </span>
                        </div>

                        <div className="p-3.5 space-y-3 bg-white">
                          <LeaderCopiesControls
                            lider={lider}
                            copias={copias}
                            onAlterar={(delta) =>
                              onChange(
                                alterarCopiasLider(
                                  copiasPorLider,
                                  lider.id,
                                  delta,
                                ),
                              )
                            }
                          />
                          <LeaderProgressCellContent copias={copias} />
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
