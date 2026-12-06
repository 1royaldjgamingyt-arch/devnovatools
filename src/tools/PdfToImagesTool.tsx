import React, { useEffect, useRef, useState } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorkerUrl from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
import { AlertCircle, Download, FileImage, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes, stripExtension } from '../utils/formatters';

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

type ExportFormat = 'image/jpeg' | 'image/png' | 'image/webp';

interface RenderedPage {
  pageNum: number;
  width: number;
  height: number;
  blob: Blob;
  previewUrl: string;
}

const MAX_PDF_BYTES = 40 * 1024 * 1024;
const MAX_PAGES_PER_BATCH = 25;

export const PdfToImagesTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [totalPages, setTotalPages] = useState<number>(0);
  const [format, setFormat] = useState<ExportFormat>('image/jpeg');
  const [scale, setScale] = useState<number>(1.5);
  const [startPage, setStartPage] = useState<number>(1);
  const [endPage, setEndPage] = useState<number>(1);
  const [pages, setPages] = useState<RenderedPage[]>([]);
  const [isRendering, setIsRendering] = useState<boolean>(false);
  const [progress, setProgress] = useState<string>('');
  const [error, setError] = useState<string | null>(null);

  const pdfBytesRef = useRef<Uint8Array | null>(null);
  const previewUrlsRef = useRef<string[]>([]);

  const clearRenderedPages = () => {
    for (const url of previewUrlsRef.current) {
      URL.revokeObjectURL(url);
    }
    previewUrlsRef.current = [];
    setPages([]);
  };

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) {
        URL.revokeObjectURL(url);
      }
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      setError('Please select a valid PDF document (.pdf).');
      return;
    }
    if (file.size === 0 || file.size > MAX_PDF_BYTES) {
      setError('Please choose a non-empty PDF under 40 MB.');
      return;
    }

    setError(null);
    clearRenderedPages();
    setIsRendering(true);
    setProgress('Inspecting PDF pages...');

    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const loadingTask = pdfjsLib.getDocument({ data: bytes.slice() });
      const pdf = await loadingTask.promise;
      const count = pdf.numPages;
      await loadingTask.destroy();

      pdfBytesRef.current = bytes;
      setSourceFile(file);
      setTotalPages(count);
      setStartPage(1);
      setEndPage(Math.min(count, 10));
    } catch {
      setError('Unable to open this PDF. It may be corrupted or protected by a password.');
    } finally {
      setIsRendering(false);
      setProgress('');
    }
  };

  const handleRenderPages = async () => {
    if (!pdfBytesRef.current || !sourceFile) return;
    if (startPage < 1 || endPage < startPage || endPage > totalPages) {
      setError(`Choose a valid page range between 1 and ${totalPages}.`);
      return;
    }
    if (endPage - startPage + 1 > MAX_PAGES_PER_BATCH) {
      setError(
        `Please convert up to ${MAX_PAGES_PER_BATCH} pages per batch to keep browser memory responsive.`
      );
      return;
    }

    setError(null);
    clearRenderedPages();
    setIsRendering(true);

    try {
      const loadingTask = pdfjsLib.getDocument({ data: pdfBytesRef.current.slice() });
      const pdf = await loadingTask.promise;
      const rendered: RenderedPage[] = [];

      for (let num = startPage; num <= endPage; num++) {
        setProgress(`Rendering page ${num} of ${endPage}...`);
        const page = await pdf.getPage(num);
        const viewport = page.getViewport({ scale });
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);
        const ctx = canvas.getContext('2d');
        if (!ctx) continue;

        if (format === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }

        await page.render({ canvas, canvasContext: ctx, viewport }).promise;

        const blob = await new Promise<Blob | null>((resolve) =>
          canvas.toBlob(resolve, format, format === 'image/png' ? undefined : 0.92)
        );
        if (blob) {
          const url = URL.createObjectURL(blob);
          previewUrlsRef.current.push(url);
          rendered.push({
            pageNum: num,
            width: canvas.width,
            height: canvas.height,
            blob,
            previewUrl: url,
          });
        }
        page.cleanup();
      }

      await loadingTask.destroy();
      setPages(rendered);
    } catch {
      setError('Failed to render one or more PDF pages. Try a lower resolution scale.');
    } finally {
      setIsRendering(false);
      setProgress('');
    }
  };

  const handleReset = () => {
    clearRenderedPages();
    pdfBytesRef.current = null;
    setSourceFile(null);
    setTotalPages(0);
    setError(null);
    setProgress('');
  };

  const ext = format === 'image/png' ? 'png' : format === 'image/webp' ? 'webp' : 'jpg';

  if (!sourceFile) {
    return (
      <FileDropZone
        id="pdf-to-images-input"
        accept="application/pdf,.pdf"
        title="Drop a PDF here or select one to convert pages to images"
        subtitle="Render PDF pages locally as crisp JPG, PNG, or WebP images using Mozilla PDF.js with zero server uploads."
        buttonLabel={isRendering ? 'Opening PDF...' : 'Select PDF File'}
        error={error}
        onFilesSelected={handleFilesSelected}
      />
    );
  }

  return (
    <div className="space-y-5">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{sourceFile.name}</p>
            <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {totalPages} {totalPages === 1 ? 'page' : 'pages'} · {formatBytes(sourceFile.size)}
            </p>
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

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="p2i-format" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Image Format
            </label>
            <select
              id="p2i-format"
              value={format}
              onChange={(e) => setFormat(e.target.value as ExportFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="image/jpeg">JPG (Smallest photo size)</option>
              <option value="image/png">PNG (Sharp text & lossless)</option>
              <option value="image/webp">WebP (Modern web)</option>
            </select>
          </div>

          <div>
            <label htmlFor="p2i-scale" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Resolution Quality
            </label>
            <select
              id="p2i-scale"
              value={scale}
              onChange={(e) => setScale(Number(e.target.value))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value={1}>Standard (1× · ~72 DPI)</option>
              <option value={1.5}>High (1.5× · ~108 DPI)</option>
              <option value={2}>Ultra Crisp (2× · ~144 DPI)</option>
            </select>
          </div>

          <div>
            <label htmlFor="p2i-start" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              From Page
            </label>
            <input
              id="p2i-start"
              type="number"
              min={1}
              max={totalPages}
              value={startPage}
              onChange={(e) => setStartPage(Math.max(1, Math.min(totalPages, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="p2i-end" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              To Page (max 25 per batch)
            </label>
            <input
              id="p2i-end"
              type="number"
              min={1}
              max={totalPages}
              value={endPage}
              onChange={(e) => setEndPage(Math.max(1, Math.min(totalPages, Number(e.target.value) || 1)))}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {progress || 'Click Convert Pages to render previews and download individual images.'}
          </span>
          <button
            type="button"
            disabled={isRendering}
            onClick={handleRenderPages}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
          >
            <FileImage className="h-3.5 w-3.5" aria-hidden="true" />
            {isRendering ? 'Rendering...' : `Convert Pages to ${ext.toUpperCase()}`}
          </button>
        </div>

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

      {pages.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {pages.map((p) => (
            <figure
              key={p.pageNum}
              className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900"
            >
              <div className="flex h-56 items-center justify-center bg-slate-100/80 dark:bg-navy-950 p-3">
                <img
                  src={p.previewUrl}
                  alt={`Rendered page ${p.pageNum} of ${sourceFile.name}`}
                  loading="lazy"
                  decoding="async"
                  className="max-h-full max-w-full rounded object-contain shadow-xs"
                />
              </div>
              <figcaption className="flex items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 px-3.5 py-2.5">
                <div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-white">
                    Page {p.pageNum}
                  </p>
                  <p className="font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
                    {p.width}×{p.height} · {formatBytes(p.blob.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    downloadBlob(p.blob, `${stripExtension(sourceFile.name)}-page-${p.pageNum}.${ext}`)
                  }
                  className="inline-flex items-center gap-1 rounded-lg bg-blue-600/10 px-2.5 py-1.5 text-xs font-semibold text-blue-700 dark:text-blue-300 hover:bg-blue-600/20 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  Save .{ext}
                </button>
              </figcaption>
            </figure>
          ))}
        </div>
      )}
    </div>
  );
};
