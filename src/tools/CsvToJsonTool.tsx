import React, { useMemo, useRef, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2, Upload } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

const SAMPLE_CSV = `id,name,country,plan,active
1,Alice Johnson,"United States",Pro,true
2,Liam O'Connor,"United Kingdom",Free,true
3,Maya Patel,Canada,Enterprise,false
4,Noah Williams,Australia,Pro,true`;

function detectDelimiter(sample: string): string {
  const firstLine = sample.split(/\r?\n/)[0] ?? '';
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let maxCount = 0;
  for (const delim of candidates) {
    const count = firstLine.split(delim).length - 1;
    if (count > maxCount) {
      maxCount = count;
      best = delim;
    }
  }
  return best;
}

/** RFC 4180 compliant CSV parser handling quoted fields, escaped "", and embedded newlines. */
function parseCsv(text: string, delimiter: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i += 1;
        continue;
      }
      field += ch;
      i += 1;
      continue;
    }

    if (ch === '"' && field.length === 0) {
      inQuotes = true;
      i += 1;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      i += 1;
      continue;
    }
    if (ch === '\r' || ch === '\n') {
      row.push(field);
      field = '';
      if (row.some((cell) => cell.trim() !== '')) {
        rows.push(row);
      }
      row = [];
      if (ch === '\r' && text[i + 1] === '\n') i += 2;
      else i += 1;
      continue;
    }
    field += ch;
    i += 1;
  }

  if (field.length > 0 || row.length > 0) {
    row.push(field);
    if (row.some((cell) => cell.trim() !== '')) {
      rows.push(row);
    }
  }

  return rows;
}

function coerceValue(raw: string): string | number | boolean | null {
  const trimmed = raw.trim();
  if (trimmed === '') return '';
  if (trimmed === 'null') return null;
  if (trimmed === 'true') return true;
  if (trimmed === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(trimmed)) {
    const num = Number(trimmed);
    if (Number.isFinite(num)) return num;
  }
  return raw;
}

export const CsvToJsonTool: React.FC = () => {
  const [csvInput, setCsvInput] = useState<string>(SAMPLE_CSV);
  const [delimiterMode, setDelimiterMode] = useState<'auto' | ',' | ';' | '\t' | '|'>('auto');
  const [hasHeader, setHasHeader] = useState<boolean>(true);
  const [inferTypes, setInferTypes] = useState<boolean>(true);
  const [pretty, setPretty] = useState<boolean>(true);
  const [copied, setCopied] = useState<boolean>(false);
  const [fileError, setFileError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const result = useMemo(() => {
    const trimmed = csvInput.trim();
    if (!trimmed) {
      return { json: '', rowCount: 0, colCount: 0, detectedDelim: ',', error: null };
    }
    const delim = delimiterMode === 'auto' ? detectDelimiter(trimmed) : delimiterMode;
    const matrix = parseCsv(trimmed, delim);
    if (matrix.length === 0) {
      return { json: '[]', rowCount: 0, colCount: 0, detectedDelim: delim, error: null };
    }

    const colCount = matrix.reduce((max, r) => Math.max(max, r.length), 0);
    let data: unknown;

    if (hasHeader) {
      const headers = matrix[0].map((h, idx) => h.trim() || `column_${idx + 1}`);
      const records = matrix.slice(1).map((row) => {
        const obj: Record<string, unknown> = {};
        headers.forEach((key, idx) => {
          const val = row[idx] ?? '';
          obj[key] = inferTypes ? coerceValue(val) : val;
        });
        return obj;
      });
      data = records;
      return {
        json: JSON.stringify(data, null, pretty ? 2 : 0),
        rowCount: records.length,
        colCount: headers.length,
        detectedDelim: delim,
        error: null,
      };
    }

    data = matrix.map((row) => row.map((v) => (inferTypes ? coerceValue(v) : v)));
    return {
      json: JSON.stringify(data, null, pretty ? 2 : 0),
      rowCount: matrix.length,
      colCount,
      detectedDelim: delim,
      error: null,
    };
  }, [csvInput, delimiterMode, hasHeader, inferTypes, pretty]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setFileError('Please select a CSV file under 10 MB.');
      return;
    }
    setFileError(null);
    const text = await file.text();
    setCsvInput(text);
    e.target.value = '';
  };

  const handleCopy = async () => {
    if (!result.json) return;
    const ok = await copyToClipboard(result.json);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setCsvInput(SAMPLE_CSV);
    setDelimiterMode('auto');
    setHasHeader(true);
    setInferTypes(true);
    setPretty(true);
    setFileError(null);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
            Delimiter:
            <select
              value={delimiterMode}
              onChange={(e) => setDelimiterMode(e.target.value as 'auto' | ',' | ';' | '\t' | '|')}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2 py-1 text-xs text-slate-900 dark:text-white"
            >
              <option value="auto">Auto-Detect</option>
              <option value=",">Comma (,)</option>
              <option value=";">Semicolon (;)</option>
              <option value={'\t'}>Tab (\t)</option>
              <option value="|">Pipe (|)</option>
            </select>
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={hasHeader}
              onChange={(e) => setHasHeader(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            First row is header
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={inferTypes}
              onChange={(e) => setInferTypes(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Parse numbers & booleans
          </label>
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={pretty}
              onChange={(e) => setPretty(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Pretty print
          </label>
        </div>

        <div className="flex items-center gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,.tsv,.txt,text/csv"
            onChange={handleFileUpload}
            className="sr-only"
          />
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
          >
            <Upload className="h-3.5 w-3.5" />
            Import .csv
          </button>
          <button
            type="button"
            onClick={() => setCsvInput('')}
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

      {fileError && (
        <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
          {fileError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="csv-input" className="font-semibold text-slate-700 dark:text-slate-200">
              CSV Input
            </label>
            <span className="font-mono text-slate-500 dark:text-slate-400">
              {result.rowCount} rows · {result.colCount} columns
            </span>
          </div>
          <textarea
            id="csv-input"
            rows={12}
            value={csvInput}
            onChange={(e) => setCsvInput(e.target.value)}
            placeholder="Paste CSV rows or import a .csv file..."
            className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              JSON Output
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={!result.json}
                onClick={() =>
                  downloadTextFile(result.json, 'converted.json', 'application/json;charset=utf-8')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
              >
                <Download className="h-3.5 w-3.5" />
                Download .json
              </button>
              <button
                type="button"
                disabled={!result.json}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy JSON'}
              </button>
            </div>
          </div>
          <textarea
            readOnly
            rows={12}
            value={result.json}
            aria-label="Converted JSON output"
            className="w-full rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200"
          />
        </div>
      </div>
    </div>
  );
};
