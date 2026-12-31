export function formatCompactAxis(cents: number): string {
  const value = cents / 100;
  const abs = Math.abs(value);
  const sign = value < 0 ? '−' : '';
  if (abs >= 1_000_000) return `${sign}${(abs / 1_000_000).toFixed(1)}M`;
  if (abs >= 1_000) {
    const k = abs / 1_000;
    return `${sign}${k >= 10 ? k.toFixed(0) : k.toFixed(1)}k`;
  }
  return `${sign}${abs.toFixed(0)}`;
}
