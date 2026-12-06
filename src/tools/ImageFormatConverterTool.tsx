import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Download, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes, stripExtension } from '../utils/formatters';

type TargetFormat = 'image/png' | 'image/jpeg' | 'image/webp';

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const MAX_CANVAS_PIXELS = 64_000_000;
const SUPPORTED_INPUT_REGEX = /\.(jpe?g|png|webp|gif|bmp|avif)$/i;

const FORMAT_INFO: Record<TargetFormat, { label: string; ext: string; lossy: boolean }> = {
  'image/webp': { label: 'WebP (Modern web)', ext: 'webp', lossy: true },
  'image/png': { label: 'PNG (Lossless + transparency)', ext: 'png', lossy: false },
  'image/jpeg': { label: 'JPEG / JPG (Universal)', ext: 'jpg', lossy: true },
};

export const ImageFormatConverterTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [targetFormat, setTargetFormat] = useState<TargetFormat>('image/webp');
  const [quality, setQuality] = useState<number>(90);
  const [jpegBg, setJpegBg] = useState<string>('#FFFFFF');
  const [dimensions, setDimensions] = useState<{ w: number; h: number } | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);
  const outputUrlRef = useRef<string | null>(null);
  const jobIdRef = useRef<number>(0);

  const replaceOutputUrl = useCallback((next: string | null) => {
    if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    outputUrlRef.current = next;
    setOutputUrl(next);
  }, []);

  useEffect(() => {
    return () => {
      if (outputUrlRef.current) URL.revokeObjectURL(outputUrlRef.current);
    };
  }, []);

  const convertImage = useCallback(
    (img: HTMLImageElement, fmt: TargetFormat, q: number, bg: string) => {
      const currentJob = ++jobIdRef.current;
      const w = img.naturalWidth;
      const h = img.naturalHeight;
      if (w <= 0 || h <= 0 || w * h > MAX_CANVAS_PIXELS) {
        setError('Image dimensions exceed browser Canvas limits (64 megapixels).');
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
          setError('HTML5 Canvas 2D context is not available in this browser.');
          setIsProcessing(false);
          return;
        }
        if (fmt === 'image/jpeg') {
          ctx.fillStyle = bg;
          ctx.fillRect(0, 0, w, h);
        }
        ctx.drawImage(img, 0, 0);

        canvas.toBlob(
          (blob) => {
            if (currentJob !== jobIdRef.current) return;
            if (!blob) {
              setError(`Your browser could not encode ${FORMAT_INFO[fmt].label}. Try PNG or JPEG.`);
              setIsProcessing(false);
              return;
            }
            setOutputBlob(blob);
            replaceOutputUrl(URL.createObjectURL(blob));
            setIsProcessing(false);
          },
          fmt,
          FORMAT_INFO[fmt].lossy ? q / 100 : undefined
        );
      } catch {
        if (currentJob !== jobIdRef.current) return;
        setError('Failed to convert image in browser memory. Try a smaller image.');
        setIsProcessing(false);
      }
    },
    [replaceOutputUrl]
  );

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/') && !SUPPORTED_INPUT_REGEX.test(file.name)) {
      setError('Unsupported file format. Please choose a JPG, PNG, WebP, GIF, BMP, or AVIF image.');
      return;
    }
    if (file.size === 0) {
      setError('The selected file is empty (0 bytes).');
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError(`File is too large (${formatBytes(file.size)}). Maximum supported size is 50 MB.`);
      return;
    }

    setError(null);
    setSourceFile(file);
    setOutputBlob(null);
    replaceOutputUrl(null);

    // Pick a sensible default target format different from the input format
    const defaultNext: TargetFormat =
      file.type === 'image/webp'
        ? 'image/png'
        : file.type === 'image/png'
        ? 'image/webp'
        : 'image/png';
    setTargetFormat(defaultNext);

    const tempUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(tempUrl);
      imageRef.current = img;
      setDimensions({ w: img.naturalWidth, h: img.naturalHeight });
    };
    img.onerror = () => {
      URL.revokeObjectURL(tempUrl);
      imageRef.current = null;
      setSourceFile(null);
      setError('Could not decode this image. Your browser may not support this file or it is corrupted.');
    };
    img.src = tempUrl;
  };

  useEffect(() => {
    if (!imageRef.current || !dimensions) return;
    const img = imageRef.current;
    const timer = window.setTimeout(() => {
      convertImage(img, targetFormat, quality, jpegBg);
    }, 60);
    return () => window.clearTimeout(timer);
  }, [dimensions, targetFormat, quality, jpegBg, convertImage]);

  const handleReset = () => {
    jobIdRef.current += 1;
    imageRef.current = null;
    setSourceFile(null);
    setDimensions(null);
    setOutputBlob(null);
    replaceOutputUrl(null);
    setError(null);
    setIsProcessing(false);
  };

  const handleDownload = () => {
    if (!outputBlob || !sourceFile) return;
    const ext = FORMAT_INFO[targetFormat].ext;
    downloadBlob(outputBlob, `${stripExtension(sourceFile.name)}.${ext}`);
  };

  if (!sourceFile) {
    return (
      <FileDropZone
        id="image-format-converter-input"
        accept="image/jpeg,image/png,image/webp,image/gif,image/bmp,image/avif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.avif"
        title="Drop an image here or select one from your device"
        subtitle="Convert JPG, PNG, WebP, GIF, BMP, or AVIF into PNG, JPEG, or WebP locally using HTML5 Canvas."
        buttonLabel="Select Image"
        error={error}
        onFilesSelected={handleFiles}
      />
    );
  }

  return (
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

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label htmlFor="ifc-format" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Convert To Format
            </label>
            <select
              id="ifc-format"
              value={targetFormat}
              onChange={(e) => setTargetFormat(e.target.value as TargetFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              {(Object.keys(FORMAT_INFO) as TargetFormat[]).map((key) => (
                <option key={key} value={key}>
                  {FORMAT_INFO[key].label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <label htmlFor="ifc-quality">Output Quality</label>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">
                {FORMAT_INFO[targetFormat].lossy ? `${quality}%` : 'Lossless'}
              </span>
            </div>
            <input
              id="ifc-quality"
              type="range"
              min={20}
              max={100}
              value={quality}
              disabled={!FORMAT_INFO[targetFormat].lossy}
              onChange={(e) => setQuality(Number(e.target.value))}
              className="mt-3 w-full accent-blue-600 disabled:opacity-40"
            />
          </div>

          {targetFormat === 'image/jpeg' ? (
            <div>
              <label htmlFor="ifc-bg" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                Transparency Fill Color (JPEG)
              </label>
              <div className="mt-1.5 flex items-center gap-2.5">
                <input
                  id="ifc-bg"
                  type="color"
                  value={jpegBg}
                  onChange={(e) => setJpegBg(e.target.value)}
                  className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                />
                <span className="font-mono text-xs uppercase text-slate-700 dark:text-slate-300">
                  {jpegBg}
                </span>
              </div>
            </div>
          ) : (
            <div className="flex items-end">
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Alpha transparency is preserved automatically for {FORMAT_INFO[targetFormat].ext.toUpperCase()}.
              </p>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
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
            disabled={!outputBlob || isProcessing || !!error}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Download {FORMAT_INFO[targetFormat].ext.toUpperCase()}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Source Format</p>
          <p className="mt-1 font-mono text-lg font-semibold uppercase text-slate-900 dark:text-white">
            {(sourceFile.type.replace('image/', '') || 'IMG').toUpperCase()}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Original Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {formatBytes(sourceFile.size)}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Converted Size</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
            {isProcessing ? 'Working...' : outputBlob ? formatBytes(outputBlob.size) : '—'}
          </p>
        </div>
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
          <p className="text-xs text-slate-500 dark:text-slate-400">Dimensions</p>
          <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
            {dimensions ? `${dimensions.w} × ${dimensions.h}` : '—'}
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-navy-900">
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="truncate">Converted Preview · {sourceFile.name}</span>
          <span className="font-mono font-semibold text-blue-600 dark:text-blue-400 uppercase">
            {FORMAT_INFO[targetFormat].ext}
          </span>
        </div>
        <div className="flex h-72 items-center justify-center p-4">
          {outputUrl ? (
            <img
              src={outputUrl}
              alt={`Converted ${FORMAT_INFO[targetFormat].ext} preview`}
              decoding="async"
              className="max-h-full max-w-full rounded object-contain"
            />
          ) : (
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {isProcessing ? 'Converting image locally...' : 'Preview unavailable'}
            </span>
          )}
        </div>
      </div>
    </div>
  );
};
