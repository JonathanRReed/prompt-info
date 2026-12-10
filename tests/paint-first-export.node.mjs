import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { deferHydration, LOADER_MARKER } from '../scripts/paint-first-hydration.mjs';

const routes = ['', 'about/', 'contact/', 'privacy/', 'format-comparison/', 'token-efficiency/', 'agent-planner/'];

for (const route of routes) {
  test(`/${route} paints its server HTML before the Next chunks run`, () => {
    const html = readFileSync(new URL(`../out/${route}index.html`, import.meta.url), 'utf8');
    // No chunk starts from the parser, where it could run before first paint.
    assert.doesNotMatch(html, /<script src="\/_next\/static\/chunks\/[^"]+" (?:id="[^"]*" )?async=""/);
    const loader = html.match(new RegExp(`<script ${LOADER_MARKER}="">([\\s\\S]*?)</script>`));
    assert.ok(loader, 'the after-paint loader is in the page');
    const chunks = JSON.parse(loader[1].match(/var s=(\[.*?\]\]),d=0/)[1]);
    assert.ok(chunks.some(([src]) => /\/chunks\/webpack-[^/]+\.js$/.test(src)), 'the webpack runtime is loaded');
    assert.ok(chunks.some(([src]) => /\/chunks\/main-app-[^/]+\.js$/.test(src)), 'the app entry is loaded');
    // A script preload would compete with the stylesheet and fonts.
    assert.doesNotMatch(html, /<link rel="preload" as="script"[^>]*href="\/_next\/static\/chunks\//);
    // The legacy-browser bundle stays a plain nomodule script.
    assert.match(html, /<script src="\/_next\/static\/chunks\/polyfills-[^"]+" noModule=""><\/script>/);
  });
}

test('deferHydration keeps script ids and is idempotent', () => {
  const page = '<html><head><link rel="preload" as="script" fetchPriority="low" href="/_next/static/chunks/a.js"/><script src="/_next/static/chunks/a.js" async=""></script></head><body><p>Hi</p><script src="/_next/static/chunks/webpack-1.js" id="_R_" async=""></script></body></html>';
  const once = deferHydration(page);
  assert.ok(once.includes('[["/_next/static/chunks/a.js"],["/_next/static/chunks/webpack-1.js","_R_"]]'));
  assert.ok(!once.includes('rel="preload"'));
  assert.ok(once.indexOf('<p>Hi</p>') < once.indexOf(LOADER_MARKER));
  assert.equal(deferHydration(once), once);
});
