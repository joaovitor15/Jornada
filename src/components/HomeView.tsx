import { ChevronRight } from 'lucide-react';
import type { AppScreen } from '../types/resources';
import { PWAInstallButton } from './PWAInstallButton';

interface HomeViewProps {
  onAbrirTela: (tela: Exclude<AppScreen, 'home'>) => void;
}

export function HomeView({ onAbrirTela }: HomeViewProps) {
  return (
    <div className="flex-1 flex flex-col">
      <header className="bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-5 sm:py-6 flex items-center justify-between gap-4">
          <div className="hidden sm:block flex-1" aria-hidden="true" />
          <div className="flex items-center justify-center gap-3.5 min-w-0 flex-1 sm:flex-none">
            <img
              src="/src/assets/images/jornada_compass_circle.png"
              alt="Logo Jornada"
              referrerPolicy="no-referrer"
              className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-contain shrink-0 drop-shadow-xs"
            />
            <h1 className="font-display text-3xl sm:text-4xl font-bold tracking-wide text-slate-900 leading-tight whitespace-nowrap shrink-0">
              Jornada
            </h1>
          </div>
          <div className="flex-1 flex justify-end empty:hidden sm:empty:block">
            <PWAInstallButton />
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
          <button
            type="button"
            onClick={() => onAbrirTela('jornada')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                <img
                  src="/src/assets/images/financas_icon_circle.png"
                  alt="Logo Finanças"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Finanças
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Faça a organização financeira.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('investimentos')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                <img
                  src="/assets/aistudio/image_8d413afc_305ba76a.png"
                  alt="Logo Investimentos"
                  className="w-full h-full object-cover"
                />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Investimentos
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe os investimentos.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('tracker')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                <img
                  src="/assets/aistudio/profile_logo_56530c22.png"
                  alt="Logo Boom Beach"
                  className="w-full h-full object-cover"
                />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Progresso Boom Beach
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe seu progresso na base.
              </p>
            </div>
          </button>

          <button
            type="button"
            onClick={() => onAbrirTela('coc')}
            className="group w-full min-h-[140px] sm:min-h-[168px] text-left bg-slate-50 hover:bg-white border border-slate-200 hover:border-slate-300 rounded-2xl p-6 sm:p-7 shadow-xs hover:shadow-md transition-all active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 flex flex-col justify-between gap-5 cursor-pointer"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="w-12 h-12 rounded-full bg-white border border-slate-200 overflow-hidden flex items-center justify-center shrink-0 shadow-2xs">
                <img
                  src="/assets/aistudio/image_7887f4cf_87a2f0ad.png"
                  alt="Logo Clash of Clans"
                  className="w-full h-full object-cover"
                />
              </div>
              <ChevronRight
                className="w-5 h-5 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 mt-1"
                aria-hidden="true"
              />
            </div>

            <div className="min-w-0">
              <h2 className="font-display text-2xl sm:text-[1.65rem] font-bold tracking-wide text-slate-900 leading-tight">
                Progresso Clash of Clans
              </h2>
              <p className="text-sm sm:text-base text-slate-600 mt-1.5 leading-relaxed">
                Acompanhe seu progresso nas 2 vilas.
              </p>
            </div>
          </button>
        </div>
      </main>
    </div>
  );
}
