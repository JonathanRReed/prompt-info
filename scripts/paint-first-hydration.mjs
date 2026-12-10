// Runs after `next build`. Next's static export starts every page chunk with
// an async <script>, which runs as soon as it arrives, often before the
// browser has painted the server HTML. On a phone that puts the whole
// hydration task (hundreds of milliseconds) in front of the first paint, and
// the chunks (about 160 kB) share the connection with the stylesheet and
// fonts the first paint needs. The prerendered heading and intro wait on
// JavaScript they don't use.
//
// This starts the same chunks just after the first frame instead, so the
// server HTML paints first and hydration follows straight after. The chunks
// are not preloaded: a preload would compete for bandwidth with the paint.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const CHUNK_SCRIPT = /<script src="(\/_next\/static\/chunks\/[^"]+\.js)"((?:\s+id="[^"]*")?)\s+async=""><\/script>/g;
export const LOADER_MARKER = 'data-paint-first';

// Starts the chunks once the browser reports the first contentful paint, so
// the server HTML is on screen first. Hidden or prerendering documents don't
// paint, so they start at once. Browsers without paint timing wait one frame
// instead, and the timeout is a backstop for a page that never reports one.
function loaderSource(chunks) {
  return `(function(){var s=${JSON.stringify(chunks)},d=0;function l(){if(d)return;d=1;for(var i=0;i<s.length;i++){var e=document.createElement("script");e.src=s[i][0];if(s[i][1])e.id=s[i][1];e.async=true;document.body.appendChild(e)}}function a(){setTimeout(l,0)}if(document.visibilityState!=="visible"||document.prerendering)return l();document.addEventListener("visibilitychange",l,{once:true});setTimeout(l,10000);var P=window.PerformanceObserver;if(!P||!P.supportedEntryTypes||P.supportedEntryTypes.indexOf("paint")<0)return requestAnimationFrame(a);if(performance.getEntriesByName("first-contentful-paint").length)return a();var o=new P(function(t){if(t.getEntriesByName("first-contentful-paint").length){o.disconnect();a()}});o.observe({type:"paint",buffered:true})})()`;
}

export function deferHydration(html) {
  if (html.includes(LOADER_MARKER)) return html;
  const chunks = [];
  let rewritten = html.replace(CHUNK_SCRIPT, (_, src, idAttr) => {
    const id = idAttr.match(/id="([^"]*)"/)?.[1];
    chunks.push(id ? [src, id] : [src]);
    return '';
  });
  if (chunks.length === 0) return html;
  for (const [src] of chunks) {
    rewritten = rewritten.replaceAll(`<link rel="preload" as="script" fetchPriority="low" href="${src}"/>`, '');
  }
  if (!rewritten.includes('</body>')) throw new Error('paint-first-hydration: page is missing </body>');
  const index = rewritten.lastIndexOf('</body>');
  return `${rewritten.slice(0, index)}<script ${LOADER_MARKER}="">${loaderSource(chunks)}</script>${rewritten.slice(index)}`;
}

function htmlFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) return entry.name === '_next' ? [] : htmlFiles(path);
    return entry.name.endsWith('.html') ? [path] : [];
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const outDir = process.argv[2] ?? 'out';
  let deferred = 0;
  for (const file of htmlFiles(outDir)) {
    const html = readFileSync(file, 'utf8');
    const next = deferHydration(html);
    if (next !== html) writeFileSync(file, next);
    if (next.includes(LOADER_MARKER)) deferred += 1;
  }
  if (deferred === 0) throw new Error(`paint-first-hydration: no Next chunk scripts found in ${outDir}`);
  console.log(`paint-first-hydration: ${deferred} pages paint before hydrating`);
}
