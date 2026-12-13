'use client';

import { memo, useEffect, useId, useMemo, useRef, useState } from 'react';
import { ChevronsUpDown, Search, X } from 'lucide-react';
import { fetchPricing, type PricingMap } from '../lib/fetchPricing';
import { chooseDefaultModels } from '../lib/modelSelection';
import { describeModelSearch, searchModels } from '../lib/modelSearch';

type ModelSelectProps = {
  onChange: (model: string) => void;
  value?: string;
  id?: string;
  models?: string[];
  loading?: boolean;
  pricing?: PricingMap | null;
  autoSelect?: boolean;
  modelLabels?: Record<string, string>;
  /** A single key that focuses this picker from anywhere on the page. */
  shortcut?: string;
};

function formatRate(ratePerThousand: number | undefined) {
  if (typeof ratePerThousand !== 'number' || !Number.isFinite(ratePerThousand)) return 'N/A';
  const ratePerMillion = ratePerThousand * 1000;
  // Always say the unit: "$2" alone reads as per request or per 1K tokens.
  return `$${ratePerMillion.toLocaleString(undefined, { maximumFractionDigits: 4 })}/M`;
}

function formatContext(tokens: number | undefined) {
  if (typeof tokens !== 'number' || !Number.isFinite(tokens)) return 'Context unknown';
  if (tokens >= 1_000_000) return `${Number((tokens / 1_000_000).toPrecision(3))}M context`;
  if (tokens >= 1_000) return `${Number((tokens / 1_000).toPrecision(3))}K context`;
  return `${tokens.toLocaleString()} context`;
}

function monogram(name: string) {
  const provider = name.includes(':') ? name.slice(0, name.indexOf(':')) : name;
  return provider.trim().charAt(0).toUpperCase() || '?';
}

function ModelSelect({ onChange, value, id, models: externalModels, loading: externalLoading, pricing, autoSelect = true, modelLabels, shortcut }: ModelSelectProps) {
  const generatedId = useId();
  const inputId = id ?? `model-select-${generatedId}`;
  const listboxId = `${inputId}-listbox`;
  const [models, setModels] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const shouldFetch = !externalModels;
  const optionList = externalModels ?? models;
  const isLoading = externalLoading ?? (shouldFetch && loading);
  const selectedModel = value && optionList.includes(value) ? value : '';
  const { filteredModels, totalMatches } = useMemo(() => {
    if (!isOpen && selectedModel) {
      return { filteredModels: [], totalMatches: optionList.length };
    }
    if (query.trim()) {
      const search = searchModels(optionList, query, modelLabels);
      return { filteredModels: search.results, totalMatches: search.total };
    }
    const curated = pricing
      ? chooseDefaultModels(optionList, pricing, 12)
      : optionList.slice(0, 12);
    const browse = curated.length > 0 ? curated : optionList.slice(0, 12);
    return { filteredModels: browse, totalMatches: optionList.length };
  }, [isOpen, selectedModel, optionList, pricing, query, modelLabels]);
  const label = (model: string) => modelLabels?.[model] ?? model;
  const listRef = useRef<HTMLDivElement>(null);
  const activeModel = filteredModels[activeIndex] ?? filteredModels[0] ?? '';
  const selectedEntry = pricing?.[selectedModel || filteredModels[0] || optionList[0]];

  useEffect(() => {
    if (!shouldFetch) return;

    let mounted = true;

    (async () => {
      try {
        const catalog = await fetchPricing();
        if (!mounted) return;
        const keys = Object.keys(catalog.data);
        if (keys.length === 0) {
          try {
            const res = await fetch('/data/llm-data.json');
            const json = await res.json();
            const staticKeys = Object.keys(json ?? {});
            if (mounted) setModels(staticKeys);
          } catch (e) {
            console.warn('ModelSelect fallback failed:', e);
            if (mounted) setModels([]);
          }
        } else {
          setModels(keys);
        }
      } finally {
        if (mounted) setLoading(false);
      }
    })();

    return () => {
      mounted = false;
    };
  }, [shouldFetch]);

  useEffect(() => {
    if (!autoSelect || isLoading || optionList.length === 0) return;
    if (!value || !optionList.includes(value)) {
      onChange(filteredModels[0] ?? optionList[0]);
    }
  }, [autoSelect, filteredModels, isLoading, onChange, optionList, value]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, optionList]);

  // Reopening an empty search starts on the current choice, so Enter keeps it.
  useEffect(() => {
    if (!isOpen || query) return;
    const current = filteredModels.indexOf(selectedModel);
    setActiveIndex(Math.max(0, current));
  }, [isOpen, query, filteredModels, selectedModel]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen && window.matchMedia('(max-width: 900px)').matches) {
      containerRef.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
    }
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) listRef.current?.querySelector(`[id="${inputId}-option-${activeIndex}"]`)?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, inputId, isOpen]);

  useEffect(() => {
    if (!shortcut) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== shortcut || event.metaKey || event.ctrlKey || event.altKey) return;
      const target = event.target as HTMLElement | null;
      if (target?.closest('input, textarea, select, [contenteditable="true"]')) return;
      const input = inputRef.current;
      if (!input || input.offsetParent === null) return;
      event.preventDefault();
      input.focus();
      setIsOpen(true);
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [shortcut]);

  function selectModel(model: string) {
    onChange(model);
    setQuery('');
    setIsOpen(false);
    inputRef.current?.focus();
  }

  if (isLoading) {
    return (
      <div className="model-picker">
        <div className="ms-field ms-loading" role="status" aria-live="polite">
          <span>Loading models</span>
        </div>
        <div className="ms-rates" aria-hidden="true">
          <span className="ms-skeleton">$0.00/M in</span>
          <span className="ms-skeleton">$0.00/M out</span>
          <span className="ms-skeleton">1.00M context</span>
        </div>
      </div>
    );
  }

  if (!optionList.length) {
    return <div className="ms-empty-catalog">No models available. Check the pricing data source.</div>;
  }

  const selection = label(selectedModel || (autoSelect ? optionList[0] : 'Custom inputs'));
  return (
    <div ref={containerRef} className="model-picker relative">
      <div className="ms-field" data-open={isOpen ? 'true' : 'false'}>
        <Search className="ms-search-icon" aria-hidden="true" />
        <input
          ref={inputRef}
          id={inputId}
          type="search"
          role="combobox"
          aria-autocomplete="list"
          aria-controls={listboxId}
          aria-expanded={isOpen}
          aria-activedescendant={isOpen && activeModel ? `${inputId}-option-${activeIndex}` : undefined}
          value={query}
          onChange={event => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onClick={() => setIsOpen(true)}
          onBlur={event => {
            if (containerRef.current?.contains(event.relatedTarget as Node | null)) return;
            setQuery('');
            setIsOpen(false);
          }}
          aria-describedby={`${inputId}-selected`}
          onKeyDown={event => {
            if (event.key === 'ArrowDown') {
              event.preventDefault();
              setIsOpen(true);
              setActiveIndex(index => isOpen ? Math.min(index + 1, Math.max(filteredModels.length - 1, 0)) : 0);
            } else if (event.key === 'ArrowUp') {
              event.preventDefault();
              setIsOpen(true);
              setActiveIndex(index => Math.max(index - 1, 0));
            } else if (isOpen && (event.key === 'Home' || event.key === 'End')) {
              event.preventDefault();
              setActiveIndex(event.key === 'Home' ? 0 : Math.max(filteredModels.length - 1, 0));
            } else if (event.key === 'Tab') {
              setQuery('');
              setIsOpen(false);
            } else if (event.key === 'Enter') {
              if (!isOpen) {
                event.preventDefault();
                setIsOpen(true);
              } else if (activeModel) {
                event.preventDefault();
                selectModel(activeModel);
              }
            } else if (event.key === 'Escape') {
              event.preventDefault();
              setQuery('');
              setIsOpen(false);
            }
          }}
          placeholder={isOpen ? 'Search models' : selection}
          title={selection}
          aria-keyshortcuts={shortcut}
          className="ms-input"
        />
        {shortcut && !isOpen && <kbd className="ms-kbd" aria-hidden="true">{shortcut}</kbd>}
        <button
          type="button"
          onClick={() => {
            setQuery('');
            if (isOpen) {
              setIsOpen(false);
            } else {
              inputRef.current?.focus();
              setIsOpen(true);
            }
          }}
          className="ms-browse"
          aria-label={isOpen ? 'Close model results' : 'Open model results'}
        >
          {isOpen ? <X size={18} aria-hidden="true" /> : <ChevronsUpDown size={18} aria-hidden="true" />}
        </button>
      </div>

      <div className={isOpen ? 'ms-meta' : 'sr-only'}>
        <span id={`${inputId}-selected`}>Selected: <span className="ms-selected">{selection}</span></span>
        <span data-testid="model-search-status" aria-live="polite">{isOpen && describeModelSearch({ query, shown: filteredModels.length, total: totalMatches, catalogSize: optionList.length, curated: Boolean(pricing) })}</span>
      </div>
      {selectedEntry && (
        <div className="ms-rates">
          <span>{formatRate(selectedEntry.pricing.input)} in</span>
          <span>{formatRate(selectedEntry.pricing.output)} out</span>
          <span>{formatContext(selectedEntry.contextWindowTokens)}</span>
        </div>
      )}

      {isOpen && (
        <div
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label="Model search results"
          className="ms-list"
        >
          {filteredModels.length === 0 ? (
            <div className="ms-none">
              No matching models. Try a shorter search.
              {pricing ? ' Free and unpriced variants are left out because they cannot be costed.' : ''}
            </div>
          ) : (
            filteredModels.map((model, index) => {
              const isSelected = model === selectedModel;
              const isActive = index === activeIndex;
              const modelEntry = pricing?.[model];
              return (
                <button
                  key={model}
                  id={`${inputId}-option-${index}`}
                  type="button"
                  role="option"
                  tabIndex={-1}
                  aria-selected={isSelected}
                  onMouseDown={event => event.preventDefault()}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => selectModel(model)}
                  className="ms-option"
                  data-active={isActive ? 'true' : 'false'}
                >
                  <span className="ms-monogram" aria-hidden="true">{monogram(label(model))}</span>
                  <span className="min-w-0">
                    <span className="ms-option-name">{label(model)}</span>
                    {modelEntry && (
                      <span className="ms-option-rates">
                        <span>{formatRate(modelEntry.pricing.input)} in</span>
                        <span>{formatRate(modelEntry.pricing.output)} out</span>
                        <span>{formatContext(modelEntry.contextWindowTokens)}</span>
                      </span>
                    )}
                  </span>
                  <span className="ms-option-action">
                    {isSelected ? 'Selected' : 'Use'}
                  </span>
                </button>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

export default memo(ModelSelect);
