import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const DEFAULT_STATE = {
  title: 'DevNovaTools — Free Online Utility Suite',
  description:
    'Compress images, format JSON, calculate percentages, and convert units instantly in your browser with no signup required.',
  url: 'https://devnovatools.com/',
  siteName: 'DevNovaTools',
  robots: 'index, follow',
  author: '',
  viewport: true,
};

function escapeAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const MetaTagGeneratorTool: React.FC = () => {
  const [title, setTitle] = useState<string>(DEFAULT_STATE.title);
  const [description, setDescription] = useState<string>(DEFAULT_STATE.description);
  const [url, setUrl] = useState<string>(DEFAULT_STATE.url);
  const [siteName, setSiteName] = useState<string>(DEFAULT_STATE.siteName);
  const [robots, setRobots] = useState<string>(DEFAULT_STATE.robots);
  const [author, setAuthor] = useState<string>(DEFAULT_STATE.author);
  const [viewport, setViewport] = useState<boolean>(DEFAULT_STATE.viewport);
  const [copied, setCopied] = useState<boolean>(false);

  const urlError = useMemo(() => {
    const trimmed = url.trim();
    if (!trimmed) return null;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
        return 'Canonical URL should start with https:// or http://.';
      }
      return null;
    } catch {
      return 'Enter a valid absolute URL (e.g., https://example.com/page).';
    }
  }, [url]);

  const generatedCode = useMemo(() => {
    const lines: string[] = [];
    lines.push('<meta charset="UTF-8" />');
    if (viewport) {
      lines.push('<meta name="viewport" content="width=device-width, initial-scale=1.0" />');
    }
    if (title.trim()) {
      lines.push(`<title>${escapeAttr(title.trim())}</title>`);
    }
    if (description.trim()) {
      lines.push(`<meta name="description" content="${escapeAttr(description.trim())}" />`);
    }
    if (robots) {
      lines.push(`<meta name="robots" content="${escapeAttr(robots)}" />`);
    }
    if (author.trim()) {
      lines.push(`<meta name="author" content="${escapeAttr(author.trim())}" />`);
    }
    if (url.trim()) {
      lines.push(`<link rel="canonical" href="${escapeAttr(url.trim())}" />`);
    }
    lines.push('');
    lines.push('<!-- Open Graph -->');
    lines.push('<meta property="og:type" content="website" />');
    if (siteName.trim()) {
      lines.push(`<meta property="og:site_name" content="${escapeAttr(siteName.trim())}" />`);
    }
    if (url.trim()) {
      lines.push(`<meta property="og:url" content="${escapeAttr(url.trim())}" />`);
    }
    if (title.trim()) {
      lines.push(`<meta property="og:title" content="${escapeAttr(title.trim())}" />`);
    }
    if (description.trim()) {
      lines.push(`<meta property="og:description" content="${escapeAttr(description.trim())}" />`);
    }
    lines.push('');
    lines.push('<!-- Twitter Card -->');
    lines.push('<meta name="twitter:card" content="summary_large_image" />');
    if (title.trim()) {
      lines.push(`<meta name="twitter:title" content="${escapeAttr(title.trim())}" />`);
    }
    if (description.trim()) {
      lines.push(`<meta name="twitter:description" content="${escapeAttr(description.trim())}" />`);
    }
    return lines.join('\n');
  }, [title, description, url, siteName, robots, author, viewport]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(generatedCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setTitle(DEFAULT_STATE.title);
    setDescription(DEFAULT_STATE.description);
    setUrl(DEFAULT_STATE.url);
    setSiteName(DEFAULT_STATE.siteName);
    setRobots(DEFAULT_STATE.robots);
    setAuthor(DEFAULT_STATE.author);
    setViewport(DEFAULT_STATE.viewport);
  };

  const handleClear = () => {
    setTitle('');
    setDescription('');
    setUrl('');
    setSiteName('');
    setAuthor('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="seo-title" className="font-medium text-slate-600 dark:text-slate-300">
                Page Title
              </label>
              <span
                className={`font-mono tabular-nums ${
                  title.length > 60
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {title.length} / 60 chars
              </span>
            </div>
            <input
              id="seo-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter page title..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="seo-desc" className="font-medium text-slate-600 dark:text-slate-300">
                Meta Description
              </label>
              <span
                className={`font-mono tabular-nums ${
                  description.length > 160
                    ? 'text-amber-600 dark:text-amber-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                {description.length} / 160 chars
              </span>
            </div>
            <textarea
              id="seo-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a clear, engaging summary..."
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-url" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Canonical URL
              </label>
              <input
                id="seo-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://example.com/"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
              {urlError && (
                <p role="alert" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {urlError}
                </p>
              )}
            </div>
            <div>
              <label htmlFor="seo-site" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Site Name
              </label>
              <input
                id="seo-site"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                placeholder="Brand Name"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-robots" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Robots Directive
              </label>
              <select
                id="seo-robots"
                value={robots}
                onChange={(e) => setRobots(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="index, follow">index, follow (Default)</option>
                <option value="noindex, follow">noindex, follow</option>
                <option value="index, nofollow">index, nofollow</option>
                <option value="noindex, nofollow">noindex, nofollow</option>
              </select>
            </div>
            <div>
              <label htmlFor="seo-author" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Author (Optional)
              </label>
              <input
                id="seo-author"
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="Author or organization"
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={viewport}
                onChange={(e) => setViewport(e.target.checked)}
                className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
              />
              Include responsive viewport tag
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClear}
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

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Search Engine Snippet Preview
            </p>
            <div className="mt-3 space-y-1">
              <p className="truncate text-xs text-slate-600 dark:text-slate-400">
                {url || 'https://example.com/'}
              </p>
              <p className="text-lg font-medium text-blue-700 dark:text-blue-400 leading-snug">
                {title || 'Untitled Page'}
              </p>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                {description || 'Add a concise description summarizing your page content.'}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Generated HTML Head Tags
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadTextFile(generatedCode, 'meta-tags.html', 'text/html;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white whitespace-nowrap"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied HTML' : 'Copy HTML'}
                </button>
              </div>
            </div>
            <pre className="max-h-64 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {generatedCode}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
