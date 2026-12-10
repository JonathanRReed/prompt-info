import { chromium } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const projectRoot = path.resolve(import.meta.dirname, '..');
const outputPath = path.join(
  projectRoot,
  'public',
  'prompt_info_assets',
  'prompt-info-social-card-1200x630.png',
);
const font = async (file) =>
  `data:font/woff2;base64,${Buffer.from(await Bun.file(path.join(projectRoot, 'public', 'fonts', file)).arrayBuffer()).toString('base64')}`;
const serif = await font('newsreader/PromptInfoSerifLatin-Display.woff2');
const serifItalic = await font('newsreader/PromptInfoSerifLatin-DisplayItalic.woff2');
const sans = await font('nebula-sans/PromptInfoSansLatin-Medium.woff2');
const mono = await font('jetbrains-mono/JetBrainsMono-Variable.woff2');

await mkdir(path.dirname(outputPath), { recursive: true });

const browser = await chromium.launch({ headless: true });

try {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 },
    deviceScaleFactor: 1,
  });

  await page.setContent(`
    <!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <style>
          @font-face { font-family: Serif; src: url(${serif}) format('woff2'); }
          @font-face { font-family: Serif; font-style: italic; src: url(${serifItalic}) format('woff2'); }
          @font-face { font-family: Sans; src: url(${sans}) format('woff2'); font-weight: 500; }
          @font-face { font-family: Mono; src: url(${mono}) format('woff2'); font-weight: 100 800; }
          * { box-sizing: border-box; margin: 0; }
          html, body { width: 1200px; height: 630px; overflow: hidden; }
          body {
            position: relative;
            display: grid;
            grid-template-columns: 1fr 360px;
            gap: 64px;
            align-items: center;
            padding: 64px 80px;
            background: radial-gradient(60rem 30rem at 85% -10%, rgba(207, 58, 38, 0.18), transparent 70%), #1a1917;
            color: #f4f1ea;
            font-family: Sans, sans-serif;
          }
          .mark { display: flex; align-items: center; gap: 14px; font-size: 26px; font-weight: 500; }
          .mark svg { width: 34px; height: 34px; }
          h1 { margin-top: 44px; font: 400 92px/0.98 Serif, serif; letter-spacing: -0.025em; }
          h1 em { color: #ff8069; }
          p { margin-top: 28px; color: #cbc7bc; font-size: 26px; line-height: 1.4; }
          .meta { position: absolute; left: 80px; bottom: 48px; display: flex; gap: 26px; color: #a29e94; font: 500 18px Sans, sans-serif; }
          .meta span::before { content: ''; display: inline-block; width: 7px; height: 7px; margin-right: 10px; border-radius: 50%; background: #cf3a26; vertical-align: 3px; }
          .printer { position: relative; }
          .slot { height: 26px; margin: 0 -10px; border-radius: 10px 10px 6px 6px; background: #12110f; border: 1px solid #2c2a26; }
          .ticket {
            position: relative;
            padding: 24px 24px 22px;
            background: #fbf8ef;
            color: #1f1e1b;
            font-family: Mono, monospace;
            transform: rotate(2.5deg);
            transform-origin: top center;
            box-shadow: 0 30px 60px -20px rgba(0, 0, 0, 0.7);
          }
          .ticket::after {
            content: ''; position: absolute; left: 0; right: 0; bottom: -10px; height: 10px;
            background: linear-gradient(135deg, #fbf8ef 33%, transparent 33%) 0 0 / 14px 10px repeat-x, linear-gradient(225deg, #fbf8ef 33%, transparent 33%) 0 0 / 14px 10px repeat-x;
          }
          .row { display: flex; justify-content: space-between; font-size: 15px; }
          .brand { padding-bottom: 14px; border-bottom: 1.5px dashed #a39d8f; font: 400 24px Serif, serif; }
          .brand small { font: 400 13px Mono, monospace; color: #5a574f; align-self: center; }
          .label { margin-top: 16px; color: #5a574f; font-size: 13px; }
          .total { margin: 6px 0 14px; font-size: 34px; font-weight: 700; letter-spacing: -0.05em; }
          .bar { display: flex; height: 13px; margin-bottom: 14px; border: 1.5px solid #1f1e1b; border-radius: 3px; overflow: hidden; }
          .bar i:nth-child(1) { flex: 3; background: #1f1e1b; }
          .bar i:nth-child(2) { flex: 3; background: repeating-linear-gradient(135deg, #1f1e1b 0 1.5px, transparent 1.5px 4px); border-left: 1px solid #fbf8ef; }
          .bar i:nth-child(3) { flex: 4; background: radial-gradient(#1f1e1b 1px, transparent 1.2px) 0 0 / 4px 4px; border-left: 1px solid #fbf8ef; }
          .lines { display: grid; gap: 8px; padding-bottom: 14px; border-bottom: 1.5px dashed #a39d8f; }
          .barcode { width: 170px; height: 24px; margin: 16px auto 0; background: repeating-linear-gradient(90deg, #1f1e1b 0 2px, transparent 2px 4px, #1f1e1b 4px 5px, transparent 5px 8px, #1f1e1b 8px 12px, transparent 12px 14px, #1f1e1b 14px 15px, transparent 15px 19px); }
        </style>
      </head>
      <body>
        <main>
          <div class="mark">
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <rect x="3" y="3" width="4" height="4" fill="#cbc7bc"/><rect x="8" y="3" width="4" height="4" fill="#cbc7bc"/>
              <rect x="3" y="8" width="4" height="4" fill="#cbc7bc"/><rect x="8" y="8" width="4" height="4" fill="#cbc7bc"/>
              <rect x="3" y="13" width="4" height="4" fill="#cbc7bc"/><rect x="3" y="18" width="4" height="3" fill="#cbc7bc"/>
              <rect x="14" y="8" width="4" height="13" fill="#cf3a26"/><circle cx="16" cy="4.5" r="2.2" fill="#cf3a26"/>
            </svg>
            Prompt Info
          </div>
          <h1>What will your<br />AI task <em>cost</em>?</h1>
          <p>Price a chat, an agent run, or a monthly workload across current models.</p>
        </main>
        <div class="printer">
          <div class="slot"></div>
          <div class="ticket">
            <div class="row brand"><span>Prompt Info</span><small>Cost receipt</small></div>
            <div class="label">Estimated range per task</div>
            <div class="total">$0.21 – $0.68</div>
            <div class="bar"><i></i><i></i><i></i></div>
            <div class="lines">
              <div class="row"><span>Input &amp; cache</span><b>$0.12</b></div>
              <div class="row"><span>Visible answer</span><b>$0.11</b></div>
              <div class="row"><span>Thinking</span><b>$0.17</b></div>
            </div>
            <div class="barcode"></div>
          </div>
        </div>
        <div class="meta"><span>Free, no account</span><span>Prompt stays in your browser</span><span>prompt-info.helloworldfirm.com</span></div>
      </body>
    </html>
  `);
  await page.evaluate(() => document.fonts.ready);

  await page.screenshot({ path: outputPath });
  console.log(`Generated ${outputPath}`);
} finally {
  await browser.close();
}
