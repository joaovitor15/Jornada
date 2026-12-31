import type { ReactNode } from 'react';
import type { ResourceInputSet, ResourceKey } from '../types/resources';
import { RESOURCE_LABELS, RESOURCE_ORDER } from '../utils/calculator';
import { NumericResourceField } from './NumericResourceField';

interface ResourceSectionProps {
  idPrefix: string;
  titulo: string;
  subtitulo: string;
  icone: ReactNode;
  valores: ResourceInputSet;
  onChange: (recurso: ResourceKey, valor: string) => void;
}

export function ResourceSection({
  idPrefix,
  titulo,
  subtitulo,
  icone,
  valores,
  onChange,
}: ResourceSectionProps) {
  return (
    <section
      aria-labelledby={`${idPrefix}-heading`}
      className="bg-slate-50 border border-slate-200/90 rounded-2xl p-4 sm:p-6"
    >
      <div className="flex items-start gap-3 mb-4 sm:mb-5">
        <div className="w-10 h-10 rounded-xl bg-white border border-slate-200 flex items-center justify-center text-amber-700 shrink-0">
          {icone}
        </div>
        <div className="min-w-0">
          <h2
            id={`${idPrefix}-heading`}
            className="font-display text-xl sm:text-2xl font-bold tracking-wide text-slate-900 leading-tight"
          >
            {titulo}
          </h2>
          <p className="text-xs sm:text-sm text-slate-600 mt-0.5">{subtitulo}</p>
        </div>
      </div>

      <div className="space-y-3.5 sm:space-y-4">
        {RESOURCE_ORDER.map((recurso) => (
          <NumericResourceField
            key={recurso}
            id={`${idPrefix}-${recurso}`}
            label={RESOURCE_LABELS[recurso]}
            resource={recurso}
            value={valores[recurso]}
            onChange={(novoValor) => onChange(recurso, novoValor)}
          />
        ))}
      </div>
    </section>
  );
}
