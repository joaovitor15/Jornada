import { useMemo, useState } from 'react';
import {
  Check,
  Clock,
  Pencil,
  Search,
  Trash2,
} from 'lucide-react';
import type {
  JfCategory,
  JfProfile,
  JfTransaction,
  JfTransactionStatus,
  JfTransactionType,
} from '../../types/jornada';
import {
  formatCurrencyCents,
  formatShortBrDate,
} from '../../utils/jornadaMath';

interface JornadaTransactionsProps {
  transactions: JfTransaction[];
  categories: JfCategory[];
  profiles: JfProfile[];
  showProfileColumn: boolean;
  onToggleStatus: (txId: string) => void;
  onEdit: (tx: JfTransaction) => void;
  onDelete: (tx: JfTransaction) => void;
}

export function JornadaTransactions({
  transactions,
  categories,
  profiles,
  showProfileColumn,
  onToggleStatus,
  onEdit,
  onDelete,
}: JornadaTransactionsProps) {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | JfTransactionType>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | JfTransactionStatus>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  const categoryById = useMemo(
    () => new Map(categories.map((c) => [c.id, c])),
    [categories],
  );
  const profileById = useMemo(
    () => new Map(profiles.map((p) => [p.id, p])),
    [profiles],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return transactions.filter((tx) => {
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (categoryFilter !== 'all' && tx.categoryId !== categoryFilter) {
        return false;
      }
      if (q) {
        const catName = categoryById.get(tx.categoryId)?.name.toLowerCase() ?? '';
        return (
          tx.description.toLowerCase().includes(q) ||
          catName.includes(q) ||
          (tx.notes?.toLowerCase().includes(q) ?? false)
        );
      }
      return true;
    });
  }, [transactions, search, typeFilter, statusFilter, categoryFilter, categoryById]);

  const totals = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const tx of filtered) {
      if (tx.type === 'income') income += tx.amountCents;
      else expense += tx.amountCents;
    }
    return { income, expense, net: income - expense };
  }, [filtered]);

  return (
    <div className="space-y-5">
      {/* Filtros */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-3.5 flex flex-wrap items-center gap-2.5">
        <div className="relative flex-1 min-w-[180px]">
          <Search
            className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar descrição, categoria..."
            className="w-full min-h-[38px] rounded-xl border border-slate-300 bg-white pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>

        <select
          value={typeFilter}
          onChange={(e) =>
            setTypeFilter(e.target.value as 'all' | JfTransactionType)
          }
          aria-label="Filtrar por tipo"
          className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          <option value="all">Todos os tipos</option>
          <option value="income">Receitas</option>
          <option value="expense">Despesas</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as 'all' | JfTransactionStatus)
          }
          aria-label="Filtrar por status"
          className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          <option value="all">Todos os status</option>
          <option value="paid">Pagos / Recebidos</option>
          <option value="pending">Pendentes</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          aria-label="Filtrar por categoria"
          className="min-h-[38px] rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        >
          <option value="all">Todas categorias</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Tabela */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs">
        <table className="w-full border-collapse text-left min-w-[640px]">
          <thead>
            <tr className="bg-slate-100/90 text-slate-800 border-b border-slate-200 text-xs font-bold uppercase tracking-wide">
              <th className="py-3 px-4 w-[112px]">Data</th>
              <th className="py-3 px-4">Descrição</th>
              <th className="py-3 px-4">Categoria</th>
              {showProfileColumn && <th className="py-3 px-4">Perfil</th>}
              <th className="py-3 px-4 text-center w-[124px]">Status</th>
              <th className="py-3 px-4 text-right w-[140px]">Valor</th>
              <th className="py-3 px-4 text-right w-[96px]">Ações</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-200 text-sm">
            {filtered.length === 0 ? (
              <tr>
                <td
                  colSpan={showProfileColumn ? 7 : 6}
                  className="py-10 text-center text-slate-500 text-sm"
                >
                  Nenhum lançamento encontrado para os filtros selecionados.
                </td>
              </tr>
            ) : (
              filtered.map((tx) => {
                const cat = categoryById.get(tx.categoryId);
                const prof = profileById.get(tx.profileId);
                const isIncome = tx.type === 'income';
                const isPaid = tx.status === 'paid';

                return (
                  <tr
                    key={tx.id}
                    className="hover:bg-slate-50/75 transition-colors"
                  >
                    <td className="py-3 px-4 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {formatShortBrDate(tx.date)}
                    </td>

                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">
                        {tx.description}
                      </div>
                      {tx.notes && (
                        <div className="text-xs text-slate-500 truncate max-w-xs">
                          {tx.notes}
                        </div>
                      )}
                    </td>

                    <td className="py-3 px-4 text-xs font-medium text-slate-700 whitespace-nowrap">
                      <span className="inline-flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full shrink-0"
                          style={{ backgroundColor: cat?.color ?? '#94a3b8' }}
                          aria-hidden="true"
                        />
                        <span>{cat?.name ?? 'Sem categoria'}</span>
                      </span>
                    </td>

                    {showProfileColumn && (
                      <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                        {prof?.name ?? '—'}
                      </td>
                    )}

                    <td className="py-3 px-4 text-center">
                      <button
                        type="button"
                        onClick={() => onToggleStatus(tx.id)}
                        className={`min-h-[30px] px-2.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1 border transition-colors cursor-pointer ${
                          isPaid
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
                            : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                        }`}
                      >
                        {isPaid ? (
                          <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                        )}
                        <span>
                          {isPaid
                            ? isIncome
                              ? 'Recebido'
                              : 'Pago'
                            : 'Pendente'}
                        </span>
                      </button>
                    </td>

                    <td
                      className={`py-3 px-4 text-right font-mono tabular-nums font-bold whitespace-nowrap ${
                        isIncome ? 'text-emerald-700' : 'text-rose-700'
                      }`}
                    >
                      {isIncome ? '+' : '−'}
                      {formatCurrencyCents(tx.amountCents)}
                    </td>

                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onEdit(tx)}
                          aria-label={`Editar ${tx.description}`}
                          className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(tx)}
                          aria-label={`Excluir ${tx.description}`}
                          className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>

          {filtered.length > 0 && (
            <tfoot>
              <tr className="bg-slate-50 border-t border-slate-200 text-xs font-mono tabular-nums">
                <td
                  colSpan={showProfileColumn ? 5 : 4}
                  className="py-3 px-4 font-sans text-slate-600"
                >
                  {filtered.length}{' '}
                  {filtered.length === 1 ? 'lançamento' : 'lançamentos'} ·{' '}
                  <span className="font-mono text-emerald-700 font-semibold">
                    +{formatCurrencyCents(totals.income)}
                  </span>{' '}
                  <span className="font-mono text-rose-700 font-semibold">
                    −{formatCurrencyCents(totals.expense)}
                  </span>
                </td>
                <td
                  className={`py-3 px-4 text-right font-bold whitespace-nowrap ${
                    totals.net >= 0 ? 'text-slate-900' : 'text-rose-700'
                  }`}
                >
                  {totals.net >= 0 ? '+' : ''}
                  {formatCurrencyCents(totals.net)}
                </td>
                <td />
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </div>
  );
}
