import { Pipe, PipeTransform } from '@angular/core';

const UNITS: [number, string][] = [
  [1e30, 'No'],
  [1e27, 'Oc'],
  [1e24, 'Sp'],
  [1e21, 'Sx'],
  [1e18, 'Qi'],
  [1e15, 'Qa'],
  [1e12, 'T'],
  [1e9, 'B'],
  [1e6, 'M'],
];

/**
 * Shortens big numbers: 12,345 stays as it is, and 1,234,567 becomes 1.23M. A number that changes all
 * the time keeps its zeros, so that it doesn't jump about. For one that stands still, `round` leaves
 * them out: 540M, not 540.00M.
 */
export function formatAmount(value: number, style?: 'round'): string {
  for (const [size, letter] of UNITS) {
    // Round down, so the player never seems to have more than they do.
    if (value < size) continue;
    const short = Math.floor((value / size) * 100) / 100;
    return (style === 'round' ? String(short) : short.toFixed(2)) + letter;
  }
  // Small numbers need decimals, because a building can make 0.015 a second.
  const maximumFractionDigits = value >= 1_000 ? 0 : value >= 10 ? 1 : value >= 1 ? 2 : 3;
  return FORMATS[maximumFractionDigits].format(value);
}

/** One for each number of decimals. Making one is slow, so toLocaleString() each time would be too. */
const FORMATS = [0, 1, 2, 3].map(
  (maximumFractionDigits) => new Intl.NumberFormat('en', { maximumFractionDigits }),
);

/** A pipe formats a value inside a template: {{ 1234567 | amount }} shows 1.23M. */
@Pipe({ name: 'amount' })
export class AmountPipe implements PipeTransform {
  transform(value: number, style?: 'round'): string {
    return formatAmount(value, style);
  }
}
