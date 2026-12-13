import { expect, test } from '@playwright/test';

const FALLBACK_CATALOG = {
  schemaVersion: 1,
  data: {
    'OpenAI: GPT-5.6 Sol': {
      pricing: { input: 0.004, output: 0.02 },
      co2eFactor: 0.0002,
      maxOutputTokens: 128000,
      contextWindowTokens: 1050000,
    },
    'Anthropic: Claude Sonnet 5': {
      pricing: { input: 0.003, output: 0.015 },
      co2eFactor: 0.0002,
      maxOutputTokens: 128000,
      contextWindowTokens: 1000000,
    },
  },
  source: 'bundled-static',
  sourceUrl: 'https://prompt-info.helloworldfirm.com/data/llm-data.json',
  retrievedAt: '2026-09-01T18:00:00.000Z',
  freshness: 'static',
  isFallback: true,
  fallbackReason: 'OpenRouter pricing was unavailable. Using the bundled dated catalog.',
};

test('labels a usable static fallback before showing calculated comparisons', async ({ page }) => {
  await page.route(/\/api\/pricing\/?(?:\?.*)?$/, route => route.fulfill({
    status: 200,
    contentType: 'application/json',
    body: JSON.stringify(FALLBACK_CATALOG),
  }));

  await page.goto('/');

  await page.getByText('Prices, sources and calculation details', { exact: true }).click();
  const sourceStatus = page.locator('.source-status');
  await expect(sourceStatus.getByText('Bundled dated catalog', { exact: true })).toBeVisible();
  await expect(sourceStatus).toContainText('OpenRouter pricing was unavailable');
  await expect(page.getByTestId('agent-run-total')).not.toHaveText('Unavailable');
});

test('shows a recoverable error when neither API nor bundled data is usable', async ({ page }) => {
  await page.route(/\/api\/pricing\/?(?:\?.*)?$/, route => route.fulfill({ status: 503, body: 'unavailable' }));
  await page.route(/\/data\/llm-data\.json(?:\?.*)?$/, route => route.fulfill({ status: 503, body: 'unavailable' }));

  await page.goto('/');

  await page.getByText('Prices, sources and calculation details', { exact: true }).click();
  await expect(page.locator('.source-status[role="alert"]')).toContainText('Pricing source: unavailable');
  await expect(page.getByRole('button', { name: 'Retry' })).toBeVisible();
  await expect(page.getByTestId('agent-run-total')).toHaveText('Unavailable');
});

test('keeps pasted prompt text out of every network request', async ({ page }) => {
  const sentinel = 'PRIVATE_PROMPT_SENTINEL_9c2f5b';
  const requests: Array<{ url: string; postData: string | null }> = [];
  page.on('request', request => requests.push({ url: request.url(), postData: request.postData() }));

  await page.goto('/');
  // Paste once the price catalog has loaded, as a person would. Under
  // `wrangler pages dev` the pricing function and the tokenizer's 2 MB
  // encoding share one local process, so overlapping them only measures
  // the dev server.
  await expect(page.getByRole('combobox', { name: 'Model to price' })).toBeVisible();
  await page.getByRole('button', { name: 'Paste your prompt', exact: true }).click();
  await page.getByLabel('Task prompt', { exact: true }).fill(sentinel);
  await expect(page.getByText(/tokens using o200k_base/)).toBeVisible();

  expect(requests.some(request => /openrouter|artificialanalysis|supabase/i.test(request.url))).toBe(false);
  expect(requests.some(request => request.url.includes(sentinel))).toBe(false);
  expect(requests.some(request => request.postData?.includes(sentinel))).toBe(false);
});

test('rapid prompt edits reuse the tokenizer and only show the latest count', async ({ page }) => {
  let workers = 0;
  page.on('worker', () => workers++);
  await page.goto('/');
  await page.getByRole('button', { name: 'Paste your prompt', exact: true }).click();
  const prompt = page.getByLabel('Task prompt', { exact: true });
  await prompt.fill('hello world');
  await expect(page.getByText(/^2 tokens using o200k_base/)).toBeVisible();
  await prompt.fill('A much longer prompt. '.repeat(1000));
  await prompt.fill('hello');
  await expect(page.getByText(/^1 token using o200k_base/)).toBeVisible();
  expect(workers).toBe(1);
});

test('supports keyboard access to the model browser and evidence disclosures', async ({ page }) => {
  await page.goto('/');

  const modelInput = page.getByRole('combobox', { name: 'Model to price', exact: true });
  await modelInput.focus();
  await modelInput.press('ArrowDown');
  await expect(page.getByRole('listbox')).toBeVisible();
  await modelInput.press('Escape');
  await expect(page.getByRole('listbox')).toBeHidden();

  const disclosure = page.getByText('Prices, sources and calculation details', { exact: true });
  await disclosure.focus();
  await disclosure.press('Enter');
  await page.getByText('See every request and its input', { exact: true }).click();
  await expect(page.getByRole('table')).toBeVisible();
});

for (const viewport of [
  { width: 375, height: 812 },
  { width: 768, height: 1024 },
  { width: 1024, height: 768 },
  { width: 1440, height: 900 },
]) {
  test(`has no horizontal overflow at ${viewport.width}x${viewport.height}`, async ({ page }) => {
    await page.setViewportSize(viewport);
    await page.goto('/');

    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  });
}
