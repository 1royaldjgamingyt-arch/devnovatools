import React, { useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_TEXT =
  "Powerful free online tools for everyone. Don't waste time with slow signups—format text cleanly in seconds!";

function toTitleCase(str: string): string {
  // Preserves contractions like "Don't" and "It's" instead of capitalizing after apostrophes
  return str
    .toLowerCase()
    .replace(/(^|[\s(\[{"'—–\-/])([a-z\u00C0-\u024F])/g, (_, prefix: string, ch: string) => {
      return prefix + ch.toUpperCase();
    });
}

function toSentenceCase(str: string): string {
  return str
    .toLowerCase()
    .replace(
      /(^\s*|([.!?]+["')\]]*\s+)|\r?\n+\s*)([a-z\u00C0-\u024F])/g,
      (_, prefix: string, _punct: string, ch: string) => prefix + ch.toUpperCase()
    );
}

function splitWords(str: string): string[] {
  return str
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[^a-zA-Z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toCamelCase(str: string): string {
  const words = splitWords(str);
  return words
    .map((w, idx) =>
      idx === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()
    )
    .join('');
}

function toPascalCase(str: string): string {
  return splitWords(str)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join('');
}

function toSnakeCase(str: string): string {
  return splitWords(str)
    .map((w) => w.toLowerCase())
    .join('_');
}

function toKebabCase(str: string): string {
  return splitWords(str)
    .map((w) => w.toLowerCase())
    .join('-');
}

export const CaseConverterTool: React.FC = () => {
  const [text, setText] = useState<string>(SAMPLE_TEXT);
  const [lastApplied, setLastApplied] = useState<string | null>(null);
  const [copied, setCopied] = useState<boolean>(false);

  const applyTransform = (label: string, nextValue: string) => {
    setText(nextValue);
    setLastApplied(label);
  };

  const actions = [
    { label: 'UPPERCASE', fn: () => applyTransform('UPPERCASE', text.toUpperCase()) },
    { label: 'lowercase', fn: () => applyTransform('lowercase', text.toLowerCase()) },
    { label: 'Title Case', fn: () => applyTransform('Title Case', toTitleCase(text)) },
    { label: 'Sentence Case', fn: () => applyTransform('Sentence Case', toSentenceCase(text)) },
    { label: 'camelCase', fn: () => applyTransform('camelCase', toCamelCase(text)) },
    { label: 'PascalCase', fn: () => applyTransform('PascalCase', toPascalCase(text)) },
    { label: 'snake_case', fn: () => applyTransform('snake_case', toSnakeCase(text)) },
    { label: 'kebab-case', fn: () => applyTransform('kebab-case', toKebabCase(text)) },
  ];

  const handleCopy = async () => {
    if (!text) return;
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownload = () => {
    if (!text) return;
    downloadTextFile(text, 'converted-case.txt');
  };

  const handleReset = () => {
    setText(SAMPLE_TEXT);
    setLastApplied(null);
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="case-converter-input" className="text-sm font-medium text-slate-700 dark:text-slate-300">
            Enter text to transform
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy Result'}
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Sample
            </button>
            <button
              type="button"
              onClick={() => {
                setText('');
                setLastApplied(null);
              }}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
              Clear
            </button>
          </div>
        </div>

        <textarea
          id="case-converter-input"
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setLastApplied(null);
          }}
          rows={7}
          placeholder="Type or paste text to change its case..."
          className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-4 text-sm text-slate-900 dark:text-slate-100"
        />

        <div className="mt-4 flex flex-wrap gap-2">
          {actions.map((action) => {
            const isActive = lastApplied === action.label;
            return (
              <button
                key={action.label}
                type="button"
                disabled={!text}
                onClick={action.fn}
                className={`rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-40 whitespace-nowrap ${
                  isActive
                    ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-800 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400'
                }`}
              >
                {action.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
          <span>
            {wordCount.toLocaleString()} {wordCount === 1 ? 'word' : 'words'} ·{' '}
            {text.length.toLocaleString()} {text.length === 1 ? 'character' : 'characters'}
          </span>
          {lastApplied && (
            <span className="font-sans font-medium text-blue-600 dark:text-blue-400">
              Applied: {lastApplied}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
