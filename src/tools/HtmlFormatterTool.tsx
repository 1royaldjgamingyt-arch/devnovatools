import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileCode,
  Minimize2,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import { formatBytes } from '../utils/formatters';

const SAMPLE_HTML = `<!doctype html><html lang="en"><head><meta charset="UTF-8"><title>DevNovaTools</title></head><body><main class="container"><h1>Welcome to DevNovaTools</h1><p>Format raw or minified HTML safely without executing scripts.</p><ul><li>Fast</li><li>Private</li><li>Free</li></ul></main></body></html>`;

const VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
]);

const RAW_TEXT_TAGS = new Set(['pre', 'code', 'textarea', 'script', 'style']);

type IndentStyle = '2' | '4' | 'tab';

function formatHtmlSafe(source: string, indentUnit: string): { formatted: string; warning: string | null } {
  const trimmed = source.trim();
  if (!trimmed) return { formatted: '', warning: null };

  // Tokenize comments, doctype, tags, and text purely as strings (never uses innerHTML)
  const tokenRegex = /(<!--[\s\S]*?-->|<!DOCTYPE[^>]*>|<\/?[a-zA-Z][^>]*>|[^<]+)/gi;
  const rawTokens = trimmed.match(tokenRegex) ?? [];

  const lines: string[] = [];
  const tagStack: string[] = [];
  let rawTagActive: string | null = null;
  let warning: string | null = null;

  for (const token of rawTokens) {
    if (rawTagActive) {
      const closeMatch = new RegExp(`^<\\/${rawTagActive}\\s*>$`, 'i').test(token.trim());
      if (closeMatch) {
        if (tagStack.length > 0 && tagStack[tagStack.length - 1] === rawTagActive) {
          tagStack.pop();
        }
        rawTagActive = null;
        lines.push(`${indentUnit.repeat(tagStack.length)}${token.trim()}`);
      } else {
        lines.push(token);
      }
      continue;
    }

    // HTML comments or DOCTYPE
    if (/^<!--/.test(token) || /^<!DOCTYPE/i.test(token)) {
      lines.push(`${indentUnit.repeat(tagStack.length)}${token.trim()}`);
      continue;
    }

    // Closing tag
    const closingMatch = /^<\/([a-zA-Z0-9:-]+)\s*>$/.exec(token.trim());
    if (closingMatch) {
      const tagName = closingMatch[1].toLowerCase();
      if (tagStack.length > 0 && tagStack[tagStack.length - 1] === tagName) {
        tagStack.pop();
      } else {
        const idx = tagStack.lastIndexOf(tagName);
        if (idx >= 0) {
          warning = `Tag nesting mismatch detected near </${tagName}>.`;
          tagStack.splice(idx);
        } else {
          warning = `Unexpected closing tag </${tagName}> with no matching opening tag.`;
        }
      }
      lines.push(`${indentUnit.repeat(tagStack.length)}</${tagName}>`);
      continue;
    }

    // Opening or self-closing tag
    const openingMatch = /^<([a-zA-Z0-9:-]+)([\s\S]*?)(\/?)>$/.exec(token.trim());
    if (openingMatch) {
      const tagName = openingMatch[1].toLowerCase();
      const attrs = openingMatch[2].replace(/\s+/g, ' ').trimEnd();
      const selfClosing = openingMatch[3] === '/' || VOID_TAGS.has(tagName);
      const formattedTag = `<${tagName}${attrs}${openingMatch[3] === '/' ? ' /' : ''}>`;
      lines.push(`${indentUnit.repeat(tagStack.length)}${formattedTag}`);

      if (!selfClosing) {
        tagStack.push(tagName);
        if (RAW_TEXT_TAGS.has(tagName)) {
          rawTagActive = tagName;
        }
      }
      continue;
    }

    // Plain text node
    const textClean = token.replace(/\s+/g, ' ').trim();
    if (textClean) {
      lines.push(`${indentUnit.repeat(tagStack.length)}${textClean}`);
    }
  }

  if (!warning && tagStack.length > 0) {
    warning = `Unclosed tag(s) detected: ${tagStack.map((t) => `<${t}>`).join(', ')}.`;
  }

  return { formatted: lines.join('\n'), warning };
}

function minifyHtmlSafe(source: string): string {
  return source
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export const HtmlFormatterTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_HTML);
  const [indent, setIndent] = useState<IndentStyle>('2');
  const [mode, setMode] = useState<'beautify' | 'minify'>('beautify');
  const [copied, setCopied] = useState<boolean>(false);

  const indentUnit = indent === 'tab' ? '\t' : ' '.repeat(Number(indent));

  const result = useMemo(() => {
    if (!input.trim()) return { output: '', warning: null as string | null };
    if (mode === 'minify') {
      const check = formatHtmlSafe(input, indentUnit);
      return { output: minifyHtmlSafe(input), warning: check.warning };
    }
    const { formatted, warning } = formatHtmlSafe(input, indentUnit);
    return { output: formatted, warning };
  }, [input, indentUnit, mode]);

  const handleCopy = async () => {
    if (!result.output) return;
    if (await copyToClipboard(result.output)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('beautify')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'beautify'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Beautify
          </button>
          <button
            type="button"
            onClick={() => setMode('minify')}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'minify'
                ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                : 'border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Minify
          </button>

          {mode === 'beautify' && (
            <select
              aria-label="HTML indentation"
              value={indent}
              onChange={(e) => setIndent(e.target.value as IndentStyle)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
            >
              <option value="2">2 Spaces</option>
              <option value="4">4 Spaces</option>
              <option value="tab">Tabs</option>
            </select>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_HTML)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <label htmlFor="html-fmt-in" className="font-semibold text-slate-700 dark:text-slate-200">
              HTML Input
            </label>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {formatBytes(new Blob([input]).size)}
            </span>
          </div>
          <textarea
            id="html-fmt-in"
            rows={13}
            spellCheck={false}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste raw or minified HTML markup here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="html-fmt-out" className="font-semibold text-slate-700 dark:text-slate-200">
              {mode === 'beautify' ? 'Formatted HTML' : 'Minified HTML'}
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.output}
                onClick={() => downloadTextFile(result.output, 'formatted.html', 'text/html;charset=utf-8')}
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
            id="html-fmt-out"
            readOnly
            rows={13}
            value={result.output}
            placeholder="Formatted HTML will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3 text-xs">
        {!input.trim() ? (
          <span className="text-slate-500 dark:text-slate-400">Paste HTML above to format safely without DOM execution.</span>
        ) : result.warning ? (
          <span role="alert" className="inline-flex items-center gap-1.5 font-medium text-amber-600 dark:text-amber-400">
            <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {result.warning}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            HTML formatted cleanly with balanced tags
          </span>
        )}
        <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
          Output: {formatBytes(new Blob([result.output]).size)}
        </span>
      </div>
    </div>
  );
};
