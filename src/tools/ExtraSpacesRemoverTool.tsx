import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, FileText, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_MESSY = `   DevNovaTools    cleans   extra   spaces   and    tabs   automatically.   

   Paste   text copied   from   PDFs,    emails,  or   spreadsheets.


   Every   line    comes   out    tidy   and   ready   to   publish.   `;

export const ExtraSpacesRemoverTool: React.FC = () => {
  const [input, setInput] = useState<string>(SAMPLE_MESSY);
  const [collapseSpaces, setCollapseSpaces] = useState<boolean>(true);
  const [trimEachLine, setTrimEachLine] = useState<boolean>(true);
  const [removeAllBlankLines, setRemoveAllBlankLines] = useState<boolean>(false);
  const [collapseBlankLines, setCollapseBlankLines] = useState<boolean>(true);
  const [singleLine, setSingleLine] = useState<boolean>(false);
  const [copied, setCopied] = useState<boolean>(false);

  const output = useMemo(() => {
    if (!input) return '';
    if (singleLine) {
      return input.replace(/\s+/g, ' ').trim();
    }

    let lines = input.replace(/\r\n/g, '\n').split('\n');
    lines = lines.map((line) => {
      let next = line;
      if (collapseSpaces) next = next.replace(/[ \t]+/g, ' ');
      if (trimEachLine) next = next.trim();
      return next;
    });

    if (removeAllBlankLines) {
      lines = lines.filter((line) => line.trim() !== '');
    } else if (collapseBlankLines) {
      const collapsed: string[] = [];
      let prevBlank = false;
      for (const line of lines) {
        const isBlank = line.trim() === '';
        if (isBlank && prevBlank) continue;
        collapsed.push(line);
        prevBlank = isBlank;
      }
      lines = collapsed;
    }

    return lines.join('\n').trim();
  }, [input, collapseSpaces, trimEachLine, removeAllBlankLines, collapseBlankLines, singleLine]);

  const removedChars = Math.max(0, input.length - output.length);

  const handleCopy = async () => {
    if (!output) return;
    if (await copyToClipboard(output)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Before', value: `${input.length.toLocaleString()} chars` },
          { label: 'After', value: `${output.length.toLocaleString()} chars` },
          { label: 'Whitespace Removed', value: `${removedChars.toLocaleString()} chars` },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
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
              checked={collapseSpaces}
              disabled={singleLine}
              onChange={(e) => setCollapseSpaces(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Collapse multiple spaces &amp; tabs
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={trimEachLine}
              disabled={singleLine}
              onChange={(e) => setTrimEachLine(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Trim line edges
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={collapseBlankLines}
              disabled={singleLine || removeAllBlankLines}
              onChange={(e) => setCollapseBlankLines(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Collapse extra blank lines
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={removeAllBlankLines}
              disabled={singleLine}
              onChange={(e) => setRemoveAllBlankLines(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Remove all blank lines
          </label>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={singleLine}
              onChange={(e) => setSingleLine(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Join into single line
          </label>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_MESSY)}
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
          <label htmlFor="spaces-input" className="mb-2.5 block text-xs font-semibold text-slate-700 dark:text-slate-200">
            Text with Extra Whitespace
          </label>
          <textarea
            id="spaces-input"
            rows={9}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Paste text with double spaces, tabs, or blank lines..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
            <label htmlFor="spaces-output" className="font-semibold text-slate-700 dark:text-slate-200">
              Cleaned Text
            </label>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!output}
                onClick={() => downloadTextFile(output, 'cleaned-text.txt')}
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
            id="spaces-output"
            readOnly
            rows={9}
            value={output}
            placeholder="Cleaned text will appear here..."
            className="w-full resize-y rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-sm leading-relaxed text-slate-900 dark:text-slate-100"
          />
        </div>
      </div>
    </div>
  );
};
