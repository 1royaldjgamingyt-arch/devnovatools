import React, { useMemo, useState } from 'react';
import { Check, CheckCircle2, Copy, XCircle } from 'lucide-react';

function hexToRgb(hex: string): { r: number; g: number; b: number } | null {
  const clean = hex.replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) return null;
  const num = parseInt(full, 16);
  return { r: (num >> 16) & 255, g: (num >> 8) & 255, b: num & 255 };
}

function rgbToHsl(r: number, g: number, b: number): { h: number; s: number; l: number } {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case rn:
        h = (gn - bn) / d + (gn < bn ? 6 : 0);
        break;
      case gn:
        h = (bn - rn) / d + 2;
        break;
      case bn:
        h = (rn - gn) / d + 4;
        break;
    }
    h /= 6;
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100),
  };
}

function relativeLuminance(r: number, g: number, b: number): number {
  const toLinear = (c: number) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export const ColorConverterTool: React.FC = () => {
  const [fgHex, setFgHex] = useState<string>('#E2E8F0');
  const [bgHex, setBgHex] = useState<string>('#070B18');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const info = useMemo(() => {
    const fgRgb = hexToRgb(fgHex) ?? { r: 226, g: 232, b: 240 };
    const bgRgb = hexToRgb(bgHex) ?? { r: 7, g: 11, b: 24 };
    const fgHsl = rgbToHsl(fgRgb.r, fgRgb.g, fgRgb.b);

    const l1 = relativeLuminance(fgRgb.r, fgRgb.g, fgRgb.b);
    const l2 = relativeLuminance(bgRgb.r, bgRgb.g, bgRgb.b);
    const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);

    return {
      fgHexFormatted: fgHex.toUpperCase(),
      rgbString: `rgb(${fgRgb.r}, ${fgRgb.g}, ${fgRgb.b})`,
      hslString: `hsl(${fgHsl.h}, ${fgHsl.s}%, ${fgHsl.l}%)`,
      ratio,
      aaNormal: ratio >= 4.5,
      aaLarge: ratio >= 3.0,
      aaaNormal: ratio >= 7.0,
    };
  }, [fgHex, bgHex]);

  const copyText = async (key: string, value: string) => {
    await navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1600);
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="fg-color-text" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            Primary / Text Color
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              aria-label="Pick foreground color"
              type="color"
              value={hexToRgb(fgHex) ? (fgHex.length === 7 ? fgHex : '#E2E8F0') : '#E2E8F0'}
              onChange={(e) => setFgHex(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
            />
            <input
              id="fg-color-text"
              type="text"
              value={fgHex}
              onChange={(e) => setFgHex(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm uppercase text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div>
          <label htmlFor="bg-color-text" className="block text-xs font-medium text-slate-500 dark:text-slate-400">
            Background Color (for WCAG Contrast)
          </label>
          <div className="mt-2 flex items-center gap-3">
            <input
              aria-label="Pick background color"
              type="color"
              value={hexToRgb(bgHex) ? (bgHex.length === 7 ? bgHex : '#070B18') : '#070B18'}
              onChange={(e) => setBgHex(e.target.value)}
              className="h-10 w-12 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
            />
            <input
              id="bg-color-text"
              type="text"
              value={bgHex}
              onChange={(e) => setBgHex(e.target.value)}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm uppercase text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        {[
          { key: 'hex', label: 'HEX', value: info.fgHexFormatted },
          { key: 'rgb', label: 'RGB', value: info.rgbString },
          { key: 'hsl', label: 'HSL', value: info.hslString },
        ].map((item) => (
          <div
            key={item.key}
            className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4"
          >
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">{item.label}</p>
              <p className="mt-1 font-mono text-sm font-semibold text-slate-900 dark:text-white">
                {item.value}
              </p>
            </div>
            <button
              type="button"
              onClick={() => copyText(item.key, item.value)}
              aria-label={`Copy ${item.label} value`}
              className="rounded-lg border border-slate-200 dark:border-slate-700 p-2 text-slate-600 dark:text-slate-300 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400"
            >
              {copiedKey === item.key ? (
                <Check className="h-4 w-4 text-emerald-500" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </button>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div
          className="flex flex-col justify-center rounded-2xl border border-slate-200 dark:border-slate-800 p-6"
          style={{ backgroundColor: bgHex, color: fgHex }}
        >
          <p className="text-xs font-medium opacity-80">Live Contrast Preview</p>
          <p className="mt-2 font-display text-2xl font-bold">
            Accessible typography is legible at a glance.
          </p>
          <p className="mt-2 text-sm leading-relaxed">
            Body copy preview at 14px comparing your selected foreground and background colors.
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">WCAG 2.1 Contrast Ratio</p>
          <p className="mt-1 font-mono text-3xl font-bold tabular-nums text-slate-900 dark:text-white">
            {info.ratio.toFixed(2)} : 1
          </p>
          <div className="mt-4 space-y-2.5 text-sm">
            {[
              { label: 'AA Normal Text (≥ 4.5:1)', pass: info.aaNormal },
              { label: 'AA Large Text (≥ 3.0:1)', pass: info.aaLarge },
              { label: 'AAA Enhanced (≥ 7.0:1)', pass: info.aaaNormal },
            ].map((check) => (
              <div key={check.label} className="flex items-center justify-between">
                <span className="text-slate-700 dark:text-slate-300">{check.label}</span>
                <span
                  className={`inline-flex items-center gap-1.5 font-semibold ${
                    check.pass
                      ? 'text-emerald-600 dark:text-emerald-400'
                      : 'text-red-600 dark:text-red-400'
                  }`}
                >
                  {check.pass ? (
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <XCircle className="h-4 w-4" aria-hidden="true" />
                  )}
                  {check.pass ? 'Pass' : 'Fail'}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
