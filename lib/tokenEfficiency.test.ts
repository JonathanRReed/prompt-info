import { describe, expect, test } from 'bun:test';
import { breakEvenOutputRate, costPerTask, EFFICIENCY_PRESETS, scaleOutputTokensByEfficiency } from './tokenEfficiency';

describe('costPerTask', () => {
  test('prices input and output tokens at per-million rates', () => {
    const cost = costPerTask({
      inputTokensPerTask: 5000,
      outputTokensPerTask: 15000,
      inputPerMillion: 4,
      outputPerMillion: 20,
    });
    expect(cost).toBeCloseTo(0.02 + 0.3, 10);
  });

  test('zero tokens cost zero, invalid inputs return null', () => {
    expect(costPerTask({ inputTokensPerTask: 0, outputTokensPerTask: 0, inputPerMillion: 4, outputPerMillion: 20 })).toBe(0);
    expect(costPerTask({ inputTokensPerTask: NaN, outputTokensPerTask: 1, inputPerMillion: 4, outputPerMillion: 20 })).toBeNull();
    expect(costPerTask({ inputTokensPerTask: 1, outputTokensPerTask: -5, inputPerMillion: 4, outputPerMillion: 20 })).toBeNull();
  });

});

describe('breakEvenOutputRate', () => {
  test('a model emitting 2x the tokens must charge under half the rate to break even', () => {
    const rate = breakEvenOutputRate(
      { inputTokensPerTask: 0, outputTokensPerTask: 10000, inputPerMillion: 0, outputPerMillion: 20 },
      { inputTokensPerTask: 0, outputTokensPerTask: 20000, inputPerMillion: 0 }
    );
    expect(rate).toBeCloseTo(10, 10);
  });

  test('returns null when the verbose model has no output tokens', () => {
    const rate = breakEvenOutputRate(
      { inputTokensPerTask: 100, outputTokensPerTask: 100, inputPerMillion: 1, outputPerMillion: 1 },
      { inputTokensPerTask: 100, outputTokensPerTask: 0, inputPerMillion: 1 }
    );
    expect(rate).toBeNull();
  });
});

describe('scaleOutputTokensByEfficiency', () => {
  test('translates one measured task into another model using relative verbosity', () => {
    expect(scaleOutputTokensByEfficiency({
      measuredOutputTokens: 12_000,
      referenceOutputTokens: 15_000,
      comparisonOutputTokens: 30_000,
    })).toBe(24_000);
  });

  test('returns the measured value when the reference assumption is unusable', () => {
    expect(scaleOutputTokensByEfficiency({
      measuredOutputTokens: 12_000,
      referenceOutputTokens: 0,
      comparisonOutputTokens: 30_000,
    })).toBe(12_000);
  });
});

describe('EFFICIENCY_PRESETS', () => {
  test('every preset carries positive prices, token counts, and sourced index data', () => {
    expect(EFFICIENCY_PRESETS.length).toBeGreaterThanOrEqual(3);
    for (const preset of EFFICIENCY_PRESETS) {
      expect(preset.inputPerMillion).toBeGreaterThan(0);
      expect(preset.outputPerMillion).toBeGreaterThan(preset.inputPerMillion);
      expect(preset.outputTokensPerTask).toBeGreaterThan(0);
      expect(preset.indexOutputTokensMillions).toBeGreaterThan(0);
      expect(preset.indexEvalCost).toBeGreaterThan(0);
      expect(preset.pricingNote.length).toBeGreaterThan(0);
    }
  });
});
