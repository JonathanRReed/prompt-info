import { describe, expect, test } from 'bun:test';
import {
  buildLinePoints,
  formatUsd,
} from './chartFormat';

describe('chart formatting', () => {
  test('formats zero, tiny, regular, and large dollar values without hiding precision', () => {
    expect(formatUsd(0)).toBe('$0.00');
    expect(formatUsd(0.0000012)).toBe('$0.000001');
    expect(formatUsd(0.12345)).toBe('$0.1235');
    expect(formatUsd(12_345.67)).toBe('$12,345.67');
    expect(formatUsd(null)).toBe('Unavailable');
  });
});

describe('chart geometry', () => {
  test('builds finite line coordinates for one point and a flat series', () => {
    expect(buildLinePoints([{ x: 1, y: 4 }], 100, 40, 4)).toEqual([{ x: 4, y: 20, sourceX: 1, sourceY: 4 }]);
    expect(buildLinePoints([{ x: 1, y: 4 }, { x: 2, y: 4 }], 100, 40, 4)).toEqual([
      { x: 4, y: 20, sourceX: 1, sourceY: 4 },
      { x: 96, y: 20, sourceX: 2, sourceY: 4 },
    ]);
  });
});
