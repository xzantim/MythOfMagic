import { describe, expect, it } from 'vitest';
import { formatAmount } from './amount.pipe';

describe('formatAmount', () => {
  it.each([
    [0.0147, '0.015'],
    [207.55, '207.6'],
    [12_345, '12,345'],
    [1_239_999, '1.23M'],
    [6_400_000_000, '6.40B'],
  ])('should show %d as %s', (value, text) => {
    expect(formatAmount(value)).toBe(text);
  });

  it('should leave out the zeros of a number that stands still', () => {
    expect(formatAmount(540_000_000, 'round')).toBe('540M');
    expect(formatAmount(6_400_000_000, 'round')).toBe('6.4B');
    expect(formatAmount(12_345, 'round')).toBe('12,345');
  });
});
