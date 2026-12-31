import { Anchor, CheckCircle2, Shield } from 'lucide-react';
import type { CalculationResult, ComparisonMode } from '../types/resources';
import { formatarNumeroBR } from '../utils/calculator';
import { RESOURCE_STYLES, ResourceIcon } from './ResourceIcons';
import { SegmentedTabs, type SegmentedTabOption } from './SegmentedTabs';

const COMPARISON_TAB_OPTIONS: readonly SegmentedTabOption<ComparisonMode>[] = [
  {
    value: 'base_e_barco',
    label: 'Base + Barco dos nativos',
    icon: <Anchor className="w-4 h-4" />,
  },
  {
    value: 'somente_base',
    label: 'Somente Base',
    icon: <Shield className="w-4 h-4" />,
  },
];

interface ResultPanelProps {
  resultado: CalculationResult;
  modoComparacao: ComparisonMode;
  onModoComparacaoChange: (modo: ComparisonMode) => void;
}

export function ResultPanel({
  resultado,
  modoComparacao,
  onModoComparacaoChange,
}: ResultPanelProps) {
  const somenteBase = modoComparacao === 'somente_base';

  return (
    <section
      id="resultado"
      aria-labelledby="resultado-heading"
      aria-live="polite"
      className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 shadow-sm"
    >
      <div className="mb-3.5">
        <h2
          id="resultado-heading"
          className="font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-900 leading-tight"
        >
          Resultado
        </h2>
        <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
          {somenteBase
            ? 'Comparação usando somente os recursos da Base'
            : 'Comparação entre Base + Barco dos nativos'}
        </p>
      </div>

      <SegmentedTabs
        options={COMPARISON_TAB_OPTIONS}
        value={modoComparacao}
        onChange={onModoComparacaoChange}
        ariaLabel="Modo de comparação dos recursos"
        roleMode="tablist"
        className="mb-4"
      />

      {resultado.suficiente && (
        <div
          role="status"
          className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 sm:p-5 mb-4 sm:mb-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="min-w-0">
              <p className="font-display text-xl sm:text-2xl font-bold leading-snug text-emerald-900 text-balance break-words">
                Recursos suficientes para {resultado.descricaoAlvo}
              </p>
              <p className="text-sm text-emerald-800 mt-1">
                {resultado.temCustoDefinido
                  ? somenteBase
                    ? 'Os recursos armazenados na base cobrem toda a evolução.'
                    : 'O saldo combinado da base com o barco dos nativos cobre toda a evolução.'
                  : 'Preencha o custo do alvo para validar quanto sobra ou falta.'}
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="divide-y divide-slate-200">
        {resultado.itens.map((item) => {
          const style = RESOURCE_STYLES[item.chave];
          const diferencaAbsoluta = formatarNumeroBR(Math.abs(item.diferenca));

          return (
            <div key={item.chave} className="py-4 first:pt-1 last:pb-1">
              <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 ${style.iconBg}`}
                  >
                    <ResourceIcon
                      resource={item.chave}
                      className={`w-4 h-4 ${style.iconColor}`}
                    />
                  </span>
                  <span className="text-base font-semibold text-slate-900">
                    {item.rotulo}
                  </span>
                </div>

                <span
                  className={`font-mono tabular-nums text-sm sm:text-base font-semibold whitespace-nowrap shrink-0 ${
                    item.suficiente ? 'text-emerald-700' : 'text-rose-700'
                  }`}
                >
                  {item.suficiente
                    ? `sobra ${diferencaAbsoluta}`
                    : `falta ${diferencaAbsoluta}`}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-2 gap-3 text-xs sm:text-sm">
                <div className="min-w-0">
                  <span className="block text-slate-600 text-xs">
                    Total disponível
                  </span>
                  <span className="block font-mono tabular-nums font-semibold text-slate-900 break-all">
                    {formatarNumeroBR(item.disponivel)}
                  </span>
                  {!somenteBase && (item.base > 0 || item.barco > 0) && (
                    <span className="block font-mono tabular-nums text-[11px] text-slate-500 mt-0.5 break-all">
                      {formatarNumeroBR(item.base)} + {formatarNumeroBR(item.barco)}
                    </span>
                  )}
                </div>

                <div className="min-w-0 text-right">
                  <span className="block text-slate-600 text-xs">Custo</span>
                  <span className="block font-mono tabular-nums font-semibold text-slate-900 break-all">
                    {formatarNumeroBR(item.custo)}
                  </span>
                  {item.custo > 0 && (
                    <span className="block font-mono tabular-nums text-[11px] text-slate-500 mt-0.5">
                      {item.percentualCoberto}% coberto
                    </span>
                  )}
                </div>
              </div>

              <div
                className="mt-2.5 h-1.5 w-full rounded-full bg-slate-200 overflow-hidden"
                aria-hidden="true"
              >
                <div
                  className={`h-full w-full origin-left rounded-full transition-transform duration-200 ${
                    item.suficiente ? 'bg-emerald-600' : 'bg-rose-600'
                  }`}
                  style={{
                    transform: `scaleX(${(item.custo === 0 ? 100 : item.percentualCoberto) / 100})`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
