import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_LINES = `New York
London
Toronto
Sydney
London
New York
Melbourne
toronto
Dublin`;

export const RemoveDuplicateLinesTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_LINES);
  const [caseSensitive, setCaseSensitive] = useState<boolean>(false);
  const [trimLines, setTrimLines] = useState<boolean>(true);
  const [removeEmpty, setRemoveEmpty] = useState<boolean>(true);
  const [sortOutput, setSortOutput] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const result = useMemo(() => {
    if (!input) {
      return { output: '', originalCount: 0, uniqueCount: 0, removedCount: 0 };
    }
    const rawLines = input.split(/\r?\n/);
    const seen = new Set<string>();
    const unique: string[] = [];

    for (const raw of rawLines) {
      const processed = trimLines ? raw.trim() : raw;
      if (removeEmpty && processed.trim() === '') continue;
      const key = caseSensitive ? processed : processed.toLowerCase();
      if (!seen.has(key)) {
        seen.add(key);
        unique.push(processed);
      }
    }

    if (sortOutput) {
      unique.sort((a, b) =>
        a.localeCompare(b, undefined, { sensitivity: caseSensitive ? 'variant' : 'base', numeric: true })
      );
    }

    return {
      output: unique.join('\n'),
      originalCount: rawLines.length,
      uniqueCount: unique.length,
      removedCount: Math.max(0, rawLines.length - unique.length),
    };
  }, [input, caseSensitive, trimLines, removeEmpty, sortOutput]);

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
        {[
          { label: 'Original Lines', value: result.originalCount.toLocaleString() },
          { label: 'Unique Kept', value: result.uniqueCount.toLocaleString() },
          { label: 'Lines Removed', value: result.removedCount.toLocaleString() },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="mt-1 font-mono text-xl font-semibold tabular-nums text-slate-900 dark:text-white">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={caseSensitive}
              onChange={(e) => setCaseSensitive(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Case-sensitive
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={trimLines}
              onChange={(e) => setTrimLines(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Trim spaces
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={removeEmpty}
              onChange={(e) => setRemoveEmpty(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Remove blank lines
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={sortOutput}
              onChange={(e) => setSortOutput(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Sort A–Z
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_LINES)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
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
          <label htmlFor="dedup-input" className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Input List (One Item Per Line)
          </label>
          <textarea
            id="dedup-input"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste lines containing duplicates..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="dedup-output" className="font-semibold text-slate-700 dark:text-slate-200">
              Deduplicated Result
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.output}
                onClick={() => downloadTextFile(result.output, 'unique-lines.txt')}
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
            id="dedup-output"
            readOnly
            rows={10}
            value={result.output}
            placeholder="Unique lines will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
};
