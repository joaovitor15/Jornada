import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Users } from 'lucide-react';
import type { JfProfile } from '../../types/jornada';

interface JornadaProfileMenuProps {
  profiles: JfProfile[];
  activeProfileId: string;
  isProfilesTabActive: boolean;
  onSelectProfile: (profileId: string) => void;
  onManageProfiles: () => void;
}

export function JornadaProfileMenu({
  profiles,
  activeProfileId,
  isProfilesTabActive,
  onSelectProfile,
  onManageProfiles,
}: JornadaProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const activeProfile =
    activeProfileId === 'all'
      ? null
      : profiles.find((p) => p.id === activeProfileId) ?? null;

  const activeProfileLabel = activeProfile
    ? activeProfile.name
    : 'Todos os perfis';

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 hover:border-slate-400 text-slate-800 text-xs sm:text-sm font-medium inline-flex items-center gap-2 transition-colors cursor-pointer max-w-[180px]"
      >
        <span
          className="w-2.5 h-2.5 rounded-full shrink-0"
          style={{
            backgroundColor: activeProfile?.color ?? '#475569',
          }}
          aria-hidden="true"
        />
        <span className="truncate">{activeProfileLabel}</span>
        <ChevronDown
          className="w-4 h-4 text-slate-400 shrink-0"
          aria-hidden="true"
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-1.5 w-56 rounded-xl border border-slate-200 bg-white shadow-lg py-1 z-40"
        >
          {profiles.length > 1 && (
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                onSelectProfile('all');
                setOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer"
            >
              <span className="font-medium text-slate-800">
                Todos os perfis
              </span>
              {activeProfileId === 'all' && (
                <Check className="w-4 h-4 text-blue-600" aria-hidden="true" />
              )}
            </button>
          )}
          {profiles.map((prof) => (
            <button
              key={prof.id}
              type="button"
              role="menuitem"
              onClick={() => {
                onSelectProfile(prof.id);
                setOpen(false);
              }}
              className="w-full px-3.5 py-2 text-left text-sm flex items-center justify-between gap-2 hover:bg-slate-50 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: prof.color }}
                  aria-hidden="true"
                />
                <span className="font-medium text-slate-800 truncate">
                  {prof.name}
                </span>
              </span>
              {activeProfileId === prof.id && (
                <Check
                  className="w-4 h-4 text-blue-600 shrink-0"
                  aria-hidden="true"
                />
              )}
            </button>
          ))}
          <div className="my-1 border-t border-slate-200" />
          <button
            type="button"
            role="menuitem"
            onClick={() => {
              onManageProfiles();
              setOpen(false);
            }}
            className={`w-full px-3.5 py-2 text-left text-sm flex items-center gap-2 hover:bg-slate-50 cursor-pointer ${
              isProfilesTabActive
                ? 'text-blue-700 font-semibold'
                : 'text-slate-700 font-medium'
            }`}
          >
            <Users className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span>Gerenciar perfis</span>
          </button>
        </div>
      )}
    </div>
  );
}
