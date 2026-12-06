import React, { useState } from 'react';
import { PDFDocument } from 'pdf-lib';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FileText,
  Layers,
  Plus,
  Trash2,
} from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes } from '../utils/formatters';

interface QueuedPdf {
  id: string;
  file: File;
  pageCount: number;
  bytes: Uint8Array;
}

const MAX_SINGLE_PDF_BYTES = 50 * 1024 * 1024;

export const PdfMergerTool: React.FC = () => {
  const [items, setItems] = useState<QueuedPdf[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isMerging, setIsMerging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mergedMeta, setMergedMeta] = useState<{ pages: number; size: number } | null>(null);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setMergedMeta(null);
    setIsLoading(true);
    const added: QueuedPdf[] = [];
    const skipped: string[] = [];

    for (const file of files) {
      const isPdf = file.type === 'application/pdf' || /\.pdf$/i.test(file.name);
      if (!isPdf) {
        skipped.push(`${file.name} (not a PDF)`);
        continue;
      }
      if (file.size === 0 || file.size > MAX_SINGLE_PDF_BYTES) {
        skipped.push(`${file.name} (must be between 1 B and 50 MB)`);
        continue;
      }

      try {
        const buffer = await file.arrayBuffer();
        const bytes = new Uint8Array(buffer);
        const doc = await PDFDocument.load(bytes);
        added.push({
          id: `${file.name}-${file.size}-${Date.now()}-${added.length}`,
          file,
          pageCount: doc.getPageCount(),
          bytes,
        });
      } catch {
        skipped.push(`${file.name} (encrypted or unreadable PDF)`);
      }
    }

    if (added.length > 0) {
      setItems((prev) => [...prev, ...added]);
    }
    if (skipped.length > 0) {
      setError(`Could not add: ${skipped.join(', ')}.`);
    }
    setIsLoading(false);
  };

  const moveItem = (index: number, delta: -1 | 1) => {
    setMergedMeta(null);
    setItems((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[index], copy[target]] = [copy[target], copy[index]];
      return copy;
    });
  };

  const removeItem = (id: string) => {
    setMergedMeta(null);
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleMergeAndDownload = async () => {
    if (items.length < 2) {
      setError('Add at least 2 PDF files to merge them together.');
      return;
    }

    setError(null);
    setIsMerging(true);
    try {
      const mergedDoc = await PDFDocument.create();
      for (const item of items) {
        const srcDoc = await PDFDocument.load(item.bytes);
        const copiedPages = await mergedDoc.copyPages(srcDoc, srcDoc.getPageIndices());
        for (const page of copiedPages) {
          mergedDoc.addPage(page);
        }
      }
      const pdfBytes = await mergedDoc.save();
      const blob = new Blob([pdfBytes as BlobPart], { type: 'application/pdf' });
      setMergedMeta({ pages: mergedDoc.getPageCount(), size: blob.size });
      downloadBlob(blob, 'devnovatools-merged.pdf');
    } catch {
      setError('An error occurred while merging these PDF documents. Verify none are password-locked.');
    } finally {
      setIsMerging(false);
    }
  };

  const totalPages = items.reduce((sum, item) => sum + item.pageCount, 0);
  const totalBytes = items.reduce((sum, item) => sum + item.file.size, 0);

  return (
    <div className="space-y-5">
      <FileDropZone
        id="pdf-merger-input"
        accept="application/pdf,.pdf"
        multiple
        title={items.length > 0 ? 'Add more PDF files to the merge queue' : 'Drop PDF files here or browse from your device'}
        subtitle="Combine multiple PDF documents in any order locally in your browser using pdf-lib. Nothing is uploaded."
        buttonLabel={isLoading ? 'Reading PDFs...' : items.length > 0 ? 'Add More PDFs' : 'Select PDF Files'}
        error={error}
        onFilesSelected={handleFilesSelected}
      />

      {items.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
            <div>
              <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                Merge Queue ({items.length} {items.length === 1 ? 'file' : 'files'})
              </h3>
              <p className="mt-0.5 text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                {totalPages} total {totalPages === 1 ? 'page' : 'pages'} · {formatBytes(totalBytes)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setItems([]);
                  setMergedMeta(null);
                  setError(null);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All
              </button>
              <button
                type="button"
                disabled={items.length < 2 || isMerging}
                onClick={handleMergeAndDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
              >
                {isMerging ? (
                  <Layers className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isMerging ? 'Merging...' : 'Merge & Download PDF'}
              </button>
            </div>
          </div>

          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-navy-950/70 px-4 py-3"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {item.file.name}
                    </p>
                    <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {item.pageCount} {item.pageCount === 1 ? 'page' : 'pages'} · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveItem(idx, -1)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} down`}
                    disabled={idx === items.length - 1}
                    onClick={() => moveItem(idx, 1)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeItem(item.id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-red-600 dark:text-red-400 hover:border-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {items.length === 1 && (
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              Add at least one more PDF file above to enable merging.
            </p>
          )}

          {mergedMeta && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              Merged PDF ready and downloaded ({mergedMeta.pages} pages · {formatBytes(mergedMeta.size)}).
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
      )}
    </div>
  );
};
