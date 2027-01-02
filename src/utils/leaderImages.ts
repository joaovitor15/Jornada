export const BB_LEADER_IMAGE_BY_SLUG: Readonly<Record<string, string>> = {
  // Sargentos Normais
  'rf-cmd-001': '/assets/bb/leaders/rf-cmd-001.webp',
  'sgt-antti-pylkas': '/assets/bb/leaders/sgt-antti-pylkas.webp',
  'sgt-amani-kapata': '/assets/bb/leaders/sgt-amani-kapata.webp',
  'hv-cmd-002': '/assets/bb/leaders/hv-cmd-002.webp',
  'sgt-torstein-bjornsen': '/assets/bb/leaders/sgt-torstein-bjornsen.webp',
  'sgt-boomaroo-bruce': '/assets/bb/leaders/sgt-boomaroo-bruce.webp',
  'zk-cmd-003': '/assets/bb/leaders/zk-cmd-003.webp',
  'sgt-sayo-shinobu': '/assets/bb/leaders/sgt-sayo-shinobu.webp',
  'sgt-amelie-mooka': '/assets/bb/leaders/sgt-amelie-mooka.webp',
  'sgt-julia-weights': '/assets/bb/leaders/sgt-julia-weights.webp',
  'sgt-koa': '/assets/bb/leaders/sgt-koa.webp',
  'tn-cmd-005': '/assets/bb/leaders/tn-cmd-005.webp',
  'ts-26-spawnpoint': '/assets/bb/leaders/ts-26-spawnpoint.webp',
  'sgt-kaimana': '/assets/bb/leaders/sgt-kaimana.webp',
  'gr-cmd-007': '/assets/bb/leaders/gr-cmd-007.webp',
  'sg-63-firecrab': '/assets/bb/leaders/sg-63-firecrab.webp',
  'sgt-freja-rydgaard': '/assets/bb/leaders/sgt-freja-rydgaard.webp',
  'cr-cmd-010': '/assets/bb/leaders/cr-cmd-010.webp',
  'bm-cmd-011': '/assets/bb/leaders/bm-cmd-011.webp',
  'sgt-alejandro-guardia': '/assets/bb/leaders/sgt-alejandro-guardia.webp',
  'sgt-giuseppe-sciagura': '/assets/bb/leaders/sgt-giuseppe-sciagura.webp',
  'mc-cmd-012': '/assets/bb/leaders/mc-cmd-012.webp',
  'rc-cmd-013': '/assets/bb/leaders/rc-cmd-013.webp',

  // Tenentes (Normais & Elite compartilham o mesmo slug)
  'lt-honu': '/assets/bb/leaders/lt-honu.webp',
  'lt-julius-mass': '/assets/bb/leaders/lt-julius-mass.webp',
  'lt-roberto-falcao': '/assets/bb/leaders/lt-roberto-falcao.webp',
  'queen-nafanua': '/assets/bb/leaders/queen-nafanua.webp',
  'tl-40-doomfetti': '/assets/bb/leaders/tl-40-doomfetti.webp',
  'lt-kai': '/assets/bb/leaders/lt-kai.webp',
  'lt-kofi-nwunu': '/assets/bb/leaders/lt-kofi-nwunu.webp',
  'ml-404-mechalodon': '/assets/bb/leaders/ml-404-mechalodon.webp',
  'lt-linnea-friskdahl': '/assets/bb/leaders/lt-linnea-friskdahl.webp',
  'sl-1001-blobster': '/assets/bb/leaders/sl-1001-blobster.webp',
  'lt-phasimov': '/assets/bb/leaders/lt-phasimov.webp',
  'lt-anna-schlingel': '/assets/bb/leaders/lt-anna-schlingel.webp',
  'rc-22-kapowai': '/assets/bb/leaders/rc-22-kapowai.webp',
};

export function getBbLeaderImageSrc(leaderId: string): string | null {
  const colonIdx = leaderId.indexOf(':');
  const slug = colonIdx >= 0 ? leaderId.slice(colonIdx + 1) : leaderId;
  return BB_LEADER_IMAGE_BY_SLUG[slug] ?? null;
}
