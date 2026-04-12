/**
 * Format large numbers into human-readable shorthand.
 * - >= 1,000,000 → "1.25M"
 * - >= 1,000     → "944.4K"
 * - else         → "123.45"
 */
export function formatNumber(value: number): string {
  const abs = Math.abs(value);
  if (abs >= 1_000_000) {
    return (value / 1_000_000).toFixed(2) + "M";
  }
  if (abs >= 1_000) {
    return (value / 1_000).toFixed(1) + "K";
  }
  return value.toFixed(2);
}
