import { useRef, type ChangeEvent, type KeyboardEvent } from 'react';
import { X } from 'lucide-react';
import type { ResourceKey } from '../types/resources';
import {
  formatarEntradaNumerica,
  sanitizarEntradaNumerica,
} from '../utils/calculator';
import { RESOURCE_STYLES, ResourceIcon } from './ResourceIcons';

interface NumericResourceFieldProps {
  id: string;
  label: string;
  resource: ResourceKey;
  value: string;
  onChange: (sanitizedDigits: string) => void;
  placeholder?: string;
}

const BLOCKED_KEYS = new Set(['-', '+', 'e', 'E', ',', '.']);

export function NumericResourceField({
  id,
  label,
  resource,
  value,
  onChange,
  placeholder = '0',
}: NumericResourceFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const style = RESOURCE_STYLES[resource];
  const displayValue = formatarEntradaNumerica(value);

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (BLOCKED_KEYS.has(event.key)) {
      event.preventDefault();
    }
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const rawValue = event.target.value;
    if (rawValue.includes('-')) {
      return;
    }

    const selectionEnd = event.target.selectionStart ?? rawValue.length;
    const digitsBeforeCursor = rawValue.slice(0, selectionEnd).replace(/\D/g, '').length;
    const sanitized = sanitizarEntradaNumerica(rawValue);
    const formatted = formatarEntradaNumerica(sanitized);

    onChange(sanitized);

    window.requestAnimationFrame(() => {
      const input = inputRef.current;
      if (!input || document.activeElement !== input) {
        return;
      }

      if (digitsBeforeCursor === 0) {
        input.setSelectionRange(0, 0);
        return;
      }

      let seenDigits = 0;
      let nextPos = formatted.length;
      for (let i = 0; i < formatted.length; i += 1) {
        if (/\d/.test(formatted[i])) {
          seenDigits += 1;
        }
        if (seenDigits === digitsBeforeCursor) {
          nextPos = i + 1;
          break;
        }
      }
      input.setSelectionRange(nextPos, nextPos);
    });
  };

  const handleClear = () => {
    onChange('');
    inputRef.current?.focus();
  };

  return (
    <div className="space-y-1.5">
      <label
        htmlFor={id}
        className="flex items-center gap-2 text-sm font-medium text-slate-700"
      >
        <ResourceIcon resource={resource} className={`w-4 h-4 shrink-0 ${style.iconColor}`} />
        <span>{label}</span>
      </label>

      <div
        className={`flex items-center h-12 rounded-xl bg-white border border-slate-300 transition-colors focus-within:ring-2 ${style.focusRing}`}
      >
        <input
          ref={inputRef}
          id={id}
          type="text"
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={displayValue}
          onKeyDown={handleKeyDown}
          onChange={handleChange}
          placeholder={placeholder}
          aria-label={label}
          className={`w-full min-w-0 h-full bg-transparent pl-3.5 ${
            value !== '' ? 'pr-1' : 'pr-3.5'
          } text-base font-mono tabular-nums font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none`}
        />

        {value !== '' && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Limpar ${label}`}
            className="min-w-[44px] h-full flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors focus-visible:outline-none focus-visible:text-slate-900 shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>
  );
}
