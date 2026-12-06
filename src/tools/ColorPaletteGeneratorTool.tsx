import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Lock, RefreshCw, RotateCcw, Unlock } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';
import {
  bestTextColor,
  contrastRatio,
  generateHarmonyHexes,
  HarmonyScheme,
  parseHex,
  rgbToHex,
} from '../utils/colorMath';

const DEFAULT_SEED = '#3B82F6';

const SCHEMES: Array<{ id: HarmonyScheme; label: string }> = [
  { id: 'analogous', label: 'Analogous' },
  { id: 'complementary', label: 'Complementary' },
  { id: 'triadic', label: 'Triadic' },
  { id: 'split-complementary', label: 'Split Comp.' },
  { id: 'tetradic', label: 'Tetradic' },
  { id: 'monochromatic', label: 'Monochromatic' },
];

function randomSeedHex(): string {
  const bytes = new Uint8Array(3);
  if (typeof window !== 'undefined' && window.crypto?.getRandomValues) {
    window.crypto.getRandomValues(bytes);
  } else {
    bytes[0] = 64;
    bytes[1] = 128;
    bytes[2] = 224;
  }
  return rgbToHex(bytes[0], bytes[1], bytes[2]);
}

export const ColorPaletteGeneratorTool: React.FC = () => {
  const [seedHex, setSeedHex] = useState<string>(DEFAULT_SEED);
  const [scheme, setScheme] = useState<HarmonyScheme>('analogous');
  const [lockedHexes, setLockedHexes] = useState<Record<number, string>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const generated = useMemo(() => generateHarmonyHexes(seedHex, scheme), [seedHex, scheme]);

  const swatches = useMemo(
    () =>
      generated.map((hex, idx) => {
        const activeHex = lockedHexes[idx] ?? hex;
        const rgb = parseHex(activeHex) ?? { r: 59, g: 130, b: 246, a: 1 };
        const text = bestTextColor(rgb.r, rgb.g, rgb.b);
        const cr = contrastRatio(
          rgb,
          text === '#FFFFFF' ? { r: 255, g: 255, b: 255 } : { r: 15, g: 23, b: 42 }
        );
        return {
          idx,
          hex: activeHex,
          locked: lockedHexes[idx] !== undefined,
          textColor: text,
          contrastLabel: `${cr.toFixed(1)}:1`,
        };
      }),
    [generated, lockedHexes]
  );

  const cssVarsExport = useMemo(
    () =>
      `:root {\n${swatches.map((s, i) => `  --palette-${i + 1}: ${s.hex};`).join('\n')}\n}`,
    [swatches]
  );

  const jsonExport = useMemo(
    () => JSON.stringify(swatches.map((s) => s.hex), null, 2),
    [swatches]
  );

  const toggleLock = (idx: number, currentHex: string) => {
    setLockedHexes((prev) => {
      const next = { ...prev };
      if (next[idx] !== undefined) {
        delete next[idx];
      } else {
        next[idx] = currentHex;
      }
      return next;
    });
  };

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const handleReset = () => {
    setSeedHex(DEFAULT_SEED);
    setScheme('analogous');
    setLockedHexes({});
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200">
              Base Color:
              <input
                type="color"
                value={seedHex}
                onChange={(e) => setSeedHex(e.target.value.toUpperCase())}
                className="h-9 w-11 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-0.5"
              />
              <span className="font-mono text-xs">{seedHex}</span>
            </label>
            <button
              type="button"
              onClick={() => setSeedHex(randomSeedHex())}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-2 text-xs font-semibold text-white"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              New Random Seed
            </button>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SCHEMES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setScheme(s.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                scheme === s.id
                  ? 'border-blue-500 bg-blue-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-600 dark:text-slate-300'
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-5">
        {swatches.map((sw) => (
          <div
            key={sw.idx}
            className="flex min-h-[180px] flex-col justify-between rounded-2xl border border-slate-200/50 dark:border-slate-800 p-4 shadow-xs transition-all"
            style={{ backgroundColor: sw.hex, color: sw.textColor }}
          >
            <div className="flex items-center justify-between">
              <span className="rounded bg-black/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold">
                WCAG {sw.contrastLabel}
              </span>
              <button
                type="button"
                onClick={() => toggleLock(sw.idx, sw.hex)}
                aria-label={sw.locked ? 'Unlock swatch' : 'Lock swatch'}
                className="rounded-lg bg-black/15 p-1.5 hover:bg-black/25 transition-colors"
              >
                {sw.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              </button>
            </div>
            <div className="space-y-2">
              <p className="font-mono text-base font-bold">{sw.hex}</p>
              <button
                type="button"
                onClick={() => handleCopy(`sw-${sw.idx}`, sw.hex)}
                className="inline-flex w-full items-center justify-center gap-1 rounded-lg bg-black/20 py-1.5 text-xs font-semibold hover:bg-black/30 transition-colors"
              >
                {copiedId === `sw-${sw.idx}` ? (
                  <Check className="h-3.5 w-3.5" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === `sw-${sw.idx}` ? 'Copied' : 'Copy HEX'}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              CSS Custom Properties
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => downloadTextFile(cssVarsExport, 'palette.css', 'text/css;charset=utf-8')}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                .css
              </button>
              <button
                type="button"
                onClick={() => handleCopy('css', cssVarsExport)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white"
              >
                {copiedId === 'css' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'css' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <pre className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs text-slate-800 dark:text-slate-200">
            {cssVarsExport}
          </pre>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              JSON Palette Export
            </span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() =>
                  downloadTextFile(jsonExport, 'palette.json', 'application/json;charset=utf-8')
                }
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" />
                .json
              </button>
              <button
                type="button"
                onClick={() => handleCopy('json', jsonExport)}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white"
              >
                {copiedId === 'json' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copiedId === 'json' ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>
          <pre className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-3.5 font-mono text-xs text-slate-800 dark:text-slate-200">
            {jsonExport}
          </pre>
        </div>
      </div>
    </div>
  );
};
