import { describe, expect, it } from 'vitest';
import { formatAmount, formatRate } from './amount.pipe';

describe('formatAmount', () => {
  it.each([
    [0.0147, '0.015'],
    [207.55, '207.6'],
    [12_345, '12,345'],
    [1_239_999, '1.23M'],
    [6_400_000_000, '6.40B'],
    [2.5e33, '2.50Dc'],
    [2.5e40, '25.00Dd'],
  ])('should show %d as %s', (value, text) => {
    expect(formatAmount(value)).toBe(text);
  });

  it('should leave out the zeros of a number that stands still', () => {
    expect(formatAmount(540_000_000, 'round')).toBe('540M');
    expect(formatAmount(6_400_000_000, 'round')).toBe('6.4B');
    expect(formatAmount(12_345, 'round')).toBe('12,345');
  });

  it('should show three digits where there is little room', () => {
    expect(formatAmount(244_140_625_000, 'short')).toBe('244B');
    expect(formatAmount(24_190_000, 'short')).toBe('24.1M');
    expect(formatAmount(2_389_000, 'short')).toBe('2.38M');
    expect(formatAmount(48_600, 'short')).toBe('48,600');
  });

  it('should show whether something goes up or down', () => {
    expect(formatRate(2.578)).toBe('+2.58/s');
    expect(formatRate(-1_250_000)).toBe('−1.25M/s');
    expect(formatRate(-0.0001)).toBe('+0/s');
  });
});
