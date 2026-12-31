import type { CocLanguage, CocVillageKey } from '../../../types/coc';

export function formatProgressBarPct(
  pct: number,
  isDecimalPct: boolean | undefined,
  language: CocLanguage,
): string {
  if (pct >= 100) return '100%';
  if (pct <= 0) return '0%';
  if (isDecimalPct) {
    const fixed = pct.toFixed(1);
    return language === 'pt' ? `${fixed.replace('.', ',')}%` : `${fixed}%`;
  }
  return `${Math.round(pct)}%`;
}

const AVAILABLE_HALL_IMAGES: Record<
  CocVillageKey,
  Partial<Record<number, string>>
> = {
  home: {
    1: '/assets/coc/th/th1.webp',
    2: '/assets/coc/th/th2.webp',
    3: '/assets/coc/th/th3.webp',
    4: '/assets/coc/th/th4.webp',
    5: '/assets/coc/th/th5.webp',
    6: '/assets/coc/th/th6.webp',
    7: '/assets/coc/th/th7.webp',
    8: '/assets/coc/th/th8.webp',
    9: '/assets/coc/th/th9.webp',
    10: '/assets/coc/th/th10.webp',
    11: '/assets/coc/th/th11.webp',
    12: '/assets/coc/th/th12.webp',
    13: '/assets/coc/th/th13.webp',
    14: '/assets/coc/th/th14.webp',
    15: '/assets/coc/th/th15.webp',
    16: '/assets/coc/th/th16.webp',
    17: '/assets/coc/th/th17.webp',
    18: '/assets/coc/th/th18.webp',
    19: '/assets/coc/th/th19.webp',
  },
  builderBase: {
    1: '/assets/coc/bh/bh1.webp',
    2: '/assets/coc/bh/bh2.webp',
    3: '/assets/coc/bh/bh3.webp',
    4: '/assets/coc/bh/bh4.webp',
    5: '/assets/coc/bh/bh5.webp',
    6: '/assets/coc/bh/bh6.webp',
    7: '/assets/coc/bh/bh7.webp',
    8: '/assets/coc/bh/bh8.webp',
    9: '/assets/coc/bh/bh9.webp',
    10: '/assets/coc/bh/bh10.webp',
  },
};

export function getCocHallImageSrc(
  village: CocVillageKey,
  level: number,
): string | null {
  return AVAILABLE_HALL_IMAGES[village][level] ?? null;
}

