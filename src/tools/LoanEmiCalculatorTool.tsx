import React, { useMemo, useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';
import { formatCurrency, formatDecimal, parseStrictNumber } from '../utils/formatters';

type TenureUnit = 'years' | 'months';

const CURRENCIES = [
  { code: 'USD', symbol: '$' },
  { code: 'GBP', symbol: '£' },
  { code: 'CAD', symbol: 'C$' },
  { code: 'AUD', symbol: 'A$' },
  { code: 'INR', symbol: '₹' },
];

export const LoanEmiCalculatorTool: React.FC = () => {
  const [currency, setCurrency] = useState('$');
  const [principalInput, setPrincipalInput] = useState('250000');
  const [rateInput, setRateInput] = useState('6.5');
  const [tenureInput, setTenureInput] = useState('15');
  const [tenureUnit, setTenureUnit] = useState<TenureUnit>('years');
  const [copied, setCopied] = useState(false);

  const calc = useMemo(() => {
    const principal = parseStrictNumber(principalInput);
    const annualRate = parseStrictNumber(rateInput);
    const tenureRaw = parseStrictNumber(tenureInput);

    if (!Number.isFinite(principal) || principal <= 0) {
      return { error: 'Enter a loan principal greater than 0.' };
    }
    if (!Number.isFinite(annualRate) || annualRate < 0 || annualRate > 100) {
      return { error: 'Annual interest rate must be between 0% and 100%.' };
    }
    if (!Number.isFinite(tenureRaw) || tenureRaw <= 0) {
      return { error: 'Loan tenure must be greater than 0.' };
    }

    const totalMonths = Math.round(tenureUnit === 'years' ? tenureRaw * 12 : tenureRaw);
    if (totalMonths < 1 || totalMonths > 600) {
      return { error: 'Loan tenure must be between 1 month and 50 years (600 months).' };
    }

    const monthlyRate = annualRate / 12 / 100;
    const emi =
      monthlyRate === 0
        ? principal / totalMonths
        : (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) /
          (Math.pow(1 + monthlyRate, totalMonths) - 1);

    const totalPayable = emi * totalMonths;
    const totalInterest = Math.max(0, totalPayable - principal);

    // Build concise yearly amortization breakdown
    const yearlySchedule: Array<{
      year: number;
      principalPaid: number;
      interestPaid: number;
      balance: number;
    }> = [];

    let balance = principal;
    let yearPrincipal = 0;
    let yearInterest = 0;

    for (let month = 1; month <= totalMonths; month++) {
      const interestForMonth = balance * monthlyRate;
      const principalForMonth = Math.min(balance, emi - interestForMonth);
      balance = Math.max(0, balance - principalForMonth);
      yearPrincipal += principalForMonth;
      yearInterest += interestForMonth;

      if (month % 12 === 0 || month === totalMonths) {
        yearlySchedule.push({
          year: Math.ceil(month / 12),
          principalPaid: yearPrincipal,
          interestPaid: yearInterest,
          balance,
        });
        yearPrincipal = 0;
        yearInterest = 0;
      }
    }

    return {
      principal,
      totalMonths,
      emi,
      totalInterest,
      totalPayable,
      principalPct: totalPayable > 0 ? (principal / totalPayable) * 100 : 100,
      yearlySchedule,
    };
  }, [principalInput, rateInput, tenureInput, tenureUnit]);

  const handleCopy = async () => {
    if ('error' in calc) return;
    const summary = `Monthly EMI: ${formatCurrency(calc.emi, currency)} | Total Interest: ${formatCurrency(
      calc.totalInterest,
      currency
    )} | Total Repayment: ${formatCurrency(calc.totalPayable, currency)} (${calc.totalMonths} months)`;
    if (await copyToClipboard(summary)) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleReset = () => {
    setPrincipalInput('250000');
    setRateInput('6.5');
    setTenureInput('15');
    setTenureUnit('years');
    setCopied(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <label htmlFor="emi-currency" className="text-xs font-medium text-slate-600 dark:text-slate-400">
              Currency:
            </label>
            <select
              id="emi-currency"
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
              {copied ? 'Copied' : 'Copy Summary'}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="emi-principal" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Loan Amount ({currency})
            </label>
            <input
              id="emi-principal"
              type="number"
              step="any"
              min={1}
              inputMode="decimal"
              value={principalInput}
              onChange={(e) => setPrincipalInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="emi-rate" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Annual Interest Rate (%)
            </label>
            <input
              id="emi-rate"
              type="number"
              step="any"
              min={0}
              max={100}
              inputMode="decimal"
              value={rateInput}
              onChange={(e) => setRateInput(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
            />
          </div>

          <div>
            <label htmlFor="emi-tenure" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Loan Tenure
            </label>
            <div className="mt-1.5 flex gap-2">
              <input
                id="emi-tenure"
                type="number"
                step="any"
                min={1}
                inputMode="decimal"
                value={tenureInput}
                onChange={(e) => setTenureInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
              />
              <select
                aria-label="Tenure unit"
                value={tenureUnit}
                onChange={(e) => setTenureUnit(e.target.value as TenureUnit)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-2 text-xs font-medium text-slate-900 dark:text-white"
              >
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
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
        <div className="space-y-5">
          <div className="rounded-2xl border border-blue-500/25 bg-gradient-to-br from-blue-600/10 via-indigo-600/5 to-transparent p-6">
            <p className="text-xs font-medium text-blue-700 dark:text-blue-300">
              Estimated Monthly Payment (EMI)
            </p>
            <p className="mt-1.5 font-mono text-4xl font-bold tabular-nums text-slate-950 dark:text-white">
              {formatCurrency(calc.emi, currency)}
              <span className="ml-2 text-sm font-sans font-normal text-slate-500 dark:text-slate-400">
                / month for {calc.totalMonths} months
              </span>
            </p>

            {/* Principal vs Interest Bar */}
            <div className="mt-5">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-400">
                <span>Principal ({formatDecimal(calc.principalPct, 1)}%)</span>
                <span>Interest ({formatDecimal(100 - calc.principalPct, 1)}%)</span>
              </div>
              <div className="mt-1.5 flex h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-navy-800">
                <div
                  className="bg-blue-600"
                  style={{ width: `${Math.min(100, Math.max(0, calc.principalPct))}%` }}
                />
                <div
                  className="bg-violet-500"
                  style={{ width: `${Math.min(100, Math.max(0, 100 - calc.principalPct))}%` }}
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Loan Principal</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-slate-900 dark:text-white">
                {formatCurrency(calc.principal, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Interest Payable</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-violet-600 dark:text-violet-400">
                {formatCurrency(calc.totalInterest, currency)}
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4">
              <p className="text-xs text-slate-500 dark:text-slate-400">Total Repayment</p>
              <p className="mt-1 font-mono text-lg font-semibold tabular-nums text-blue-600 dark:text-blue-400">
                {formatCurrency(calc.totalPayable, currency)}
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
              Yearly Amortization Schedule
            </h3>
            <div className="mt-3 max-h-72 overflow-auto">
              <table className="w-full text-left text-xs">
                <thead className="sticky top-0 bg-white dark:bg-navy-900">
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                    <th className="pb-2 pr-4 font-medium">Year</th>
                    <th className="pb-2 pr-4 text-right font-medium">Principal Paid</th>
                    <th className="pb-2 pr-4 text-right font-medium">Interest Paid</th>
                    <th className="pb-2 text-right font-medium">Ending Balance</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800/80 font-mono tabular-nums">
                  {calc.yearlySchedule.map((row) => (
                    <tr key={row.year}>
                      <td className="py-2 pr-4 font-semibold text-slate-900 dark:text-white">
                        Year {row.year}
                      </td>
                      <td className="py-2 pr-4 text-right text-slate-700 dark:text-slate-300">
                        {formatCurrency(row.principalPaid, currency)}
                      </td>
                      <td className="py-2 pr-4 text-right text-violet-600 dark:text-violet-400">
                        {formatCurrency(row.interestPaid, currency)}
                      </td>
                      <td className="py-2 text-right text-slate-900 dark:text-white">
                        {formatCurrency(row.balance, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
