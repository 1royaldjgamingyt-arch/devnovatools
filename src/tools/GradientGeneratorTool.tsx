import React, { useMemo, useState } from 'react';
import { Check, Copy, Download, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard, downloadTextFile } from '../utils/clipboard';

interface GradientStop {
  id: number;
  color: string;
  position: number;
}

type GradientType = 'linear' | 'radial' | 'conic';

const DEFAULT_STOPS: GradientStop[] = [
  { id: 1, color: '#2563EB', position: 0 },
  { id: 2, color: '#7C3AED', position: 100 },
];

const PRESETS: Array<{ name: string; type: GradientType; angle: number; stops: GradientStop[] }> = [
  {
    name: 'DevNova Indigo',
    type: 'linear',
    angle: 135,
    stops: [
      { id: 1, color: '#2563EB', position: 0 },
      { id: 2, color: '#7C3AED', position: 100 },
    ],
  },
  {
    name: 'Ocean Sunset',
    type: 'linear',
    angle: 120,
    stops: [
      { id: 1, color: '#06B6D4', position: 0 },
      { id: 2, color: '#3B82F6', position: 50 },
      { id: 3, color: '#EC4899', position: 100 },
    ],
  },
  {
    name: 'Emerald Aura',
    type: 'radial',
    angle: 90,
    stops: [
      { id: 1, color: '#10B981', position: 0 },
      { id: 2, color: '#0F172A', position: 100 },
    ],
  },
  {
    name: 'Warm Amber',
    type: 'linear',
    angle: 45,
    stops: [
      { id: 1, color: '#F59E0B', position: 0 },
      { id: 2, color: '#EF4444', position: 100 },
    ],
  },
];

export const GradientGeneratorTool: React.FC = () => {
  const [gradType, setGradType] = useState<GradientType>('linear');
  const [angle, setAngle] = useState<number>(135);
  const [stops, setStops] = useState<GradientStop[]>(DEFAULT_STOPS);
  const [copied, setCopied] = useState<boolean>(false);

  const sortedStops = useMemo(
    () => [...stops].sort((a, b) => a.position - b.position),
    [stops]
  );

  const cssValue = useMemo(() => {
    const stopsStr = sortedStops.map((s) => `${s.color} ${s.position}%`).join(', ');
    if (gradType === 'linear') return `linear-gradient(${angle}deg, ${stopsStr})`;
    if (gradType === 'radial') return `radial-gradient(circle, ${stopsStr})`;
    return `conic-gradient(from ${angle}deg, ${stopsStr})`;
  }, [gradType, angle, sortedStops]);

  const cssCode = `background: ${sortedStops[0]?.color ?? '#2563EB'};\nbackground: ${cssValue};`;

  const addStop = () => {
    if (stops.length >= 6) return;
    const nextId = stops.reduce((m, s) => Math.max(m, s.id), 0) + 1;
    setStops((prev) => [...prev, { id: nextId, color: '#06B6D4', position: 50 }]);
  };

  const updateStop = (id: number, patch: Partial<GradientStop>) => {
    setStops((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
  };

  const removeStop = (id: number) => {
    if (stops.length <= 2) return;
    setStops((prev) => prev.filter((s) => s.id !== id));
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(cssCode);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setGradType('linear');
    setAngle(135);
    setStops(DEFAULT_STOPS);
  };

  return (
    <div className="space-y-6">
      <div
        className="h-52 sm:h-64 w-full rounded-2xl border border-slate-200 dark:border-slate-700 shadow-inner transition-all"
        style={{ background: cssValue }}
        aria-label="Live CSS gradient preview"
      />

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1">
              {(['linear', 'radial', 'conic'] as GradientType[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setGradType(t)}
                  className={`rounded-lg px-3 py-1.5 text-xs font-semibold capitalize ${
                    gradType === t
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>

          {gradType !== 'radial' && (
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-slate-600 dark:text-slate-300">Gradient Angle</span>
                <span className="font-mono font-bold text-slate-900 dark:text-white">{angle}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={360}
                value={angle}
                onChange={(e) => setAngle(Number(e.target.value))}
                aria-label="Gradient angle in degrees"
                className="w-full accent-blue-600"
              />
              <div className="flex flex-wrap gap-1.5">
                {[0, 45, 90, 135, 180, 270].map((deg) => (
                  <button
                    key={deg}
                    type="button"
                    onClick={() => setAngle(deg)}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2 py-0.5 font-mono text-[11px] text-slate-600 dark:text-slate-300"
                  >
                    {deg}°
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Color Stops ({stops.length}/6)
              </span>
              <button
                type="button"
                disabled={stops.length >= 6}
                onClick={addStop}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 disabled:opacity-40"
              >
                <Plus className="h-3.5 w-3.5" />
                Add Stop
              </button>
            </div>

            {stops.map((stop) => (
              <div key={stop.id} className="flex items-center gap-3">
                <input
                  type="color"
                  value={stop.color}
                  onChange={(e) => updateStop(stop.id, { color: e.target.value.toUpperCase() })}
                  aria-label="Stop color"
                  className="h-9 w-10 shrink-0 cursor-pointer rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent p-0.5"
                />
                <input
                  type="text"
                  value={stop.color}
                  onChange={(e) => updateStop(stop.id, { color: e.target.value.toUpperCase() })}
                  className="w-24 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2 py-1.5 font-mono text-xs text-slate-900 dark:text-white"
                />
                <input
                  type="range"
                  min={0}
                  max={100}
                  value={stop.position}
                  onChange={(e) => updateStop(stop.id, { position: Number(e.target.value) })}
                  aria-label="Stop position percentage"
                  className="flex-1 accent-blue-600"
                />
                <span className="w-10 text-right font-mono text-xs text-slate-600 dark:text-slate-300">
                  {stop.position}%
                </span>
                <button
                  type="button"
                  disabled={stops.length <= 2}
                  onClick={() => removeStop(stop.id)}
                  aria-label="Remove stop"
                  className="rounded-lg p-1.5 text-slate-400 hover:text-red-500 disabled:opacity-30"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                Generated CSS
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => downloadTextFile(cssCode, 'gradient.css', 'text/css;charset=utf-8')}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  .css
                </button>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3 py-1.5 text-xs font-semibold text-white"
                >
                  {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied CSS' : 'Copy CSS'}
                </button>
              </div>
            </div>
            <pre className="overflow-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-4 font-mono text-xs leading-relaxed text-slate-800 dark:text-slate-200">
              {cssCode}
            </pre>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-3">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
              Curated Presets
            </span>
            <div className="grid grid-cols-2 gap-3">
              {PRESETS.map((preset) => {
                const previewBg =
                  preset.type === 'radial'
                    ? `radial-gradient(circle, ${preset.stops.map((s) => `${s.color} ${s.position}%`).join(', ')})`
                    : `linear-gradient(${preset.angle}deg, ${preset.stops
                        .map((s) => `${s.color} ${s.position}%`)
                        .join(', ')})`;
                return (
                  <button
                    key={preset.name}
                    type="button"
                    onClick={() => {
                      setGradType(preset.type);
                      setAngle(preset.angle);
                      setStops(preset.stops);
                    }}
                    className="group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700 text-left"
                  >
                    <div className="h-14 w-full" style={{ background: previewBg }} />
                    <p className="bg-slate-50 dark:bg-navy-950 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                      {preset.name}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
