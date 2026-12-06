import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../../utils/clipboard';
import { parseStrictNumber } from '../../utils/formatters';

export interface UnitSpec {
  id: string;
  label: string;
  symbol: string;
  group?: string;
  /** Multiply value by factor to convert into the category base unit (for linear units). */
  factor?: number;
  /** Custom conversion to base unit (used for non-linear units such as Temperature). */
  toBase?: (val: number) => number;
  /** Custom conversion from base unit (used for non-linear units such as Temperature). */
  fromBase?: (baseVal: number) => number;
}

export interface SingleUnitConverterProps {
  units: UnitSpec[];
  defaultFrom: string;
  defaultTo: string;
  defaultValue?: string;
  allowNegative?: boolean;
  /** Optional minimum value in base units (e.g., 0 Kelvin for temperature). */
  minBaseValue?: number;
  minBaseError?: string;
  quickValues?: number[];
  formulaNote?: (fromUnit: UnitSpec, toUnit: UnitSpec) => string;
  extraPanel?: (baseValue: number, numericInput: number, fromUnit: UnitSpec) => React.ReactNode;
}

function toBaseValue(value: number, unit: UnitSpec): number {
  if (unit.toBase) return unit.toBase(value);
  return value * (unit.factor ?? 1);
}

function fromBaseValue(baseValue: number, unit: UnitSpec): number {
  if (unit.fromBase) return unit.fromBase(baseValue);
  return baseValue / (unit.factor ?? 1);
}

export function formatConvertedNumber(val: number): string {
  if (!Number.isFinite(val)) return '—';
  const clean = Math.abs(val) < 1e-12 ? 0 : val;
  if (clean === 0) return '0';
  const abs = Math.abs(clean);
  if (abs >= 1e12 || (abs > 0 && abs < 1e-6)) {
    return clean.toExponential(6).replace(/\.?0+e/, 'e');
  }
  const rounded = Number(clean.toPrecision(10));
  return rounded.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 8,
  });
}

export const SingleUnitConverter: React.FC<SingleUnitConverterProps> = ({
  units,
  defaultFrom,
  defaultTo,
  defaultValue = '1',
  allowNegative = false,
  minBaseValue,
  minBaseError,
  quickValues = [1, 10, 100, 1000],
  formulaNote,
  extraPanel,
}) => {
  const [inputValue, setInputValue] = useState<string>(defaultValue);
  const [fromId, setFromId] = useState<string>(defaultFrom);
  const [toId, setToId] = useState<string>(defaultTo);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const fromUnit = units.find((u) => u.id === fromId) ?? units[0];
  const toUnit = units.find((u) => u.id === toId) ?? units[1] ?? units[0];

  const evaluation = useMemo(() => {
    const trimmed = inputValue.trim();
    if (!trimmed) {
      return { valid: false, error: null, baseValue: NaN, result: NaN };
    }
    const parsed = parseStrictNumber(trimmed);
    if (!Number.isFinite(parsed)) {
      return { valid: false, error: 'Please enter a valid number.', baseValue: NaN, result: NaN };
    }
    if (!allowNegative && parsed < 0) {
      return {
        valid: false,
        error: 'Value cannot be negative for this measurement.',
        baseValue: NaN,
        result: NaN,
      };
    }
    const base = toBaseValue(parsed, fromUnit);
    if (minBaseValue !== undefined && base < minBaseValue - 1e-9) {
      return {
        valid: false,
        error: minBaseError ?? 'Value is below the physical minimum limit.',
        baseValue: NaN,
        result: NaN,
      };
    }
    return {
      valid: true,
      error: null,
      baseValue: base,
      numericInput: parsed,
      result: fromBaseValue(base, toUnit),
    };
  }, [inputValue, fromUnit, toUnit, allowNegative, minBaseValue, minBaseError]);

  const handleSwap = () => {
    setFromId(toId);
    setToId(fromId);
  };

  const handleReset = () => {
    setInputValue(defaultValue);
    setFromId(defaultFrom);
    setToId(defaultTo);
  };

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const primaryText = evaluation.valid ? formatConvertedNumber(evaluation.result) : '—';

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_auto_1fr] md:items-end">
          <div className="space-y-3">
            <div>
              <label
                htmlFor="unit-from-val"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                Value to Convert
              </label>
              <input
                id="unit-from-val"
                type="text"
                inputMode="decimal"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Enter number..."
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-base font-semibold tabular-nums text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
            <div>
              <label
                htmlFor="unit-from-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                From Unit
              </label>
              <select
                id="unit-from-select"
                value={fromUnit.id}
                onChange={(e) => setFromId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex justify-center md:pb-1">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap source and target units"
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/50 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" />
              <span className="md:hidden">Swap Units</span>
            </button>
          </div>

          <div className="space-y-3">
            <div>
              <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                Converted Result
              </span>
              <div className="mt-1.5 flex items-center justify-between gap-2 rounded-xl border border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/10 px-3.5 py-2.5">
                <span className="truncate font-mono text-base font-bold tabular-nums text-blue-700 dark:text-blue-300">
                  {primaryText} {evaluation.valid ? toUnit.symbol : ''}
                </span>
                <button
                  type="button"
                  disabled={!evaluation.valid}
                  onClick={() => handleCopy('primary', primaryText)}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition-colors"
                >
                  {copiedId === 'primary' ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copiedId === 'primary' ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
            <div>
              <label
                htmlFor="unit-to-select"
                className="block text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                To Unit
              </label>
              <select
                id="unit-to-select"
                value={toUnit.id}
                onChange={(e) => setToId(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-sm font-medium text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              >
                {units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.label} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {evaluation.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2.5 text-xs font-medium text-red-700 dark:text-red-300"
          >
            {evaluation.error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick values:</span>
            {quickValues.map((val) => (
              <button
                key={val}
                type="button"
                onClick={() => setInputValue(String(val))}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 font-mono text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500/40 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
              >
                {val}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {formulaNote && evaluation.valid && (
          <p className="rounded-xl bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 text-xs text-slate-600 dark:text-slate-400 font-mono">
            {formulaNote(fromUnit, toUnit)}
          </p>
        )}
      </div>

      {evaluation.valid && extraPanel && evaluation.numericInput !== undefined
        ? extraPanel(evaluation.baseValue, evaluation.numericInput, fromUnit)
        : null}

      {evaluation.valid && (
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white mb-4">
            Equivalent Values Across All Units
          </h3>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {units.map((u) => {
              const converted = formatConvertedNumber(fromBaseValue(evaluation.baseValue, u));
              const isSelected = u.id === toUnit.id;
              return (
                <div
                  key={u.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                    isSelected
                      ? 'border-blue-500/40 bg-blue-50/50 dark:bg-blue-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-navy-950/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-xs font-medium text-slate-500 dark:text-slate-400 truncate">
                      {u.label}
                    </p>
                    <p className="mt-0.5 truncate font-mono text-sm font-bold tabular-nums text-slate-900 dark:text-white">
                      {converted}{' '}
                      <span className="font-normal text-slate-500 dark:text-slate-400">{u.symbol}</span>
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(u.id, converted)}
                    aria-label={`Copy ${u.label} value`}
                    className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 p-1.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                  >
                    {copiedId === u.id ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
