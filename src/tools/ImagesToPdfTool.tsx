import React, { useEffect, useRef, useState } from 'react';
import { PDFDocument, PageSizes } from 'pdf-lib';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Download,
  FilePlus2,
  Trash2,
} from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes } from '../utils/formatters';

type PageSizeOption = 'a4' | 'letter' | 'fit';
type OrientationOption = 'portrait' | 'landscape' | 'auto';

interface QueuedImage {
  id: string;
  file: File;
  previewUrl: string;
  width: number;
  height: number;
}

const MAX_IMAGE_BYTES = 25 * 1024 * 1024;

async function fileToNormalizedImageBytes(
  file: File
): Promise<{ bytes: Uint8Array; kind: 'jpg' | 'png' }> {
  // Native JPEG or PNG can be embedded directly without re-encoding
  if (file.type === 'image/jpeg') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'jpg' };
  }
  if (file.type === 'image/png') {
    return { bytes: new Uint8Array(await file.arrayBuffer()), kind: 'png' };
  }

  // Convert WebP / GIF / BMP to PNG locally via Canvas before embedding in pdf-lib
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Image decode error'));
      el.src = url;
    });
    const canvas = document.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.drawImage(img, 0, 0);
    const pngBlob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'));
    if (!pngBlob) throw new Error('PNG conversion failed');
    return { bytes: new Uint8Array(await pngBlob.arrayBuffer()), kind: 'png' };
  } finally {
    URL.revokeObjectURL(url);
  }
}

export const ImagesToPdfTool: React.FC = () => {
  const [images, setImages] = useState<QueuedImage[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<OrientationOption>('auto');
  const [marginPt, setMarginPt] = useState<number>(24);
  const [isBuilding, setIsBuilding] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [resultMeta, setResultMeta] = useState<{ pages: number; size: number } | null>(null);

  const previewUrlsRef = useRef<string[]>([]);

  useEffect(() => {
    return () => {
      for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
    };
  }, []);

  const handleFilesSelected = async (files: File[]) => {
    setError(null);
    setResultMeta(null);
    const added: QueuedImage[] = [];
    const skipped: string[] = [];

    for (const file of files) {
      if (!file.type.startsWith('image/')) {
        skipped.push(`${file.name} (not an image)`);
        continue;
      }
      if (file.size === 0 || file.size > MAX_IMAGE_BYTES) {
        skipped.push(`${file.name} (must be under 25 MB)`);
        continue;
      }

      const previewUrl = URL.createObjectURL(file);
      try {
        const dims = await new Promise<{ w: number; h: number }>((resolve, reject) => {
          const img = new Image();
          img.onload = () => resolve({ w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => reject(new Error('Invalid image'));
          img.src = previewUrl;
        });
        previewUrlsRef.current.push(previewUrl);
        added.push({
          id: `${file.name}-${Date.now()}-${added.length}`,
          file,
          previewUrl,
          width: dims.w,
          height: dims.h,
        });
      } catch {
        URL.revokeObjectURL(previewUrl);
        skipped.push(`${file.name} (unreadable image)`);
      }
    }

    if (added.length > 0) setImages((prev) => [...prev, ...added]);
    if (skipped.length > 0) setError(`Skipped: ${skipped.join(', ')}.`);
  };

  const moveImage = (idx: number, delta: -1 | 1) => {
    setResultMeta(null);
    setImages((prev) => {
      const target = idx + delta;
      if (target < 0 || target >= prev.length) return prev;
      const copy = [...prev];
      [copy[idx], copy[target]] = [copy[target], copy[idx]];
      return copy;
    });
  };

  const removeImage = (id: string) => {
    setResultMeta(null);
    setImages((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
  };

  const clearAll = () => {
    for (const item of images) URL.revokeObjectURL(item.previewUrl);
    previewUrlsRef.current = [];
    setImages([]);
    setResultMeta(null);
    setError(null);
  };

  const handleGeneratePdf = async () => {
    if (images.length === 0) return;
    setError(null);
    setIsBuilding(true);

    try {
      const pdfDoc = await PDFDocument.create();

      for (const item of images) {
        const { bytes, kind } = await fileToNormalizedImageBytes(item.file);
        const embedded = kind === 'jpg' ? await pdfDoc.embedJpg(bytes) : await pdfDoc.embedPng(bytes);

        if (pageSize === 'fit') {
          const page = pdfDoc.addPage([embedded.width, embedded.height]);
          page.drawImage(embedded, { x: 0, y: 0, width: embedded.width, height: embedded.height });
          continue;
        }

        const [baseW, baseH] = pageSize === 'letter' ? PageSizes.Letter : PageSizes.A4;
        const isLandscape =
          orientation === 'landscape' || (orientation === 'auto' && embedded.width > embedded.height);
        const pageW = isLandscape ? baseH : baseW;
        const pageH = isLandscape ? baseW : baseH;
        const page = pdfDoc.addPage([pageW, pageH]);

        const availW = Math.max(10, pageW - marginPt * 2);
        const availH = Math.max(10, pageH - marginPt * 2);
        const scale = Math.min(availW / embedded.width, availH / embedded.height);
        const drawW = embedded.width * scale;
        const drawH = embedded.height * scale;

        page.drawImage(embedded, {
          x: (pageW - drawW) / 2,
          y: (pageH - drawH) / 2,
          width: drawW,
          height: drawH,
        });
      }

      const outBytes = await pdfDoc.save();
      const blob = new Blob([outBytes as BlobPart], { type: 'application/pdf' });
      setResultMeta({ pages: pdfDoc.getPageCount(), size: blob.size });
      downloadBlob(blob, 'devnovatools-images.pdf');
    } catch {
      setError('Failed to build PDF from these images. Ensure all files are valid JPG, PNG, or WebP images.');
    } finally {
      setIsBuilding(false);
    }
  };

  return (
    <div className="space-y-5">
      <FileDropZone
        id="images-to-pdf-input"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        multiple
        title={images.length > 0 ? 'Add more images to your PDF' : 'Drop JPG, PNG, or WebP images here'}
        subtitle="Combine one or more photos or screenshots into a single clean PDF document locally in your browser."
        buttonLabel={images.length > 0 ? 'Add More Images' : 'Select Images'}
        error={error}
        onFilesSelected={handleFilesSelected}
      />

      {images.length > 0 && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label htmlFor="i2p-size" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Page Size
              </label>
              <select
                id="i2p-size"
                value={pageSize}
                onChange={(e) => setPageSize(e.target.value as PageSizeOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="a4">A4 (International standard)</option>
                <option value="letter">US Letter (8.5 × 11 in)</option>
                <option value="fit">Fit to Image Size</option>
              </select>
            </div>

            <div>
              <label htmlFor="i2p-orient" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Orientation
              </label>
              <select
                id="i2p-orient"
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => setOrientation(e.target.value as OrientationOption)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white disabled:opacity-45"
              >
                <option value="auto">Auto (Match each image)</option>
                <option value="portrait">Portrait</option>
                <option value="landscape">Landscape</option>
              </select>
            </div>

            <div>
              <label htmlFor="i2p-margin" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Page Margin
              </label>
              <select
                id="i2p-margin"
                value={marginPt}
                disabled={pageSize === 'fit'}
                onChange={(e) => setMarginPt(Number(e.target.value))}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white disabled:opacity-45"
              >
                <option value={0}>No Margin (Edge to edge)</option>
                <option value={24}>Small Margin</option>
                <option value={48}>Standard Margin</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 dark:border-slate-800 pt-4">
            <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
              {images.length} {images.length === 1 ? 'image' : 'images'} queued
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={clearAll}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Clear All
              </button>
              <button
                type="button"
                disabled={isBuilding}
                onClick={handleGeneratePdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
              >
                {isBuilding ? (
                  <FilePlus2 className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
                ) : (
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                {isBuilding ? 'Creating PDF...' : 'Create & Download PDF'}
              </button>
            </div>
          </div>

          <ul className="space-y-2.5">
            {images.map((item, idx) => (
              <li
                key={item.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-navy-950/70 px-3.5 py-2.5"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    loading="lazy"
                    decoding="async"
                    className="h-11 w-11 shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-slate-900 dark:text-white">
                      {idx + 1}. {item.file.name}
                    </p>
                    <p className="font-mono text-xs tabular-nums text-slate-500 dark:text-slate-400">
                      {item.width} × {item.height}px · {formatBytes(item.file.size)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} up`}
                    disabled={idx === 0}
                    onClick={() => moveImage(idx, -1)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500 disabled:opacity-35"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move ${item.file.name} down`}
                    disabled={idx === images.length - 1}
                    onClick={() => moveImage(idx, 1)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500 disabled:opacity-35"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Remove ${item.file.name}`}
                    onClick={() => removeImage(item.id)}
                    className="rounded-lg border border-slate-200 dark:border-slate-700 p-1.5 text-red-600 dark:text-red-400 hover:border-red-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          {resultMeta && (
            <div className="flex items-center gap-2 rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50 dark:bg-emerald-950/30 px-4 py-3 text-xs font-medium text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
              PDF created and downloaded ({resultMeta.pages}{' '}
              {resultMeta.pages === 1 ? 'page' : 'pages'} · {formatBytes(resultMeta.size)}).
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
