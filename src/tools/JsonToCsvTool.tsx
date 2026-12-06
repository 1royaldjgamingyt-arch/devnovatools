import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_JSON = JSON.stringify(
  [
    { id: 1, name: 'Alice Johnson', location: { city: 'Austin', country: 'USA' }, plan: 'Pro' },
    { id: 2, name: 'Liam Smith', location: { city: 'London', country: 'UK' }, plan: 'Free' },
    { id: 3, name: 'Chloe Martin', location: { city: 'Toronto', country: 'Canada' }, plan: 'Team' },
  ],
  null,
  2
);

function flattenObject(obj: Record<string, unknown>, prefix = ''): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
      Object.assign(out, flattenObject(v as Record<string, unknown>, key));
    } else {
      out[key] = v;
    }
  }
  return out;
}

function escapeCsvCell(value: unknown, delimiter: string): string {
  if (value === null || value === undefined) return '';
  const str = typeof value === 'object' ? JSON.stringify(value) : String(value);
  const needsQuotes =
    str.includes(delimiter) || str.includes('"') || str.includes('\n') || str.includes('\r');
  if (!needsQuotes) return str;
  return `"${str.replace(/"/g, '""')}"`;
}

export const JsonToCsvTool: React.FC = () => {
  const [jsonInput, setJsonInput] = useState<string>(SAMPLE_JSON);
  const [delimiter, setDelimiter] = useState<',' | ';' | '\t'>(',');
  const [flattenNested, setFlattenNested] = useState<boolean>(true);
  const [includeHeader, setIncludeHeader] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const conversion = useMemo(() => {
    const trimmed = jsonInput.trim();
    if (!trimmed) {
      return { csv: '', headers: [] as string[], previewRows: [] as string[][], error: null };
    }
    try {
      const parsed: unknown = JSON.parse(trimmed);
      let items: Record<string, unknown>[];

      if (Array.isArray(parsed)) {
        if (parsed.length === 0) {
          return { csv: '', headers: [], previewRows: [], error: 'JSON array is empty.' };
        }
        items = parsed.map((entry) =>
          entry !== null && typeof entry === 'object' && !Array.isArray(entry)
            ? (entry as Record<string, unknown>)
            : { value: entry }
        );
      } else if (parsed !== null && typeof parsed === 'object') {
        items = [parsed as Record<string, unknown>];
      } else {
        return {
          csv: '',
          headers: [],
          previewRows: [],
          error: 'Input must be a JSON array of objects (e.g., [{"name": "Ada"}]) or a JSON object.',
        };
      }

      const normalized = flattenNested ? items.map((item) => flattenObject(item)) : items;
      const headerSet = new Set<string>();
      for (const row of normalized) {
        Object.keys(row).forEach((k) => headerSet.add(k));
      }
      const headers = Array.from(headerSet);

      const lines: string[] = [];
      if (includeHeader) {
        lines.push(headers.map((h) => escapeCsvCell(h, delimiter)).join(delimiter));
      }
      const previewRows: string[][] = [];
      normalized.forEach((row, idx) => {
        const rawVals = headers.map((h) => {
          const v = row[h];
          if (v === null || v === undefined) return '';
          return typeof v === 'object' ? JSON.stringify(v) : String(v);
        });
        if (idx < 8) previewRows.push(rawVals);
        lines.push(headers.map((h) => escapeCsvCell(row[h], delimiter)).join(delimiter));
      });

      return { csv: lines.join('\n'), headers, previewRows, error: null };
    } catch (err) {
      return {
        csv: '',
        headers: [],
        previewRows: [],
        error: err instanceof Error ? `Invalid JSON: ${err.message}` : 'Invalid JSON syntax.',
      };
    }
  }, [jsonInput, delimiter, flattenNested, includeHeader]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setFileError('Please select a JSON file under 10 MB.');
      return;
    }
    setFileError(null);
    const text = await file.text();
    setJsonInput(text);
    e.target.value = '';
  };

  const handleCopy = async () => {
    if (!conversion.csv) return;
    const ok = await copyToClipboard(conversion.csv);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setJsonInput(SAMPLE_JSON);
    setDelimiter(',');
    setFlattenNested(true);
    setIncludeHeader(true);
    setFileError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Delimiter:
            <select
              value={delimiter}
              onChange={(e) => setDelimiter(e.target.value as ',' | ';' | '\t')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
            >
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (TSV)</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={flattenNested}
              onChange={(e) => setFlattenNested(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Flatten nested objects (dot notation)
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={includeHeader}
              onChange={(e) => setIncludeHeader(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Include header row
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleFileUpload}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <Upload className="h-3.5 w-3.5" />
            Import .json
          </button>
          <button
            type="button"
            onClick={() => setJsonInput('')}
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

      {(fileError || conversion.error) && (
        <p
          role="alert"
          className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
        >
          {fileError ?? conversion.error}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <label htmlFor="j2c-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
            JSON Input (Array of Objects)
          </label>
          <textarea
            id="j2c-input"
            rows={12}
            value={jsonInput}
            onChange={(e) => setJsonInput(e.target.value)}
            placeholder='[{"id": 1, "name": "Example"}]'
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              CSV Output ({conversion.headers.length} columns)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!conversion.csv}
                onClick={() =>
                  downloadTextFile(`\uFEFF${conversion.csv}`, 'converted.csv', 'text/csv;charset=utf-8')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Download .csv
              </button>
              <button
                type="button"
                disabled={!conversion.csv}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy CSV'}
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={12}
            value={conversion.csv}
            aria-label="Converted CSV output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>

      {conversion.headers.length > 0 && conversion.previewRows.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h3 className="text-xs font-semibold text-slate-700 dark:text-slate-200 mb-3">
            Table Preview (First {conversion.previewRows.length} rows)
          </h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  {conversion.headers.map((h) => (
                    <th key={h} className="py-2 pr-4 font-mono font-semibold">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {conversion.previewRows.map((row, rIdx) => (
                  <tr key={rIdx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="py-2 pr-4 font-mono text-slate-800 dark:text-slate-200">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
