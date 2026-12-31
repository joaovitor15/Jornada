import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Check, FileJson, Upload, X } from 'lucide-react';
import type {
  CocCatalogItem,
  CocImportResult,
  CocLanguage,
  CocTrackerState,
} from '../../../types/coc';
import { parseCocImportJson } from '../../../utils/cocStorage';

interface CocImportModalProps {
  open: boolean;
  catalog: CocCatalogItem[];
  currentState: CocTrackerState;
  language: CocLanguage;
  onClose: () => void;
  onImported: (result: CocImportResult) => void;
}

export function CocImportModal({
  open,
  catalog,
  currentState,
  language,
  onClose,
  onImported,
}: CocImportModalProps) {
  const [rawText, setRawText] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setErrorMsg(null);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleImport = () => {
    if (!rawText.trim()) {
      setErrorMsg(
        language === 'pt'
          ? 'Cole o JSON exportado do Clash of Clans ou selecione um arquivo .json.'
          : 'Paste the JSON exported from Clash of Clans or choose a .json file.',
      );
      return;
    }
    const res = parseCocImportJson(rawText, catalog, currentState);
    if (!res.ok) {
      setErrorMsg(res.error ?? 'Erro ao ler o JSON.');
      return;
    }
    setRawText('');
    setErrorMsg(null);
    onImported(res);
    onClose();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setRawText(reader.result);
        setErrorMsg(null);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Importar JSON do Clash of Clans"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-lg bg-white text-slate-900 rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-slate-200">
          <div className="flex items-center gap-2 min-w-0">
            <FileJson className="w-5 h-5 text-emerald-700 shrink-0" aria-hidden="true" />
            <h3 className="font-display text-xl font-bold tracking-wide text-slate-900 truncate">
              {language === 'pt'
                ? 'Importar do Clash of Clans'
                : 'Import from Clash of Clans'}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-[36px] min-w-[36px] rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 bg-slate-50">
          <div className="rounded-xl bg-white border border-slate-200 p-3.5 text-xs text-slate-600 space-y-1.5">
            <div className="font-semibold text-slate-900">
              {language === 'pt'
                ? 'Como copiar seus dados direto do jogo:'
                : 'How to copy your data directly from the game:'}
            </div>
            <ol className="list-decimal pl-4 space-y-1">
              <li>
                {language === 'pt'
                  ? 'No Clash of Clans, abra Configurações → Mais configurações.'
                  : 'In Clash of Clans, open Settings → More Settings.'}
              </li>
              <li>
                {language === 'pt'
                  ? 'Role até Exportar dados e toque em Copiar.'
                  : 'Scroll down to Data Export and tap Copy.'}
              </li>
              <li>
                {language === 'pt'
                  ? 'Cole o JSON abaixo para atualizar Vila Principal, Base do Construtor, muros e timers ativos automaticamente.'
                  : 'Paste the JSON below to update Home Village, Builder Base, walls, and active timers automatically.'}
              </li>
            </ol>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="coc-import-textarea"
                className="text-xs font-semibold text-slate-700"
              >
                {language === 'pt' ? 'Cole o JSON aqui' : 'Paste JSON here'}
              </label>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="text-xs font-semibold text-blue-700 hover:text-blue-800 inline-flex items-center gap-1 cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                <span>
                  {language === 'pt' ? 'Carregar arquivo .json' : 'Load .json file'}
                </span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleFileChange}
                className="hidden"
              />
            </div>

            <textarea
              id="coc-import-textarea"
              value={rawText}
              onChange={(e) => {
                setRawText(e.target.value);
                setErrorMsg(null);
              }}
              rows={6}
              placeholder='{"tag":"#...","timestamp":...,"buildings":[...]}'
              className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs font-mono text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500"
            />
          </div>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-800 flex items-start gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[40px] px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 text-xs sm:text-sm font-semibold cursor-pointer"
            >
              {language === 'pt' ? 'Cancelar' : 'Cancel'}
            </button>
            <button
              type="button"
              onClick={handleImport}
              className="min-h-[40px] px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer shadow-2xs"
            >
              <Check className="w-4 h-4" aria-hidden="true" />
              <span>{language === 'pt' ? 'Importar dados' : 'Import data'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
