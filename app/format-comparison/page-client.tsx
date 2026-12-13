'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePromptScenario } from '../../components/ScenarioProvider';
import { useHydrated } from '../../components/useHydrated';
import { clampPrompt, MAX_PROMPT_CHARACTERS } from '../../lib/promptLimits';
import { toonScalar } from '../../lib/toonScalar';
import { yamlScalar } from '../../lib/yamlScalar';

const SAMPLE_PROMPT = 'Summarize the latest product launch in 3 bullet points.';

type FormatCard = {
  key: string;
  label: string;
  description: string;
  content: string;
};

type TokenizerState =
  | { status: 'loading' }
  | { status: 'ready'; source: FormatCard[]; tokenizer: FormatTokenizerKey; counts: Record<string, number> }
  | { status: 'error' };

const FORMAT_TOKENIZERS = [
  { key: 'o200k_base', label: 'o200k_base', description: 'OpenAI-style estimate; newer models may differ' },
  { key: 'cl100k_base', label: 'cl100k_base', description: 'GPT-4, GPT-3.5, and compatible estimates' },
  { key: 'p50k_base', label: 'p50k_base', description: 'Codex and older code models' },
  { key: 'p50k_edit', label: 'p50k_edit', description: 'Legacy edit models' },
  { key: 'r50k_base', label: 'r50k_base', description: 'Legacy GPT-3 models' },
] as const;

type FormatTokenizerKey = typeof FORMAT_TOKENIZERS[number]['key'];

function isFormatTokenizerKey(value: string | undefined): value is FormatTokenizerKey {
  return FORMAT_TOKENIZERS.some(tokenizer => tokenizer.key === value);
}

function formatInputCost(tokenCount: number, ratePerMillion: number) {
  const cost = tokenCount / 1_000_000 * ratePerMillion;
  return cost < 0.01 ? `$${cost.toFixed(6)}` : `$${cost.toFixed(4)}`;
}

function xmlEscape(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Compare only text that is actually placed inside model-visible content.
function buildFormats(prompt: string): FormatCard[] {
  const clean = prompt;
  const data = { prompt: clean };
  return [
    { key: 'plain', label: 'Plain text', description: 'The prompt with no wrapper', content: clean },
    { key: 'toon', label: 'TOON', description: 'One text field', content: `prompt: ${toonScalar(clean)}` },
    { key: 'json', label: 'JSON', description: 'Readable JSON text', content: JSON.stringify(data, null, 2) },
    { key: 'json-compact', label: 'JSON compact', description: 'The same JSON without indentation', content: JSON.stringify(data) },
    { key: 'yaml', label: 'YAML', description: 'One text field', content: `prompt: ${yamlScalar(clean)}` },
    { key: 'xml', label: 'XML', description: 'One text element', content: `<prompt>${xmlEscape(clean)}</prompt>` },
    { key: 'csv', label: 'CSV', description: 'One column and one record', content: `prompt\n"${clean.replace(/"/g, '""')}"` },
  ];
}

export default function FormatComparisonPageClient() {
  const { scenario } = usePromptScenario();
  const hydrated = useHydrated();
  const [prompt, setPrompt] = useState(() => scenario?.prompt || SAMPLE_PROMPT);
  const [selectedTokenizer, setSelectedTokenizer] = useState<FormatTokenizerKey>(() =>
    isFormatTokenizerKey(scenario?.tokenizer) ? scenario.tokenizer : 'o200k_base'
  );
  const [tokenizer, setTokenizer] = useState<TokenizerState>({ status: 'loading' });
  const [copyStatus, setCopyStatus] = useState<{ key: string; state: 'copied' | 'error' } | null>(null);
  const cards = useMemo(() => buildFormats(prompt), [prompt]);

  async function copyCard(key: string, content: string) {
    try {
      await navigator.clipboard.writeText(content);
      setCopyStatus({ key, state: 'copied' });
      window.setTimeout(() => setCopyStatus(current => (current?.key === key ? null : current)), 1_500);
    } catch {
      setCopyStatus({ key, state: 'error' });
    }
  }

  useEffect(() => {
    if (scenario?.prompt) setPrompt(clampPrompt(scenario.prompt));
    if (isFormatTokenizerKey(scenario?.tokenizer)) setSelectedTokenizer(scenario.tokenizer);
  }, [scenario?.prompt, scenario?.tokenizer]);

  useEffect(() => {
    let worker: Worker | undefined;
    let cancelled = false;
    setTokenizer({status:'loading'});
    const timeout=window.setTimeout(()=>{worker?.terminate();if(!cancelled)setTokenizer({status:'error'});},15000);
    try {
      worker=new Worker(new URL('../../workers/tokenizer.worker.ts',import.meta.url),{type:'module'});
      const counts:Record<string,number>={};
      worker.onmessage=event=>{
        if(cancelled)return;
        const card=cards[event.data.requestId];
        if(event.data.error || !card || !Number.isInteger(event.data.count) || event.data.count<0){window.clearTimeout(timeout);worker?.terminate();setTokenizer({status:'error'});return;}
        counts[card.key]=event.data.count;
        if(Object.keys(counts).length===cards.length){window.clearTimeout(timeout);setTokenizer({status:'ready',source:cards,tokenizer:selectedTokenizer,counts});worker?.terminate();}
      };
      worker.onerror=()=>{window.clearTimeout(timeout);worker?.terminate();if(!cancelled)setTokenizer({status:'error'});};
      cards.forEach((card,requestId)=>worker!.postMessage({requestId,tokenizer:selectedTokenizer,prompt:card.content}));
    } catch {window.clearTimeout(timeout);setTokenizer({status:'error'});}
    return ()=>{cancelled=true;window.clearTimeout(timeout);worker?.terminate();};
  },[cards,selectedTokenizer]);

  const tokenCounts=tokenizer.status==='ready' && tokenizer.source===cards && tokenizer.tokenizer===selectedTokenizer ? tokenizer.counts : null;
  const rawPromptTokens=tokenCounts?.plain ?? null;

  const minTokens = tokenCounts
    ? Math.min(...cards.map(card => tokenCounts[card.key] ?? Number.POSITIVE_INFINITY))
    : null;
  const maxTokens = tokenCounts
    ? Math.max(...cards.map(card => tokenCounts[card.key] ?? 0), 1)
    : null;

  return (
    <>
      <section className="pi-shell pi-panel">
        {scenario?.prompt && (
          <div className="pi-banner mb-5">
            <span className="text-xs font-medium text-signal-text">
              Planner scenario loaded
            </span>
            <span className="text-xs text-rose-muted">
              {scenario.model || 'Model not selected'} · {scenario.turns.toLocaleString()} {scenario.turns === 1 ? 'turn' : 'turns'}
            </span>
          </div>
        )}
        <div className="flex items-center justify-between gap-4">
          <label className="data-label" htmlFor="format-prompt">
            Source prompt
          </label>
          <span className="text-xs text-rose-muted tabular-nums">{prompt.length.toLocaleString()} / {MAX_PROMPT_CHARACTERS.toLocaleString()} chars</span>
        </div>
        <textarea
          id="format-prompt"
          disabled={!hydrated}
          value={prompt}
          onChange={e => setPrompt(clampPrompt(e.target.value))}
          maxLength={MAX_PROMPT_CHARACTERS}
          placeholder={SAMPLE_PROMPT}
          className="pi-textarea mt-3"
        />
        <div className="pi-split mt-4 grid md:grid-cols-[minmax(0,1fr)_minmax(260px,0.6fr)]">
          <div>
            <label className="data-label" htmlFor="format-tokenizer">Tokenizer</label>
            <select
              id="format-tokenizer"
              disabled={!hydrated}
              value={selectedTokenizer}
              onChange={event => setSelectedTokenizer(event.target.value as FormatTokenizerKey)}
              className="pi-select mt-2"
            >
              {FORMAT_TOKENIZERS.map(option => (
                <option key={option.key} value={option.key}>{option.label} · {option.description}</option>
              ))}
            </select>
            <p className="mt-3 text-xs text-rose-muted">
              Tokenized with {selectedTokenizer}
            </p>
          </div>
          <div>
            <p className="data-label">Raw prompt baseline</p>
            <output className="pi-stat mt-2">
              {rawPromptTokens === null ? 'Counting…' : `${rawPromptTokens.toLocaleString()} tokens`}
            </output>
            <p className="mt-2 text-xs leading-5 text-rose-muted">Each card reports its signed net token difference from this unformatted prompt.</p>
          </div>
        </div>
        <p className="mt-3 text-sm leading-6 text-rose-muted">
          These are strings you could include inside a prompt. The HTTP JSON envelope used to call an API is not billed as literal prompt text. This small text example does not predict savings for tables or nested datasets.
        </p>
      </section>

      <section className="format-overview pi-shell" aria-labelledby="format-overview-heading">
        <div className="format-overview-heading">
          <div>
            <p className="data-label">Current prompt</p>
            <h2 id="format-overview-heading">Token overhead at a glance</h2>
          </div>
          <p>Bars update as you edit the prompt or tokenizer. Exact counts remain printed beside every bar.</p>
        </div>
        {tokenCounts && maxTokens !== null ? (
          <div className="format-bar-list" aria-label={`Token counts for ${cards.length} payload formats`}>
            {cards
              .map(card => ({ ...card, tokens: tokenCounts[card.key] ?? 0 }))
              .sort((a, b) => a.tokens - b.tokens || a.label.localeCompare(b.label))
              .map(card => (
                <div className="format-bar-row" key={card.key}>
                  <div className="format-bar-meta">
                    <strong>{card.label}</strong>
                    <span>{card.tokens.toLocaleString()} tokens</span>
                  </div>
                  <div className="format-bar-track" aria-hidden="true">
                    <span
                      className={card.tokens === minTokens ? 'format-bar-fill is-smallest' : 'format-bar-fill'}
                      style={{ transform: `scaleX(${card.tokens / maxTokens})` }}
                    />
                  </div>
                </div>
              ))}
          </div>
        ) : (
          <p className="chart-empty">{tokenizer.status === 'error' ? 'Token counting was unavailable or took too long. Try a smaller prompt or select another tokenizer.' : 'Counting locally…'}</p>
        )}
      </section>

      <section className="pi-shell pi-tiles pi-format-grid grid grid-flow-dense lg:grid-cols-2">
        {cards.map(card => {
          const tokens = tokenCounts?.[card.key];
          const bytes = new TextEncoder().encode(card.content).length;
          const isSmallest = tokens !== undefined && minTokens !== null && tokens === minTokens;
          const overhead = tokens !== undefined && minTokens !== null && minTokens > 0 && !isSmallest
            ? Math.round(((tokens - minTokens) / minTokens) * 100)
            : null;
          const netTokenDifference = tokens !== undefined && rawPromptTokens !== null
            ? tokens - rawPromptTokens
            : null;
          const inputCost = tokens !== undefined && scenario?.inputPerMillion !== null && scenario?.inputPerMillion !== undefined
            ? formatInputCost(tokens, scenario.inputPerMillion)
            : null;
          const cardCopyState = copyStatus?.key === card.key ? copyStatus.state : null;

          return (
            <article key={card.key} className="pi-tile pi-format-card" data-smallest={isSmallest ? 'true' : undefined}>
              <div className="pi-format-head">
                <div>
                  <h2 className="text-sm font-semibold text-rose-text">{card.label}</h2>
                  <p className="mt-2 text-sm text-rose-subtle">{card.description}</p>
                </div>
                <button
                  type="button"
                  onClick={() => void copyCard(card.key, card.content)}
                  className="pi-chip-button"
                  aria-label={cardCopyState === 'copied'
                    ? `${card.label} snippet copied`
                    : cardCopyState === 'error'
                      ? `${card.label} snippet could not be copied`
                      : `Copy ${card.label} snippet`}
                >
                  {cardCopyState === 'copied' ? 'Copied' : cardCopyState === 'error' ? 'Copy failed' : 'Copy'}
                </button>
              </div>
              <div className="pi-format-stats">
                <span className="font-bold text-rose-text tabular-nums">
                  {tokens !== undefined
                    ? `${tokens.toLocaleString()} tokens`
                    : tokenizer.status === 'error' ? 'tokens unavailable' : 'counting…'}
                </span>
                <span className="text-rose-muted tabular-nums">{bytes.toLocaleString()} bytes</span>
                {netTokenDifference !== null && <span className="text-rose-muted tabular-nums">{netTokenDifference > 0 ? '+' : ''}{netTokenDifference.toLocaleString()} net tokens vs raw</span>}
                {isSmallest && <span className="pi-badge">Fewest tokens</span>}
                {overhead !== null && <span className="text-rose-muted tabular-nums">+{overhead}% vs best</span>}
                {inputCost && <span className="text-signal-text tabular-nums">{inputCost} uncached input, one request</span>}
              </div>
              <pre className="pi-format-code">
                {card.content}
              </pre>
            </article>
          );
        })}
      </section>
    </>
  );
}
