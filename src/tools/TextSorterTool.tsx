import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

type SortMode = 'az' | 'za' | 'natural' | 'short-long' | 'long-short' | 'reverse';

const SAMPLE_LIST = `Task 10: Launch production build
Task 2: Configure canonical tags
Alpha utility
Beta converter
Task 1: Design clean cards
Zeta formatter`;

export const TextSorterTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_LIST);
  const [sortMode, setSortMode] = useState<SortMode>('natural');
  const [ignoreCase, setIgnoreCase] = useState<boolean>(true);
  const [removeEmpty, setRemoveEmpty] = useState<boolean>(true);
  const [removeDuplicates, setRemoveDuplicates] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const output = useMemo(() => {
    if (!input) return '';
    let lines = input.split(/\r?\n/);
    if (removeEmpty) {
      lines = lines.filter((line) => line.trim() !== '');
    }
    if (removeDuplicates) {
      const seen = new Set<string>();
      lines = lines.filter((line) => {
        const key = ignoreCase ? line.toLowerCase() : line;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
      });
    }

    const sensitivity = ignoreCase ? 'base' : 'variant';
    const sorted = [...lines];

    switch (sortMode) {
      case 'az':
        sorted.sort((a, b) => a.localeCompare(b, undefined, { sensitivity }));
        break;
      case 'za':
        sorted.sort((a, b) => b.localeCompare(a, undefined, { sensitivity }));
        break;
      case 'natural':
        sorted.sort((a, b) => a.localeCompare(b, undefined, { sensitivity, numeric: true }));
        break;
      case 'short-long':
        sorted.sort((a, b) => a.length - b.length || a.localeCompare(b, undefined, { sensitivity }));
        break;
      case 'long-short':
        sorted.sort((a, b) => b.length - a.length || a.localeCompare(b, undefined, { sensitivity }));
        break;
      case 'reverse':
        sorted.reverse();
        break;
    }

    return sorted.join('\n');
  }, [input, sortMode, ignoreCase, removeEmpty, removeDuplicates]);

  const handleCopy = async () => {
    if (!output) return;
    if (await copyToClipboard(output)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const lineCount = output ? output.split('\n').length : 0;

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="sort-mode" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Sort Order:
            </label>
            <select
              id="sort-mode"
              value={sortMode}
              onChange={(e) => setSortMode(e.target.value as SortMode)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-900 dark:text-white"
            >
              <option value="natural">Natural / Numeric (Task 2 before Task 10)</option>
              <option value="az">Alphabetical (A → Z)</option>
              <option value="za">Reverse Alphabetical (Z → A)</option>
              <option value="short-long">Length (Shortest → Longest)</option>
              <option value="long-short">Length (Longest → Shortest)</option>
              <option value="reverse">Reverse Existing Order</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput(SAMPLE_LIST)}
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

        <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 dark:border-slate-800 pt-3 text-xs font-medium text-slate-700 dark:text-slate-300">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={ignoreCase}
              onChange={(e) => setIgnoreCase(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Ignore capitalization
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
              checked={removeDuplicates}
              onChange={(e) => setRemoveDuplicates(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Remove duplicate lines
          </label>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <label htmlFor="sorter-input" className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Unsorted Lines
          </label>
          <textarea
            id="sorter-input"
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste lines of text to sort..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="sorter-output" className="font-semibold text-slate-700 dark:text-slate-200">
              Sorted Output ({lineCount.toLocaleString()} {lineCount === 1 ? 'line' : 'lines'})
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'sorted-text.txt')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 disabled:opacity-40 whitespace-nowrap"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </button>
              <button
                type="button"
                disabled={!output}
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <textarea
            id="sorter-output"
            readOnly
            rows={10}
            value={output}
            placeholder="Sorted lines will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
};
