import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { toIsoDateString } from '../utils/dateMath';

const SAMPLE_URLS = [
  'https://example.com/',
  'https://example.com/about',
  'https://example.com/blog',
  'https://example.com/pricing',
  'https://example.com/contact',
].join('\n');

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export const XmlSitemapGeneratorTool: React.FC = () => {
  const today = useMemo(() => toIsoDateString(new Date()), []);
  const [urlsText, setUrlsText] = useState<string>(SAMPLE_URLS);
  const [includeLastmod, setIncludeLastmod] = useState<boolean>(true);
  const [lastmodDate, setLastmodDate] = useState<string>(today);
  const [changefreq, setChangefreq] = useState<string>('weekly');
  const [priority, setPriority] = useState<string>('0.8');
  const [deduplicate, setDeduplicate] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const parsed = useMemo(() => {
    const rawLines = urlsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);

    const valid: string[] = [];
    const invalid: string[] = [];
    const seen = new Set<string>();

    for (const line of rawLines) {
      try {
        const u = new URL(line);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') {
          invalid.push(line);
          continue;
        }
        const normalized = u.toString();
        if (deduplicate && seen.has(normalized)) continue;
        seen.add(normalized);
        valid.push(normalized);
      } catch {
        invalid.push(line);
      }
    }

    const entries = valid.map((loc, idx) => {
      const urlPriority = idx === 0 && loc.replace(/\/+$/, '').split('/').length === 3 ? '1.0' : priority;
      const inner: string[] = [`    <loc>${escapeXml(loc)}</loc>`];
      if (includeLastmod && lastmodDate) {
        inner.push(`    <lastmod>${escapeXml(lastmodDate)}</lastmod>`);
      }
      if (changefreq && changefreq !== 'none') {
        inner.push(`    <changefreq>${escapeXml(changefreq)}</changefreq>`);
      }
      if (priority && priority !== 'none') {
        inner.push(`    <priority>${escapeXml(urlPriority)}</priority>`);
      }
      return `  <url>\n${inner.join('\n')}\n  </url>`;
    });

    const xml = [
      '<?xml version="1.0" encoding="UTF-8"?>',
      '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
      ...entries,
      '</urlset>',
      '',
    ].join('\n');

    return { valid, invalid, xml };
  }, [urlsText, includeLastmod, lastmodDate, changefreq, priority, deduplicate]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(parsed.xml);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setUrlsText(SAMPLE_URLS);
    setIncludeLastmod(true);
    setLastmodDate(today);
    setChangefreq('weekly');
    setPriority('0.8');
    setDeduplicate(true);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <label htmlFor="sitemap-urls" className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Page URLs (one full URL per line)
            </label>
            <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
              {parsed.valid.length} valid URL{parsed.valid.length === 1 ? '' : 's'}
            </span>
          </div>
          <textarea
            id="sitemap-urls"
            rows={9}
            value={urlsText}
            onChange={(e) => setUrlsText(e.target.value)}
            placeholder="https://example.com/"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />

          {parsed.invalid.length > 0 && (
            <div
              role="alert"
              className="rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3 text-xs text-amber-800 dark:text-amber-300"
            >
              Skipped {parsed.invalid.length} invalid URL{parsed.invalid.length === 1 ? '' : 's'} (must start
              with https:// or http://): <span className="font-mono">{parsed.invalid[0]}</span>
            </div>
          )}

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label htmlFor="sm-date" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Last Modified
              </label>
              <input
                id="sm-date"
                type="date"
                disabled={!includeLastmod}
                value={lastmodDate}
                onChange={(e) => setLastmodDate(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs text-slate-900 dark:text-white disabled:opacity-40"
              />
            </div>
            <div>
              <label htmlFor="sm-freq" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Change Freq
              </label>
              <select
                id="sm-freq"
                value={changefreq}
                onChange={(e) => setChangefreq(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="none">Omit tag</option>
                <option value="daily">daily</option>
                <option value="weekly">weekly</option>
                <option value="monthly">monthly</option>
                <option value="yearly">yearly</option>
              </select>
            </div>
            <div>
              <label htmlFor="sm-prio" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Default Priority
              </label>
              <select
                id="sm-prio"
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="none">Omit tag</option>
                <option value="1.0">1.0</option>
                <option value="0.8">0.8</option>
                <option value="0.6">0.6</option>
                <option value="0.5">0.5</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
            <div className="flex flex-wrap gap-4">
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={includeLastmod}
                  onChange={(e) => setIncludeLastmod(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Include &lt;lastmod&gt;
              </label>
              <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={deduplicate}
                  onChange={(e) => setDeduplicate(e.target.checked)}
                  className="rounded border-slate-300 text-blue-600"
                />
                Remove duplicate URLs
              </label>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setUrlsText('')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Clear
              </button>
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Sample
              </button>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Generated sitemap.xml
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={parsed.valid.length === 0}
                onClick={() =>
                  downloadTextFile(parsed.xml, 'sitemap.xml', 'application/xml;charset=utf-8')
                }
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Download XML
              </button>
              <button
                type="button"
                disabled={parsed.valid.length === 0}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy XML'}
              </button>
            </div>
          </div>
          <pre className="flex-1 min-h-[300px] max-h-[420px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {parsed.xml}
          </pre>
        </div>
      </div>
    </div>
  );
};
