import { expect, test } from 'bun:test';
import { TASK_PRESETS } from './taskPresets';
import { estimateAgentRun } from './agentPlanner';
const fable = {
  pricing: {
    input: 0.01,
    output: 0.05,
    inputCacheRead: 0.00025,
    inputCacheWrite: 0.0125,
  },
  co2eFactor: 0,
  contextWindowTokens: 1000000,
  maxOutputTokens: 128000,
  supportsReasoning: true,
};
test('ordinary choices cover a single answer through a large project without manual numeric edits', () => {
  const costs = TASK_PRESETS.map((p) => estimateAgentRun(p.plan, fable));
  expect(costs.every((c) => c.feasible && c.totalCost !== null)).toBe(true);
});
