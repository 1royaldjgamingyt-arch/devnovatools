import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { formatCurrency, formatDecimal, parseStrictNumber } from '../utils/formatters';

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'EUR', symbol: '€' },
];

export const DiscountCalculatorTool: React.FC = () => {
  const [currency, setCurrency] = useState('$');
  const [originalPrice, setOriginalPrice] = useState('129.99');
  const [discountPct, setDiscountPct] = useState('25');
  const [extraDiscountPct, setExtraDiscountPct] = useState('0');
  const [taxPct, setTaxPct] = useState('0');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const price = parseStrictNumber(originalPrice);
    const d1 = parseStrictNumber(discountPct);
    const d2 = extraDiscountPct.trim() === '' ? 0 : parseStrictNumber(extraDiscountPct);
    const tax = taxPct.trim() === '' ? 0 : parseStrictNumber(taxPct);

    if (!Number.isFinite(price) || price < 0) {
      return { error: 'Enter a valid original price of 0 or greater.' };
    }
    if (!Number.isFinite(d1) || d1 < 0 || d1 > 100) {
      return { error: 'Primary discount percentage must be between 0% and 100%.' };
    }
    if (!Number.isFinite(d2) || d2 < 0 || d2 > 100) {
      return { error: 'Additional stacked discount must be between 0% and 100%.' };
    }
    if (!Number.isFinite(tax) || tax < 0 || tax > 100) {
      return { error: 'Sales tax percentage must be between 0% and 100%.' };
    }

    const afterFirst = price * (1 - d1 / 100);
    const discountedSubtotal = afterFirst * (1 - d2 / 100);
    const totalSaved = price - discountedSubtotal;
    const effectiveDiscountPct = price > 0 ? (totalSaved / price) * 100 : 0;
    const taxAmount = discountedSubtotal * (tax / 100);
    const finalTotal = discountedSubtotal + taxAmount;

    return {
      discountedSubtotal,
      totalSaved,
      effectiveDiscountPct,
      taxAmount,
      finalTotal,
    };
  }, [originalPrice, discountPct, extraDiscountPct, taxPct]);

  const handleCopy = async () => {
    if ('error' in calc) return;
    const summary = `Final Price: ${formatCurrency(calc.finalTotal, currency)} (You save ${formatCurrency(
      calc.totalSaved,
      currency
    )} · ${formatDecimal(calc.effectiveDiscountPct, 2)}% effective discount)`;
    if (await copyToClipboard(summary)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setOriginalPrice('129.99');
    setDiscountPct('25');
    setExtraDiscountPct('0');
    setTaxPct('0');
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor="disc-currency" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Currency:
            </label>
            <select
              id="disc-currency"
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
          </div>

          <div className="flex items-center gap-2">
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
              {copied ? 'Copied' : 'Copy Result'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label htmlFor="disc-price" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Original Price ({currency})
            </label>
            <input
              id="disc-price"
              type="number"
              step="any"
              min={0}
              inputMode="decimal"
              value={originalPrice}
              onChange={(e) => setOriginalPrice(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="disc-pct" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Discount (%)
            </label>
            <input
              id="disc-pct"
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              value={discountPct}
              onChange={(e) => setDiscountPct(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="disc-extra" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Extra Stacked Off (%)
            </label>
            <input
              id="disc-extra"
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              value={extraDiscountPct}
              onChange={(e) => setExtraDiscountPct(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="disc-tax" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Sales Tax (%) Optional
            </label>
            <input
              id="disc-tax"
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              value={taxPct}
              onChange={(e) => setTaxPct(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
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
        <div className="space-y-4">
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent p-6 flex flex-wrap items-baseline justify-between gap-4">
            <div>
              <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Final Price to Pay</p>
              <p className="mt-1 font-mono text-4xl font-bold tabular-nums text-slate-950 dark:text-white">
                {formatCurrency(calc.finalTotal, currency)}
              </p>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total You Save</p>
              <p className="mt-1 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                {formatCurrency(calc.totalSaved, currency)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Price Before Tax</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(calc.discountedSubtotal, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Sales Tax Added</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(calc.taxAmount, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Effective Total Discount</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                {formatDecimal(calc.effectiveDiscountPct, 2)}%
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
