import { useState, type FormEvent } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import type { JfProfile, JfState } from '../../types/jornada';
import {
  computeProfileCurrentBalanceCents,
  formatCentsAsMaskedInput,
  formatCurrencyCents,
  maskCurrencyInput,
  parseCurrencyToCents,
} from '../../utils/jornadaMath';
import { createId, JF_COLOR_PALETTE } from '../../utils/jornadaStorage';

interface JornadaProfilesProps {
  state: JfState;
  onSaveProfile: (profile: JfProfile) => void;
  onDeleteProfile: (profileId: string) => void;
}

export function JornadaProfiles({
  state,
  onSaveProfile,
  onDeleteProfile,
}: JornadaProfilesProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [balanceInput, setBalanceInput] = useState('0,00');
  const [color, setColor] = useState<string>(JF_COLOR_PALETTE[0]);
  const [error, setError] = useState<string | null>(null);

  const resetForm = () => {
    setFormOpen(false);
    setEditingId(null);
    setName('');
    setBalanceInput('0,00');
    setColor(JF_COLOR_PALETTE[0]);
    setError(null);
  };

  const openCreateForm = () => {
    setEditingId(null);
    setName('');
    setBalanceInput('0,00');
    setColor(JF_COLOR_PALETTE[0]);
    setError(null);
    setFormOpen(true);
  };

  const startEdit = (profile: JfProfile) => {
    setEditingId(profile.id);
    setName(profile.name);
    setBalanceInput(formatCentsAsMaskedInput(profile.initialBalanceCents));
    setColor(profile.color);
    setError(null);
    setFormOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const clean = name.trim();
    if (!clean) {
      setError('Informe um nome para o perfil.');
      return;
    }
    const initialCents =
      balanceInput.trim() === ''
        ? 0
        : parseCurrencyToCents(balanceInput, true);
    if (initialCents === null) {
      setError('Saldo inicial inválido.');
      return;
    }
    const existing = state.profiles.find((p) => p.id === editingId);
    onSaveProfile({
      id: editingId ?? createId('profile'),
      name: clean,
      color,
      initialBalanceCents: initialCents,
      createdAt: existing?.createdAt ?? new Date().toISOString(),
    });
    resetForm();
  };

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between gap-3">
        <p className="text-xs sm:text-sm text-slate-600">
          {state.profiles.length}{' '}
          {state.profiles.length === 1
            ? 'perfil cadastrado'
            : 'perfis cadastrados'}
        </p>
        {!formOpen && (
          <button
            type="button"
            onClick={openCreateForm}
            className="min-h-[40px] px-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
          >
            <Plus className="w-4 h-4" aria-hidden="true" />
            <span>Novo perfil</span>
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
              {editingId ? 'Editar perfil' : 'Novo perfil'}
            </h3>
            <button
              type="button"
              onClick={resetForm}
              aria-label="Fechar formulário de perfil"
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
                placeholder="Ex.: Pessoal, Casa, Empresa"
                autoFocus
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>

            <label className="sm:col-span-4 block space-y-1.5">
              <span className="text-xs font-semibold text-slate-700">
                Saldo inicial (R$)
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={balanceInput}
                onChange={(e) =>
                  setBalanceInput(maskCurrencyInput(e.target.value, true))
                }
                className="w-full min-h-[40px] rounded-xl border border-slate-300 bg-white px-3.5 text-sm font-mono tabular-nums text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/30"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-600">Cor:</span>
              <div
                className="flex items-center gap-1.5"
                role="group"
                aria-label="Cor do perfil"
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
                <span>{editingId ? 'Salvar' : 'Criar'}</span>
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

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {state.profiles.map((profile) => {
          const currentBalance = computeProfileCurrentBalanceCents(
            state,
            profile.id,
          );
          const txCount = state.transactions.filter(
            (t) => t.profileId === profile.id,
          ).length;

          return (
            <div
              key={profile.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className="w-3.5 h-3.5 rounded-full shrink-0"
                    style={{ backgroundColor: profile.color }}
                    aria-hidden="true"
                  />
                  <h4 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
                    {profile.name}
                  </h4>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => startEdit(profile)}
                    aria-label={`Editar perfil ${profile.name}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-blue-700 hover:bg-blue-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (state.profiles.length <= 1) {
                        setError('É necessário manter ao menos um perfil.');
                        return;
                      }
                      if (txCount > 0) {
                        setError(
                          `O perfil "${profile.name}" possui ${txCount} lançamento(s) e não pode ser removido.`,
                        );
                        return;
                      }
                      onDeleteProfile(profile.id);
                    }}
                    aria-label={`Excluir perfil ${profile.name}`}
                    className="min-h-[32px] min-w-[32px] rounded-lg text-slate-500 hover:text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-xs text-slate-500">Saldo atual</div>
                <div
                  className={`font-mono tabular-nums text-2xl font-bold ${
                    currentBalance >= 0 ? 'text-slate-900' : 'text-rose-700'
                  }`}
                >
                  {formatCurrencyCents(currentBalance)}
                </div>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-mono tabular-nums">
                <span>
                  Inicial: {formatCurrencyCents(profile.initialBalanceCents)}
                </span>
                <span>
                  {txCount} {txCount === 1 ? 'lanç.' : 'lanç.'}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
