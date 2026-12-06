import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { formatCurrency, formatDecimal, parseStrictNumber } from '../utils/formatters';

const TIP_PRESETS = ['10', '15', '18', '20', '25'];
const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'EUR', symbol: '€' },
];

export const TipCalculatorTool: React.FC = () => {
  const [currency, setCurrency] = useState('$');
  const [billInput, setBillInput] = useState('84.50');
  const [tipPctInput, setTipPctInput] = useState('18');
  const [peopleInput, setPeopleInput] = useState('2');
  const [roundUpPerPerson, setRoundUpPerPerson] = useState(false);
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const bill = parseStrictNumber(billInput);
    const tipPct = parseStrictNumber(tipPctInput);
    const people = parseStrictNumber(peopleInput);

    if (!Number.isFinite(bill) || bill < 0) {
      return { error: 'Enter a valid bill amount of 0 or greater.' };
    }
    if (!Number.isFinite(tipPct) || tipPct < 0 || tipPct > 200) {
      return { error: 'Tip percentage must be between 0% and 200%.' };
    }
    if (!Number.isInteger(people) || people < 1 || people > 100) {
      return { error: 'Number of people must be a whole number between 1 and 100.' };
    }

    const rawTip = (bill * tipPct) / 100;
    const rawTotal = bill + rawTip;
    const rawPerPerson = rawTotal / people;

    const totalPerPerson = roundUpPerPerson ? Math.ceil(rawPerPerson) : rawPerPerson;
    const adjustedTotal = roundUpPerPerson ? totalPerPerson * people : rawTotal;
    const adjustedTip = Math.max(0, adjustedTotal - bill);
    const tipPerPerson = adjustedTip / people;
    const effectiveTipPct = bill > 0 ? (adjustedTip / bill) * 100 : tipPct;

    return {
      tipAmount: adjustedTip,
      totalBill: adjustedTotal,
      tipPerPerson,
      totalPerPerson,
      effectiveTipPct,
      people,
    };
  }, [billInput, tipPctInput, peopleInput, roundUpPerPerson]);

  const handleCopy = async () => {
    if ('error' in calc) return;
    const summary = `Total Bill: ${formatCurrency(calc.totalBill, currency)} (Tip: ${formatCurrency(
      calc.tipAmount,
      currency
    )}) · Split ${calc.people} ways: ${formatCurrency(calc.totalPerPerson, currency)} per person`;
    if (await copyToClipboard(summary)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setBillInput('84.50');
    setTipPctInput('18');
    setPeopleInput('2');
    setRoundUpPerPerson(false);
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor="tip-currency" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Currency:
            </label>
            <select
              id="tip-currency"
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
              {copied ? 'Copied' : 'Copy Split'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="tip-bill" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Bill Amount ({currency})
            </label>
            <input
              id="tip-bill"
              type="number"
              step="any"
              min={0}
              inputMode="decimal"
              value={billInput}
              onChange={(e) => setBillInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="tip-pct" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Tip Percentage (%)
            </label>
            <input
              id="tip-pct"
              type="number"
              step="any"
              min={0}
              max={200}
              inputMode="decimal"
              value={tipPctInput}
              onChange={(e) => setTipPctInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="tip-people" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Split Between (People)
            </label>
            <input
              id="tip-people"
              type="number"
              min={1}
              max={100}
              step={1}
              value={peopleInput}
              onChange={(e) => setPeopleInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Quick Tip:</span>
            {TIP_PRESETS.map((pct) => (
              <button
                key={pct}
                type="button"
                onClick={() => setTipPctInput(pct)}
                className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                  tipPctInput === pct
                    ? 'bg-blue-600 text-white'
                    : 'border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                }`}
              >
                {pct}%
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={roundUpPerPerson}
              onChange={(e) => setRoundUpPerPerson(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Round up total per person
          </label>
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
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-blue-500/25 bg-blue-500/5 p-5">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">Total Per Person</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
              {formatCurrency(calc.totalPerPerson, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Tip Per Person</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {formatCurrency(calc.tipPerPerson, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Total Tip ({formatDecimal(calc.effectiveTipPct, 1)}%)
            </p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
              {formatCurrency(calc.tipAmount, currency)}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <p className="text-xs text-slate-500 dark:text-slate-400">Total Bill</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-slate-950 dark:text-white">
              {formatCurrency(calc.totalBill, currency)}
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
