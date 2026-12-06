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

const SAMPLE_JS = `/*! Utility helper */
// Calculate discounted price safely
function calculateDiscount(price, percent) {
  if (price < 0 || percent < 0) {
    return 0;
  }
  const discount = (price * percent) / 100;
  const label = "Final price: " + (price - discount).toFixed(2);
  return { total: price - discount, label };
}`;

const REGEX_PRECEDING_KEYWORDS = new Set([
  'return', 'case', 'throw', 'in', 'instanceof', 'typeof', 'void', 'delete', 'new', 'of', 'yield', 'await',
]);

function isIdentChar(ch: string): boolean {
  return /[A-Za-z0-9_$]/.test(ch);
}

/**
 * Pure lexical JavaScript minifier — NEVER evaluates or executes user-provided code.
 * Preserves string literals, template literals, regex literals, and required token boundaries.
 */
function minifyJsLexical(
  source: string,
  options: { preserveLicense: boolean; keepSafeNewlines: boolean }
): { output: string; warning: string | null } {
  if (!source.trim()) return { output: '', warning: null };

  let out = '';
  let i = 0;
  const len = source.length;
  let lastNonWsToken = '';
  let warning: string | null = null;
  let parenDepth = 0;
  let braceDepth = 0;
  let bracketDepth = 0;

  while (i < len) {
    const ch = source[i];
    const next = source[i + 1];

    // String & template literals
    if (ch === '"' || ch === "'" || ch === '`') {
      const quote = ch;
      let lit = ch;
      i++;
      let closed = false;
      while (i < len) {
        const c = source[i];
        lit += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          lit += source[i];
        } else if (c === quote) {
          closed = true;
          i++;
          break;
        }
        i++;
      }
      if (!closed) warning = `Unterminated ${quote === '`' ? 'template' : 'string'} literal detected.`;
      out += lit;
      lastNonWsToken = 'literal';
      continue;
    }

    // Single-line comment //
    if (ch === '/' && next === '/') {
      i += 2;
      while (i < len && source[i] !== '\n' && source[i] !== '\r') i++;
      continue;
    }

    // Multi-line comment /* ... */
    if (ch === '/' && next === '*') {
      const isLicense = source[i + 2] === '!';
      const end = source.indexOf('*/', i + 2);
      if (end === -1) {
        warning = 'Unterminated block comment (/* ... */) detected.';
        break;
      }
      if (options.preserveLicense && isLicense) {
        out += source.slice(i, end + 2) + '\n';
      }
      i = end + 2;
      continue;
    }

    // Regex literal heuristic (when '/' follows operator, delimiter, or keyword)
    const canStartRegex =
      lastNonWsToken === '' ||
      /[=(,:;!?&|[\]{}+\-~*^%<>]/.test(lastNonWsToken) ||
      REGEX_PRECEDING_KEYWORDS.has(lastNonWsToken);

    if (ch === '/' && canStartRegex && next !== '/' && next !== '*') {
      let regex = '/';
      i++;
      let inCharClass = false;
      let closed = false;
      while (i < len) {
        const c = source[i];
        regex += c;
        if (c === '\\' && i + 1 < len) {
          i++;
          regex += source[i];
        } else if (c === '[') {
          inCharClass = true;
        } else if (c === ']') {
          inCharClass = false;
        } else if (c === '/' && !inCharClass) {
          closed = true;
          i++;
          while (i < len && /[a-z]/i.test(source[i])) {
            regex += source[i];
            i++;
          }
          break;
        } else if (c === '\n' || c === '\r') {
          break;
        }
        i++;
      }
      if (!closed) warning = 'Possible unterminated regular expression literal detected.';
      out += regex;
      lastNonWsToken = 'regex';
      continue;
    }

    // Whitespace & newlines
    if (/\s/.test(ch)) {
      let hadNewline = false;
      while (i < len && /\s/.test(source[i])) {
        if (source[i] === '\n' || source[i] === '\r') hadNewline = true;
        i++;
      }
      const prevChar = out[out.length - 1] ?? '';
      const nextChar = source[i] ?? '';
      if (!prevChar || !nextChar) continue;

      const needsSpace =
        (isIdentChar(prevChar) && isIdentChar(nextChar)) ||
        (prevChar === '+' && nextChar === '+') ||
        (prevChar === '-' && nextChar === '-');

      if (hadNewline && options.keepSafeNewlines) {
        const safeBreakAfter = !/[{([,;:=+\-*/&|<>?!]/.test(prevChar);
        const safeBreakBefore = !/[})\],.;:]/.test(nextChar);
        if (safeBreakAfter && safeBreakBefore) {
          out += '\n';
          continue;
        }
      }

      if (needsSpace) {
        out += ' ';
      }
      continue;
    }

    // Identifiers / keywords
    if (isIdentChar(ch)) {
      let word = '';
      while (i < len && isIdentChar(source[i])) {
        word += source[i];
        i++;
      }
      out += word;
      lastNonWsToken = word;
      continue;
    }

    // Track balanced punctuation for helpful syntax warnings
    if (ch === '(') parenDepth++;
    else if (ch === ')') parenDepth--;
    else if (ch === '{') braceDepth++;
    else if (ch === '}') braceDepth--;
    else if (ch === '[') bracketDepth++;
    else if (ch === ']') bracketDepth--;

    out += ch;
    lastNonWsToken = ch;
    i++;
  }

  if (!warning) {
    if (braceDepth !== 0) warning = 'Unbalanced curly braces { } detected in JavaScript.';
    else if (parenDepth !== 0) warning = 'Unbalanced parentheses ( ) detected in JavaScript.';
    else if (bracketDepth !== 0) warning = 'Unbalanced square brackets [ ] detected in JavaScript.';
  }

  return { output: out.trim(), warning };
}

export const JsMinifierTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_JS);
  const [preserveLicense, setPreserveLicense] = useState<boolean>(false);
  const [keepSafeNewlines, setKeepSafeNewlines] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(
    () => minifyJsLexical(input, { preserveLicense, keepSafeNewlines }),
    [input, preserveLicense, keepSafeNewlines]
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
          <p className="text-xs text-slate-500 dark:text-slate-400">Size Reduction</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            -{savedPct}%
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={keepSafeNewlines}
              onChange={(e) => setKeepSafeNewlines(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            ASI-safe statement newlines (recommended if semicolons are omitted)
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={preserveLicense}
              onChange={(e) => setPreserveLicense(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Keep /*! license comments */
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JS)}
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
          <label htmlFor="js-min-in" className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Source JavaScript (Static — Never Executed)
          </label>
          <textarea
            id="js-min-in"
            rows={12}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste JavaScript code to minify safely..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="js-min-out" className="font-semibold text-slate-700 dark:text-slate-200">
              Minified Output
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.output}
                onClick={() =>
                  downloadTextFile(result.output, 'script.min.js', 'application/javascript;charset=utf-8')
                }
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
            id="js-min-out"
            readOnly
            rows={12}
            value={result.output}
            placeholder="Minified JavaScript will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 text-xs">
        {!input.trim() ? (
          <span className="text-slate-500 dark:text-slate-400">
            Paste JavaScript above to minify statically without executing code.
          </span>
        ) : result.warning ? (
          <span role="alert" className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {result.warning}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            JavaScript minified safely via static tokenization (zero code execution)
          </span>
        )}
      </div>
    </div>
  );
};
