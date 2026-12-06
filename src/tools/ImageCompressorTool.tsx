import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Image as ImageIcon, Info, RotateCcw, Upload } from 'lucide-react';

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024; // 50 MB hard cap for browser memory safety
const LARGE_FILE_NOTICE_BYTES = 10 * 1024 * 1024; // 10 MB soft notice
const MAX_CANVAS_SIDE = 16384;
const MAX_CANVAS_PIXELS = 64_000_000; // 64 MP safety ceiling across desktop & mobile browsers
const SUPPORTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

type OutputFormat = 'image/webp' | 'image/jpeg' | 'image/png';

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export const ImageCompressorTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [compressedUrl, setCompressedUrl] = useState<string | null>(null);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [dimensions, setDimensions] = useState<{ width: number; height: number } | null>(null);
  const [quality, setQuality] = useState<number>(80);
  const [format, setFormat] = useState<OutputFormat>('image/webp');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [largeFileNotice, setLargeFileNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const compressedUrlRef = useRef<string | null>(null);
  const jobIdRef = useRef<number>(0);

  const replaceSourceUrl = useCallback((nextUrl: string | null) => {
    if (sourceUrlRef.current) {
      URL.revokeObjectURL(sourceUrlRef.current);
    }
    sourceUrlRef.current = nextUrl;
    setSourceUrl(nextUrl);
  }, []);

  const replaceCompressedUrl = useCallback((nextUrl: string | null) => {
    if (compressedUrlRef.current) {
      URL.revokeObjectURL(compressedUrlRef.current);
    }
    compressedUrlRef.current = nextUrl;
    setCompressedUrl(nextUrl);
  }, []);

  // Revoke any active object URLs strictly on component unmount
  useEffect(() => {
    return () => {
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
      if (compressedUrlRef.current) URL.revokeObjectURL(compressedUrlRef.current);
    };
  }, []);

  const runCompression = useCallback(
    (img: HTMLImageElement, targetFormat: OutputFormat, q: number) => {
      const currentJobId = ++jobIdRef.current;
      const w = img.naturalWidth;
      const h = img.naturalHeight;

      if (w <= 0 || h <= 0) {
        setError('Image has invalid dimensions and cannot be compressed.');
        setIsProcessing(false);
        return;
      }

      if (w > MAX_CANVAS_SIDE || h > MAX_CANVAS_SIDE || w * h > MAX_CANVAS_PIXELS) {
        setError(
          `This image (${w.toLocaleString()} × ${h.toLocaleString()}px) exceeds browser Canvas memory limits. Resize it below 64 megapixels first.`
        );
        setIsProcessing(false);
        return;
      }

      setIsProcessing(true);
      setError(null);

      try {
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Your browser does not support HTML5 Canvas image compression.');
          setIsProcessing(false);
          return;
        }

        if (targetFormat === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (currentJobId !== jobIdRef.current) return;
            if (!blob) {
              setError(
                'Compression failed for this format. Try switching Output Format to JPEG or PNG.'
              );
              setIsProcessing(false);
              return;
            }
            replaceCompressedUrl(URL.createObjectURL(blob));
            setCompressedSize(blob.size);
            setIsProcessing(false);
          },
          targetFormat,
          targetFormat === 'image/png' ? undefined : q / 100
        );
      } catch {
        if (currentJobId !== jobIdRef.current) return;
        setError(
          'Your browser ran out of memory while encoding this image. Try a smaller file or lower resolution.'
        );
        setIsProcessing(false);
      }
    },
    [replaceCompressedUrl]
  );

  const handleFile = useCallback(
    (file: File) => {
      const hasValidMime = SUPPORTED_MIME_TYPES.has(file.type.toLowerCase());
      const hasValidExt = SUPPORTED_EXTENSIONS.test(file.name);
      if (!hasValidMime && !hasValidExt) {
        setError('Unsupported file type. Please choose a JPG, JPEG, PNG, or WebP image.');
        return;
      }
      if (file.size === 0) {
        setError('This image file is empty (0 bytes). Please choose a valid image.');
        return;
      }
      if (file.size > MAX_FILE_SIZE_BYTES) {
        setError(
          `File is too large (${formatBytes(file.size)}). Please select an image under 50 MB for stable in-browser compression.`
        );
        return;
      }

      setError(null);
      setLargeFileNotice(
        file.size >= LARGE_FILE_NOTICE_BYTES
          ? `Large image detected (${formatBytes(file.size)}). Encoding runs locally in your browser and may take a moment.`
          : null
      );
      setSourceFile(file);
      replaceCompressedUrl(null);
      setCompressedSize(0);

      const objectUrl = URL.createObjectURL(file);
      replaceSourceUrl(objectUrl);

      const img = new Image();
      img.onload = () => {
        imageRef.current = img;
        setDimensions({ width: img.naturalWidth, height: img.naturalHeight });
        runCompression(img, format, quality);
      };
      img.onerror = () => {
        imageRef.current = null;
        setSourceFile(null);
        setDimensions(null);
        replaceSourceUrl(null);
        setError('Could not decode this image file. It may be corrupted or an unsupported format.');
      };
      img.src = objectUrl;
    },
    [format, quality, replaceCompressedUrl, replaceSourceUrl, runCompression]
  );

  // Debounce slider/format re-encoding so large images stay responsive while dragging
  useEffect(() => {
    if (!imageRef.current) return;
    const img = imageRef.current;
    const delay = sourceFile && sourceFile.size > 3 * 1024 * 1024 ? 140 : 40;
    const timer = window.setTimeout(() => {
      runCompression(img, format, quality);
    }, delay);
    return () => window.clearTimeout(timer);
  }, [format, quality, sourceFile, runCompression]);

  const handleReset = () => {
    jobIdRef.current += 1;
    imageRef.current = null;
    setSourceFile(null);
    replaceSourceUrl(null);
    replaceCompressedUrl(null);
    setCompressedSize(0);
    setDimensions(null);
    setQuality(80);
    setFormat('image/webp');
    setIsProcessing(false);
    setError(null);
    setLargeFileNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = () => {
    if (!compressedUrl || !sourceFile) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    const baseName = sourceFile.name.replace(/\.[^/.]+$/, '') || 'image';
    const link = document.createElement('a');
    link.href = compressedUrl;
    link.download = `${baseName}-compressed.${ext}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const savingsPct =
    sourceFile && sourceFile.size > 0 && compressedSize > 0
      ? Math.round(((sourceFile.size - compressedSize) / sourceFile.size) * 100)
      : 0;

  return (
    <div className="space-y-6">
      {!sourceFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer.files?.[0];
            if (dropped) handleFile(dropped);
          }}
          className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 sm:p-10 text-center transition-colors ${
            isDragging
              ? 'border-blue-500 bg-blue-500/5'
              : 'border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-navy-900/60 hover:border-blue-500/60'
          }`}
        >
          <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:bg-blue-500/15 dark:text-blue-400">
            <Upload className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Drop an image here or browse from your device
          </h2>
          <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
            Supports JPG, JPEG, PNG, and WebP up to 50 MB · Processed 100% locally in your browser
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
            onChange={(e) => {
              const selected = e.target.files?.[0];
              if (selected) handleFile(selected);
            }}
            className="sr-only"
            id="image-compressor-input"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-transform duration-150 hover:opacity-95 active:scale-[0.98] whitespace-nowrap"
          >
            <ImageIcon className="h-4 w-4" aria-hidden="true" />
            Select Image
          </button>
          {error && (
            <p
              role="alert"
              className="mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-red-600 dark:text-red-400"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
          )}
        </div>
      ) : (
        <div className="space-y-5">
          {error && (
            <div
              role="alert"
              className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </div>
          )}

          {largeFileNotice && !error && (
            <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-xs font-medium text-blue-800 dark:text-blue-300">
              <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
              {largeFileNotice}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 md:grid-cols-3">
            <div>
              <label
                htmlFor="compress-format"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400"
              >
                Output Format
              </label>
              <select
                id="compress-format"
                value={format}
                onChange={(e) => setFormat(e.target.value as OutputFormat)}
                className="mt-2 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
              >
                <option value="image/webp">WebP (Smallest size)</option>
                <option value="image/jpeg">JPEG (Universal compatibility)</option>
                <option value="image/png">PNG (Lossless)</option>
              </select>
            </div>

            <div>
              <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <label htmlFor="compress-quality">Compression Quality</label>
                <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                  {format === 'image/png' ? 'Lossless' : `${quality}%`}
                </span>
              </div>
              <input
                id="compress-quality"
                type="range"
                min={10}
                max={95}
                value={quality}
                disabled={format === 'image/png'}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-3 w-full accent-blue-600 disabled:opacity-40"
              />
            </div>

            <div className="flex flex-wrap items-end justify-end gap-2.5">
              <button
                type="button"
                onClick={handleReset}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Reset
              </button>
              <button
                type="button"
                disabled={!compressedUrl || isProcessing || !!error}
                onClick={handleDownload}
                className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatBytes(sourceFile.size)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Compressed Size</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                {isProcessing ? 'Working...' : compressedSize > 0 ? formatBytes(compressedSize) : '—'}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Size Change</p>
              <p
                className={`mt-1 font-mono text-lg font-semibold tabular-nums ${
                  savingsPct >= 0
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {isProcessing || compressedSize === 0
                  ? '—'
                  : savingsPct >= 0
                  ? `-${savingsPct}% saved`
                  : `+${Math.abs(savingsPct)}% larger`}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Dimensions</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {dimensions ? `${dimensions.width} × ${dimensions.height}` : '—'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-navy-900">
              <figcaption className="truncate border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Original · {sourceFile.name}
              </figcaption>
              <div className="flex h-72 items-center justify-center p-4">
                {sourceUrl && (
                  <img
                    src={sourceUrl}
                    alt={`Original image preview of ${sourceFile.name}`}
                    decoding="async"
                    className="max-h-full max-w-full rounded object-contain"
                  />
                )}
              </div>
            </figure>

            <figure className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-navy-900">
              <figcaption className="border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs font-medium text-slate-600 dark:text-slate-400">
                Compressed Preview · {format.replace('image/', '').toUpperCase()}
              </figcaption>
              <div className="flex h-72 items-center justify-center p-4">
                {compressedUrl ? (
                  <img
                    src={compressedUrl}
                    alt={`Compressed preview of ${sourceFile.name}`}
                    decoding="async"
                    className="max-h-full max-w-full rounded object-contain"
                  />
                ) : (
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {isProcessing ? 'Compressing image locally...' : 'Preview unavailable'}
                  </span>
                )}
              </div>
            </figure>
          </div>
        </div>
      )}
    </div>
  );
};
