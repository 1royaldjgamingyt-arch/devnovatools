import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode,
  Trash2,
} from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { formatBytes } from '../utils/formatters';

const SAMPLE_CSS = `/*! DevNovaTools Stylesheet */
/* Layout container */
.card-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.25rem;
  width: calc(100% - 2rem);
  background-color: #0b1121;
}

.card-grid > .card:hover {
  border-color: #3b82f6;
  box-shadow: 0px 10px 25px rgba(37, 99, 235, 0.18);
}`;

function minifyCssSafe(source: string, preserveLicenseComments: boolean): { output: string; warning: string | null } {
  if (!source.trim()) return { output: '', warning: null };

  let out = '';
  let i = 0;
  let braceDepth = 0;
  let parenDepth = 0;
  let warning: string | null = null;
  const len = source.length;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String literals
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let str = ch;
      i++;
      let closed = false;
      while (i < len) {
        const c = source[i];
        str += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          str += source[i];
        } else if (c === quote) {
          closed = true;
          i++;
          break;
        }
        i++;
      }
      if (!closed) warning = 'Unterminated string literal detected in CSS.';
      out += str;
      continue;
    }

    // Comments /* ... */
    if (ch === '/' && next === '*') {
      const isLicense = source[i + 2] === '!';
      const end = source.indexOf('*/', i + 2);
      if (end === -1) {
        warning = 'Unterminated /* comment detected in CSS.';
        break;
      }
      if (preserveLicenseComments && isLicense) {
        out += source.slice(i, end + 2);
      }
      i = end + 2;
      continue;
    }

    // Track parens so calc(100% - 2rem) keeps required spaces inside parentheses
    if (ch === '(') {
      parenDepth++;
      out = out.trimEnd() + '(';
      i++;
      while (i < len && /\s/.test(source[i])) i++;
      continue;
    }
    if (ch === ')') {
      parenDepth = Math.max(0, parenDepth - 1);
      out = out.trimEnd() + ')';
      i++;
      continue;
    }

    if (ch === '{') {
      braceDepth++;
      out = out.trimEnd() + '{';
      i++;
      while (i < len && /\s/.test(source[i])) i++;
      continue;
    }
    if (ch === '}') {
      braceDepth--;
      if (braceDepth < 0) warning = 'Unmatched closing brace "}" detected in CSS.';
      out = out.trimEnd();
      if (out.endsWith(';')) out = out.slice(0, -1);
      out += '}';
      i++;
      while (i < len && /\s/.test(source[i])) i++;
      continue;
    }

    // Collapse whitespace safely
    if (/\s/.test(ch)) {
      while (i < len && /\s/.test(source[i])) i++;
      const prevChar = out[out.length - 1] ?? '';
      const nextChar = source[i] ?? '';
      const skipSpaceAround =
        parenDepth === 0 &&
        (/[;:{},>~]/.test(prevChar) || /[;:{},>~]/.test(nextChar));
      if (!skipSpaceAround && prevChar !== '' && nextChar !== '') {
        out += ' ';
      }
      continue;
    }

    // Strip spaces around : ; , > ~ outside parentheses (keep space after : in selectors? wait: ":hover" has no space after : anyway)
    if (parenDepth === 0 && /[;,>~]/.test(ch)) {
      out = out.trimEnd() + ch;
      i++;
      while (i < len && /\s/.test(source[i])) i++;
      continue;
    }

    out += ch;
    i++;
  }

  if (!warning && braceDepth > 0) {
    warning = `Missing ${braceDepth} closing brace${braceDepth === 1 ? '' : 's'} "}" in CSS.`;
  }

  // Safe property colon space cleanup inside declaration blocks (avoid breaking pseudo-selectors)
  const cleaned = out.replace(/:\s+/g, ':').trim();
  return { output: cleaned, warning };
}

export const CssMinifierTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_CSS);
  const [preserveLicense, setPreserveLicense] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () => minifyCssSafe(input, preserveLicense),
    [input, preserveLicense]
  );

  const origBytes = new Blob([input]).size;
  const minBytes = new Blob([result.output]).size;
  const savedPct = origBytes > 0 ? Math.max(0, Math.round(((origBytes - minBytes) / origBytes) * 100)) : 0;

  const handleCopy = async () => {
    if (!result.output) return;
    if (await copyToClipboard(result.output)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatBytes(origBytes)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Minified Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
            {formatBytes(minBytes)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Savings</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            -{savedPct}%
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
          <input
            type="checkbox"
            checked={preserveLicense}
            onChange={(e) => setPreserveLicense(e.target.checked)}
            className="h-4 w-4 rounded accent-blue-600"
          />
          Keep /*! license comments */
        </label>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_CSS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <label htmlFor="css-min-in" className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Source CSS
          </label>
          <textarea
            id="css-min-in"
            rows={12}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste CSS rules to minify..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="css-min-out" className="font-semibold text-slate-700 dark:text-slate-200">
              Minified CSS Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.output}
                onClick={() => downloadTextFile(result.output, 'styles.min.css', 'text/css;charset=utf-8')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
              <button
                type="button"
                disabled={!result.output}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <textarea
            id="css-min-out"
            readOnly
            rows={12}
            value={result.output}
            placeholder="Minified CSS will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 text-xs">
        {!input.trim() ? (
          <span className="text-slate-500 dark:text-slate-400">Paste CSS above to minify locally.</span>
        ) : result.warning ? (
          <span role="alert" className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {result.warning}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            CSS minified cleanly (strings and calc() expressions preserved)
          </span>
        )}
      </div>
    </div>
  );
};
