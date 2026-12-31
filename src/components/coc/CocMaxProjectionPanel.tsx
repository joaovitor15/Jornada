import { Clock, Flag, FlaskConical, Hammer, PawPrint } from 'lucide-react';
import { SegmentedTabs, type SegmentedTabOption } from '../SegmentedTabs';
import type {
  CocLanguage,
  CocMaxProjection,
  CocMaxProjectionBucket,
  CocVillageKey,
} from '../../types/coc';
import {
  COC_RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getPresentCocResourceKeys,
} from '../../utils/cocData';
import { CocResourceIcon } from './CocResourceIcons';

interface CocMaxProjectionPanelProps {
  projection: CocMaxProjection;
  village: CocVillageKey;
  language: CocLanguage;
  currentHallLevel: number;
  builderCount: number;
  onBuilderCountChange: (count: number) => void;
}

type ParallelQueueKey = 'builders' | 'lab' | 'pets';

function formatPct(
  value: number,
  language: CocLanguage,
  preferDecimal = false,
): string {
  if (value >= 100) return '100%';
  if (value <= 0) return language === 'pt' ? '0,0%' : '0.0%';
  if (preferDecimal || value < 10) {
    const fixed = value.toFixed(1);
    return language === 'pt' ? `${fixed.replace('.', ',')}%` : `${fixed}%`;
  }
  return `${Math.round(value)}%`;
}

/**
 * Formata durações longas em anos + meses + dias para leitura imediata (mesmo padrão do Boom Beach).
 */
function formatLongDurationSeconds(
  totalSec: number,
  language: CocLanguage,
): string {
  if (!Number.isFinite(totalSec) || totalSec < 0) return '—';
  if (totalSec === 0) return '0s';

  const yearSec = 365 * 86400;
  if (totalSec < yearSec) {
    return formatBuildTimeSeconds(totalSec);
  }

  const totalSeconds = Math.floor(totalSec);
  let years = Math.floor(totalSeconds / yearSec);
  const remAfterYears = totalSeconds % yearSec;
  let months = Math.floor(remAfterYears / (30 * 86400));
  const remAfterMonths = remAfterYears % (30 * 86400);
  const days = Math.floor(remAfterMonths / 86400);

  if (months >= 12) {
    years += Math.floor(months / 12);
    months %= 12;
  }

  const parts: string[] = [language === 'pt' ? `${years}a` : `${years}y`];
  if (months > 0) {
    parts.push(language === 'pt' ? `${months}mês` : `${months}mo`);
  }
  if (days > 0) parts.push(`${days}d`);
  return parts.join(' ');
}

function formatDaysTooltip(totalSec: number, language: CocLanguage): string {
  const days = Math.round(totalSec / 86400);
  if (days >= 1) {
    return language === 'pt'
      ? `${formatNumber(days)} dias (${formatNumber(Math.floor(totalSec))} segundos)`
      : `${formatNumber(days)} days (${formatNumber(Math.floor(totalSec))} seconds)`;
  }
  return `${formatNumber(Math.floor(totalSec))} ${
    language === 'pt' ? 'segundos' : 'seconds'
  }`;
}

function CocQueueCard({
  bucket,
  language,
  icon,
  adjustedRemainingSeconds,
  isBottleneck,
  badgeText,
}: {
  bucket: CocMaxProjectionBucket;
  language: CocLanguage;
  icon: React.ReactNode;
  adjustedRemainingSeconds: number;
  isBottleneck: boolean;
  badgeText?: string;
}) {
  const isDone =
    bucket.remainingUpgrades === 0 && bucket.activeUpgradesCount === 0;
  const title = language === 'pt' ? bucket.labelPt : bucket.labelEn;
  const subtitle = language === 'pt' ? bucket.subtitlePt : bucket.subtitleEn;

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
                {title}
              </h3>
              {isBottleneck && (
                <span className="px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold uppercase tracking-wide">
                  {language === 'pt' ? 'Gargalo' : 'Bottleneck'}
                </span>
              )}
            </div>
            {subtitle && (
              <p className="text-[11px] text-slate-500 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        <span
          className={`font-mono tabular-nums text-sm font-bold shrink-0 ${
            isDone ? 'text-emerald-700' : 'text-blue-700'
          }`}
        >
          {formatPct(bucket.timePct, language)}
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
          <span className="text-slate-600">
            {language === 'pt' ? 'Tempo restante:' : 'Time left:'}
          </span>
          <span
            title={formatDaysTooltip(adjustedRemainingSeconds, language)}
            className="font-mono tabular-nums font-bold text-slate-900"
          >
            {formatLongDurationSeconds(adjustedRemainingSeconds, language)}
          </span>
        </div>

        <div className="flex items-center justify-between gap-2">
          <span className="text-slate-600">
            {language === 'pt' ? 'Melhorias:' : 'Upgrades:'}
          </span>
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

export function CocMaxProjectionPanel({
  projection,
  village,
  language,
  currentHallLevel,
  builderCount,
  onBuilderCountChange,
}: CocMaxProjectionPanelProps) {
  const isHome = village === 'home';
  const hallShort =
    language === 'pt' ? (isHome ? 'CV' : 'CC') : isHome ? 'TH' : 'BH';
  const maxBuilders = isHome ? 6 : 3;

  const builderTabOptions: SegmentedTabOption<string>[] = Array.from(
    { length: maxBuilders },
    (_, i) => {
      const n = i + 1;
      return {
        value: String(n),
        label:
          n === builderCount
            ? language === 'pt'
              ? `${n} ${n === 1 ? 'Construtor' : 'Construtores'}`
              : `${n} ${n === 1 ? 'Builder' : 'Builders'}`
            : String(n),
      };
    },
  );

  const buildersRemainingSec = Math.ceil(
    projection.queues.builders.remainingTimeSeconds / Math.max(1, builderCount),
  );
  const labRemainingSec = projection.queues.lab.remainingTimeSeconds;
  const petsRemainingSec = isHome
    ? projection.queues.pets.remainingTimeSeconds
    : 0;

  const bottleneckSeconds = Math.max(
    buildersRemainingSec,
    labRemainingSec,
    petsRemainingSec,
  );

  const bottleneckQueue: ParallelQueueKey | null =
    bottleneckSeconds === 0
      ? null
      : bottleneckSeconds === buildersRemainingSec
        ? 'builders'
        : bottleneckSeconds === labRemainingSec
          ? 'lab'
          : 'pets';

  const bottleneckLabel =
    bottleneckQueue === null
      ? language === 'pt'
        ? 'Vila maximizada'
        : 'Village maxed'
      : language === 'pt'
        ? projection.queues[bottleneckQueue].labelPt
        : projection.queues[bottleneckQueue].labelEn;

  const queueCount = isHome ? 3 : 2;
  const overallResourceKeys = getPresentCocResourceKeys(
    projection.overall.resourceTotals,
  );

  return (
    <div className="space-y-4">
      {/* Resumo Geral até 100% do CV/CC máximo (mesmo layout do Boom Beach) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-2xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-blue-50 border border-blue-200/80 text-blue-700 flex items-center justify-center shrink-0">
              <Flag className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-2xl font-bold tracking-wide text-slate-900 leading-tight">
                {language === 'pt'
                  ? `Projeção até ${hallShort} ${projection.maxHallLevel} (100%)`
                  : `Projection to ${hallShort} ${projection.maxHallLevel} (100%)`}
              </h2>
              <p className="text-xs text-slate-500">
                {language === 'pt'
                  ? `Estimativa acumulada a partir do seu progresso atual (${hallShort} ${currentHallLevel}) até maximizar tudo no ${hallShort} ${projection.maxHallLevel}.`
                  : `Cumulative estimate from your current progress (${hallShort} ${currentHallLevel}) to maxing everything at ${hallShort} ${projection.maxHallLevel}.`}
              </p>
            </div>
          </div>

          <div className="self-start sm:self-auto shrink-0">
            <SegmentedTabs
              options={builderTabOptions}
              value={String(builderCount)}
              onChange={(val) => onBuilderCountChange(Number(val))}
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
                {language === 'pt'
                  ? 'Progresso geral (por tempo)'
                  : 'Overall progress (by time)'}
              </span>
              <span className="font-mono tabular-nums text-lg font-bold text-blue-700 leading-none">
                {formatPct(projection.overall.timePct, language)}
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
                {formatNumber(projection.overall.totalUpgrades)}{' '}
                {language === 'pt' ? 'melhorias' : 'upgrades'}
              </span>
              <span className="text-slate-500">
                {language === 'pt' ? 'Faltam' : 'Remaining'}{' '}
                {formatNumber(projection.overall.remainingUpgrades)}
              </span>
            </div>
          </div>

          {/* Card 2: Tempo real em paralelo (gargalo de calendário) */}
          <div className="rounded-xl bg-blue-50/70 border border-blue-200/80 p-4 flex flex-col justify-between gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-800">
                <Clock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>
                  {language === 'pt'
                    ? 'Tempo real em paralelo'
                    : 'Real parallel time'}
                </span>
              </span>
              <span className="text-[11px] font-medium text-blue-700">
                {language === 'pt'
                  ? `${queueCount} filas simultâneas`
                  : `${queueCount} parallel queues`}
              </span>
            </div>
            <div
              title={formatDaysTooltip(bottleneckSeconds, language)}
              className="font-mono tabular-nums text-2xl font-bold text-slate-900 leading-tight"
            >
              {formatLongDurationSeconds(bottleneckSeconds, language)}
            </div>
            <div className="text-xs text-slate-600">
              {language === 'pt' ? 'Gargalo atual:' : 'Current bottleneck:'}{' '}
              <strong className="font-semibold text-slate-900">
                {bottleneckLabel}
              </strong>
            </div>
          </div>
        </div>
      </section>

      {/* Filas Paralelas Reais do Clash of Clans */}
      <section
        className={`grid grid-cols-1 gap-3.5 ${
          isHome ? 'md:grid-cols-3' : 'md:grid-cols-2'
        }`}
      >
        <CocQueueCard
          bucket={projection.queues.builders}
          language={language}
          icon={<Hammer className="w-4 h-4" aria-hidden="true" />}
          adjustedRemainingSeconds={buildersRemainingSec}
          isBottleneck={bottleneckQueue === 'builders'}
          badgeText={
            builderCount > 1
              ? language === 'pt'
                ? `Dividido por ${builderCount} construtores`
                : `Divided by ${builderCount} builders`
              : undefined
          }
        />
        <CocQueueCard
          bucket={projection.queues.lab}
          language={language}
          icon={<FlaskConical className="w-4 h-4" aria-hidden="true" />}
          adjustedRemainingSeconds={labRemainingSec}
          isBottleneck={bottleneckQueue === 'lab'}
        />
        {isHome && (
          <CocQueueCard
            bucket={projection.queues.pets}
            language={language}
            icon={<PawPrint className="w-4 h-4" aria-hidden="true" />}
            adjustedRemainingSeconds={petsRemainingSec}
            isBottleneck={bottleneckQueue === 'pets'}
          />
        )}
      </section>

      {/* Detalhamento por categoria até CV/CC máximo */}
      <section className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
        <div className="px-4 py-3 bg-slate-100/90 border-b border-slate-200 flex items-center justify-between gap-2">
          <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
            {language === 'pt'
              ? `Detalhamento por categoria até ${hallShort} ${projection.maxHallLevel}`
              : `Category breakdown to ${hallShort} ${projection.maxHallLevel}`}
          </h3>
          <span className="text-[11px] text-slate-500">
            {language === 'pt'
              ? 'Tempo sequencial por categoria'
              : 'Sequential time per category'}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600">
                <th className="py-2.5 px-4 font-semibold">
                  {language === 'pt' ? 'Categoria' : 'Category'}
                </th>
                <th className="py-2.5 px-4 font-semibold w-[190px]">
                  {language === 'pt' ? 'Progresso (tempo)' : 'Progress (time)'}
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  {language === 'pt' ? 'Melhorias' : 'Upgrades'}
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  {language === 'pt' ? 'Tempo restante' : 'Time left'}
                </th>
                <th className="py-2.5 px-4 font-semibold text-right">
                  {language === 'pt' ? 'Recursos restantes' : 'Resources left'}
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200/80">
              {projection.categories.map((cat) => {
                const resKeys = getPresentCocResourceKeys(cat.resourceTotals);
                const isDone =
                  cat.remainingUpgrades === 0 && cat.activeUpgradesCount === 0;
                const isCostBased =
                  cat.totalTimeSeconds === 0 && cat.costPct !== undefined;
                const displayPct =
                  cat.totalTimeSeconds > 0
                    ? cat.timePct
                    : isCostBased
                      ? (cat.costPct ?? 0)
                      : cat.levelsPct;

                return (
                  <tr key={cat.key} className="hover:bg-slate-50/60">
                    <td className="py-2.5 px-4 font-semibold text-slate-900 whitespace-nowrap">
                      {language === 'pt' ? cat.labelPt : cat.labelEn}
                    </td>
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 rounded-full bg-slate-200 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              isDone ? 'bg-emerald-600' : 'bg-blue-600'
                            }`}
                            style={{ width: `${Math.min(100, displayPct)}%` }}
                          />
                        </div>
                        <span
                          title={
                            isCostBased
                              ? `${formatCompactCost(cat.completedCost ?? 0)} / ${formatCompactCost(cat.totalCost ?? 0)}`
                              : undefined
                          }
                          className={`w-12 text-right font-mono tabular-nums font-bold ${
                            isDone ? 'text-emerald-700' : 'text-slate-800'
                          }`}
                        >
                          {formatPct(displayPct, language, isCostBased)}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-4 text-right font-mono tabular-nums text-slate-700 whitespace-nowrap">
                      {formatNumber(cat.completedUpgrades)}/
                      {formatNumber(cat.totalUpgrades)}
                    </td>
                    <td
                      title={formatDaysTooltip(cat.remainingTimeSeconds, language)}
                      className="py-2.5 px-4 text-right font-mono tabular-nums font-semibold text-slate-900 whitespace-nowrap"
                    >
                      {cat.remainingTimeSeconds > 0
                        ? formatLongDurationSeconds(
                            cat.remainingTimeSeconds,
                            language,
                          )
                        : '—'}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      {resKeys.length === 0 ? (
                        <span className="font-semibold text-emerald-700">
                          {language === 'pt' ? 'Concluído' : 'Done'}
                        </span>
                      ) : (
                        <span className="inline-flex flex-wrap items-center justify-end gap-x-2.5 gap-y-0.5">
                          {resKeys.map((rk) => {
                            const meta = COC_RESOURCE_META[rk];
                            const val = cat.resourceTotals[rk] ?? 0;
                            return (
                              <span
                                key={rk}
                                title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
                                className={`inline-flex items-center gap-1 font-mono tabular-nums font-bold ${meta.textClass}`}
                              >
                                <CocResourceIcon
                                  resource={rk}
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

      {/* Recursos totais até CV/CC máximo */}
      {overallResourceKeys.length > 0 && (
        <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-wide text-slate-700">
            {language === 'pt'
              ? `Total de recursos até ${hallShort} ${projection.maxHallLevel}`
              : `Total resources to ${hallShort} ${projection.maxHallLevel}`}
          </div>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5">
            {overallResourceKeys.map((rk) => {
              const meta = COC_RESOURCE_META[rk];
              const val = projection.overall.resourceTotals[rk] ?? 0;
              return (
                <span
                  key={rk}
                  title={`${language === 'pt' ? meta.labelPt : meta.labelEn}: ${formatNumber(val)}`}
                  className={`inline-flex items-center gap-1.5 font-mono tabular-nums text-sm font-bold ${meta.textClass}`}
                >
                  <CocResourceIcon
                    resource={rk}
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
