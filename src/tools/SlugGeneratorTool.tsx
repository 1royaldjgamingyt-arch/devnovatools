import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const STOP_WORDS = new Set([
  'a', 'an', 'and', 'are', 'as', 'at', 'be', 'by', 'for', 'from', 'in', 'is',
  'it', 'of', 'on', 'or', 'that', 'the', 'this', 'to', 'with',
]);

const SAMPLE_TITLES = [
  '10 Best Free Online Developer Tools in 2026!',
  'Café & Crème Brûlée — Easy French Dessert Guide',
  'How to Optimize Core Web Vitals for Faster SEO',
].join('\n');

function slugifyLine(
  input: string,
  separator: '-' | '_',
  lowercase: boolean,
  removeStopWords: boolean,
  maxLength: number
): string {
  const normalized = input
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ');

  const cased = lowercase ? normalized.toLowerCase() : normalized;
  let tokens = cased
    .replace(/[^a-zA-Z0-9\s_-]+/g, ' ')
    .split(/[\s_-]+/)
    .filter(Boolean);

  if (removeStopWords && tokens.length > 1) {
    const filtered = tokens.filter((t) => !STOP_WORDS.has(t.toLowerCase()));
    if (filtered.length > 0) tokens = filtered;
  }

  let slug = tokens.join(separator);
  if (maxLength > 0 && slug.length > maxLength) {
    slug = slug.slice(0, maxLength);
    const lastSep = slug.lastIndexOf(separator);
    if (lastSep > Math.floor(maxLength * 0.5)) {
      slug = slug.slice(0, lastSep);
    }
    slug = slug.replace(new RegExp(`[${separator}]+$`), '');
  }
  return slug;
}

export const SlugGeneratorTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TITLES);
  const [separator, setSeparator] = useState<'-' | '_'>('-');
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [removeStopWords, setRemoveStopWords] = useState<boolean>(false);
  const [maxLength, setMaxLength] = useState<string>('');
  const [baseUrl, setBaseUrl] = useState<string>('https://example.com/blog/');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const maxLenNum = useMemo(() => {
    const n = Number(maxLength.trim());
    return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
  }, [maxLength]);

  const slugLines = useMemo(() => {
    return input
      .split('\n')
      .map((line) => line.trim())
      .filter(Boolean)
      .map((line) => ({
        source: line,
        slug: slugifyLine(line, separator, lowercase, removeStopWords, maxLenNum),
      }));
  }, [input, separator, lowercase, removeStopWords, maxLenNum]);

  const allSlugsText = slugLines.map((item) => item.slug).join('\n');

  const handleCopy = async (key: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1600);
    }
  };

  const handleReset = () => {
    setInput(SAMPLE_TITLES);
    setSeparator('-');
    setLowercase(true);
    setRemoveStopWords(false);
    setMaxLength('');
    setBaseUrl('https://example.com/blog/');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="slug-input" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
            Page Title(s) or Headings (one per line for batch conversion)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Sample
            </button>
          </div>
        </div>

        <textarea
          id="slug-input"
          rows={4}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type or paste one or more article titles..."
          className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
        />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">Separator</span>
            <div className="mt-1.5 flex rounded-lg border border-slate-200 dark:border-slate-700 overflow-hidden">
              <button
                type="button"
                onClick={() => setSeparator('-')}
                className={`flex-1 py-1.5 text-xs font-semibold ${
                  separator === '-'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300'
                }`}
              >
                Hyphen (-)
              </button>
              <button
                type="button"
                onClick={() => setSeparator('_')}
                className={`flex-1 py-1.5 text-xs font-semibold ${
                  separator === '_'
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300'
                }`}
              >
                Underscore (_)
              </button>
            </div>
          </div>

          <div>
            <label htmlFor="slug-max" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Max Length (optional)
            </label>
            <input
              id="slug-max"
              type="number"
              min={5}
              max={200}
              value={maxLength}
              onChange={(e) => setMaxLength(e.target.value)}
              placeholder="No limit (e.g., 60)"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="slug-base" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Preview Base URL (optional)
            </label>
            <input
              id="slug-base"
              type="text"
              value={baseUrl}
              onChange={(e) => setBaseUrl(e.target.value)}
              placeholder="https://example.com/blog/"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-5 pt-1">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={lowercase}
              onChange={(e) => setLowercase(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Convert to lowercase
          </label>
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={removeStopWords}
              onChange={(e) => setRemoveStopWords(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Remove common stop words (a, the, and, of, in...)
          </label>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Generated SEO Slugs ({slugLines.length})
          </h3>
          <button
            type="button"
            disabled={slugLines.length === 0}
            onClick={() => handleCopy('all', allSlugsText)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
          >
            {copiedKey === 'all' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copiedKey === 'all' ? 'Copied All' : 'Copy All Slugs'}
          </button>
        </div>

        {slugLines.length === 0 ? (
          <p className="py-6 text-center text-xs text-slate-500 dark:text-slate-400">
            Enter a title or phrase above to generate clean URL slugs.
          </p>
        ) : (
          <div className="space-y-2.5">
            {slugLines.map((item, idx) => {
              const fullUrl = `${baseUrl.replace(/\/+$/, '')}/${item.slug}`;
              return (
                <div
                  key={`${idx}-${item.slug}`}
                  className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5"
                >
                  <div className="min-w-0 space-y-0.5">
                    <p className="font-mono text-sm font-semibold text-blue-600 dark:text-blue-400 break-all">
                      {item.slug || '(empty slug)'}
                    </p>
                    {baseUrl.trim() && item.slug && (
                      <p className="font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {fullUrl}
                      </p>
                    )}
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      {item.slug.length} chars
                    </span>
                    <button
                      type="button"
                      disabled={!item.slug}
                      onClick={() => handleCopy(`slug-${idx}`, item.slug)}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40"
                    >
                      {copiedKey === `slug-${idx}` ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      Copy
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
