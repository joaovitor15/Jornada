import { Clock } from 'lucide-react';
import { ResourceIcon } from '../ResourceIcons';
import type { SeparatedResourceTotals } from '../../types/tracker';
import {
  RESOURCE_META,
  formatBuildTimeSeconds,
  formatCompactCost,
  formatNumber,
  getPresentResourceKeys,
} from '../../utils/trackerData';

function SidebarResourceRows({
  costs,
  exact,
}: {
  costs: SeparatedResourceTotals;
  exact: boolean;
}) {
  const keys = getPresentResourceKeys(costs);
  if (keys.length === 0) {
    return (
      <p className="text-xs text-emerald-700 font-medium">
        Nenhum recurso restante.
      </p>
    );
  }

  return (
    <div className="space-y-1.5">
      {keys.map((rk) => {
        const meta = RESOURCE_META[rk];
        const amount = costs[rk] ?? 0;
        return (
          <div
            key={rk}
            title={`${meta.labelPt}: ${formatNumber(amount)}`}
            className="flex items-center justify-between gap-2 text-xs"
          >
            <span className={`inline-flex items-center gap-1.5 ${meta.textClass}`}>
              <ResourceIcon
                resource={meta.iconKey}
                className="w-3.5 h-3.5 shrink-0"
              />
              <span className="text-slate-600 font-medium">{meta.rawKey}</span>
            </span>
            <span
              className={`font-mono tabular-nums font-bold ${meta.textClass}`}
            >
              {exact ? formatNumber(amount) : formatCompactCost(amount)}
            </span>
          </div>
        );
      })}
    </div>
  );
}

interface TrackerResourcesSidebarProps {
  costs: SeparatedResourceTotals;
  remainingUpgrades: number;
  remainingTimeSeconds: number;
  exact?: boolean;
}

export function TrackerResourcesSidebar({
  costs,
  remainingUpgrades,
  remainingTimeSeconds,
  exact = false,
}: TrackerResourcesSidebarProps) {
  return (
    <aside className="lg:col-span-3 lg:sticky lg:top-20 space-y-4">
      <div className="rounded-2xl border border-slate-200/90 bg-slate-50 overflow-hidden">
        <div className="bg-white px-4 py-3 border-b border-slate-200 flex items-center justify-between gap-2">
          <span className="text-xs font-bold uppercase tracking-wide text-slate-800">
            Recursos &amp; Tempo
          </span>
          <span className="text-xs font-mono tabular-nums text-slate-500">
            {remainingUpgrades} melh.
          </span>
        </div>

        <div className="p-4">
          <div className="rounded-xl bg-white border border-slate-200 p-3 space-y-2.5 shadow-2xs">
            <SidebarResourceRows costs={costs} exact={exact} />

            <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-semibold text-slate-700">
                <Clock
                  className="w-3.5 h-3.5 text-slate-500 shrink-0"
                  aria-hidden="true"
                />
                <span>Tempo restante</span>
              </span>
              <span
                title={`${formatNumber(remainingTimeSeconds)} segundos`}
                className="font-mono tabular-nums text-sm font-bold text-slate-900"
              >
                {formatBuildTimeSeconds(remainingTimeSeconds)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  );
}
