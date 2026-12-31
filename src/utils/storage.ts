import type {
  ArsenalTargetInput,
  CalculatorState,
  ComparisonMode,
  ConstructionCostInputSet,
  ResourceInputSet,
  TargetTab,
} from '../types/resources';
import { sanitizarEntradaNumerica } from './calculator';

const STORAGE_KEY = 'boom-beach-calc-state-v1';
const TAB_STORAGE_KEY = 'boom-beach-calc-tab-v1';
const COMPARISON_MODE_STORAGE_KEY = 'boom-beach-calc-comparison-mode-v1';

export function criarEstadoInicial(): CalculatorState {
  return {
    base: { madeira: '', pedra: '', ferro: '', ouro: '' },
    barco: { madeira: '', pedra: '', ferro: '', ouro: '' },
    alvo: {
      construcao: '',
      nivel: '',
      custos: { madeira: '', pedra: '', ferro: '' },
    },
    arsenal: {
      nivelTropa: '',
      custoOuro: '',
    },
  };
}

function sanitizarConjunto(raw: unknown): ResourceInputSet {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    madeira: typeof obj.madeira === 'string' ? sanitizarEntradaNumerica(obj.madeira) : '',
    pedra: typeof obj.pedra === 'string' ? sanitizarEntradaNumerica(obj.pedra) : '',
    ferro: typeof obj.ferro === 'string' ? sanitizarEntradaNumerica(obj.ferro) : '',
    ouro: typeof obj.ouro === 'string' ? sanitizarEntradaNumerica(obj.ouro) : '',
  };
}

function sanitizarCustosConstrucao(raw: unknown): ConstructionCostInputSet {
  const obj = raw && typeof raw === 'object' ? (raw as Record<string, unknown>) : {};
  return {
    madeira: typeof obj.madeira === 'string' ? sanitizarEntradaNumerica(obj.madeira) : '',
    pedra: typeof obj.pedra === 'string' ? sanitizarEntradaNumerica(obj.pedra) : '',
    ferro: typeof obj.ferro === 'string' ? sanitizarEntradaNumerica(obj.ferro) : '',
  };
}

function sanitizarArsenal(
  rawArsenal: unknown,
  rawAlvoCustos: unknown,
): ArsenalTargetInput {
  const arsenalObj =
    rawArsenal && typeof rawArsenal === 'object'
      ? (rawArsenal as Record<string, unknown>)
      : null;

  if (arsenalObj) {
    const rawNivelTropa =
      typeof arsenalObj.nivelTropa === 'string'
        ? arsenalObj.nivelTropa
        : typeof arsenalObj.nivel === 'string'
          ? arsenalObj.nivel
          : '';

    return {
      nivelTropa: sanitizarEntradaNumerica(rawNivelTropa, 4),
      custoOuro:
        typeof arsenalObj.custoOuro === 'string'
          ? sanitizarEntradaNumerica(arsenalObj.custoOuro)
          : '',
    };
  }

  // Preserva custo de Ouro salvo anteriormente dentro de alvo.custos.ouro
  const custosAntigos =
    rawAlvoCustos && typeof rawAlvoCustos === 'object'
      ? (rawAlvoCustos as Record<string, unknown>)
      : {};

  return {
    nivelTropa: '',
    custoOuro:
      typeof custosAntigos.ouro === 'string'
        ? sanitizarEntradaNumerica(custosAntigos.ouro)
        : '',
  };
}

export function carregarEstadoSalvo(): CalculatorState {
  if (typeof window === 'undefined') {
    return criarEstadoInicial();
  }

  try {
    const salvo = window.localStorage.getItem(STORAGE_KEY);
    if (!salvo) {
      return criarEstadoInicial();
    }

    const parsed = JSON.parse(salvo) as Record<string, unknown>;
    const alvoRaw =
      parsed.alvo && typeof parsed.alvo === 'object'
        ? (parsed.alvo as Record<string, unknown>)
        : {};

    return {
      base: sanitizarConjunto(parsed.base),
      barco: sanitizarConjunto(parsed.barco),
      alvo: {
        construcao:
          typeof alvoRaw.construcao === 'string' ? alvoRaw.construcao.slice(0, 80) : '',
        nivel:
          typeof alvoRaw.nivel === 'string'
            ? sanitizarEntradaNumerica(alvoRaw.nivel, 4)
            : '',
        custos: sanitizarCustosConstrucao(alvoRaw.custos),
      },
      arsenal: sanitizarArsenal(parsed.arsenal, alvoRaw.custos),
    };
  } catch {
    return criarEstadoInicial();
  }
}

export function salvarEstado(estado: CalculatorState): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(estado));
  } catch {
    // Ignora falhas de cota ou modo privado sem interromper o uso.
  }
}

export function limparEstadoSalvo(): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignora falhas de acesso ao storage.
  }
}

export function carregarAbaSalva(): TargetTab {
  if (typeof window === 'undefined') {
    return 'construcao';
  }

  try {
    const salva = window.localStorage.getItem(TAB_STORAGE_KEY);
    return salva === 'arsenal' ? 'arsenal' : 'construcao';
  } catch {
    return 'construcao';
  }
}

export function salvarAba(aba: TargetTab): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(TAB_STORAGE_KEY, aba);
  } catch {
    // Ignora falhas de acesso ao storage.
  }
}

export function carregarModoComparacaoSalvo(): ComparisonMode {
  if (typeof window === 'undefined') {
    return 'base_e_barco';
  }

  try {
    const salvo = window.localStorage.getItem(COMPARISON_MODE_STORAGE_KEY);
    return salvo === 'somente_base' ? 'somente_base' : 'base_e_barco';
  } catch {
    return 'base_e_barco';
  }
}

export function salvarModoComparacao(modo: ComparisonMode): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(COMPARISON_MODE_STORAGE_KEY, modo);
  } catch {
    // Ignora falhas de acesso ao storage.
  }
}
