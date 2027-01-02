export const BB_ITEM_IMAGE_BY_ID: Readonly<Record<number, string>> = {
  // Buildings
  1000002: '/assets/bb/items/1000002.webp', // Landing Craft
  1000003: '/assets/bb/items/1000003.webp', // Gunboat
  1000004: '/assets/bb/items/1000004.webp', // Sculptor
  1000005: '/assets/bb/items/1000005.webp', // Statue Storage
  1000006: '/assets/bb/items/1000006.webp', // Radar
  1000007: '/assets/bb/items/1000007.webp', // Armory
  1000008: '/assets/bb/items/1000008.webp', // Proto Troop Workshop
  1000009: '/assets/bb/items/1000009.webp', // Submarine
  1000010: '/assets/bb/items/1000010.webp', // Weapon Lab
  1000011: '/assets/bb/items/1000011.webp', // Engraver
  1000012: '/assets/bb/items/1000012.webp', // Residence
  1000013: '/assets/bb/items/1000013.webp', // Sawmill
  1000014: '/assets/bb/items/1000014.webp', // Quarry
  1000015: '/assets/bb/items/1000015.webp', // Iron Mine
  1000016: '/assets/bb/items/1000016.webp', // Gold Storage
  1000017: '/assets/bb/items/1000017.webp', // Wood Storage
  1000018: '/assets/bb/items/1000018.webp', // Stone Storage
  1000019: '/assets/bb/items/1000019.webp', // Iron Storage
  1000020: '/assets/bb/items/1000020.webp', // Vault
  1000021: '/assets/bb/items/1000021.webp', // Sniper Tower
  1000022: '/assets/bb/items/1000022.webp', // Mortar
  1000023: '/assets/bb/items/1000023.webp', // Machine Gun
  1000024: '/assets/bb/items/1000024.webp', // Cannon
  1000025: '/assets/bb/items/1000025.webp', // Flamethrower
  1000026: '/assets/bb/items/1000026.webp', // Boom Cannon
  1000027: '/assets/bb/items/1000027.webp', // Rocket Launcher
  1000028: '/assets/bb/items/1000028.webp', // Critter Launcher
  1000029: '/assets/bb/items/1000029.webp', // Shock Launcher
  1000030: '/assets/bb/items/1000030.webp', // Bunker
  1000031: '/assets/bb/items/1000031.webp', // Garrison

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
