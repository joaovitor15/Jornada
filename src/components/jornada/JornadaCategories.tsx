import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type {
  JfCategory,
  JfTransaction,
  JfTransactionType,
} from '../../types/jornada';
import { createId, JF_COLOR_PALETTE } from '../../utils/jornadaStorage';

interface JornadaCategoriesProps {
  categories: JfCategory[];
  transactions: JfTransaction[];
  onSaveCategory: (cat: JfCategory) => void;
  onDeleteCategory: (catId: string) => void;
}

export function JornadaCategories({
  categories,
  transactions,
  onSaveCategory,
  onDeleteCategory,
}: JornadaCategoriesProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [type, setType] = useState<JfTransactionType>('expense');
  const [color, setColor] = useState<string>(JF_COLOR_PALETTE[0]);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setName('');
    setType('expense');
    setColor(JF_COLOR_PALETTE[0]);
    setError(null);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setType('expense');
    setColor(JF_COLOR_PALETTE[0]);
    setError(null);
    setFormOpen(true);
  };

  const startEdit = (cat: JfCategory) => {
    setEditingId(cat.id);
    setName(cat.name);
    setType(cat.type);
    setColor(cat.color);
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Informe um nome para a categoria.');
      return;
    }
    onSaveCategory({
      id: editingId ?? createId('cat'),
      name: clean,
      type,
      color,
    });
    resetForm();
  };

  const usageCount = (catId: string) =>
    transactions.filter((t) => t.categoryId === catId).length;

  const incomeCats = categories.filter((c) => c.type === 'income');
  const expenseCats = categories.filter((c) => c.type === 'expense');

  const renderGroup = (title: string, list: JfCategory[]) => (
    <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-2xs">
      <div className="px-5 py-3.5 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
        <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
          {title} ({list.length})
        </h3>
      </div>
      {list.length === 0 ? (
        <p className="p-6 text-sm text-slate-500 text-center">
          Nenhuma categoria cadastrada.
        </p>
      ) : (
        <div className="divide-y divide-slate-200">
          {list.map((cat) => {
            const count = usageCount(cat.id);
            return (
              <div
                key={cat.id}
                className="px-5 py-3 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <span className="text-sm font-semibold text-slate-900 truncate">
                    {cat.name}
                  </span>
                  {count > 0 && (
                    <span className="text-xs font-mono tabular-nums text-slate-500">
                      ({count})
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(cat)}
                    aria-label={`Editar ${cat.name}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (count > 0) {
                        setError(
                          `A categoria "${cat.name}" possui ${count} lançamento(s) e não pode ser removida.`,
                        );
                        return;
                      }
                      onDeleteCategory(cat.id);
                    }}
                    aria-label={`Excluir ${cat.name}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          {categories.length}{' '}
          {categories.length === 1
            ? 'categoria cadastrada'
            : 'categorias cadastradas'}
        </p>
        {!formOpen && (
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Nova categoria</span>
          </button>
        )}
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:p-5 space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wide text-slate-800">
              {editingId ? 'Editar categoria' : 'Nova categoria'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Fechar formulário de categoria"
              className="min-h-[34px] px-2.5 rounded-lg text-xs font-semibold text-slate-600 hover:text-slate-900 hover:bg-white border border-transparent hover:border-slate-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
            >
              <X className="w-4 h-4" aria-hidden="true" />
              <span>Fechar</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
            <label className="sm:col-span-8 block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Nome</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Educação"
                autoFocus
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>

            <label className="sm:col-span-4 block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">Tipo</span>
              <select
                value={type}
                onChange={(e) => setType(e.target.value as JfTransactionType)}
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              >
                <option value="expense">Despesa</option>
                <option value="income">Receita</option>
              </select>
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Cor:</span>
              <div
                className="flex items-center gap-1.5"
                role="group"
                aria-label="Cor da categoria"
              >
                {JF_COLOR_PALETTE.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    onClick={() => setColor(hex)}
                    aria-label={`Cor ${hex}`}
                    className={`w-6 h-6 rounded-full cursor-pointer transition-transform ${
                      color === hex
                        ? 'ring-2 ring-offset-2 ring-slate-700 scale-105'
                        : ''
                    }`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={resetForm}
                className="min-h-[40px] px-4 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold cursor-pointer transition-colors"
              >
                Cancelar
              </button>
              <button
                type="submit"
                className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
                <span>{editingId ? 'Salvar' : 'Adicionar'}</span>
              </button>
            </div>
          </div>

          {error && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
              {error}
            </p>
          )}
        </form>
      )}

      {!formOpen && error && (
        <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-3 py-2">
          {error}
        </p>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {renderGroup('Despesas', expenseCats)}
        {renderGroup('Receitas', incomeCats)}
      </div>
    </div>
  );
}
