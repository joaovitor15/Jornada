import type { CocResourceKey } from '../../types/coc';

interface CocResourceIconProps {
  resource: CocResourceKey;
  className?: string;
}

const COC_RESOURCE_IMAGE_SRC: Partial<Record<CocResourceKey, string>> = {
  gold: '/assets/coc/resources/gold.webp',
  elixir: '/assets/coc/resources/elixir.webp',
  dark_elixir: '/assets/coc/resources/dark_elixir.webp',
  builder_gold: '/assets/coc/resources/builder_gold.webp',
  builder_elixir: '/assets/coc/resources/builder_elixir.webp',
  shiny_ore: '/assets/coc/resources/shiny_ore.webp',
  glowy_ore: '/assets/coc/resources/glowy_ore.webp',
  starry_ore: '/assets/coc/resources/starry_ore.webp',
};

export function CocResourceIcon({
  resource,
  className = 'w-4 h-4',
}: CocResourceIconProps) {
  const src = COC_RESOURCE_IMAGE_SRC[resource];
  if (src) {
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

  return (
    <svg viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <polygon
        points="12,2.5 20,9 17,20.5 7,20.5 4,9"
        fill="#10B981"
        stroke="#065F46"
        strokeWidth="1.5"
      />
      <polygon points="12,5.5 16.5,9.5 14.8,17.5 9.2,17.5 7.5,9.5" fill="#A7F3D0" />
    </svg>
  );
}
