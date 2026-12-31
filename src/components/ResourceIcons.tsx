import type { ResourceKey } from '../types/resources';

interface IconProps {
  className?: string;
}

function ResourceImg({
  src,
  className = 'w-5 h-5',
}: {
  src: string;
  className?: string;
}) {
  return (
    <img
      src={src}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`${className} object-contain shrink-0 select-none`}
    />
  );
}

/**
 * Ícone de madeira (Boom Beach).
 */
export function MadeiraIcon({ className = 'w-5 h-5' }: IconProps) {
  return <ResourceImg src="/assets/bb/resources/wood.webp" className={className} />;
}

/**
 * Ícone de pedra (Boom Beach).
 */
export function PedraIcon({ className = 'w-5 h-5' }: IconProps) {
  return <ResourceImg src="/assets/bb/resources/stone.webp" className={className} />;
}

/**
 * Ícone de ferro (Boom Beach).
 */
export function FerroIcon({ className = 'w-5 h-5' }: IconProps) {
  return <ResourceImg src="/assets/bb/resources/iron.webp" className={className} />;
}

/**
 * Ícone de ouro (Boom Beach).
 */
export function OuroIcon({ className = 'w-5 h-5' }: IconProps) {
  return <ResourceImg src="/assets/bb/resources/gold.webp" className={className} />;
}

export const RESOURCE_STYLES: Record<
  ResourceKey,
  {
    iconColor: string;
    iconBg: string;
    focusRing: string;
  }
> = {
  madeira: {
    iconColor: 'text-orange-800',
    iconBg: 'bg-orange-50 border-orange-200/90',
    focusRing: 'focus-within:border-orange-600 focus-within:ring-orange-500/20',
  },
  pedra: {
    iconColor: 'text-slate-600',
    iconBg: 'bg-slate-100 border-slate-300/80',
    focusRing: 'focus-within:border-slate-500 focus-within:ring-slate-400/25',
  },
  ferro: {
    iconColor: 'text-sky-700',
    iconBg: 'bg-sky-50 border-sky-200/90',
    focusRing: 'focus-within:border-sky-600 focus-within:ring-sky-500/20',
  },
  ouro: {
    iconColor: 'text-yellow-700',
    iconBg: 'bg-yellow-50 border-yellow-300/90',
    focusRing: 'focus-within:border-yellow-600 focus-within:ring-yellow-500/20',
  },
};

export function ResourceIcon({
  resource,
  className = 'w-5 h-5',
}: {
  resource: ResourceKey;
  className?: string;
}) {
  switch (resource) {
    case 'madeira':
      return <MadeiraIcon className={className} />;
    case 'pedra':
      return <PedraIcon className={className} />;
    case 'ferro':
      return <FerroIcon className={className} />;
    case 'ouro':
      return <OuroIcon className={className} />;
  }
}
