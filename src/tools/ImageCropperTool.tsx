import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, Crop, Download, RotateCcw } from 'lucide-react';
import { FileDropZone } from '../components/tools/FileDropZone';
import { downloadBlob, formatBytes, stripExtension } from '../utils/formatters';

type OutputFormat = 'image/png' | 'image/jpeg' | 'image/webp';
type AspectPreset = 'free' | '1:1' | '16:9' | '4:3' | '3:2' | '4:5';

const MAX_FILE_BYTES = 50 * 1024 * 1024;
const PRESET_RATIOS: Record<AspectPreset, number | null> = {
  free: null,
  '1:1': 1,
  '16:9': 16 / 9,
  '4:3': 4 / 3,
  '3:2': 3 / 2,
  '4:5': 4 / 5,
};

interface CropRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export const ImageCropperTool: React.FC = () => {
  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourceUrl, setSourceUrl] = useState<string | null>(null);
  const [naturalDims, setNaturalDims] = useState<{ w: number; h: number } | null>(null);
  const [crop, setCrop] = useState<CropRect>({ x: 0, y: 0, w: 400, h: 400 });
  const [aspect, setAspect] = useState<AspectPreset>('free');
  const [format, setFormat] = useState<OutputFormat>('image/png');
  const [croppedBlob, setCroppedBlob] = useState<Blob | null>(null);
  const [croppedUrl, setCroppedUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const imageRef = useRef<HTMLImageElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const sourceUrlRef = useRef<string | null>(null);
  const croppedUrlRef = useRef<string | null>(null);
  const dragStateRef = useRef<{
    startX: number;
    startY: number;
    initCrop: CropRect;
    stageW: number;
    stageH: number;
  } | null>(null);

  const replaceSourceUrl = useCallback((next: string | null) => {
    if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
    sourceUrlRef.current = next;
    setSourceUrl(next);
  }, []);

  const replaceCroppedUrl = useCallback((next: string | null) => {
    if (croppedUrlRef.current) URL.revokeObjectURL(croppedUrlRef.current);
    croppedUrlRef.current = next;
    setCroppedUrl(next);
  }, []);

  useEffect(() => {
    return () => {
      if (sourceUrlRef.current) URL.revokeObjectURL(sourceUrlRef.current);
      if (croppedUrlRef.current) URL.revokeObjectURL(croppedUrlRef.current);
    };
  }, []);

  const clampCrop = useCallback(
    (next: CropRect, nat: { w: number; h: number }): CropRect => {
      const w = Math.max(1, Math.min(nat.w, Math.round(next.w)));
      const h = Math.max(1, Math.min(nat.h, Math.round(next.h)));
      const x = Math.max(0, Math.min(nat.w - w, Math.round(next.x)));
      const y = Math.max(0, Math.min(nat.h - h, Math.round(next.y)));
      return { x, y, w, h };
    },
    []
  );

  const applyAspectPreset = useCallback(
    (preset: AspectPreset, nat: { w: number; h: number }) => {
      setAspect(preset);
      const ratio = PRESET_RATIOS[preset];
      if (!ratio) {
        setCrop({
          x: Math.round(nat.w * 0.1),
          y: Math.round(nat.h * 0.1),
          w: Math.max(1, Math.round(nat.w * 0.8)),
          h: Math.max(1, Math.round(nat.h * 0.8)),
        });
        return;
      }

      let w = nat.w;
      let h = Math.round(w / ratio);
      if (h > nat.h) {
        h = nat.h;
        w = Math.round(h * ratio);
      }
      setCrop(
        clampCrop(
          {
            x: Math.floor((nat.w - w) / 2),
            y: Math.floor((nat.h - h) / 2),
            w,
            h,
          },
          nat
        )
      );
    },
    [clampCrop]
  );

  const handleFiles = (files: File[]) => {
    const file = files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('Unsupported file type. Please upload a JPG, PNG, or WebP image.');
      return;
    }
    if (file.size === 0 || file.size > MAX_FILE_BYTES) {
      setError('Please choose a non-empty image under 50 MB.');
      return;
    }

    setError(null);
    setSourceFile(file);
    const url = URL.createObjectURL(file);
    replaceSourceUrl(url);

    const img = new Image();
    img.onload = () => {
      imageRef.current = img;
      const nat = { w: img.naturalWidth, h: img.naturalHeight };
      setNaturalDims(nat);
      setAspect('free');
      setCrop({
        x: Math.round(nat.w * 0.1),
        y: Math.round(nat.h * 0.1),
        w: Math.max(1, Math.round(nat.w * 0.8)),
        h: Math.max(1, Math.round(nat.h * 0.8)),
      });
      if (file.type === 'image/jpeg') setFormat('image/jpeg');
      else if (file.type === 'image/webp') setFormat('image/webp');
      else setFormat('image/png');
    };
    img.onerror = () => {
      setSourceFile(null);
      replaceSourceUrl(null);
      setError('Could not read this image. Please select another JPG, PNG, or WebP file.');
    };
    img.src = url;
  };

  // Render live cropped preview canvas whenever crop or format changes
  useEffect(() => {
    if (!imageRef.current || !naturalDims) return;
    const img = imageRef.current;
    const timer = window.setTimeout(() => {
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, crop.w);
      canvas.height = Math.max(1, crop.h);
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      ctx.drawImage(img, crop.x, crop.y, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) return;
          setCroppedBlob(blob);
          replaceCroppedUrl(URL.createObjectURL(blob));
        },
        format,
        format === 'image/png' ? undefined : 0.92
      );
    }, 60);
    return () => window.clearTimeout(timer);
  }, [crop, format, naturalDims, replaceCroppedUrl]);

  const handleCropPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!stageRef.current || !naturalDims) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = stageRef.current.getBoundingClientRect();
    dragStateRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      initCrop: crop,
      stageW: rect.width || 1,
      stageH: rect.height || 1,
    };
  };

  const handleCropPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current || !naturalDims) return;
    const { startX, startY, initCrop, stageW, stageH } = dragStateRef.current;
    const dx = ((e.clientX - startX) / stageW) * naturalDims.w;
    const dy = ((e.clientY - startY) / stageH) * naturalDims.h;
    setCrop(
      clampCrop(
        {
          x: initCrop.x + dx,
          y: initCrop.y + dy,
          w: initCrop.w,
          h: initCrop.h,
        },
        naturalDims
      )
    );
  };

  const handleCropPointerUp = () => {
    dragStateRef.current = null;
  };

  const updateField = (field: keyof CropRect, raw: string) => {
    if (!naturalDims) return;
    const val = Number(raw);
    if (!Number.isFinite(val)) return;
    const next = { ...crop, [field]: Math.round(val) };
    const ratio = PRESET_RATIOS[aspect];
    if (ratio && field === 'w') {
      next.h = Math.max(1, Math.round(next.w / ratio));
    } else if (ratio && field === 'h') {
      next.w = Math.max(1, Math.round(next.h * ratio));
    }
    setCrop(clampCrop(next, naturalDims));
  };

  const handleDownload = () => {
    if (!croppedBlob || !sourceFile) return;
    const ext = format === 'image/webp' ? 'webp' : format === 'image/jpeg' ? 'jpg' : 'png';
    downloadBlob(croppedBlob, `${stripExtension(sourceFile.name)}-cropped-${crop.w}x${crop.h}.${ext}`);
  };

  const handleReset = () => {
    imageRef.current = null;
    setSourceFile(null);
    setNaturalDims(null);
    setCroppedBlob(null);
    replaceSourceUrl(null);
    replaceCroppedUrl(null);
    setError(null);
  };

  if (!sourceFile || !naturalDims || !sourceUrl) {
    return (
      <FileDropZone
        id="image-cropper-input"
        accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
        title="Drop an image here or select one to crop"
        subtitle="Drag the crop frame directly over your image or enter exact pixel coordinates and aspect ratios."
        buttonLabel="Select Image"
        error={error}
        onFilesSelected={handleFiles}
      />
    );
  }

  const leftPct = (crop.x / naturalDims.w) * 100;
  const topPct = (crop.y / naturalDims.h) * 100;
  const widthPct = (crop.w / naturalDims.w) * 100;
  const heightPct = (crop.h / naturalDims.h) * 100;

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

      {/* Controls */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Aspect Ratio:</span>
          {(Object.keys(PRESET_RATIOS) as AspectPreset[]).map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => applyAspectPreset(preset, naturalDims)}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                aspect === preset
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {preset === 'free' ? 'Free' : preset}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          {[
            { id: 'crop-x', label: 'X Offset (px)', field: 'x' as const, max: naturalDims.w - 1 },
            { id: 'crop-y', label: 'Y Offset (px)', field: 'y' as const, max: naturalDims.h - 1 },
            { id: 'crop-w', label: 'Width (px)', field: 'w' as const, max: naturalDims.w },
            { id: 'crop-h', label: 'Height (px)', field: 'h' as const, max: naturalDims.h },
          ].map((ctrl) => (
            <div key={ctrl.id}>
              <label htmlFor={ctrl.id} className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                {ctrl.label}
              </label>
              <input
                id={ctrl.id}
                type="number"
                min={ctrl.field === 'x' || ctrl.field === 'y' ? 0 : 1}
                max={ctrl.max}
                value={crop[ctrl.field]}
                onChange={(e) => updateField(ctrl.field, e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
            </div>
          ))}

          <div>
            <label htmlFor="crop-fmt" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Format
            </label>
            <select
              id="crop-fmt"
              value={format}
              onChange={(e) => setFormat(e.target.value as OutputFormat)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 text-sm text-slate-900 dark:text-white"
            >
              <option value="image/png">PNG</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/webp">WebP</option>
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-slate-200 dark:border-slate-800 pt-4">
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Tip: Drag the blue crop selection box below to reposition it over your image.
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setCrop({ x: 0, y: 0, w: naturalDims.w, h: naturalDims.h })}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
            >
              <Crop className="h-3.5 w-3.5" aria-hidden="true" />
              Select Full Image
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              New Image
            </button>
            <button
              type="button"
              onClick={handleDownload}
              disabled={!croppedBlob}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-50 whitespace-nowrap"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              Download Cropped
            </button>
          </div>
        </div>
      </div>

      {/* Interactive Crop Stage + Cropped Preview */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-navy-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
            <span>Interactive Crop Area</span>
            <span className="font-mono tabular-nums">
              {naturalDims.w} × {naturalDims.h}px
            </span>
          </div>
          <div className="flex items-center justify-center p-4">
            <div ref={stageRef} className="relative inline-block max-h-80 select-none overflow-hidden rounded">
              <img
                src={sourceUrl}
                alt="Source image for cropping"
                draggable={false}
                decoding="async"
                className="block max-h-80 w-auto max-w-full opacity-55"
              />
              <div
                role="presentation"
                onPointerDown={handleCropPointerDown}
                onPointerMove={handleCropPointerMove}
                onPointerUp={handleCropPointerUp}
                onPointerCancel={handleCropPointerUp}
                style={{
                  left: `${leftPct}%`,
                  top: `${topPct}%`,
                  width: `${widthPct}%`,
                  height: `${heightPct}%`,
                }}
                className="absolute cursor-move border-2 border-blue-500 bg-blue-500/15 shadow-[0_0_0_9999px_rgba(7,11,24,0.45)] touch-none"
              >
                <span className="pointer-events-none absolute left-1.5 top-1.5 rounded bg-navy-950/80 px-1.5 py-0.5 font-mono text-[10px] text-white">
                  {crop.w}×{crop.h}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-navy-900 overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
            <span>Cropped Output Preview</span>
            <span className="font-mono tabular-nums text-blue-600 dark:text-blue-400">
              {crop.w} × {crop.h}px {croppedBlob ? `· ${formatBytes(croppedBlob.size)}` : ''}
            </span>
          </div>
          <div className="flex h-80 items-center justify-center p-4">
            {croppedUrl && (
              <img
                src={croppedUrl}
                alt={`Cropped preview ${crop.w} by ${crop.h} pixels`}
                decoding="async"
                className="max-h-full max-w-full rounded object-contain"
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
