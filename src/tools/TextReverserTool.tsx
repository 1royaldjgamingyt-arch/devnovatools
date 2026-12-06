import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

type ReverseMode = 'characters' | 'words' | 'each-word' | 'lines';

const SAMPLE_TEXT = `DevNovaTools makes everyday text tasks effortless.
Reverse characters, flip word order, or invert entire lists locally.`;

function reverseStringUnicode(str: string): string {
  return Array.from(str).reverse().join('');
}

export const TextReverserTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_TEXT);
  const [mode, setMode] = useState<ReverseMode>('characters');
  const [copied, setCopied] = useState<boolean>(false);

  const output = useMemo(() => {
    if (!input) return '';
    switch (mode) {
      case 'characters':
        return reverseStringUnicode(input);
      case 'words':
        return input
          .split(/\r?\n/)
          .map((line) => line.trim().split(/\s+/).filter(Boolean).reverse().join(' '))
          .join('\n');
      case 'each-word':
        return input.replace(/[^\s]+/g, (word) => reverseStringUnicode(word));
      case 'lines':
        return input.split(/\r?\n/).reverse().join('\n');
    }
  }, [input, mode]);

  const handleCopy = async () => {
    if (!output) return;
    if (await copyToClipboard(output)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div role="group" aria-label="Reverse mode" className="flex flex-wrap gap-1.5">
          {[
            { id: 'characters' as const, label: 'Reverse Characters' },
            { id: 'words' as const, label: 'Reverse Word Order' },
            { id: 'each-word' as const, label: 'Reverse Each Word' },
            { id: 'lines' as const, label: 'Reverse Lines' },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setMode(opt.id)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === opt.id
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_TEXT)}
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
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <label htmlFor="reverse-input" className="font-semibold text-slate-700 dark:text-slate-200">
              Original Text
            </label>
            <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {input.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id="reverse-input"
            rows={8}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Type or paste text to reverse..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="reverse-output" className="font-semibold text-slate-700 dark:text-slate-200">
              Reversed Result
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'reversed-text.txt')}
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
            id="reverse-output"
            readOnly
            rows={8}
            value={output}
            placeholder="Reversed text will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
};
