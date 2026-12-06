import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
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

const SAMPLE_JSON = `{
  "platform": "DevNovaTools",
  "regions": ["USA", "UK", "Canada", "Australia"],
  "pricing": { "currency": "USD", "cost": 0, "watermarks": false },
  "privacy": { "clientSideOnly": true, "accountRequired": false }
}`;

type IndentOption = '2' | '4' | 'tab';

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function getLineColumnFromOffset(source: string, offset: number): { line: number; column: number } {
  const safeOffset = Math.max(0, Math.min(offset, source.length));
  const slice = source.slice(0, safeOffset);
  const lines = slice.split('\n');
  return {
    line: lines.length,
    column: lines[lines.length - 1].length + 1,
  };
}

function formatJsonError(source: string, rawMessage: string): string {
  let detail = rawMessage;
  const posMatch = rawMessage.match(/position\s+(\d+)/i);
  if (posMatch && !/line\s+\d+/i.test(rawMessage)) {
    const offset = Number(posMatch[1]);
    if (Number.isFinite(offset)) {
      const { line, column } = getLineColumnFromOffset(source, offset);
      detail = `${rawMessage} (Line ${line}, Column ${column})`;
    }
  }

  // Provide helpful syntax hints for the two most common JSON mistakes
  if (/,\s*[}\]]/.test(source)) {
    detail += ' — Hint: Remove trailing commas before } or ].';
  } else if (/['][^']*[']\s*:/.test(source)) {
    detail += ' — Hint: JSON requires double quotes (") around property names.';
  }

  return detail;
}

export const JsonFormatterTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_JSON);
  const [indent, setIndent] = useState<IndentOption>('2');
  const [copied, setCopied] = useState<boolean>(false);

  const validation = useMemo(() => {
    if (!input.trim()) {
      return { hasValue: false, isValid: false, parsed: undefined as unknown, errorMessage: null as string | null };
    }
    try {
      const parsed = JSON.parse(input);
      return { hasValue: true, isValid: true, parsed, errorMessage: null };
    } catch (err) {
      const raw = err instanceof Error ? err.message : 'Invalid JSON syntax.';
      return {
        hasValue: true,
        isValid: false,
        parsed: undefined,
        errorMessage: formatJsonError(input, raw),
      };
    }
  }, [input]);

  const indentArg = indent === 'tab' ? '\t' : Number(indent);

  const handleFormat = () => {
    if (validation.isValid) {
      setInput(JSON.stringify(validation.parsed, null, indentArg));
    }
  };

  const handleMinify = () => {
    if (validation.isValid) {
      setInput(JSON.stringify(validation.parsed));
    }
  };

  const handleSortKeys = () => {
    if (validation.isValid) {
      setInput(JSON.stringify(sortObjectKeys(validation.parsed), null, indentArg));
    }
  };

  const handleCopy = async () => {
    if (!input) return;
    const ok = await copyToClipboard(input);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!validation.isValid) return;
    downloadTextFile(input, 'formatted.json', 'application/json;charset=utf-8');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleFormat}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
          >
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            Beautify
          </button>
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleMinify}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            Minify
          </button>
          <button
            type="button"
            disabled={!validation.isValid}
            onClick={handleSortKeys}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            Sort Keys
          </button>
          <select
            aria-label="Indentation size"
            value={indent}
            onChange={(e) => setIndent(e.target.value as IndentOption)}
            className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs text-slate-800 dark:text-slate-200"
          >
            <option value="2">2 Spaces</option>
            <option value="4">4 Spaces</option>
            <option value="tab">Tabs</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JSON)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <FileCode className="h-3.5 w-3.5" aria-hidden="true" />
            Sample
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={!input}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!validation.isValid}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download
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

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <textarea
          aria-label="JSON payload editor"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          rows={14}
          spellCheck={false}
          placeholder='Paste raw JSON here, e.g. {"hello": "world"}'
          className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-4 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
          {!validation.hasValue ? (
            <span className="text-slate-500 dark:text-slate-400">
              Paste JSON to validate automatically.
            </span>
          ) : validation.errorMessage ? (
            <span role="alert" className="inline-flex items-start gap-1.5 font-medium text-red-600 dark:text-red-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Invalid JSON: {validation.errorMessage}</span>
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 font-medium text-emerald-600 dark:text-emerald-400">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Valid JSON syntax
            </span>
          )}
          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {new Blob([input]).size.toLocaleString()} bytes · {input ? input.split('\n').length : 0} lines
          </span>
        </div>
      </div>
    </div>
  );
};
