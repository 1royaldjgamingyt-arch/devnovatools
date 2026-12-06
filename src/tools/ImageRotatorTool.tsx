import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  FlipHorizontal2,
  FlipVertical2,
  RotateCcw,
  RotateCw,
} from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes, stripExtension } from '../utils/formatters';

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';
const MAX_FILE_BYTES = 50 * 1024 * 1024;

export const ImageRotatorTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [angle, setAngle] = useState<number>(0);
  const [flipH, setFlipH] = useState<boolean>(false);
  const [flipV, setFlipV] = useState<boolean>(false);
  const [format, setFormat] = useState<OutputFormat>('image/png');
  const [outputDims, setOutputDims] = useState<{ w: number; h: number } | null>(null);
  const [outputBlob, setOutputBlob] = useState<Blob | null>(null);
  const [outputUrl, setOutputUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);
  const outputUrlRef = useRef<string | null>(null);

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

  const renderRotated = useCallback(
    (img: HTMLImageElement, deg: number, isFlipH: boolean, isFlipV: boolean, fmt: OutputFormat) => {
      const normalizedDeg = ((deg % 360) + 360) % 360;
      const rad = (normalizedDeg * Math.PI) / 180;
      const sin = Math.abs(Math.sin(rad));
      const cos = Math.abs(Math.cos(rad));
      const outW = Math.max(1, Math.round(img.naturalWidth * cos + img.naturalHeight * sin));
      const outH = Math.max(1, Math.round(img.naturalWidth * sin + img.naturalHeight * cos));

      const canvas = document.createElement('canvas');
      canvas.width = outW;
      canvas.height = outH;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (fmt === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, outW, outH);
      }

      ctx.translate(outW / 2, outH / 2);
      ctx.rotate(rad);
      ctx.scale(isFlipH ? -1 : 1, isFlipV ? -1 : 1);
      ctx.drawImage(img, -img.naturalWidth / 2, -img.naturalHeight / 2);

      setOutputDims({ w: outW, h: outH });
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          setOutputBlob(blob);
          replaceOutputUrl(URL.createObjectURL(blob));
        },
        fmt,
        fmt === 'image/png' ? undefined : 0.92
      );
    },
    [replaceOutputUrl]
  );

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Unsupported file format. Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      setError('Please select a non-empty image under 50 MB.');
      return;
    }

    setError(null);
    setSourceFile(file);
    setAngle(0);
    setFlipH(false);
    setFlipV(false);

    const tempUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(tempUrl);
      imageRef.current = img;
      const nextFmt: OutputFormat =
        file.type === 'image/jpeg'
          ? 'image/jpeg'
          : file.type === 'image/webp'
          ? 'image/webp'
          : 'image/png';
      setFormat(nextFmt);
      renderRotated(img, 0, false, false, nextFmt);
    };
    img.onerror = () => {
      URL.revokeObjectURL(tempUrl);
      setSourceFile(null);
      setError('Unable to decode this image. Please try another file.');
    };
    img.src = tempUrl;
  };

  useEffect(() => {
    if (!imageRef.current) return;
    const img = imageRef.current;
    const timer = window.setTimeout(() => {
      renderRotated(img, angle, flipH, flipV, format);
    }, 45);
    return () => window.clearTimeout(timer);
  }, [angle, flipH, flipV, format, renderRotated]);

  const handleDownload = () => {
    if (!outputBlob || !sourceFile) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    downloadBlob(outputBlob, `${stripExtension(sourceFile.name)}-rotated.${ext}`);
  };

  const handleResetTransform = () => {
    setAngle(0);
    setFlipH(false);
    setFlipV(false);
  };

  const handleClearImage = () => {
    imageRef.current = null;
    setSourceFile(null);
    setOutputBlob(null);
    setOutputDims(null);
    replaceOutputUrl(null);
    setAngle(0);
    setFlipH(false);
    setFlipV(false);
    setError(null);
  };

  if (!sourceFile) {
    return (
      <FileDropZone
        id="image-rotator-input"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        title="Drop an image here or select one to rotate or flip"
        subtitle="Rotate by 90°, 180°, or any custom angle and flip horizontally or vertically in your browser."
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

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setAngle((a) => (a - 90 < -180 ? a + 270 : a - 90))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Rotate Left 90°
          </button>
          <button
            type="button"
            onClick={() => setAngle((a) => (a + 90 > 180 ? a - 270 : a + 90))}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap"
          >
            <RotateCw className="h-3.5 w-3.5" aria-hidden="true" />
            Rotate Right 90°
          </button>
          <button
            type="button"
            onClick={() => setFlipH((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              flipH
                ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-800 dark:text-slate-200 hover:border-blue-500'
            }`}
          >
            <FlipHorizontal2 className="h-3.5 w-3.5" aria-hidden="true" />
            Flip Horizontal
          </button>
          <button
            type="button"
            onClick={() => setFlipV((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold whitespace-nowrap ${
              flipV
                ? 'border-blue-500 bg-blue-600/10 text-blue-700 dark:text-blue-300'
                : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-800 dark:text-slate-200 hover:border-blue-500'
            }`}
          >
            <FlipVertical2 className="h-3.5 w-3.5" aria-hidden="true" />
            Flip Vertical
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
              <label htmlFor="rotate-angle-slider">Custom Angle</label>
              <span className="font-mono tabular-nums text-slate-900 dark:text-white">{angle}°</span>
            </div>
            <input
              id="rotate-angle-slider"
              type="range"
              min={-180}
              max={180}
              value={angle}
              onChange={(e) => setAngle(Number(e.target.value))}
              className="mt-2.5 w-full accent-blue-600"
            />
          </div>

          <div>
            <label htmlFor="rotate-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Output Format
            </label>
            <select
              id="rotate-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="image/png">PNG (Transparent corners)</option>
              <option value="image/jpeg">JPEG (White background)</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
          <button
            type="button"
            onClick={handleResetTransform}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            Reset Angle
          </button>
          <button
            type="button"
            onClick={handleClearImage}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            New Image
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!outputBlob}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            Download Rotated
          </button>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/60 dark:bg-navy-900">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
          <span className="truncate">
            Preview · {sourceFile.name} ({formatBytes(sourceFile.size)})
          </span>
          <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
            {outputDims ? `${outputDims.w} × ${outputDims.h}px` : '—'}{' '}
            {outputBlob ? `· ${formatBytes(outputBlob.size)}` : ''}
          </span>
        </div>
        <div className="flex h-80 items-center justify-center p-4">
          {outputUrl && (
            <img
              src={outputUrl}
              alt={`Rotated preview at ${angle} degrees`}
              decoding="async"
              className="max-h-full max-w-full rounded object-contain"
            />
          )}
        </div>
      </div>
    </div>
  );
};
