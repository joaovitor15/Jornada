import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, ArrowLeft, RefreshCw, RotateCcw } from 'lucide-react';

interface ErrorBoundaryProps {
  children: ReactNode;
  moduleName?: string;
  onBack?: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    if (import.meta.env.DEV) {
      console.error('ErrorBoundary capturou erro:', error, info.componentStack);
    }
  }

  private handleReset = () => {
    this.setState({ hasError: false });
  };

  private handleBack = () => {
    this.setState({ hasError: false });
    this.props.onBack?.();
  };

  private handleReload = () => {
    window.location.reload();
  };

  render(): ReactNode {
    if (!this.state.hasError) {
      return this.props.children;
    }

    const heading = this.props.moduleName
      ? `Erro ao abrir ${this.props.moduleName}`
      : 'Algo deu errado';

    return (
      <div className="min-h-screen bg-slate-50 text-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 sm:p-7 shadow-sm space-y-5 text-center">
          <div className="mx-auto w-12 h-12 rounded-xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
            <AlertTriangle className="w-6 h-6" aria-hidden="true" />
          </div>

          <div className="space-y-2">
            <h1 className="font-display text-2xl font-bold tracking-wide text-slate-900">
              {heading}
            </h1>
            <p className="text-sm text-slate-600 leading-relaxed">
              Ocorreu um erro inesperado ao exibir esta tela. Seus dados salvos
              continuam seguros no aparelho e na nuvem.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 justify-center">
            {this.props.onBack && (
              <button
                type="button"
                onClick={this.handleBack}
                className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Voltar</span>
              </button>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 border border-slate-300 bg-white text-slate-800 hover:bg-slate-50 transition-colors cursor-pointer"
            >
              <RotateCcw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Tentar novamente</span>
            </button>
            <button
              type="button"
              onClick={this.handleReload}
              className="min-h-[42px] px-4 py-2 rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 bg-slate-900 text-white hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Recarregar página</span>
            </button>
          </div>
        </div>
      </div>
    );
  }
}
