import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

interface CrawlerRule {
  id: number;
  userAgent: string;
  allow: string;
  disallow: string;
  crawlDelay: string;
}

const DEFAULT_RULES: CrawlerRule[] = [
  { id: 1, userAgent: '*', allow: '/', disallow: '/admin/\n/private/', crawlDelay: '' },
];

export const RobotsTxtGeneratorTool: React.FC = () => {
  const [rules, setRules] = useState<CrawlerRule[]>(DEFAULT_RULES);
  const [sitemaps, setSitemaps] = useState<string>('https://example.com/sitemap.xml');
  const [copied, setCopied] = useState<boolean>(false);

  const sitemapWarnings = useMemo(() => {
    const lines = sitemaps
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean);
    const bad: string[] = [];
    for (const line of lines) {
      try {
        const u = new URL(line);
        if (u.protocol !== 'http:' && u.protocol !== 'https:') bad.push(line);
      } catch {
        bad.push(line);
      }
    }
    return bad;
  }, [sitemaps]);

  const generatedRobots = useMemo(() => {
    const blocks: string[] = [];
    for (const rule of rules) {
      const agent = rule.userAgent.trim() || '*';
      const lines: string[] = [`User-agent: ${agent}`];

      const allowPaths = rule.allow
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);
      const disallowPaths = rule.disallow
        .split('\n')
        .map((p) => p.trim())
        .filter(Boolean);

      for (const path of allowPaths) {
        lines.push(`Allow: ${path.startsWith('/') ? path : `/${path}`}`);
      }
      if (disallowPaths.length === 0 && allowPaths.length === 0) {
        lines.push('Disallow:');
      } else {
        for (const path of disallowPaths) {
          lines.push(`Disallow: ${path.startsWith('/') ? path : `/${path}`}`);
        }
      }

      const delayNum = Number(rule.crawlDelay.trim());
      if (rule.crawlDelay.trim() !== '' && Number.isFinite(delayNum) && delayNum > 0) {
        lines.push(`Crawl-delay: ${Math.floor(delayNum)}`);
      }
      blocks.push(lines.join('\n'));
    }

    const validSitemaps = sitemaps
      .split('\n')
      .map((s) => s.trim())
      .filter(Boolean);
    if (validSitemaps.length > 0) {
      blocks.push(validSitemaps.map((s) => `Sitemap: ${s}`).join('\n'));
    }

    return `${blocks.join('\n\n')}\n`;
  }, [rules, sitemaps]);

  const applyPreset = (preset: 'allow-all' | 'block-all' | 'standard' | 'block-ai') => {
    if (preset === 'allow-all') {
      setRules([{ id: 1, userAgent: '*', allow: '/', disallow: '', crawlDelay: '' }]);
    } else if (preset === 'block-all') {
      setRules([{ id: 1, userAgent: '*', allow: '', disallow: '/', crawlDelay: '' }]);
    } else if (preset === 'standard') {
      setRules([
        {
          id: 1,
          userAgent: '*',
          allow: '/',
          disallow: '/admin/\n/api/\n/tmp/',
          crawlDelay: '',
        },
      ]);
    } else {
      setRules([
        { id: 1, userAgent: '*', allow: '/', disallow: '/admin/', crawlDelay: '' },
        { id: 2, userAgent: 'GPTBot', allow: '', disallow: '/', crawlDelay: '' },
        { id: 3, userAgent: 'CCBot', allow: '', disallow: '/', crawlDelay: '' },
      ]);
    }
  };

  const addRule = () => {
    const nextId = rules.reduce((max, r) => Math.max(max, r.id), 0) + 1;
    setRules((prev) => [
      ...prev,
      { id: nextId, userAgent: 'Googlebot', allow: '/', disallow: '', crawlDelay: '' },
    ]);
  };

  const updateRule = (id: number, patch: Partial<CrawlerRule>) => {
    setRules((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const removeRule = (id: number) => {
    setRules((prev) => (prev.length > 1 ? prev.filter((r) => r.id !== id) : prev));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(generatedRobots);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setRules(DEFAULT_RULES);
    setSitemaps('https://example.com/sitemap.xml');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Presets:</span>
          {[
            { id: 'standard', label: 'Standard Website' },
            { id: 'allow-all', label: 'Allow All Crawlers' },
            { id: 'block-all', label: 'Block All (Staging)' },
            { id: 'block-ai', label: 'Block AI Scrapers' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p.id as 'allow-all' | 'block-all' | 'standard' | 'block-ai')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400"
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          Reset
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-4">
          {rules.map((rule, index) => (
            <div
              key={rule.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Rule Block #{index + 1}
                </span>
                {rules.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRule(rule.id)}
                    aria-label={`Remove rule block ${index + 1}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-red-600 dark:text-red-400 hover:underline"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    User-Agent
                  </label>
                  <input
                    type="text"
                    value={rule.userAgent}
                    onChange={(e) => updateRule(rule.id, { userAgent: e.target.value })}
                    placeholder="* or Googlebot"
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Crawl-delay (Seconds, optional)
                  </label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={rule.crawlDelay}
                    onChange={(e) => updateRule(rule.id, { crawlDelay: e.target.value })}
                    placeholder="Leave empty for default"
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm text-slate-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Allow Paths (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={rule.allow}
                    onChange={(e) => updateRule(rule.id, { allow: e.target.value })}
                    placeholder="/"
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                    Disallow Paths (one per line)
                  </label>
                  <textarea
                    rows={3}
                    value={rule.disallow}
                    onChange={(e) => updateRule(rule.id, { disallow: e.target.value })}
                    placeholder="/admin/"
                    className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          ))}

          <button
            type="button"
            onClick={addRule}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 py-2.5 text-xs font-semibold text-blue-600 dark:text-blue-400 hover:border-blue-500/60 hover:bg-blue-50/40 dark:hover:bg-blue-500/5 transition-colors"
          >
            <Plus className="h-4 w-4" />
            Add Another User-Agent Rule
          </button>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <label htmlFor="robots-sitemaps" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              XML Sitemap URLs (one full URL per line)
            </label>
            <textarea
              id="robots-sitemaps"
              rows={2}
              value={sitemaps}
              onChange={(e) => setSitemaps(e.target.value)}
              placeholder="https://example.com/sitemap.xml"
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
            />
            {sitemapWarnings.length > 0 && (
              <p role="alert" className="mt-2 text-xs text-amber-600 dark:text-amber-400">
                Sitemap entries must be full absolute URLs starting with https:// or http:// (check:{' '}
                {sitemapWarnings[0]}).
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Generated robots.txt
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadTextFile(generatedRobots, 'robots.txt')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <Download className="h-3.5 w-3.5" />
                Download robots.txt
              </button>
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <pre className="flex-1 min-h-[280px] overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
            {generatedRobots}
          </pre>
        </div>
      </div>
    </div>
  );
};
