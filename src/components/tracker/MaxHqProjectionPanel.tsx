import { Clock, Crown, Flag, Hammer, Swords } from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import type {
  MaxHqBucketSummary,
  MaxHqProjection,
  MaxHqQueueKey,
} from '../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getPresentResourceKeys,
} from '../../utils/trackerData';

interface MaxHqProjectionPanelProps {
  projection: MaxHqProjection;
  currentHqLevel: number;
  builderCount: 1 | 2;
  onBuilderCountChange: (count: 1 | 2) => void;
}

const BUILDER_COUNT_OPTIONS: readonly SegmentedTabOption<'1' | '2'>[] = [
  { value: '1', label: '1 Construtor' },
  { value: '2', label: '2 Construtores' },
];

function formatPct(value: number): string {
  if (value >= 100) return '100%';
  if (value <= 0) return '0%';
  if (value < 10) return `${value.toFixed(1).replace('.', ',')}%`;
  return `${Math.round(value)}%`;
}

/**
 * Formata durações longas em anos + meses + dias para leitura imediata na projeção até o QG máximo.
 * Para durações abaixo de 1 ano, mantém o formato padrão do tracker (`formatBuildTimeSeconds`).
 */
function formatLongDurationSeconds(totalSec: number): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '—';
  if (totalSec === 0) return '0s';

  const yearSec = 365 * 86400;
  if (totalSec < yearSec) {
    return formatBuildTimeSeconds(totalSec);
  }

  const totalSeconds = Math.floor(totalSec);
  const years = Math.floor(totalSeconds / yearSec);
  const remAfterYears = totalSeconds % yearSec;
  const months = Math.floor(remAfterYears / (30 * 86400));
  const remAfterMonths = remAfterYears % (30 * 86400);
  const days = Math.floor(remAfterMonths / 86400);

  const parts: string[] = [`${years}a`];
  if (months > 0) parts.push(`${months}mês`);
  if (days > 0) parts.push(`${days}d`);
  return parts.join(' ');
}

function formatDaysTooltip(totalSec: number): string {
  const days = Math.round(totalSec / 86400);
  if (days >= 1) {
    return `${formatNumber(days)} dias (${formatNumber(Math.floor(totalSec))} segundos)`;
  }
  return `${formatNumber(Math.floor(totalSec))} segundos`;
}

function QueueCard({
  bucket,
  icon,
  adjustedRemainingSeconds,
  isBottleneck,
  badgeText,
}: {
  bucket: MaxHqBucketSummary;
  icon: React.ReactNode;
  adjustedRemainingSeconds: number;
  isBottleneck: boolean;
  badgeText?: string;
}) {
  const isDone =
    bucket.remainingUpgrades === 0 && bucket.activeUpgradesCount === 0;

  return (
    <div
      className={`rounded-2xl border p-4 space-y-3 shadow-2xs transition-colors ${
        isBottleneck
          ? 'border-blue-300 bg-blue-50/25'
          : 'border-slate-200 bg-white'
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div
            className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 ${
              isBottleneck
                ? 'bg-blue-50 border-blue-200 text-blue-700'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            {icon}
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 flex-wrap">
              <h3 className="text-sm font-bold text-slate-900 truncate">
                {bucket.labelPt}
              </h3>
              {isBottleneck && (
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wide">
                  Gargalo
                </span>
              )}
            </div>
            {bucket.subtitlePt && (
              <p className="text-[11px] text-slate-500 truncate">
                {bucket.subtitlePt}
              </p>
            )}
          </div>
        </div>

        <span
          className={`font-mono tabular-nums text-sm font-bold shrink-0 ${
            isDone ? 'text-emerald-700' : 'text-blue-700'
          }`}
        >
          {formatPct(bucket.timePct)}
        </span>
      </div>

      <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-300 ${
            isDone ? 'bg-emerald-600' : 'bg-blue-600'
          }`}
          style={{ width: `${Math.min(100, bucket.timePct)}%` }}
        />
      </div>

      <div className="space-y-1.5 text-xs pt-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600">Tempo restante:</span>
          <span
            title={formatDaysTooltip(adjustedRemainingSeconds)}
            className="font-mono tabular-nums font-bold text-slate-900"
          >
            {formatLongDurationSeconds(adjustedRemainingSeconds)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600">Melhorias:</span>
          <span className="font-mono tabular-nums font-semibold text-slate-700">
            {formatNumber(bucket.completedUpgrades)} /{' '}
            {formatNumber(bucket.totalUpgrades)}
            {bucket.activeUpgradesCount > 0 && (
              <span className="text-amber-700 ml-1">
                (↑{bucket.activeUpgradesCount})
              </span>
            )}
          </span>
        </div>
      </div>

      {badgeText && (
        <div className="text-[11px] font-medium text-blue-700 bg-blue-50 border border-blue-200/80 rounded-lg px-2.5 py-1 text-center">
          {badgeText}
        </div>
      )}
    </div>
  );
}

export function MaxHqProjectionPanel({
  projection,
  currentHqLevel,
  builderCount,
  onBuilderCountChange,
}: MaxHqProjectionPanelProps) {
  const buildingsRemainingSec = Math.ceil(
    projection.queues.buildings.remainingTimeSeconds / builderCount,
  );
  const armoryRemainingSec = projection.queues.armory.remainingTimeSeconds;
  const heroesRemainingSec = projection.queues.heroes.remainingTimeSeconds;

  const bottleneckSeconds = Math.max(
    buildingsRemainingSec,
    armoryRemainingSec,
    heroesRemainingSec,
  );

  const bottleneckQueue: MaxHqQueueKey | null =
    bottleneckSeconds === 0
      ? null
      : bottleneckSeconds === buildingsRemainingSec
        ? 'buildings'
        : bottleneckSeconds === armoryRemainingSec
          ? 'armory'
          : 'heroes';

  const bottleneckLabel =
    bottleneckQueue === null
      ? 'Base maximizada'
      : bottleneckQueue === 'buildings'
        ? 'Construções + QG'
        : bottleneckQueue === 'armory'
          ? 'Arsenal'
          : 'Heróis';

  const overallResourceKeys = getPresentResourceKeys(
    projection.overall.resourceTotals,
  );

  return (
    <div className="space-y-4">
      {/* Resumo Geral até 100% do QG máximo */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-700 flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-tight">
                Projeção até QG {projection.maxHqLevel} (100%)
              </h2>
              <p className="text-xs text-slate-500">
                Estimativa acumulada a partir do seu progresso atual (QG{' '}
                {currentHqLevel}) até maximizar tudo no QG {projection.maxHqLevel}.
              </p>
            </div>
          </div>

          <div className="self-start sm:self-auto shrink-0">
            <SegmentedTabs
              options={BUILDER_COUNT_OPTIONS}
              value={String(builderCount) as '1' | '2'}
              onChange={(val) => onBuilderCountChange(val === '2' ? 2 : 1)}
              ariaLabel="Quantidade de construtores na projeção"
              roleMode="group"
              className="!w-auto justify-start sm:justify-end"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {/* Card 1: Progresso geral unificado (% por tempo + contagem de melhorias) */}
          <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 flex flex-col justify-between gap-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700">
                Progresso geral (por tempo)
              </span>
              <span className="font-mono tabular-nums text-lg font-bold text-blue-700 leading-none">
                {formatPct(projection.overall.timePct)}
              </span>
            </div>
            <div className="h-2.5 rounded-full bg-slate-200 overflow-hidden">
              <div
                className="h-full bg-blue-600 rounded-full transition-all duration-300"
                style={{ width: `${Math.min(100, projection.overall.timePct)}%` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2 text-xs font-mono tabular-nums text-slate-600">
              <span>
                {formatNumber(projection.overall.completedUpgrades)} /{' '}
                {formatNumber(projection.overall.totalUpgrades)} melhorias
              </span>
              <span className="text-slate-500">
                Faltam {formatNumber(projection.overall.remainingUpgrades)}
              </span>
            </div>
          </div>

          {/* Card 2: Tempo real em paralelo (gargalo de calendário) */}
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-4 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>Tempo real em paralelo</span>
              </span>
              <span className="text-[11px] font-medium text-blue-700">
                3 filas simultâneas
              </span>
            </div>
            <div
              title={formatDaysTooltip(bottleneckSeconds)}
              className="font-mono tabular-nums text-2xl font-bold text-slate-900 leading-tight"
            >
              {formatLongDurationSeconds(bottleneckSeconds)}
            </div>
            <div className="text-xs text-slate-600">
              Gargalo atual:{' '}
              <strong className="font-semibold text-slate-900">
                {bottleneckLabel}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Filas Paralelas do Boom Beach */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        <QueueCard
          bucket={projection.queues.buildings}
          icon={<Hammer className="w-4 h-4" aria-hidden="true" />}
          adjustedRemainingSeconds={buildingsRemainingSec}
          isBottleneck={bottleneckQueue === 'buildings'}
          badgeText={
            builderCount === 2 ? 'Dividido por 2 construtores' : undefined
          }
        />
        <QueueCard
          bucket={projection.queues.armory}
          icon={<Swords className="w-4 h-4" aria-hidden="true" />}
          adjustedRemainingSeconds={armoryRemainingSec}
          isBottleneck={bottleneckQueue === 'armory'}
        />
        <QueueCard
          bucket={projection.queues.heroes}
          icon={<Crown className="w-4 h-4" aria-hidden="true" />}
          adjustedRemainingSeconds={heroesRemainingSec}
          isBottleneck={bottleneckQueue === 'heroes'}
        />
      </section>

      {/* Detalhamento por categoria até QG 29 */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="px-4 py-3 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Detalhamento por categoria até QG {projection.maxHqLevel}
          </h3>
          <span className="text-[11px] text-slate-500">
            Tempo sequencial por categoria
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-4 font-semibold">Categoria</th>
                <th className="py-2.5 px-4 font-semibold w-[190px]">
                  Progresso (tempo)
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  Melhorias
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  Tempo restante
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  Recursos restantes
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {projection.categories.map((cat) => {
                const resKeys = getPresentResourceKeys(cat.resourceTotals);
                const isDone =
                  cat.remainingUpgrades === 0 && cat.activeUpgradesCount === 0;
                return (
                  <tr key={cat.key} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {cat.labelPt}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isDone ? 'bg-emerald-600' : 'bg-blue-600'
                            }`}
                            style={{ width: `${Math.min(100, cat.timePct)}%` }}
                          />
                        </div>
                        <span
                          className={`w-11 text-right font-mono tabular-nums font-bold ${
                            isDone ? 'text-emerald-700' : 'text-slate-800'
                          }`}
                        >
                          {formatPct(cat.timePct)}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatNumber(cat.completedUpgrades)}/
                      {formatNumber(cat.totalUpgrades)}
                    </td>
                    <td
                      title={formatDaysTooltip(cat.remainingTimeSeconds)}
                      className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap"
                    >
                      {formatLongDurationSeconds(cat.remainingTimeSeconds)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {resKeys.length === 0 ? (
                        <span className="font-semibold text-emerald-700">
                          Concluído
                        </span>
                      ) : (
                        <span className="inline-flex flex-wrap items-center justify-end gap-x-2.5 gap-y-0.5">
                          {resKeys.map((rk) => {
                            const meta = RESOURCE_META[rk];
                            const val = cat.resourceTotals[rk] ?? 0;
                            return (
                              <span
                                key={rk}
                                title={`${meta.labelPt}: ${formatNumber(val)}`}
                                className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${meta.textClass}`}
                              >
                                <ResourceIcon
                                  resource={meta.iconKey}
                                  className="w-3.5 h-3.5 shrink-0"
                                />
                                <span>{formatCompactCost(val)}</span>
                              </span>
                            );
                          })}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Recursos totais até QG 29 */}
      {overallResourceKeys.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
            Total de recursos até QG {projection.maxHqLevel}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {overallResourceKeys.map((rk) => {
              const meta = RESOURCE_META[rk];
              const val = projection.overall.resourceTotals[rk] ?? 0;
              return (
                <span
                  key={rk}
                  title={`${meta.labelPt}: ${formatNumber(val)}`}
                  className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-bold ${meta.textClass}`}
                >
                  <ResourceIcon
                    resource={meta.iconKey}
                    className="w-4 h-4 shrink-0"
                  />
                  <span>{formatCompactCost(val)}</span>
                </span>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
