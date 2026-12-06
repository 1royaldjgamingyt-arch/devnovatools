import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, Info, Link2, Link2Off, RotateCcw, Upload } from 'lucide-react';

const MAX_FILE_SIZE_BYTES = 50 * 1024 * 1024;
const LARGE_FILE_NOTICE_BYTES = 10 * 1024 * 1024;
const MAX_DIMENSION = 8000;
const MAX_OUTPUT_PIXELS = 64_000_000;
const SUPPORTED_MIME_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const SUPPORTED_EXTENSIONS = /\.(jpe?g|png|webp)$/i;

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';

const PRESETS = [
  { label: 'Full HD (1920×1080)', w: 1920, h: 1080 },
  { label: 'Open Graph (1200×630)', w: 1200, h: 630 },
  { label: 'Square Social (1080×1080)', w: 1080, h: 1080 },
  { label: 'Web Card (800×600)', w: 800, h: 600 },
];

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const idx = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  return `${(bytes / Math.pow(1024, idx)).toFixed(idx === 0 ? 0 : 2)} ${units[idx]}`;
}

export const ImageResizerTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [originalDims, setOriginalDims] = useState<{ w: number; h: number } | null>(null);
  const [widthInput, setWidthInput] = useState<string>('800');
  const [heightInput, setHeightInput] = useState<string>('600');
  const [lockAspect, setLockAspect] = useState<boolean>(true);
  const [format, setFormat] = useState<OutputFormat>('image/png');
  const [quality, setQuality] = useState<number>(90);
  const [resizedUrl, setResizedUrl] = useState<string | null>(null);
  const [resizedSize, setResizedSize] = useState<number>(0);
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [largeFileNotice, setLargeFileNotice] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState<boolean>(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const imageRef = useRef<HTMLImageElement | null>(null);
  const resizedUrlRef = useRef<string | null>(null);
  const jobIdRef = useRef<number>(0);

  const replaceResizedUrl = useCallback((nextUrl: string | null) => {
    if (resizedUrlRef.current) {
      URL.revokeObjectURL(resizedUrlRef.current);
    }
    resizedUrlRef.current = nextUrl;
    setResizedUrl(nextUrl);
  }, []);

  useEffect(() => {
    return () => {
      if (resizedUrlRef.current) URL.revokeObjectURL(resizedUrlRef.current);
    };
  }, []);

  const parsedWidth = Number(widthInput);
  const parsedHeight = Number(heightInput);
  const dimensionError = (() => {
    if (!sourceFile) return null;
    if (!widthInput.trim() || !heightInput.trim()) {
      return 'Enter both width and height in pixels.';
    }
    if (!Number.isInteger(parsedWidth) || !Number.isInteger(parsedHeight)) {
      return 'Width and height must be whole pixel numbers.';
    }
    if (parsedWidth < 1 || parsedHeight < 1) {
      return 'Width and height must each be at least 1 pixel.';
    }
    if (parsedWidth > MAX_DIMENSION || parsedHeight > MAX_DIMENSION) {
      return `Maximum supported dimension is ${MAX_DIMENSION.toLocaleString()} × ${MAX_DIMENSION.toLocaleString()} pixels.`;
    }
    if (parsedWidth * parsedHeight > MAX_OUTPUT_PIXELS) {
      return 'Requested output exceeds 64 megapixels. Enter smaller dimensions for safe browser rendering.';
    }
    return null;
  })();

  const renderResized = useCallback(
    (
      img: HTMLImageElement,
      targetW: number,
      targetH: number,
      targetFmt: OutputFormat,
      q: number
    ) => {
      const currentJobId = ++jobIdRef.current;
      setIsProcessing(true);
      setError(null);

      try {
        const canvas = document.createElement('canvas');
        canvas.width = targetW;
        canvas.height = targetH;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          setError('Your browser does not support HTML5 Canvas image resizing.');
          setIsProcessing(false);
          return;
        }

        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';
        if (targetFmt === 'image/jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

        canvas.toBlob(
          (blob) => {
            if (currentJobId !== jobIdRef.current) return;
            if (!blob) {
              setError('Failed to render resized image. Try switching output format.');
              setIsProcessing(false);
              return;
            }
            replaceResizedUrl(URL.createObjectURL(blob));
            setResizedSize(blob.size);
            setIsProcessing(false);
          },
          targetFmt,
          targetFmt === 'image/png' ? undefined : q / 100
        );
      } catch {
        if (currentJobId !== jobIdRef.current) return;
        setError('Browser memory limit reached while resizing. Try smaller target dimensions.');
        setIsProcessing(false);
      }
    },
    [replaceResizedUrl]
  );

  const handleFile = (file: File) => {
    const hasValidMime = SUPPORTED_MIME_TYPES.has(file.type.toLowerCase());
    const hasValidExt = SUPPORTED_EXTENSIONS.test(file.name);
    if (!hasValidMime && !hasValidExt) {
      setError('Unsupported file type. Please upload a JPG, JPEG, PNG, or WebP image.');
      return;
    }
    if (file.size === 0) {
      setError('This file is empty (0 bytes). Please choose a valid image.');
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setError(
        `File is too large (${formatBytes(file.size)}). Please choose an image under 50 MB.`
      );
      return;
    }

    setError(null);
    setLargeFileNotice(
      file.size >= LARGE_FILE_NOTICE_BYTES
        ? `Large image loaded (${formatBytes(file.size)}). Resizing happens locally in your browser.`
        : null
    );
    setSourceFile(file);
    replaceResizedUrl(null);
    setResizedSize(0);

    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      imageRef.current = img;
      const clampedW = Math.min(MAX_DIMENSION, img.naturalWidth);
      const clampedH = Math.min(MAX_DIMENSION, img.naturalHeight);
      setOriginalDims({ w: img.naturalWidth, h: img.naturalHeight });
      setWidthInput(String(clampedW));
      setHeightInput(String(clampedH));
      if (file.type === 'image/jpeg') setFormat('image/jpeg');
      else if (file.type === 'image/webp') setFormat('image/webp');
      else setFormat('image/png');
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      imageRef.current = null;
      setSourceFile(null);
      setOriginalDims(null);
      setError('Unable to decode this image. Please choose another JPG, PNG, or WebP file.');
    };
    img.src = url;
  };

  useEffect(() => {
    if (!imageRef.current || dimensionError) return;
    const img = imageRef.current;
    const timer = window.setTimeout(() => {
      renderResized(img, parsedWidth, parsedHeight, format, quality);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [parsedWidth, parsedHeight, format, quality, dimensionError, renderResized]);

  const handleWidthChange = (raw: string) => {
    setWidthInput(raw);
    const val = Number(raw);
    if (lockAspect && originalDims && Number.isFinite(val) && val >= 1 && val <= MAX_DIMENSION) {
      const proportionalH = Math.max(
        1,
        Math.min(MAX_DIMENSION, Math.round((val / originalDims.w) * originalDims.h))
      );
      setHeightInput(String(proportionalH));
    }
  };

  const handleHeightChange = (raw: string) => {
    setHeightInput(raw);
    const val = Number(raw);
    if (lockAspect && originalDims && Number.isFinite(val) && val >= 1 && val <= MAX_DIMENSION) {
      const proportionalW = Math.max(
        1,
        Math.min(MAX_DIMENSION, Math.round((val / originalDims.h) * originalDims.w))
      );
      setWidthInput(String(proportionalW));
    }
  };

  const handlePreset = (w: number, h: number) => {
    setLockAspect(false);
    setWidthInput(String(w));
    setHeightInput(String(h));
  };

  const handleRestoreOriginalSize = () => {
    if (!originalDims) return;
    setLockAspect(true);
    setWidthInput(String(Math.min(MAX_DIMENSION, originalDims.w)));
    setHeightInput(String(Math.min(MAX_DIMENSION, originalDims.h)));
  };

  const handleDownload = () => {
    if (!resizedUrl || !sourceFile || dimensionError) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    const baseName = sourceFile.name.replace(/\.[^/.]+$/, '') || 'image';
    const a = document.createElement('a');
    a.href = resizedUrl;
    a.download = `${baseName}-${parsedWidth}x${parsedHeight}.${ext}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const handleReset = () => {
    jobIdRef.current += 1;
    imageRef.current = null;
    setSourceFile(null);
    setOriginalDims(null);
    replaceResizedUrl(null);
    setResizedSize(0);
    setWidthInput('800');
    setHeightInput('600');
    setLockAspect(true);
    setFormat('image/png');
    setQuality(90);
    setIsProcessing(false);
    setError(null);
    setLargeFileNotice(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sizeDeltaPct =
    sourceFile && sourceFile.size > 0 && resizedSize > 0
      ? Math.round(((resizedSize - sourceFile.size) / sourceFile.size) * 100)
      : 0;

  if (!sourceFile) {
    return (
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
          Drop an image here or upload from your device to resize
        </h2>
        <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400">
          Supports JPG, JPEG, PNG, and WebP up to 50 MB · Preserve aspect ratio or apply presets
        </p>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleFile(file);
          }}
          className="sr-only"
          id="image-resizer-input"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="mt-5 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95 whitespace-nowrap"
        >
          Choose Image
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
    );
  }

  return (
    <div className="space-y-5">
      {(error || dimensionError) && (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {error || dimensionError}
        </div>
      )}

      {largeFileNotice && !error && !dimensionError && (
        <div className="flex items-center gap-2.5 rounded-xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/70 dark:bg-blue-950/30 px-4 py-3 text-xs font-medium text-blue-800 dark:text-blue-300">
          <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
          {largeFileNotice}
        </div>
      )}

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="resize-w" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Width (px)
            </label>
            <input
              id="resize-w"
              type="number"
              min={1}
              max={MAX_DIMENSION}
              step={1}
              value={widthInput}
              onChange={(e) => handleWidthChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="resize-h" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Height (px)
            </label>
            <input
              id="resize-h"
              type="number"
              min={1}
              max={MAX_DIMENSION}
              step={1}
              value={heightInput}
              onChange={(e) => handleHeightChange(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="resize-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Output Format
            </label>
            <select
              id="resize-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="image/png">PNG (Lossless)</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>

          <div className="flex items-end">
            <button
              type="button"
              onClick={() => setLockAspect((prev) => !prev)}
              className={`w-full inline-flex items-center justify-center gap-2 rounded-lg border px-3 py-2 text-sm font-medium transition-colors whitespace-nowrap ${
                lockAspect
                  ? 'border-blue-600/40 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                  : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
              }`}
            >
              {lockAspect ? <Link2 className="h-4 w-4" aria-hidden="true" /> : <Link2Off className="h-4 w-4" aria-hidden="true" />}
              {lockAspect ? 'Ratio Locked' : 'Ratio Unlocked'}
            </button>
          </div>
        </div>

        {format !== 'image/png' && (
          <div className="max-w-sm">
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <label htmlFor="resize-quality">Export Quality</label>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">{quality}%</span>
            </div>
            <input
              id="resize-quality"
              type="range"
              min={50}
              max={100}
              value={quality}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-2 w-full accent-blue-600"
            />
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Presets:</span>
            {PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => handlePreset(preset.w, preset.h)}
                className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
              >
                {preset.label}
              </button>
            ))}
            <button
              type="button"
              onClick={handleRestoreOriginalSize}
              className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
            >
              Original Size
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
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
              onClick={handleDownload}
              disabled={!resizedUrl || isProcessing || !!dimensionError || !!error}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              Download Resized
            </button>
          </div>
        </div>
      </div>

      {/* Original & Processed File Size Stats */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatBytes(sourceFile.size)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Resized File Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
            {isProcessing ? 'Working...' : resizedSize > 0 ? formatBytes(resizedSize) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Original Dimensions</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {originalDims ? `${originalDims.w} × ${originalDims.h}` : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Target Output</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-emerald-600 dark:text-emerald-400">
            {dimensionError ? 'Invalid' : `${parsedWidth} × ${parsedHeight}`}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="truncate">
            Preview · {sourceFile.name} ({format.replace('image/', '').toUpperCase()})
          </span>
          <span className="font-mono tabular-nums font-medium text-blue-600 dark:text-blue-400">
            {resizedSize > 0 && !isProcessing
              ? `${sizeDeltaPct <= 0 ? `${sizeDeltaPct}%` : `+${sizeDeltaPct}%`} vs original`
              : 'Rendering...'}
          </span>
        </div>
        <div className="flex h-80 items-center justify-center p-4">
          {resizedUrl && !dimensionError ? (
            <img
              src={resizedUrl}
              alt={`Resized preview at ${parsedWidth} by ${parsedHeight} pixels`}
              decoding="async"
              className="max-h-full max-w-full rounded object-contain"
            />
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {dimensionError ? 'Fix pixel dimensions above to preview' : 'Rendering resized preview...'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
