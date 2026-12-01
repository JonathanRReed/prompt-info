import { describe, expect, test } from 'bun:test';
import { chooseDefaultModel, chooseDefaultModels } from './modelSelection';
import type { PricingMap } from './pricingParser';

describe('chooseDefaultModel', () => {
  test('prefers a current flagship model over arbitrary API ordering', () => {
    expect(chooseDefaultModel([
      'Anthropic: Claude Fable 5',
      'OpenAI: GPT-5.6 Sol (max)',
      'Tencent: Hy4 preview',
    ])).toBe('OpenAI: GPT-5.6 Sol (max)');
  });

  test('falls back to the first available model when no preferred family is present', () => {
    expect(chooseDefaultModel(['Provider: Model A', 'Provider: Model B'])).toBe('Provider: Model A');
  });
});

describe('chooseDefaultModels', () => {
  const pricing: PricingMap = {
    'OpenAI: GPT-5.6 Sol': { pricing: { input: 0.004, output: 0.02 }, co2eFactor: 0.0002 },
    'Anthropic: Claude Sonnet 5': { pricing: { input: 0.003, output: 0.015 }, co2eFactor: 0.0002 },
    'Google: Gemini 3.7 Flash': { pricing: { input: 0.00075, output: 0.00375 }, co2eFactor: 0.0002 },
  };

  test('selects credible usable models from different provider families', () => {
    expect(chooseDefaultModels([
      'Niche Labs: Preview Alias',
      'Google: Gemini 3.7 Flash',
      'Anthropic: Claude Sonnet 5',
      'OpenAI: GPT-5.6 Sol',
    ], pricing, 3)).toEqual([
      'OpenAI: GPT-5.6 Sol',
      'Anthropic: Claude Sonnet 5',
      'Google: Gemini 3.7 Flash',
    ]);
  });

  test('excludes rows without positive input and output rates', () => {
    expect(chooseDefaultModels([
      'Niche Labs: Preview Alias',
      'OpenAI: GPT-5.6 Sol',
    ], pricing, 2)).toEqual(['OpenAI: GPT-5.6 Sol']);
  });

  test('can build a broader provider-diverse browse cohort', () => {
    const broadPricing: PricingMap = Object.fromEntries([
      'OpenAI: GPT-5.6 Sol',
      'Anthropic: Claude Sonnet 5',
      'Google: Gemini 3.7 Flash',
      'Moonshot: Kimi K2.5',
      'xAI: Grok 4.6',
      'DeepSeek: DeepSeek V4',
    ].map(model => [model, { pricing: { input: 0.001, output: 0.002 }, co2eFactor: 0.0002 }]));

    expect(chooseDefaultModels(Object.keys(broadPricing), broadPricing, 6)).toHaveLength(6);
  });
});

import { findRequestedModel } from './modelSelection';

test('findRequestedModel resolves an OpenRouter slug or a normalized name', () => {
  const pricing = {
    'OpenAI: GPT-5': { pricing: { input: 1, output: 2 }, co2eFactor: 0, openRouterId: 'openai/gpt-5' },
    'Anthropic: Claude Sonnet 5': { pricing: { input: 1, output: 2 }, co2eFactor: 0 },
  };
  expect(findRequestedModel('openai/gpt-5', pricing)).toBe('OpenAI: GPT-5');
  expect(findRequestedModel('anthropic/claude-sonnet-5', pricing)).toBe('Anthropic: Claude Sonnet 5');
  expect(findRequestedModel('nobody/nothing', pricing)).toBeNull();
  expect(findRequestedModel(null, pricing)).toBeNull();
});

test('defaults move to newer base families without accidentally choosing a Pro suffix', () => {
  const models = ['OpenAI: GPT-5.6 Sol Pro', 'OpenAI: GPT-6 Sol', 'OpenAI: GPT-6.1 Sol', 'Anthropic: Claude Sonnet 5', 'Anthropic: Claude Sonnet 5.5'];
  const prices = Object.fromEntries(models.map(model => [model, { pricing: { input: 0.001, output: 0.002 }, co2eFactor: 0 }]));
  expect(chooseDefaultModels(models, prices)).toEqual(['OpenAI: GPT-6.1 Sol', 'Anthropic: Claude Sonnet 5.5']);
  expect(chooseDefaultModel(models)).toBe('OpenAI: GPT-6.1 Sol');
});

test('natural version order handles two-digit generations and keeps provider diversity', () => {
  const models = ['OpenAI: GPT-9 Sol', 'OpenAI: GPT-10 Sol', 'Anthropic: Claude Sonnet 9', 'Anthropic: Claude Sonnet 10', 'Google: Gemini 10 Flash'];
  const prices = Object.fromEntries(models.map(model => [model, { pricing: { input: 0.001, output: 0.002 }, co2eFactor: 0 }]));
  expect(chooseDefaultModels(models, prices, 3)).toEqual(['OpenAI: GPT-10 Sol', 'Anthropic: Claude Sonnet 10', 'Google: Gemini 10 Flash']);
});

test('the Google default follows a new generation that drops the Flash name', () => {
  // The OpenRouter catalog on 2026-11-30: Gemini 4 ships as Carbon, Neon,
  // Hydrogen and Argon, so a pattern that needs "Flash" stayed on Gemini 3.8.
  const models = [
    'Google: Gemini Neon Latest', 'Google: Gemini 4 Neon', 'Google: Gemini 4 Neon (batch)', 'Google: Gemini 4 Hydrogen',
    'Google: Gemini 4 Carbon', 'Google: Gemini 4 Argon', 'Google: Gemini Omni 1.2 Flash', 'Google: Gemini 3.8 Flash',
    'Google: Gemini 3.8 Flash (batch)', 'Google: Gemini 3.5 Flash Lite', 'Google: Gemini 3.1 Pro Preview', 'Google: Gemma 4 31B',
    'OpenAI: GPT-6.2 Sol', 'Anthropic: Claude Sonnet 5.5',
  ];
  const prices = Object.fromEntries(models.map(model => [model, { pricing: { input: 0.001, output: 0.002 }, co2eFactor: 0 }]));
  expect(chooseDefaultModels(models, prices, 3)).toEqual(['OpenAI: GPT-6.2 Sol', 'Anthropic: Claude Sonnet 5.5', 'Google: Gemini 4 Neon']);
  const older = models.filter(model => !model.includes('Gemini 4 '));
  expect(chooseDefaultModels(older, prices, 3)[2]).toBe('Google: Gemini 3.8 Flash');
});

describe('default model variants', () => {
  const rate = (input: number) => ({ pricing: { input, output: input * 5 }, co2eFactor: 0.0002 });
  const pricing: PricingMap = {
    'OpenAI: GPT-6.1 Sol': rate(0.002),
    'OpenAI: GPT-6.1 Sol (batch)': rate(0.001),
    'OpenAI: GPT-6 Sol': rate(0.002),
    'Anthropic: Claude Sonnet Latest': rate(0.002),
    'Anthropic: Claude Sonnet 5.5': rate(0.002),
    'Anthropic: Claude Sonnet 5.5 (batch)': rate(0.001),
  };

  test('defaults to the standard tier, not a discounted batch variant of the same model', () => {
    expect(chooseDefaultModels(Object.keys(pricing), pricing, 2)[0]).toBe('OpenAI: GPT-6.1 Sol');
    expect(chooseDefaultModel(Object.keys(pricing))).toBe('OpenAI: GPT-6.1 Sol');
  });

  test('prefers a concrete version over a moving "Latest" alias', () => {
    expect(chooseDefaultModels(Object.keys(pricing), pricing, 2)[1]).toBe('Anthropic: Claude Sonnet 5.5');
  });

  test('still falls back to a qualified variant when it is the only priced row in a family', () => {
    const onlyBatch: PricingMap = { 'OpenAI: GPT-6.1 Sol (batch)': rate(0.001) };
    expect(chooseDefaultModels(Object.keys(onlyBatch), onlyBatch, 1)).toEqual(['OpenAI: GPT-6.1 Sol (batch)']);
  });
});
