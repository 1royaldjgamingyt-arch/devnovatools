import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const DEFAULTS = {
  ogType: 'website',
  title: 'DevNovaTools — Everything You Need. All in One Place.',
  description:
    'Free privacy-first browser utilities for images, PDFs, text, calculators, colors, and developers. Zero signups or watermarks.',
  url: 'https://devnovatools.com/',
  siteName: 'DevNovaTools',
  imageUrl: 'https://devnovatools.com/og-preview.png',
  imageAlt: 'DevNovaTools online utility platform preview',
  locale: 'en_US',
  twitterCard: 'summary_large_image',
  twitterSite: '',
};

function esc(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export const OpenGraphGeneratorTool: React.FC = () => {
  const [ogType, setOgType] = useState<string>(DEFAULTS.ogType);
  const [title, setTitle] = useState<string>(DEFAULTS.title);
  const [description, setDescription] = useState<string>(DEFAULTS.description);
  const [url, setUrl] = useState<string>(DEFAULTS.url);
  const [siteName, setSiteName] = useState<string>(DEFAULTS.siteName);
  const [imageUrl, setImageUrl] = useState<string>(DEFAULTS.imageUrl);
  const [imageAlt, setImageAlt] = useState<string>(DEFAULTS.imageAlt);
  const [locale, setLocale] = useState<string>(DEFAULTS.locale);
  const [twitterCard, setTwitterCard] = useState<string>(DEFAULTS.twitterCard);
  const [twitterSite, setTwitterSite] = useState<string>(DEFAULTS.twitterSite);
  const [copied, setCopied] = useState<boolean>(false);

  const hostLabel = useMemo(() => {
    try {
      return new URL(url.trim()).hostname.toUpperCase();
    } catch {
      return 'EXAMPLE.COM';
    }
  }, [url]);

  const generatedTags = useMemo(() => {
    const lines: string[] = ['<!-- Open Graph / Social Share Metadata -->'];
    if (ogType) lines.push(`<meta property="og:type" content="${esc(ogType)}" />`);
    if (url.trim()) lines.push(`<meta property="og:url" content="${esc(url.trim())}" />`);
    if (siteName.trim()) lines.push(`<meta property="og:site_name" content="${esc(siteName.trim())}" />`);
    if (title.trim()) lines.push(`<meta property="og:title" content="${esc(title.trim())}" />`);
    if (description.trim()) {
      lines.push(`<meta property="og:description" content="${esc(description.trim())}" />`);
    }
    if (imageUrl.trim()) {
      lines.push(`<meta property="og:image" content="${esc(imageUrl.trim())}" />`);
      if (imageAlt.trim()) {
        lines.push(`<meta property="og:image:alt" content="${esc(imageAlt.trim())}" />`);
      }
    }
    if (locale.trim()) lines.push(`<meta property="og:locale" content="${esc(locale.trim())}" />`);

    lines.push('');
    lines.push('<!-- Twitter / X Card -->');
    lines.push(`<meta name="twitter:card" content="${esc(twitterCard)}" />`);
    if (twitterSite.trim()) {
      const handle = twitterSite.trim().startsWith('@') ? twitterSite.trim() : `@${twitterSite.trim()}`;
      lines.push(`<meta name="twitter:site" content="${esc(handle)}" />`);
    }
    if (title.trim()) lines.push(`<meta name="twitter:title" content="${esc(title.trim())}" />`);
    if (description.trim()) {
      lines.push(`<meta name="twitter:description" content="${esc(description.trim())}" />`);
    }
    if (imageUrl.trim()) {
      lines.push(`<meta name="twitter:image" content="${esc(imageUrl.trim())}" />`);
    }
    return lines.join('\n');
  }, [ogType, title, description, url, siteName, imageUrl, imageAlt, locale, twitterCard, twitterSite]);

  const handleCopy = async () => {
    const ok = await copyToClipboard(generatedTags);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setOgType(DEFAULTS.ogType);
    setTitle(DEFAULTS.title);
    setDescription(DEFAULTS.description);
    setUrl(DEFAULTS.url);
    setSiteName(DEFAULTS.siteName);
    setImageUrl(DEFAULTS.imageUrl);
    setImageAlt(DEFAULTS.imageAlt);
    setLocale(DEFAULTS.locale);
    setTwitterCard(DEFAULTS.twitterCard);
    setTwitterSite(DEFAULTS.twitterSite);
  };

  const handleClear = () => {
    setTitle('');
    setDescription('');
    setUrl('');
    setSiteName('');
    setImageUrl('');
    setImageAlt('');
    setTwitterSite('');
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3.5">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="og-type" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:type
              </label>
              <select
                id="og-type"
                value={ogType}
                onChange={(e) => setOgType(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="website">website</option>
                <option value="article">article</option>
                <option value="product">product</option>
                <option value="profile">profile</option>
              </select>
            </div>
            <div>
              <label htmlFor="og-tw-card" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Twitter Card Style
              </label>
              <select
                id="og-tw-card"
                value={twitterCard}
                onChange={(e) => setTwitterCard(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              >
                <option value="summary_large_image">summary_large_image</option>
                <option value="summary">summary</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="og-title" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              og:title
            </label>
            <input
              id="og-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="og-desc" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              og:description
            </label>
            <textarea
              id="og-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="og-url" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:url
              </label>
              <input
                id="og-url"
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="og-site" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:site_name
              </label>
              <input
                id="og-site"
                type="text"
                value={siteName}
                onChange={(e) => setSiteName(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="og-img" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:image URL (1200×630 recommended)
              </label>
              <input
                id="og-img"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="og-alt" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:image:alt
              </label>
              <input
                id="og-alt"
                type="text"
                value={imageAlt}
                onChange={(e) => setImageAlt(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="og-locale" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                og:locale
              </label>
              <input
                id="og-locale"
                type="text"
                value={locale}
                onChange={(e) => setLocale(e.target.value)}
                placeholder="en_US"
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
            <div>
              <label htmlFor="og-tw-handle" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Twitter @handle (optional)
              </label>
              <input
                id="og-tw-handle"
                type="text"
                value={twitterSite}
                onChange={(e) => setTwitterSite(e.target.value)}
                placeholder="@yourbrand"
                className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs text-slate-900 dark:text-white"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 dark:border-slate-800 pt-3">
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Sample
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
            <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Social Share Card Preview (1.91:1)
            </p>
            <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950">
              <div className="flex aspect-[1.91/1] w-full flex-col items-center justify-center bg-gradient-to-br from-blue-600/20 via-indigo-600/20 to-violet-600/20 px-6 text-center">
                <span className="font-mono text-[11px] uppercase tracking-wider text-blue-700 dark:text-blue-300">
                  1200 × 630 Social Banner
                </span>
                <p className="mt-1 max-w-full truncate font-mono text-xs text-slate-600 dark:text-slate-400">
                  {imageUrl || 'No og:image URL configured'}
                </p>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-800 p-3.5 space-y-1">
                <p className="text-[11px] font-medium tracking-wide text-slate-500 dark:text-slate-400">
                  {hostLabel}
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white line-clamp-2">
                  {title || 'Untitled Social Share Card'}
                </p>
                <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                  {description || 'Your Open Graph description appears here.'}
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Open Graph HTML Tags
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadTextFile(generatedTags, 'open-graph-tags.html', 'text/html;charset=utf-8')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Tags'}
                </button>
              </div>
            </div>
            <pre className="max-h-56 overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {generatedTags}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
};
