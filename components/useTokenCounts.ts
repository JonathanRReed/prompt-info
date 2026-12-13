import { useEffect, useRef, useState } from 'react';
import type { TokenizeResponse, TokenizerKey } from '../workers/tokenizer.worker';

type Prompts = Record<string, string>;

// Keep one encoding warm while editing. Callers memoize the batch so unrelated
// changes (such as a model switch) don't restart token counting.
export function useTokenCounts(prompts: Prompts | null, tokenizer: TokenizerKey, timeoutMs: number) {
  const worker = useRef<Worker | null>(null);
  const sequence = useRef(0);
  const [result, setResult] = useState<{
    prompts: Prompts;
    tokenizer: TokenizerKey;
    counts: TokenizeResponse['counts'];
  } | null>(null);

  useEffect(() => () => {
    worker.current?.terminate();
    worker.current = null;
  }, [tokenizer]);

  useEffect(() => {
    if (!prompts) return;
    const requestId = ++sequence.current;
    let timeout: number;
    const fail = () => {
      window.clearTimeout(timeout);
      worker.current?.terminate();
      worker.current = null;
      setResult({ prompts, tokenizer, counts: null });
    };

    const timer = window.setTimeout(() => {
      try {
        worker.current ??= new Worker(new URL('../workers/tokenizer.worker.ts', import.meta.url), { type: 'module' });
        worker.current.onmessage = ({ data }: MessageEvent<TokenizeResponse>) => {
          if (data.requestId !== requestId) return;
          window.clearTimeout(timeout);
          setResult({ prompts, tokenizer, counts: data.counts });
        };
        worker.current.onerror = fail;
        timeout = window.setTimeout(fail, timeoutMs);
        worker.current.postMessage({ requestId, tokenizer, prompts });
      } catch {
        fail();
      }
    }, worker.current ? 120 : 0);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(timeout);
      if (worker.current) {
        worker.current.onmessage = null;
        worker.current.onerror = null;
      }
    };
  }, [prompts, tokenizer, timeoutMs]);

  // undefined is pending, null is a failed batch. Never show old counts for new text.
  return result?.prompts === prompts && result.tokenizer === tokenizer ? result.counts : undefined;
}
