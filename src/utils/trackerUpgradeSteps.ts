export const MAX_VISIBLE_UPGRADE_STEPS = 8;

export interface VisibleUpgradeSlice<T> {
  visible: T[];
  hiddenCount: number;
}

export function getVisibleUpgradeSlice<T>(
  levels: readonly T[],
  maxVisible: number = MAX_VISIBLE_UPGRADE_STEPS,
): VisibleUpgradeSlice<T> {
  const safeMax = Math.max(0, Math.floor(maxVisible));
  const visible = levels.slice(0, safeMax);
  const hiddenCount = Math.max(0, levels.length - visible.length);
  return { visible, hiddenCount };
}
