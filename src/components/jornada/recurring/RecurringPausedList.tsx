import { CreditCard, Pause, Pencil, Play, Trash2 } from 'lucide-react';
import type { JfCard, JfRecurringRule } from '../../../types/jornada';
import { formatCurrencyCents } from '../../../utils/jornadaMath';

interface RecurringPausedListProps {
  rules: JfRecurringRule[];
  cardById: Map<string, JfCard>;
  onToggleRuleActive: (ruleId: string) => void;
  onEditRule: (rule: JfRecurringRule) => void;
  onDeleteRule: (ruleId: string) => void;
}

export function RecurringPausedList({
  rules,
  cardById,
  onToggleRuleActive,
  onEditRule,
  onDeleteRule,
}: RecurringPausedListProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
      <div className="px-5 py-3 border-b border-slate-200">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-600">
          Pausadas ou fora deste mês ({rules.length})
        </h3>
      </div>
      <div className="divide-y divide-slate-200">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className="px-5 py-3 flex items-center justify-between gap-3 text-sm text-slate-600"
          >
            <div className="min-w-0">
              <div className="font-semibold text-slate-700 truncate flex items-center gap-2">
                <span className="truncate">{rule.description}</span>
                {rule.type === 'expense' &&
                  rule.cardId &&
                  cardById.get(rule.cardId) && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 border border-violet-200/80 shrink-0">
                      <CreditCard className="w-3 h-3" aria-hidden="true" />
                      <span>{cardById.get(rule.cardId)?.name}</span>
                    </span>
                  )}
              </div>
              <div className="text-xs font-mono tabular-nums text-slate-500">
                Dia {rule.dayOfMonth} · desde {rule.startYm}
                {rule.endYm ? ` até ${rule.endYm}` : ''}
                {!rule.active ? ' · pausada' : ''}
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              <span className="font-mono tabular-nums text-xs font-bold mr-1">
                {formatCurrencyCents(rule.amountCents)}
              </span>
              <button
                type="button"
                onClick={() => onToggleRuleActive(rule.id)}
                title={rule.active ? 'Pausar' : 'Reativar'}
                className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-emerald-700 hover:bg-emerald-50 inline-flex items-center justify-center cursor-pointer"
              >
                {rule.active ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <button
                type="button"
                onClick={() => onEditRule(rule)}
                className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => onDeleteRule(rule.id)}
                className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
