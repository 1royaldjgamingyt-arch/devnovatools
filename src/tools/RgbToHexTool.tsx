import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { bestTextColor, clamp, rgbToHex, rgbToHsl } from '../utils/colorMath';

export const RgbToHexTool: React.FC = () => {
  const [r, setR] = useState<number>(59);
  const [g, setG] = useState<number>(130);
  const [b, setB] = useState<number>(246);
  const [alphaPct, setAlphaPct] = useState<number>(100);
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [pasteInput, setPasteInput] = useState<string>('');
  const [pasteError, setPasteError] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const hex6 = useMemo(() => rgbToHex(r, g, b, undefined, uppercase), [r, g, b, uppercase]);
  const hex8 = useMemo(() => {
    const base = rgbToHex(r, g, b, undefined, uppercase);
    const aByte = clamp(Math.round((alphaPct / 100) * 255), 0, 255)
      .toString(16)
      .padStart(2, '0');
    return `${base}${uppercase ? aByte.toUpperCase() : aByte.toLowerCase()}`;
  }, [r, g, b, alphaPct, uppercase]);
  const hsl = useMemo(() => rgbToHsl(r, g, b), [r, g, b]);

  const handleParseCssRgb = (raw: string) => {
    setPasteInput(raw);
    const trimmed = raw.trim();
    if (!trimmed) {
      setPasteError(null);
      return;
    }
    const match = trimmed.match(
      /^rgba?\(\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})\s*[,\s]\s*(\d{1,3})(?:\s*[,/]\s*([\d.]+%?))?\s*\)$/i
    );
    if (!match) {
      setPasteError('Expected format like rgb(59, 130, 246) or rgba(59, 130, 246, 0.8).');
      return;
    }
    const nr = Number(match[1]);
    const ng = Number(match[2]);
    const nb = Number(match[3]);
    if (nr > 255 || ng > 255 || nb > 255) {
      setPasteError('RGB channels must be between 0 and 255.');
      return;
    }
    setR(nr);
    setG(ng);
    setB(nb);
    if (match[4]) {
      const aRaw = match[4];
      const pct = aRaw.endsWith('%')
        ? clamp(Number(aRaw.slice(0, -1)), 0, 100)
        : clamp(Math.round(Number(aRaw) * 100), 0, 100);
      if (Number.isFinite(pct)) setAlphaPct(pct);
    } else {
      setAlphaPct(100);
    }
    setPasteError(null);
  };

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const handleReset = () => {
    setR(59);
    setG(130);
    setB(246);
    setAlphaPct(100);
    setPasteInput('');
    setPasteError(null);
  };

  const outputs = [
    { id: 'hex6', label: '6-Digit HEX (#RRGGBB)', value: hex6 },
    { id: 'hex8', label: '8-Digit HEX with Alpha (#RRGGBBAA)', value: hex8 },
    {
      id: 'css',
      label: 'CSS Color String',
      value:
        alphaPct < 100
          ? `rgba(${r}, ${g}, ${b}, ${(alphaPct / 100).toFixed(2)})`
          : `rgb(${r}, ${g}, ${b})`,
    },
    { id: 'hsl', label: 'Equivalent HSL', value: `hsl(${hsl.h}, ${hsl.s}%, ${hsl.l}%)` },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
          {[
            { label: 'Red (R)', value: r, set: setR, max: 255, accent: 'accent-red-500' },
            { label: 'Green (G)', value: g, set: setG, max: 255, accent: 'accent-emerald-500' },
            { label: 'Blue (B)', value: b, set: setB, max: 255, accent: 'accent-blue-500' },
            { label: 'Alpha (%)', value: alphaPct, set: setAlphaPct, max: 100, accent: 'accent-indigo-500' },
          ].map((ch) => (
            <div key={ch.label} className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <label className="font-medium text-slate-600 dark:text-slate-300">{ch.label}</label>
                <input
                  type="number"
                  min={0}
                  max={ch.max}
                  value={ch.value}
                  onChange={(e) => ch.set(clamp(Number(e.target.value) || 0, 0, ch.max))}
                  className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 text-right font-mono text-xs font-bold text-slate-900 dark:text-white"
                />
              </div>
              <input
                type="range"
                min={0}
                max={ch.max}
                value={ch.value}
                onChange={(e) => ch.set(Number(e.target.value))}
                aria-label={ch.label}
                className={`w-full ${ch.accent}`}
              />
            </div>
          ))}

          <div className="border-t border-slate-100 dark:border-slate-800 pt-3 space-y-2">
            <label htmlFor="rgb-paste" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Or paste CSS rgb() / rgba() string
            </label>
            <input
              id="rgb-paste"
              type="text"
              value={pasteInput}
              onChange={(e) => handleParseCssRgb(e.target.value)}
              placeholder="e.g., rgba(59, 130, 246, 0.85)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-xs text-slate-900 dark:text-white"
            />
            {pasteError && (
              <p role="alert" className="text-xs text-red-600 dark:text-red-400">
                {pasteError}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between pt-1">
            <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={uppercase}
                onChange={(e) => setUppercase(e.target.checked)}
                className="rounded border-slate-300 text-blue-600"
              />
              Uppercase HEX output
            </label>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div
            className="flex h-36 flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-700 p-5 text-center shadow-xs"
            style={{
              backgroundColor: `rgba(${r}, ${g}, ${b}, ${alphaPct / 100})`,
              color: bestTextColor(r, g, b),
            }}
          >
            <p className="font-mono text-3xl font-bold">{alphaPct < 100 ? hex8 : hex6}</p>
            <p className="mt-1 font-mono text-xs opacity-90">
              rgb({r}, {g}, {b}) · {alphaPct}% opacity
            </p>
          </div>

          <div className="space-y-2.5">
            {outputs.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-3.5"
              >
                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                    {item.label}
                  </p>
                  <p className="truncate font-mono text-sm font-bold text-slate-900 dark:text-white">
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
        </div>
      </div>
    </div>
  );
};
