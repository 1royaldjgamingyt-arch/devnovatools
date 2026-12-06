import React, { useMemo, useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import { AlertCircle, CheckCircle2, Download, FileText, RotateCcw, Scissors } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes, stripExtension } from '../utils/formatters';

type SplitMode = 'extract-range' | 'split-individual';

const MAX_PDF_BYTES = 50 * 1024 * 1024;

function parsePageRange(raw: string, maxPages: number): { pages: number[]; error: string | null } {
  const cleaned = raw.trim();
  if (!cleaned) {
    return { pages: [], error: 'Enter at least one page number or range (for example: 1-3, 5).' };
  }

  const parts = cleaned.split(',').map((p) => p.trim()).filter(Boolean);
  const selected = new Set<number>();

  for (const part of parts) {
    const rangeMatch = /^(\d+)\s*-\s*(\d+)$/.exec(part);
    if (rangeMatch) {
      const start = Number(rangeMatch[1]);
      const end = Number(rangeMatch[2]);
      if (start < 1 || end < 1 || start > maxPages || end > maxPages) {
        return { pages: [], error: `Range "${part}" is outside the document's 1–${maxPages} page bounds.` };
      }
      if (start > end) {
        return { pages: [], error: `Range "${part}" has a start page greater than its end page.` };
      }
      for (let i = start; i <= end; i++) selected.add(i);
      continue;
    }

    if (/^\d+$/.test(part)) {
      const num = Number(part);
      if (num < 1 || num > maxPages) {
        return { pages: [], error: `Page "${part}" is outside the document's 1–${maxPages} page bounds.` };
      }
      selected.add(num);
      continue;
    }

    return {
      pages: [],
      error: `Invalid page syntax "${part}". Use numbers and hyphens separated by commas (e.g. 1-3, 5).`,
    };
  }

  return { pages: Array.from(selected).sort((a, b) => a - b), error: null };
}

export const PdfSplitterTool: React.FC = () => {
  const [pdfData, setPdfData] = useState<{
    name: string;
    size: number;
    pageCount: number;
    bytes: Uint8Array;
  } | null>(null);
  const [mode, setMode] = useState<SplitMode>('extract-range');
  const [rangeInput, setRangeInput] = useState<string>('1');
  const [isWorking, setIsWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [splitPages, setSplitPages] = useState<Array<{ pageNum: number; blob: Blob }>>([]);

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setError('Please select a valid PDF file (.pdf).');
      return;
    }
    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      setError('Please choose a non-empty PDF under 50 MB.');
      return;
    }

    setError(null);
    setStatusMessage(null);
    setSplitPages([]);
    setIsWorking(true);

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const doc = await PDFDocument.load(bytes);
      const count = doc.getPageCount();
      if (count === 0) {
        setError('This PDF contains 0 pages.');
        return;
      }
      setPdfData({ name: file.name, size: file.size, pageCount: count, bytes });
      setRangeInput(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      setError('Could not read this PDF. It may be corrupted or encrypted with a password.');
    } finally {
      setIsWorking(false);
    }
  };

  const parsedRange = useMemo(() => {
    if (!pdfData) return { pages: [] as number[], error: null as string | null };
    return parsePageRange(rangeInput, pdfData.pageCount);
  }, [pdfData, rangeInput]);

  const handleExtractRange = async () => {
    if (!pdfData || parsedRange.error || parsedRange.pages.length === 0) return;
    setError(null);
    setStatusMessage(null);
    setIsWorking(true);

    try {
      const srcDoc = await PDFDocument.load(pdfData.bytes);
      const outDoc = await PDFDocument.create();
      const zeroBased = parsedRange.pages.map((p) => p - 1);
      const copied = await outDoc.copyPages(srcDoc, zeroBased);
      copied.forEach((p) => outDoc.addPage(p));
      const outBytes = await outDoc.save();
      const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
      downloadBlob(blob, `${stripExtension(pdfData.name)}-pages-${rangeInput.replace(/\s+/g, '')}.pdf`);
      setStatusMessage(
        `Extracted ${parsedRange.pages.length} ${parsedRange.pages.length === 1 ? 'page' : 'pages'} (${formatBytes(blob.size)}).`
      );
    } catch {
      setError('Failed to extract selected pages from this PDF.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleSplitAllPages = async () => {
    if (!pdfData) return;
    setError(null);
    setStatusMessage(null);
    setIsWorking(true);

    try {
      const srcDoc = await PDFDocument.load(pdfData.bytes);
      const outputs: Array<{ pageNum: number; blob: Blob }> = [];
      for (let i = 0; i < pdfData.pageCount; i++) {
        const singleDoc = await PDFDocument.create();
        const [page] = await singleDoc.copyPages(srcDoc, [i]);
        singleDoc.addPage(page);
        const bytes = await singleDoc.save();
        outputs.push({
          pageNum: i + 1,
          blob: new Blob([bytes as BlobPart], { type: 'application/pdf' }),
        });
      }
      setSplitPages(outputs);
      setStatusMessage(`Split document into ${outputs.length} individual PDF pages ready to download below.`);
    } catch {
      setError('Failed to split this PDF into individual pages.');
    } finally {
      setIsWorking(false);
    }
  };

  const handleReset = () => {
    setPdfData(null);
    setRangeInput('1');
    setSplitPages([]);
    setError(null);
    setStatusMessage(null);
  };

  if (!pdfData) {
    return (
      <FileDropZone
        id="pdf-splitter-input"
        accept="application/pdf,.pdf"
        title="Drop a PDF here or select one to split or extract pages"
        subtitle="Extract custom page ranges (e.g. 1-3, 5) or split every page into separate PDF files locally in your browser."
        buttonLabel={isWorking ? 'Loading PDF...' : 'Select PDF File'}
        error={error}
        onFilesSelected={handleFilesSelected}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
              <FileText className="h-5 w-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{pdfData.name}</p>
              <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {pdfData.pageCount} {pdfData.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(pdfData.size)}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New PDF
          </button>
        </div>

        <div
          role="group"
          aria-label="Split mode"
          className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-navy-950 p-1"
        >
          <button
            type="button"
            onClick={() => {
              setMode('extract-range');
              setStatusMessage(null);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'extract-range'
                ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Extract Page Range
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('split-individual');
              setStatusMessage(null);
            }}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'split-individual'
                ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            Split Every Page
          </button>
        </div>

        {mode === 'extract-range' ? (
          <div className="space-y-3">
            <div>
              <label htmlFor="pdf-page-range" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Pages to extract (valid pages: 1 to {pdfData.pageCount})
              </label>
              <div className="mt-1.5 flex flex-col gap-2.5 sm:flex-row">
                <input
                  id="pdf-page-range"
                  type="text"
                  value={rangeInput}
                  onChange={(e) => setRangeInput(e.target.value)}
                  placeholder="e.g. 1-3, 5"
                  className="flex-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2 font-mono text-sm text-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  disabled={!!parsedRange.error || parsedRange.pages.length === 0 || isWorking}
                  onClick={handleExtractRange}
                  className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
                >
                  <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                  {isWorking ? 'Extracting...' : 'Extract & Download PDF'}
                </button>
              </div>
            </div>

            {parsedRange.error ? (
              <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-red-600 dark:text-red-400">
                <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {parsedRange.error}
              </p>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Will extract {parsedRange.pages.length}{' '}
                {parsedRange.pages.length === 1 ? 'page' : 'pages'}:{' '}
                <span className="font-mono text-slate-800 dark:text-slate-200">
                  {parsedRange.pages.slice(0, 15).join(', ')}
                  {parsedRange.pages.length > 15 ? '…' : ''}
                </span>
              </p>
            )}
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Generate {pdfData.pageCount} standalone single-page PDF files locally in your browser.
              </p>
              <button
                type="button"
                disabled={isWorking}
                onClick={handleSplitAllPages}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
              >
                <Scissors className="h-3.5 w-3.5" aria-hidden="true" />
                {isWorking ? 'Splitting...' : `Split Into ${pdfData.pageCount} Files`}
              </button>
            </div>

            {splitPages.length > 0 && (
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
                {splitPages.map((item) => (
                  <div
                    key={item.pageNum}
                    className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 px-3.5 py-2.5"
                  >
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-white">
                        Page {item.pageNum}
                      </p>
                      <p className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                        {formatBytes(item.blob.size)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(item.blob, `${stripExtension(pdfData.name)}-page-${item.pageNum}.pdf`)
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:border-blue-500 whitespace-nowrap"
                    >
                      <Download className="h-3.5 w-3.5" aria-hidden="true" />
                      Download
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {statusMessage && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            {statusMessage}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-xs font-medium text-red-700 dark:text-red-300"
          >
            <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}
      </div>
    </div>
  );
};
