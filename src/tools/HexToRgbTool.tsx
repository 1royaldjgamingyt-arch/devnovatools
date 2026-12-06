import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { bestTextColor, parseHex, rgbToHex, rgbToHsl } from '../utils/colorMath';

const DEFAULT_HEX = '#4F46E5';

export const HexToRgbTool: React.FC = () => {
  const [hexInput, setHexInput] = useState<string>(DEFAULT_HEX);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const parsed = useMemo(() => parseHex(hexInput), [hexInput]);

  const outputs = useMemo(() => {
    if (!parsed) return [];
    const { r, g, b, a } = parsed;
    const hsl = rgbToHsl(r, g, b);
    const alphaRounded = Number(a.toFixed(3));
    return [
      { id: 'rgb', label: 'CSS rgb()', value: `rgb(${r}, ${g}, ${b})` },
      { id: 'rgba', label: 'CSS rgba()', value: `rgba(${r}, ${g}, ${b}, ${alphaRounded})` },
      { id: 'modern', label: 'Modern CSS Space Syntax', value: `rgb(${r} ${g} ${b} / ${Math.round(a * 100)}%)` },
      { id: 'hsl', label: 'CSS hsl()', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
      {
        id: 'float',
        label: 'Normalized 0–1 (WebGL / Shaders)',
        value: `vec3(${(r / 255).toFixed(3)}, ${(g / 255).toFixed(3)}, ${(b / 255).toFixed(3)})`,
      },
    ];
  }, [parsed]);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const swatchCss = parsed
    ? `rgba(${parsed.r}, ${parsed.g}, ${parsed.b}, ${parsed.a})`
    : 'transparent';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-5 md:grid-cols-[1fr_240px]">
          <div className="space-y-3">
            <label htmlFor="h2r-input" className="block text-xs font-semibold text-slate-700 dark:text-slate-200">
              Enter HEX Color (#RGB, #RGBA, #RRGGBB, or #RRGGBBAA)
            </label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={parsed ? rgbToHex(parsed.r, parsed.g, parsed.b) : '#4F46E5'}
                onChange={(e) => setHexInput(e.target.value.toUpperCase())}
                aria-label="Pick HEX color"
                className="h-11 w-12 cursor-pointer rounded-xl border border-slate-200 dark:border-slate-700 bg-transparent p-1"
              />
              <input
                id="h2r-input"
                type="text"
                value={hexInput}
                onChange={(e) => setHexInput(e.target.value)}
                placeholder="#4F46E5 or #4F46E5CC"
                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-4 py-2.5 font-mono text-base font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setHexInput(DEFAULT_HEX)}
                className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 px-3 py-2.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>

            {!parsed && hexInput.trim() !== '' && (
              <p role="alert" className="text-xs font-medium text-red-600 dark:text-red-400">
                Invalid HEX color. Use 3, 4, 6, or 8 hexadecimal digits (0–9, A–F).
              </p>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-xs text-slate-500 dark:text-slate-400">Examples:</span>
              {['#3B82F6', '#0F172A', '#10B981', '#F43F5E', '#6366F180', '#F90'].map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setHexInput(ex)}
                  className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 font-mono text-xs text-slate-700 dark:text-slate-200"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>

          <div
            className="flex h-32 md:h-auto flex-col items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 p-4 text-center"
            style={{
              backgroundColor: swatchCss,
              color: parsed ? bestTextColor(parsed.r, parsed.g, parsed.b) : undefined,
            }}
          >
            {parsed ? (
              <>
                <span className="font-mono text-base font-bold">
                  {parsed.r}, {parsed.g}, {parsed.b}
                </span>
                <span className="mt-1 font-mono text-xs opacity-85">
                  Alpha: {Math.round(parsed.a * 100)}%
                </span>
              </>
            ) : (
              <span className="text-xs text-slate-400">Preview</span>
            )}
          </div>
        </div>

        {parsed && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 border-t border-slate-100 dark:border-slate-800 pt-4">
            {[
              { label: 'Red (R)', value: parsed.r, color: 'text-red-600 dark:text-red-400' },
              { label: 'Green (G)', value: parsed.g, color: 'text-emerald-600 dark:text-emerald-400' },
              { label: 'Blue (B)', value: parsed.b, color: 'text-blue-600 dark:text-blue-400' },
              {
                label: 'Alpha (A)',
                value: `${Math.round(parsed.a * 100)}%`,
                color: 'text-slate-700 dark:text-slate-200',
              },
            ].map((ch) => (
              <div
                key={ch.label}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3 text-center"
              >
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">{ch.label}</p>
                <p className={`mt-1 font-mono text-xl font-bold tabular-nums ${ch.color}`}>{ch.value}</p>
              </div>
            ))}
          </div>
        )}
      </div>

      {outputs.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {outputs.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-1 truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
                  {item.value}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.value)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                {copiedId === item.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === item.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
