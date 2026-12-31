import { useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, Upload, X } from 'lucide-react';
import type {
  ActiveUpgradesMap,
  ArmoryCapMode,
  TrackerCatalogItem,
  TrackerImportResult,
  TrackerProgressMap,
} from '../../types/tracker';
import { parseImportedProgressJson } from '../../utils/trackerStorage';

interface TrackerImportModalProps {
  open: boolean;
  catalog: TrackerCatalogItem[];
  onClose: () => void;
  onImport: (
    payload: {
      hqLevel: number;
      armoryCapMode: ArmoryCapMode;
      progress: TrackerProgressMap;
      activeUpgrades: ActiveUpgradesMap;
    },
    summaryText: string,
  ) => void;
}

export function TrackerImportModal({
  open,
  catalog,
  onClose,
  onImport,
}: TrackerImportModalProps) {
  const [jsonText, setJsonText] = useState('');
  const [preview, setPreview] = useState<TrackerImportResult | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) {
    return null;
  }

  const handleValidate = (rawText: string) => {
    setJsonText(rawText);
    if (!rawText.trim()) {
      setPreview(null);
      return;
    }
    setPreview(parseImportedProgressJson(rawText, catalog));
  };

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const content = await file.text();
      handleValidate(content);
    } catch {
      setPreview({
        ok: false,
        importedCount: 0,
        activeItemsCount: 0,
        ignoredUnknownIds: [],
        clampedCount: 0,
        error: 'Não foi possível ler o arquivo selecionado.',
      });
    } finally {
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleConfirmImport = () => {
    const result = preview ?? parseImportedProgressJson(jsonText, catalog);
    if (!result.ok || !result.progress) {
      setPreview(result);
      return;
    }

    const warnings: string[] = [];
    if (result.ignoredUnknownIds.length > 0) {
      warnings.push(
        `${result.ignoredUnknownIds.length} ID(s) desconhecido(s) ignorado(s)`,
      );
    }
    if (result.clampedCount > 0) {
      warnings.push(
        `${result.clampedCount} valor(es) ajustado(s) ao limite do static_data.json`,
      );
    }

    const summaryText = `Progresso importado (${result.activeItemsCount} item(ns) ativo(s))${
      warnings.length > 0 ? ` — ${warnings.join('; ')}` : '.'
    }`;

    onImport(
      {
        hqLevel: result.hqLevel ?? 1,
        armoryCapMode: result.armoryCapMode ?? 'hq_max_armory',
        progress: result.progress,
        activeUpgrades: result.activeUpgrades ?? {},
      },
      summaryText,
    );
    setJsonText('');
    setPreview(null);
    onClose();
  };

  const handleClose = () => {
    setJsonText('');
    setPreview(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="import-progress-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/45 backdrop-blur-xs"
    >
      <div className="w-full max-w-xl bg-white border border-slate-200 rounded-2xl shadow-xl overflow-hidden flex flex-col max-h-[90dvh]">
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <h2
            id="import-progress-title"
            className="font-display text-2xl font-bold tracking-wide text-slate-900"
          >
            Importar progresso
          </h2>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Fechar importação"
            className="min-h-[40px] min-w-[40px] rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 inline-flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          <p className="text-sm text-slate-600 leading-relaxed">
            Selecione um arquivo JSON exportado anteriormente ou cole o conteúdo
            abaixo. O arquivo <span className="font-mono text-slate-900">static_data.json</span>{' '}
            original nunca é alterado.
          </p>

          <div>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="sr-only"
              id="tracker-import-file"
            />
            <label
              htmlFor="tracker-import-file"
              className="min-h-[44px] px-4 py-2.5 rounded-xl border border-dashed border-slate-300 bg-slate-50 hover:bg-slate-100 text-sm font-medium text-slate-800 inline-flex items-center gap-2 cursor-pointer transition-colors"
            >
              <Upload className="w-4 h-4 text-slate-600" aria-hidden="true" />
              <span>Escolher arquivo .json</span>
            </label>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="tracker-import-textarea"
              className="block text-xs font-semibold text-slate-700"
            >
              Ou cole o JSON do progresso:
            </label>
            <textarea
              id="tracker-import-textarea"
              rows={6}
              value={jsonText}
              onChange={(e) => handleValidate(e.target.value)}
              placeholder='{"format": "boom-beach-progress-tracker", "version": 1, "progress": { ... }}'
              className="w-full rounded-xl bg-white border border-slate-300 px-3.5 py-2.5 font-mono text-xs text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10"
            />
          </div>

          {preview && (
            <div
              className={`p-3.5 rounded-xl border text-xs space-y-1 ${
                preview.ok
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold">
                {preview.ok ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-rose-700 shrink-0" aria-hidden="true" />
                )}
                <span>
                  {preview.ok
                    ? `Pronto para importar: ${preview.activeItemsCount} item(ns) com progresso/meta.`
                    : preview.error}
                </span>
              </div>

              {preview.ok && preview.ignoredUnknownIds.length > 0 && (
                <p>
                  IDs não encontrados em static_data.json (serão ignorados):{' '}
                  <span className="font-mono">
                    {preview.ignoredUnknownIds.slice(0, 8).join(', ')}
                    {preview.ignoredUnknownIds.length > 8 ? '...' : ''}
                  </span>
                </p>
              )}

              {preview.ok && preview.clampedCount > 0 && (
                <p>
                  {preview.clampedCount} valor(es) fora do intervalo do arquivo
                  serão limitados aos níveis reais.
                </p>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-5 py-3.5 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={handleClose}
            className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-medium border border-slate-300 bg-white text-slate-700 hover:bg-slate-100 transition-colors"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleConfirmImport}
            disabled={!preview?.ok}
            className="min-h-[40px] px-4 py-2 rounded-xl text-sm font-semibold bg-slate-900 text-white hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
          >
            Aplicar progresso
          </button>
        </div>
      </div>
    </div>
  );
}
