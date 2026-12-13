type TokenizerModule = {
  countTokens: (text: string) => number;
};

export type TokenizerKey = 'o200k_base' | 'cl100k_base' | 'p50k_base' | 'p50k_edit' | 'r50k_base';
type TokenizeRequest = { requestId: number; tokenizer: TokenizerKey; prompts: Record<string, string> };
export type TokenizeResponse = {
  requestId: number;
  counts: Record<string, number> | null;
};

const IMPORTERS: Record<TokenizerKey, () => Promise<TokenizerModule>> = {
  o200k_base: () => import('gpt-tokenizer/encoding/o200k_base'),
  cl100k_base: () => import('gpt-tokenizer/encoding/cl100k_base'),
  p50k_base: () => import('gpt-tokenizer/encoding/p50k_base'),
  p50k_edit: () => import('gpt-tokenizer/encoding/p50k_edit'),
  r50k_base: () => import('gpt-tokenizer/encoding/r50k_base'),
};

const workerScope = self as unknown as {
  onmessage: ((event: MessageEvent<TokenizeRequest>) => void) | null;
  postMessage: (message: TokenizeResponse) => void;
};

workerScope.onmessage = async ({ data }) => {
  try {
    const tokenizer = await IMPORTERS[data.tokenizer]();
    const counts = Object.fromEntries(
      Object.entries(data.prompts).map(([key, text]) => [key, tokenizer.countTokens(text)]),
    );
    workerScope.postMessage({ requestId: data.requestId, counts });
  } catch {
    workerScope.postMessage({ requestId: data.requestId, counts: null });
  }
};
