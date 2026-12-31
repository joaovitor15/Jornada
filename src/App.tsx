import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { Loader2 } from 'lucide-react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HomeView } from './components/HomeView';
import { ToastNotice } from './components/ToastNotice';

const LeadersView = lazy(() =>
  import('./components/LeadersView').then((m) => ({ default: m.LeadersView })),
);
const TrackerView = lazy(() =>
  import('./components/tracker/TrackerView').then((m) => ({
    default: m.TrackerView,
  })),
);
const CocTrackerView = lazy(() =>
  import('./components/coc/CocTrackerView').then((m) => ({
    default: m.CocTrackerView,
  })),
);
const JornadaView = lazy(() =>
  import('./components/jornada/JornadaView').then((m) => ({
    default: m.JornadaView,
  })),
);
const InvestmentsView = lazy(() =>
  import('./components/investimentos/InvestmentsView').then((m) => ({
    default: m.InvestmentsView,
  })),
);

function ModuleLoadingFallback({ label }: { label: string }) {
  return (
    <div className="min-h-dvh flex items-center justify-center bg-slate-50 p-6">
      <div className="flex flex-col items-center gap-3 text-slate-600">
        <Loader2 className="w-7 h-7 animate-spin text-slate-500" aria-hidden="true" />
        <p className="text-sm font-medium">Carregando {label}…</p>
      </div>
    </div>
  );
}
import { useAuth } from './hooks/useAuth';
import { useCloudSync } from './hooks/useCloudSync';
import { useLeadersSync } from './hooks/useLeadersSync';
import type { LeaderCopiesMap } from './types/leaders';
import type {
  AppScreen,
  CalculatorState,
  ComparisonMode,
  ResourceKey,
} from './types/resources';
import {
  carregarLideresSalvos,
  salvarLideres,
} from './utils/leadersStorage';
import {
  carregarEstadoSalvo,
  carregarModoComparacaoSalvo,
  criarEstadoInicial,
  limparEstadoSalvo,
  salvarEstado,
  salvarModoComparacao,
} from './utils/storage';

function possuiRecursosPreenchidos(estado: CalculatorState): boolean {
  return Boolean(
    estado.base.madeira ||
      estado.base.pedra ||
      estado.base.ferro ||
      estado.base.ouro ||
      estado.barco.madeira ||
      estado.barco.pedra ||
      estado.barco.ferro ||
      estado.barco.ouro,
  );
}

function resolverEstadoInicialTela(): {
  tela: AppScreen;
  abrirCalculadoraInicial: boolean;
} {
  if (typeof window === 'undefined') {
    return { tela: 'home', abrirCalculadoraInicial: false };
  }
  const params = new URLSearchParams(window.location.search);
  const tela = params.get('tela') || window.location.hash.replace(/^#/, '');
  if (tela === 'calculadora') {
    return { tela: 'tracker', abrirCalculadoraInicial: true };
  }
  if (
    tela === 'tracker' ||
    tela === 'recrutamento' ||
    tela === 'coc' ||
    tela === 'jornada' ||
    tela === 'investimentos'
  ) {
    return { tela, abrirCalculadoraInicial: false };
  }
  return { tela: 'home', abrirCalculadoraInicial: false };
}

export default function App() {
  const [rotaInicial] = useState(() => resolverEstadoInicialTela());
  const [telaAtiva, setTelaAtiva] = useState<AppScreen>(rotaInicial.tela);
  const [abrirCalculadoraInicial, setAbrirCalculadoraInicial] = useState(
    rotaInicial.abrirCalculadoraInicial,
  );
  const [estado, setEstado] = useState<CalculatorState>(() => carregarEstadoSalvo());
  const [copiasPorLider, setCopiasPorLider] = useState<LeaderCopiesMap>(() =>
    carregarLideresSalvos(),
  );
  const [modoComparacao, setModoComparacao] = useState<ComparisonMode>(() =>
    carregarModoComparacaoSalvo(),
  );
  const [estadoDesfazer, setEstadoDesfazer] = useState<CalculatorState | null>(null);
  const undoTimerRef = useRef<number | null>(null);

  const { user } = useAuth();

  const handleHydrateFromCloud = useCallback((estadoNuvem: CalculatorState) => {
    setEstado(estadoNuvem);
  }, []);

  const handleHydrateLideresFromCloud = useCallback(
    (mapaNuvem: LeaderCopiesMap) => {
      salvarLideres(mapaNuvem);
      setCopiasPorLider(mapaNuvem);
    },
    [],
  );

  const handleLideresChange = useCallback((proximoMapa: LeaderCopiesMap) => {
    salvarLideres(proximoMapa);
    setCopiasPorLider(proximoMapa);
  }, []);

  useCloudSync(user, estado, handleHydrateFromCloud);
  useLeadersSync(user, copiasPorLider, handleHydrateLideresFromCloud);

  useEffect(() => {
    salvarEstado(estado);
  }, [estado]);

  useEffect(() => {
    salvarLideres(copiasPorLider);
  }, [copiasPorLider]);

  useEffect(() => {
    salvarModoComparacao(modoComparacao);
  }, [modoComparacao]);

  useEffect(() => {
    return () => {
      if (undoTimerRef.current !== null) {
        window.clearTimeout(undoTimerRef.current);
      }
    };
  }, []);

  const temDadosPreenchidos = useMemo(
    () => possuiRecursosPreenchidos(estado),
    [estado],
  );

  const limparTemporizadorDesfazer = () => {
    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
      undoTimerRef.current = null;
    }
    setEstadoDesfazer(null);
  };

  const handleBaseChange = useCallback((recurso: ResourceKey, valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      base: {
        ...anterior.base,
        [recurso]: valor,
      },
    }));
  }, []);

  const handleBarcoChange = useCallback((recurso: ResourceKey, valor: string) => {
    limparTemporizadorDesfazer();
    setEstado((anterior) => ({
      ...anterior,
      barco: {
        ...anterior.barco,
        [recurso]: valor,
      },
    }));
  }, []);

  const handleLimparRecursos = useCallback(() => {
    if (!temDadosPreenchidos) {
      return;
    }

    const copiaAnterior = estado;
    limparEstadoSalvo();
    setEstado(criarEstadoInicial());
    setEstadoDesfazer(copiaAnterior);

    if (undoTimerRef.current !== null) {
      window.clearTimeout(undoTimerRef.current);
    }
    undoTimerRef.current = window.setTimeout(() => {
      setEstadoDesfazer(null);
      undoTimerRef.current = null;
    }, 6000);
  }, [estado, temDadosPreenchidos]);

  const handleDesfazerLimpeza = useCallback(() => {
    if (!estadoDesfazer) {
      return;
    }
    setEstado(estadoDesfazer);
    limparTemporizadorDesfazer();
  }, [estadoDesfazer]);

  const handleInitialCalculadoraHandled = useCallback(() => {
    setAbrirCalculadoraInicial(false);
  }, []);

  const handleVoltarInicio = () => {
    setTelaAtiva('home');
  };

  const handleVoltarTracker = () => {
    setTelaAtiva('tracker');
  };

  return (
    <div className="min-h-dvh flex flex-col bg-white text-slate-900">
      {telaAtiva === 'home' && <HomeView onAbrirTela={setTelaAtiva} />}

      {telaAtiva === 'recrutamento' && (
        <ErrorBoundary
          key="recrutamento"
          moduleName="Recrutamento"
          onBack={handleVoltarTracker}
        >
          <Suspense fallback={<ModuleLoadingFallback label="Recrutamento" />}>
            <LeadersView
              copiasPorLider={copiasPorLider}
              onChange={handleLideresChange}
              onVoltar={handleVoltarTracker}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {telaAtiva === 'tracker' && (
        <ErrorBoundary
          key="tracker"
          moduleName="Boom Beach"
          onBack={handleVoltarInicio}
        >
          <Suspense fallback={<ModuleLoadingFallback label="Boom Beach" />}>
            <TrackerView
              user={user}
              onVoltar={handleVoltarInicio}
              onAbrirRecrutamento={() => setTelaAtiva('recrutamento')}
              calculatorState={estado}
              modoComparacao={modoComparacao}
              onModoComparacaoChange={setModoComparacao}
              onBaseChange={handleBaseChange}
              onBarcoChange={handleBarcoChange}
              onLimparRecursos={handleLimparRecursos}
              temRecursosPreenchidos={temDadosPreenchidos}
              initialOpenCalculadora={abrirCalculadoraInicial}
              onInitialCalculadoraHandled={handleInitialCalculadoraHandled}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {telaAtiva === 'coc' && (
        <ErrorBoundary
          key="coc"
          moduleName="Clash of Clans"
          onBack={handleVoltarInicio}
        >
          <Suspense
            fallback={<ModuleLoadingFallback label="Clash of Clans" />}
          >
            <CocTrackerView user={user} onVoltar={handleVoltarInicio} />
          </Suspense>
        </ErrorBoundary>
      )}

      {telaAtiva === 'jornada' && (
        <ErrorBoundary
          key="jornada"
          moduleName="Finanças"
          onBack={handleVoltarInicio}
        >
          <Suspense
            fallback={<ModuleLoadingFallback label="Finanças" />}
          >
            <JornadaView user={user} onVoltar={handleVoltarInicio} />
          </Suspense>
        </ErrorBoundary>
      )}

      {telaAtiva === 'investimentos' && (
        <ErrorBoundary
          key="investimentos"
          moduleName="Investimentos"
          onBack={handleVoltarInicio}
        >
          <Suspense fallback={<ModuleLoadingFallback label="Investimentos" />}>
            <InvestmentsView user={user} onVoltar={handleVoltarInicio} />
          </Suspense>
        </ErrorBoundary>
      )}

      {estadoDesfazer && (
        <ToastNotice
          message="Recursos da Base e do Barco foram limpos."
          onUndo={handleDesfazerLimpeza}
          className="bottom-5 z-[60]"
        />
      )}
    </div>
  );
}
