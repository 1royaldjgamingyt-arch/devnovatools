import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import {
  bestTextColor,
  contrastRatio,
  hslToRgb,
  parseHex,
  rgbToCmyk,
  rgbToHex,
  rgbToHsl,
} from '../utils/colorMath';

const DEFAULT_HEX = '#3B82F6';

export const ColorPickerTool: React.FC = () => {
  const [hex, setHex] = useState<string>(DEFAULT_HEX);
  const [hexDraft, setHexDraft] = useState<string>(DEFAULT_HEX);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const rgba = useMemo(() => parseHex(hex) ?? { r: 59, g: 130, b: 246, a: 1 }, [hex]);
  const hsl = useMemo(() => rgbToHsl(rgba.r, rgba.g, rgba.b), [rgba]);
  const cmyk = useMemo(() => rgbToCmyk(rgba.r, rgba.g, rgba.b), [rgba]);

  const whiteContrast = useMemo(
    () => contrastRatio(rgba, { r: 255, g: 255, b: 255 }).toFixed(2),
    [rgba]
  );
  const darkContrast = useMemo(
    () => contrastRatio(rgba, { r: 15, g: 23, b: 42 }).toFixed(2),
    [rgba]
  );
  const textOnSwatch = bestTextColor(rgba.r, rgba.g, rgba.b);

  const scaleSwatches = useMemo(() => {
    const steps = [
      { label: '100', l: 92 },
      { label: '200', l: 82 },
      { label: '300', l: 70 },
      { label: '400', l: 58 },
      { label: '500', l: 48 },
      { label: '600', l: 38 },
      { label: '700', l: 28 },
      { label: '800', l: 20 },
      { label: '900', l: 13 },
    ];
    return steps.map((step) => {
      const rgb = hslToRgb(hsl.h, hsl.s, step.l);
      const swatchHex = rgbToHex(rgb.r, rgb.g, rgb.b);
      return { ...step, hex: swatchHex, textColor: bestTextColor(rgb.r, rgb.g, rgb.b) };
    });
  }, [hsl.h, hsl.s]);

  const handleHexDraftChange = (val: string) => {
    setHexDraft(val);
    const parsed = parseHex(val);
    if (parsed) {
      setHex(rgbToHex(parsed.r, parsed.g, parsed.b));
    }
  };

  const handleHslChange = (h: number, s: number, l: number) => {
    const rgb = hslToRgb(h, s, l);
    const nextHex = rgbToHex(rgb.r, rgb.g, rgb.b);
    setHex(nextHex);
    setHexDraft(nextHex);
  };

  const handleSelectColor = (nextHex: string) => {
    const upper = nextHex.toUpperCase();
    setHex(upper);
    setHexDraft(upper);
  };

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const formats = [
    { id: 'hex', label: 'HEX', value: hex },
    { id: 'rgb', label: 'RGB', value: `rgb(${rgba.r}, ${rgba.g}, ${rgba.b})` },
    { id: 'hsl', label: 'HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
    { id: 'cmyk', label: 'CMYK', value: `cmyk(${cmyk.c}%, ${cmyk.m}%, ${cmyk.y}%, ${cmyk.k}%)` },
  ];

  const isDraftValid = parseHex(hexDraft) !== null;

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
          <div
            className="flex h-40 flex-col justify-between rounded-xl border border-slate-200/60 dark:border-slate-700 p-4 transition-colors"
            style={{ backgroundColor: hex, color: textOnSwatch }}
          >
            <div className="flex items-center justify-between">
              <span className="font-mono text-lg font-bold">{hex}</span>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg bg-black/20 px-3 py-1.5 text-xs font-semibold backdrop-blur-sm">
                Pick Color
                <input
                  type="color"
                  value={hex}
                  onChange={(e) => handleSelectColor(e.target.value)}
                  className="h-5 w-5 cursor-pointer border-0 bg-transparent p-0"
                  aria-label="Open system color picker"
                />
              </label>
            </div>
            <div className="flex flex-wrap gap-3 text-xs font-mono opacity-90">
              <span>vs White: {whiteContrast}:1</span>
              <span>vs Dark Slate: {darkContrast}:1</span>
            </div>
          </div>

          <div className="space-y-3">
            <div className="flex items-end gap-3">
              <div className="flex-1">
                <label htmlFor="cp-hex" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                  HEX Code
                </label>
                <input
                  id="cp-hex"
                  type="text"
                  value={hexDraft}
                  onChange={(e) => handleHexDraftChange(e.target.value)}
                  placeholder="#3B82F6"
                  className="mt-1 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm font-semibold text-slate-900 dark:text-white"
                />
              </div>
              <button
                type="button"
                onClick={() => handleSelectColor(DEFAULT_HEX)}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
            {!isDraftValid && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                Enter a valid 3-digit or 6-digit HEX color (e.g., #3B82F6).
              </p>
            )}

            <div className="space-y-2.5 pt-1">
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">Hue</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{hsl.h}°</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={359}
                  value={hsl.h}
                  onChange={(e) => handleHslChange(Number(e.target.value), hsl.s, hsl.l)}
                  aria-label="Hue"
                  className="mt-1 w-full accent-blue-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">Saturation</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{hsl.s}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={hsl.s}
                  onChange={(e) => handleHslChange(hsl.h, Number(e.target.value), hsl.l)}
                  aria-label="Saturation"
                  className="mt-1 w-full accent-blue-600"
                />
              </div>
              <div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-600 dark:text-slate-300">Lightness</span>
                  <span className="font-mono text-slate-500 dark:text-slate-400">{hsl.l}%</span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={hsl.l}
                  onChange={(e) => handleHslChange(hsl.h, hsl.s, Number(e.target.value))}
                  aria-label="Lightness"
                  className="mt-1 w-full accent-blue-600"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">Color Code Formats</h3>
          <div className="space-y-2.5">
            {formats.map((f) => (
              <div
                key={f.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase text-slate-500 dark:text-slate-400">
                    {f.label}
                  </p>
                  <p className="truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
                    {f.value}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleCopy(f.id, f.value)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  {copiedId === f.id ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === f.id ? 'Copied' : 'Copy'}
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">Quick Swatches</p>
            <div className="flex flex-wrap gap-2">
              {[
                '#3B82F6',
                '#6366F1',
                '#10B981',
                '#F59E0B',
                '#EF4444',
                '#EC4899',
                '#06B6D4',
                '#0F172A',
              ].map((sw) => (
                <button
                  key={sw}
                  type="button"
                  onClick={() => handleSelectColor(sw)}
                  aria-label={`Select color ${sw}`}
                  className="h-8 w-8 rounded-lg border border-slate-300/60 dark:border-slate-700 shadow-xs transition-transform hover:scale-105"
                  style={{ backgroundColor: sw }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Tints & Shades Scale (Click any shade to copy)
          </h3>
          {copiedId?.startsWith('scale-') && (
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              Copied HEX to clipboard!
            </span>
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-9">
          {scaleSwatches.map((sw) => (
            <button
              key={sw.label}
              type="button"
              onClick={() => handleCopy(`scale-${sw.label}`, sw.hex)}
              className="flex flex-col items-center justify-between rounded-xl p-3 text-center transition-transform hover:-translate-y-0.5"
              style={{ backgroundColor: sw.hex, color: sw.textColor }}
            >
              <span className="text-[10px] font-semibold opacity-80">{sw.label}</span>
              <span className="mt-4 font-mono text-[11px] font-bold">{sw.hex}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
