import React, { useMemo, useState } from 'react';
import { Check, Copy, Monitor, RotateCcw, Smartphone } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const DEFAULTS = {
  title: 'Free Online Image Compressor — Shrink JPG, PNG & WebP | DevNovaTools',
  description:
    'Compress JPG, PNG, and WebP photos locally in your browser with live quality preview, exact size savings, and zero watermarks.',
  url: 'https://devnovatools.com/tool/image-compressor',
  siteName: 'DevNovaTools',
  datePrefix: 'Dec 6, 2026',
  boldKeyword: 'Image Compressor',
};

/** Approximate pixel width of Google SERP Arial font (title ~20px, description ~14px). */
function estimatePixelWidth(text: string, fontSizePx: number): number {
  let width = 0;
  for (const ch of text) {
    if (/[ilI1.,|:;'!]/.test(ch)) width += fontSizePx * 0.28;
    else if (/[mwMW@]/.test(ch)) width += fontSizePx * 0.86;
    else if (/[A-Z]/.test(ch)) width += fontSizePx * 0.68;
    else if (ch === ' ') width += fontSizePx * 0.28;
    else width += fontSizePx * 0.54;
  }
  return Math.round(width);
}

function truncateToPx(text: string, maxPx: number, fontSizePx: number): string {
  if (estimatePixelWidth(text, fontSizePx) <= maxPx) return text;
  let out = '';
  for (const ch of text) {
    if (estimatePixelWidth(`${out}${ch}…`, fontSizePx) > maxPx) break;
    out += ch;
  }
  return `${out.trimEnd()}…`;
}

function formatBreadcrumb(rawUrl: string): { host: string; trail: string } {
  try {
    const parsed = new URL(rawUrl.trim());
    const parts = parsed.pathname.split('/').filter(Boolean);
    const trail = parts.length > 0 ? `${parsed.origin} › ${parts.join(' › ')}` : parsed.origin;
    return { host: parsed.hostname, trail };
  } catch {
    return { host: 'example.com', trail: rawUrl.trim() || 'https://example.com' };
  }
}

export const SerpSnippetPreviewTool: React.FC = () => {
  const [title, setTitle] = useState<string>(DEFAULTS.title);
  const [description, setDescription] = useState<string>(DEFAULTS.description);
  const [url, setUrl] = useState<string>(DEFAULTS.url);
  const [siteName, setSiteName] = useState<string>(DEFAULTS.siteName);
  const [datePrefix, setDatePrefix] = useState<string>(DEFAULTS.datePrefix);
  const [boldKeyword, setBoldKeyword] = useState<string>(DEFAULTS.boldKeyword);
  const [device, setDevice] = useState<'desktop' | 'mobile'>('desktop');
  const [copied, setCopied] = useState<boolean>(false);

  const titlePx = useMemo(() => estimatePixelWidth(title, 20), [title]);
  const fullDesc = datePrefix.trim() ? `${datePrefix.trim()} — ${description}` : description;
  const descPx = useMemo(() => estimatePixelWidth(fullDesc, 14), [fullDesc]);

  const titleMaxPx = device === 'desktop' ? 580 : 540;
  const descMaxPx = device === 'desktop' ? 920 : 680;

  const displayTitle = truncateToPx(title || 'Untitled Page', titleMaxPx, 20);
  const displayDesc = truncateToPx(
    fullDesc || 'Add a meta description to preview how search engines summarize your page.',
    descMaxPx,
    14
  );

  const { host, trail } = useMemo(() => formatBreadcrumb(url), [url]);

  const highlightedDescParts = useMemo(() => {
    const kw = boldKeyword.trim();
    if (!kw) return [{ text: displayDesc, bold: false }];
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${escaped})`, 'gi');
    return displayDesc.split(regex).map((part) => ({
      text: part,
      bold: part.toLowerCase() === kw.toLowerCase(),
    }));
  }, [displayDesc, boldKeyword]);

  const handleCopyHtml = async () => {
    const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const snippet = `<title>${esc(title.trim())}</title>\n<meta name="description" content="${esc(description.trim())}" />`;
    const ok = await copyToClipboard(snippet);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setTitle(DEFAULTS.title);
    setDescription(DEFAULTS.description);
    setUrl(DEFAULTS.url);
    setSiteName(DEFAULTS.siteName);
    setDatePrefix(DEFAULTS.datePrefix);
    setBoldKeyword(DEFAULTS.boldKeyword);
  };

  const titleStatus =
    titlePx > titleMaxPx ? 'Truncated' : title.length < 25 ? 'Short' : 'Optimal';
  const descStatus =
    descPx > descMaxPx ? 'Truncated' : description.length < 70 ? 'Short' : 'Optimal';

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="serp-title" className="font-medium text-slate-600 dark:text-slate-300">
                SEO Title Tag
              </label>
              <span
                className={`font-mono tabular-nums ${
                  titlePx > titleMaxPx
                    ? 'text-red-600 dark:text-red-400 font-semibold'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {title.length} chars · ~{titlePx}/{titleMaxPx}px ({titleStatus})
              </span>
            </div>
            <input
              id="serp-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full transition-all ${
                  titlePx > titleMaxPx ? 'bg-red-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (titlePx / titleMaxPx) * 100)}%` }}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="serp-desc" className="font-medium text-slate-600 dark:text-slate-300">
                Meta Description
              </label>
              <span
                className={`font-mono tabular-nums ${
                  descPx > descMaxPx
                    ? 'text-red-600 dark:text-red-400 font-semibold'
                    : 'text-emerald-600 dark:text-emerald-400'
                }`}
              >
                {description.length} chars · ~{descPx}/{descMaxPx}px ({descStatus})
              </span>
            </div>
            <textarea
              id="serp-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
            <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className={`h-full transition-all ${
                  descPx > descMaxPx ? 'bg-red-500' : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.min(100, (descPx / descMaxPx) * 100)}%` }}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="serp-url" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Page URL
              </label>
              <input
                id="serp-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="serp-site" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Site Name
              </label>
              <input
                id="serp-site"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="serp-date" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Date Prefix (Optional)
              </label>
              <input
                id="serp-date"
                type="text"
                value={datePrefix}
                onChange={(e) => setDatePrefix(e.target.value)}
                placeholder="e.g., Dec 6, 2026"
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="serp-kw" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Highlight Search Query (Optional)
              </label>
              <input
                id="serp-kw"
                type="text"
                value={boldKeyword}
                onChange={(e) => setBoldKeyword(e.target.value)}
                placeholder="Keyword to bold in snippet"
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={handleCopyHtml}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied Tags' : 'Copy Title & Meta'}
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Live Google Search Preview
            </span>
            <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 p-0.5">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  device === 'desktop'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-medium ${
                  device === 'mobile'
                    ? 'bg-blue-600 text-white'
                    : 'text-slate-600 dark:text-slate-300'
                }`}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>
          </div>

          <div
            className={`mx-auto rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-950 p-5 shadow-sm transition-all ${
              device === 'mobile' ? 'max-w-[380px]' : 'w-full'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/50 text-xs font-bold text-blue-700 dark:text-blue-300 uppercase">
                {(siteName.trim() || host)[0] ?? 'W'}
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-slate-900 dark:text-slate-100">
                  {siteName.trim() || host}
                </p>
                <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">{trail}</p>
              </div>
            </div>

            <h3 className="mt-2.5 text-lg font-medium leading-snug text-[#1a0dab] dark:text-[#8ab4f8]">
              {displayTitle}
            </h3>

            <p className="mt-1 text-[13px] leading-relaxed text-[#4d5156] dark:text-[#bdc1c6]">
              {highlightedDescParts.map((part, idx) =>
                part.bold ? (
                  <strong key={idx} className="font-semibold text-slate-900 dark:text-white">
                    {part.text}
                  </strong>
                ) : (
                  <React.Fragment key={idx}>{part.text}</React.Fragment>
                )
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
