export const BB_ITEM_IMAGE_BY_ID: Readonly<Record<number, string>> = {
  // Troops
  2000001: '/assets/bb/items/2000001.webp', // Rifleman
  2000002: '/assets/bb/items/2000002.webp', // Heavy
  2000003: '/assets/bb/items/2000003.webp', // Zooka
  2000004: '/assets/bb/items/2000004.webp', // Warrior
  2000005: '/assets/bb/items/2000005.webp', // Tank
  2000006: '/assets/bb/items/2000006.webp', // Medic
  2000007: '/assets/bb/items/2000007.webp', // Grenadier
  2000008: '/assets/bb/items/2000008.webp', // Scorcher
  2000009: '/assets/bb/items/2000009.webp', // Laser Ranger
  2000010: '/assets/bb/items/2000010.webp', // Cryoneer
  2000011: '/assets/bb/items/2000011.webp', // Bombardier
  2000012: '/assets/bb/items/2000012.webp', // Mech
  2000013: '/assets/bb/items/2000013.webp', // Rocket Choppa

  // Gunboat abilities
  3000001: '/assets/bb/items/3000001.webp', // Artillery
  3000002: '/assets/bb/items/3000002.webp', // Flare
  3000003: '/assets/bb/items/3000003.webp', // Medkit
  3000004: '/assets/bb/items/3000004.webp', // Shock Bomb
  3000005: '/assets/bb/items/3000005.webp', // Barrage
  3000006: '/assets/bb/items/3000006.webp', // Smoke Screen
  3000007: '/assets/bb/items/3000007.webp', // Critters

  // Mines
  4000001: '/assets/bb/items/4000001.webp', // Mine
  4000002: '/assets/bb/items/4000002.webp', // Boom Mine
  4000003: '/assets/bb/items/4000003.webp', // Shock Mine

  // Heroes
  5000001: '/assets/bb/items/5000001.webp', // Sgt. Brick
  5000002: '/assets/bb/items/5000002.webp', // Dr. Kavan
  5000003: '/assets/bb/items/5000003.webp', // Cpt. Everspark
  5000004: '/assets/bb/items/5000004.webp', // Pvt. Bullit
  5000005: '/assets/bb/items/5000005.webp', // Cpt. Ruddero
};

export function getBbItemImageSrc(itemId: number): string | null {
  return BB_ITEM_IMAGE_BY_ID[itemId] ?? null;
}
