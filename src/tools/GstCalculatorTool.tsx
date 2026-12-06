import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { formatCurrency, formatDecimal, parseStrictNumber } from '../utils/formatters';

type GstMode = 'add' | 'remove';

const PRESET_RATES = [
  { label: '5% (CA / IN)', value: '5' },
  { label: '10% (AU)', value: '10' },
  { label: '12% (IN)', value: '12' },
  { label: '15% (NZ / HST)', value: '15' },
  { label: '18% (IN)', value: '18' },
  { label: '20% (UK VAT)', value: '20' },
];

const CURRENCIES = [
  { code: 'AUD', symbol: 'A$' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'INR', symbol: '₹' },
];

export const GstCalculatorTool: React.FC = () => {
  const [mode, setMode] = useState<GstMode>('add');
  const [currency, setCurrency] = useState('A$');
  const [amount, setAmount] = useState('1000');
  const [gstRate, setGstRate] = useState('10');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const val = parseStrictNumber(amount);
    const rate = parseStrictNumber(gstRate);

    if (!Number.isFinite(val) || val < 0) {
      return { error: 'Enter a valid amount of 0 or greater.' };
    }
    if (!Number.isFinite(rate) || rate < 0 || rate > 100) {
      return { error: 'GST rate must be between 0% and 100%.' };
    }

    if (mode === 'add') {
      const gstAmount = (val * rate) / 100;
      const grossTotal = val + gstAmount;
      return { netAmount: val, gstAmount, grossTotal, rate };
    }

    const netAmount = val / (1 + rate / 100);
    const gstAmount = val - netAmount;
    return { netAmount, gstAmount, grossTotal: val, rate };
  }, [amount, gstRate, mode]);

  const handleCopy = async () => {
    if ('error' in calc) return;
    const summary = `Net (Excl. GST): ${formatCurrency(calc.netAmount, currency)} | GST (${formatDecimal(
      calc.rate,
      2
    )}%): ${formatCurrency(calc.gstAmount, currency)} | Gross Total (Incl. GST): ${formatCurrency(
      calc.grossTotal,
      currency
    )}`;
    if (await copyToClipboard(summary)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setMode('add');
    setAmount('1000');
    setGstRate('10');
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="GST calculation mode"
            className="inline-flex rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-navy-950 p-1"
          >
            <button
              type="button"
              onClick={() => setMode('add')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'add'
                  ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Add GST (Exclusive)
            </button>
            <button
              type="button"
              onClick={() => setMode('remove')}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                mode === 'remove'
                  ? 'bg-white dark:bg-navy-800 text-blue-600 dark:text-blue-400 shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              Remove GST (Inclusive)
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label="Currency symbol"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1.5 text-xs font-medium text-slate-900 dark:text-white"
            >
              {CURRENCIES.map((c) => (
                <option key={c.code} value={c.symbol}>
                  {c.code} ({c.symbol})
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              Reset
            </button>
            <button
              type="button"
              disabled={'error' in calc}
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white hover:opacity-95 disabled:opacity-45 whitespace-nowrap"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="gst-amount" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              {mode === 'add' ? `Pre-Tax Net Amount (${currency})` : `GST-Inclusive Total Amount (${currency})`}
            </label>
            <input
              id="gst-amount"
              type="number"
              step="any"
              min={0}
              inputMode="decimal"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="gst-rate" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              GST / VAT Rate (%)
            </label>
            <input
              id="gst-rate"
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              value={gstRate}
              onChange={(e) => setGstRate(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick Rates:</span>
          {PRESET_RATES.map((preset) => (
            <button
              key={preset.value}
              type="button"
              onClick={() => setGstRate(preset.value)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                gstRate === preset.value
                  ? 'bg-blue-600 text-white'
                  : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-700 dark:text-slate-300 hover:border-blue-500'
              }`}
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {'error' in calc ? (
        <div
          role="alert"
          className="flex items-center gap-2.5 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-4 text-sm font-medium text-red-700 dark:text-red-300"
        >
          <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
          {calc.error}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Net Price (Excl. GST)</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {formatCurrency(calc.netAmount, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
              GST Amount ({formatDecimal(calc.rate, 2)}%)
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {formatCurrency(calc.gstAmount, currency)}
            </p>
            <p className="mt-1 font-mono text-[11px] tabular-nums text-slate-500 dark:text-slate-400">
              50/50 split: {formatCurrency(calc.gstAmount / 2, currency)} each
            </p>
          </div>
          <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-5">
            <p className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
              Gross Total (Incl. GST)
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(calc.grossTotal, currency)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
