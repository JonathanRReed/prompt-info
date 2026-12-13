export const MAX_VISIBLE_MODEL_RESULTS = 80;
const naturalOrder = new Intl.Collator('en', { numeric: true, sensitivity: 'base' });

export type ModelSearchResult = {
  /** Rows to render, at most `limit`. */
  results: string[];
  /** Every catalog row that matches the query, before the render cap. */
  total: number;
  /** True when `results` is a truncated view of `total`. */
  truncated: boolean;
};

function normalize(value: string) {
  return value.toLowerCase().replace(/[-_:./]/g, ' ');
}

/**
 * Token search over model labels. Every space-separated part must appear in the
 * label, so "gpt 4o" and "gpt-4o" find the same rows. Exact and prefix matches sort
 * first, then standard variants in descending natural version order. The render cap is applied after counting so the
 * picker can say "showing 80 of 386" instead of claiming 80 matches.
 */
export function searchModels(
  models: string[],
  query: string,
  labels?: Record<string, string>,
  limit = MAX_VISIBLE_MODEL_RESULTS,
): ModelSearchResult {
  const label = (model: string) => labels?.[model] ?? model;
  const cleaned = query.trim();
  if (!cleaned) {
    const results = models.slice(0, limit);
    return { results, total: models.length, truncated: models.length > results.length };
  }

  const normalizedQuery = normalize(cleaned);
  const parts = normalizedQuery.split(/\s+/).filter(Boolean);
  // Compute the sort keys once per match, not on every comparator call.
  const matches = [];
  for (const model of models) {
    const name = label(model);
    const full = normalize(name);
    if (!parts.every(part => full.includes(part))) continue;
    const colon = name.indexOf(':');
    const bare = colon < 0 ? full : normalize(name.slice(colon + 1).trim());
    const score = full === normalizedQuery || bare === normalizedQuery ? 0
      : full.startsWith(normalizedQuery) || bare.startsWith(normalizedQuery) ? 1 : 2;
    matches.push({ model, name, score, variant: Number(/\([^)]*\)\s*$/.test(name)) });
  }
  matches.sort((a, b) => a.score - b.score || a.variant - b.variant || naturalOrder.compare(b.name, a.name));
  const results = matches.slice(0, limit).map(match => match.model);
  return { results, total: matches.length, truncated: matches.length > results.length };
}

/** The status line under the picker. Never reports the render cap as the match count. */
export function describeModelSearch({ query, shown, total, catalogSize, curated }: {
  query: string;
  shown: number;
  total: number;
  catalogSize: number;
  curated: boolean;
}) {
  if (query.trim()) {
    if (total === 0) return 'No matches';
    const noun = total === 1 ? 'match' : 'matches';
    return shown < total
      ? `Showing ${shown.toLocaleString()} of ${total.toLocaleString()} ${noun}. Refine to narrow.`
      : `${total.toLocaleString()} ${noun}`;
  }
  return `${curated ? 'Provider-diverse browse set' : 'Browse set'} · ${shown.toLocaleString()} of ${catalogSize.toLocaleString()}`;
}
