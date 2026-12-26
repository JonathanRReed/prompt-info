import { expect, test } from '@playwright/test';

async function navigate(page: import('@playwright/test').Page, name: string) {
  if (await page.getByRole('button', { name: 'Open navigation menu' }).isVisible()) {
    await page.getByRole('button', { name: 'Open navigation menu' }).click();
    await page.getByRole('dialog').getByRole('link', { name: new RegExp(name, 'i') }).click();
  } else await page.getByRole('navigation', { name: 'Main navigation', exact: true }).getByRole('link', { name: new RegExp(name, 'i') }).click();
}

test('the primary calculator and result fit in the first desktop viewport', async ({ page }) => {
  for (const viewport of [{width:1440,height:900},{width:1024,height:768}]) {
    await page.setViewportSize(viewport); await page.goto('/');
    const result = await page.getByTestId('agent-run-total').boundingBox();
    expect(result!.y).toBeLessThan(viewport.height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
});

test('copied assumptions exclude the private prompt', async ({page,context}) => {
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  await page.goto('/');
  await page.getByRole('button',{name:'Paste your prompt',exact:true}).click();
  await page.getByLabel('Task prompt',{exact:true}).fill('PRIVATE_SCENARIO_PROMPT');
  await expect(page.getByText(/tokens using o200k_base/)).toBeVisible();
  await page.getByText('Prices, sources and calculation details',{exact:true}).click();
  await page.getByRole('button',{name:'Copy plan assumptions',exact:true}).click();
  const text=await page.evaluate(()=>navigator.clipboard.readText());
  expect(text).not.toContain('PRIVATE_SCENARIO_PROMPT');
  expect(JSON.parse(text).assumptions.taskTokens).toBeGreaterThan(0);
});

test('format exploration preserves the planner without overwriting its prompt', async ({page}) => {
  await page.goto('/');
  await page.getByRole('button',{name:'Paste your prompt',exact:true}).click();
  const prompt='Compare the two migration plans and return a risk table.';
  await page.getByLabel('Task prompt',{exact:true}).fill(prompt);
  await expect(page.getByText(/tokens using o200k_base/)).toBeVisible();
  await navigate(page,'Formats|Format comparison');
  await expect(page.getByLabel('Source prompt')).toHaveValue(prompt);
  await expect(page.getByText('Planner scenario loaded')).toBeVisible();
  await page.getByLabel('Source prompt').fill('An independent format experiment');
  await navigate(page,'Calculator');
  await expect(page.getByLabel('Task prompt',{exact:true})).toHaveValue(prompt);
});

test('output tradeoffs teaches rates times usage with editable values', async ({page}) => {
  await page.route(/\/api\/pricing\/?(?:\?.*)?$/,route=>route.fulfill({status:503,body:'offline'}));
  await page.route('**/data/llm-data.json',route=>route.fulfill({status:503,body:'offline'}));
  await page.goto('/token-efficiency/');
  await expect(page.getByRole('heading',{level:1,name:'Output length changes the bill.'})).toBeVisible();
  await expect(page.getByLabel('Tasks in workload')).toHaveValue('1');
  const card=page.locator('#efficiency-lab article').first();
  await expect(page.getByRole('alert').filter({hasText:'Enter rates manually'})).toBeVisible();
  await card.getByLabel('Input $ / M tokens').fill('2');
  await card.getByLabel('Output $ / M tokens').fill('10');
  await expect(card.locator('output').first()).toHaveText('$0.0150');
  await card.getByLabel('Your output tokens / task').fill('1000');
  await expect(card.locator('output').first()).toHaveText('$0.0200');
  await card.getByLabel('Output $ / M tokens').fill('20');
  await expect(card.locator('output').first()).toHaveText('$0.0300');
});

test('theme selection persists across reloads', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await page.getByRole('button', { name: 'Toggle light and dark theme' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');

  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  expect(await page.evaluate(() => localStorage.getItem('theme'))).toBe('light');
});

test('benchmark function returns an attributed Artificial Analysis catalog', async ({ request }) => {
  const response = await request.get('/api/benchmarks');

  expect(response.status()).toBe(200);
  expect(response.headers()['cache-control']).toContain('max-age=900');
  const body = await response.json();
  expect(body.attribution.url).toBe('https://artificialanalysis.ai/');
  expect(body.data.length).toBeGreaterThanOrEqual(3);
});

test('unknown routes return a noindex 404 with recovery navigation', async ({ page }) => {
  const response = await page.goto('/definitely-not-a-real-route');

  expect(response?.status()).toBe(404);
  const robotsMeta = page.locator('meta[name="robots"]');
  await expect(robotsMeta).toHaveCount(1);
  await expect(robotsMeta).toHaveAttribute('content', /noindex/);
  await expect(page.getByRole('heading', { level: 1, name: 'That page is not here.' })).toBeVisible();
  await expect(page.getByRole('link', { name: /Cost calculator/ }).last()).toBeVisible();
});

test('navigation stays opaque and visible while scrolling every interactive page',async({page})=>{
  for(const route of ['/','/format-comparison/','/token-efficiency/']){
    await page.goto(route);
    await page.getByRole('navigation',{name:'Site',exact:true}).scrollIntoViewIfNeeded();
    const header=page.locator('.eco-header');
    const bounds=await header.boundingBox();
    expect(bounds!.y).toBe(0);
    const color=await header.evaluate(node=>getComputedStyle(node).backgroundColor);
    expect(color).not.toMatch(/rgba\([^)]*,\s*0\./);
  }
});

test('secondary pages remain readable in both themes and viewport sizes',async({page},info)=>{
  test.setTimeout(90000);
  for(const route of ['/format-comparison/','/token-efficiency/','/about/','/contact/','/privacy/']){
    await page.goto(route);
    if(route==='/format-comparison/')await expect(page.locator('.format-bar-row')).toHaveCount(7);
    if(route==='/token-efficiency/')await expect(page.getByRole('combobox',{name:'Comparison model 1',exact:true})).toBeVisible();
    for(const theme of ['dark','light']){
      const current=await page.locator('html').getAttribute('data-theme');
      if(current!==theme)await page.getByRole('button',{name:'Toggle light and dark theme'}).click();
      expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1)).toBe(true);
      await page.screenshot({animations:'disabled',path:`test-results/page-${info.project.name}-${route.replaceAll('/','')}-${theme}.png`,fullPage:true});
    }
  }
});

test('an earlier CSV copy timer leaves a later failure visible', async ({ page }) => {
  await page.goto('/format-comparison/');
  await expect(page.getByLabel('Source prompt')).toBeEnabled();
  await page.evaluate(() => {
    let attempts = 0;
    Object.defineProperty(navigator, 'clipboard', {
      value: { async writeText() { if (++attempts === 2) throw new Error('Copy refused'); } },
    });
  });
  await page.clock.install();
  await page.clock.pauseAt(new Date(Date.now() + 1000));
  const copy = page.getByRole('button', { name: /CSV snippet/ });
  await copy.click();
  await expect(copy).toHaveText('Copied');
  await copy.click();
  await expect(copy).toHaveText('Copy failed');
  await page.clock.runFor(1501);
  await expect(copy).toHaveText('Copy failed');
});
