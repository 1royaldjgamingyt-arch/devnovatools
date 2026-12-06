import React, { useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy, RotateCcw } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const ROMAN_TABLE: Array<{ value: number; symbol: string }> = [
  { value: 1000, symbol: 'M' },
  { value: 900, symbol: 'CM' },
  { value: 500, symbol: 'D' },
  { value: 400, symbol: 'CD' },
  { value: 100, symbol: 'C' },
  { value: 90, symbol: 'XC' },
  { value: 50, symbol: 'L' },
  { value: 40, symbol: 'XL' },
  { value: 10, symbol: 'X' },
  { value: 9, symbol: 'IX' },
  { value: 5, symbol: 'V' },
  { value: 4, symbol: 'IV' },
  { value: 1, symbol: 'I' },
];

const ROMAN_VAL: Record<string, number> = {
  I: 1,
  V: 5,
  X: 10,
  L: 50,
  C: 100,
  D: 500,
  M: 1000,
};

function toRoman(num: number): { roman: string; steps: Array<{ symbol: string; value: number }> } {
  let rem = num;
  let roman = '';
  const steps: Array<{ symbol: string; value: number }> = [];
  for (const entry of ROMAN_TABLE) {
    while (rem >= entry.value) {
      roman += entry.symbol;
      rem -= entry.value;
      steps.push(entry);
    }
  }
  return { roman, steps };
}

function fromRoman(raw: string): { value: number | null; error: string | null } {
  const cleaned = raw.trim().toUpperCase();
  if (!cleaned) return { value: null, error: null };
  if (!/^[IVXLCDM]+$/.test(cleaned)) {
    return {
      value: null,
      error: 'Only Roman numeral characters I, V, X, L, C, D, and M are allowed.',
    };
  }

  let total = 0;
  for (let i = 0; i < cleaned.length; i++) {
    const curr = ROMAN_VAL[cleaned[i]];
    const next = i + 1 < cleaned.length ? ROMAN_VAL[cleaned[i + 1]] : 0;
    total += curr < next ? -curr : curr;
  }

  if (total < 1 || total > 3999) {
    return { value: null, error: 'Standard Roman numerals represent integers from 1 to 3,999.' };
  }

  const canonical = toRoman(total).roman;
  if (canonical !== cleaned) {
    return {
      value: null,
      error: `"${cleaned}" is not a valid canonical Roman numeral. Did you mean "${canonical}" (${total})?`,
    };
  }

  return { value: total, error: null };
}

export const RomanNumeralConverterTool: React.FC = () => {
  const [mode, setMode] = useState<'to-roman' | 'to-number'>('to-roman');
  const [input, setInput] = useState<string>('2026');
  const [copied, setCopied] = useState<boolean>(false);

  const evaluation = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) return { output: '', steps: [], error: null };

    if (mode === 'to-roman') {
      if (!/^\d+$/.test(trimmed)) {
        return { output: '', steps: [], error: 'Enter a whole number between 1 and 3,999.' };
      }
      const num = Number(trimmed);
      if (!Number.isInteger(num) || num < 1 || num > 3999) {
        return {
          output: '',
          steps: [],
          error: 'Standard Roman numerals support whole integers from 1 to 3,999.',
        };
      }
      const { roman, steps } = toRoman(num);
      return { output: roman, steps, error: null };
    }

    const parsed = fromRoman(trimmed);
    if (parsed.error || parsed.value === null) {
      return { output: '', steps: [], error: parsed.error };
    }
    return { output: String(parsed.value), steps: toRoman(parsed.value).steps, error: null };
  }, [mode, input]);

  const handleSwap = () => {
    if (!evaluation.output) return;
    setMode((m) => (m === 'to-roman' ? 'to-number' : 'to-roman'));
    setInput(evaluation.output);
  };

  const handleCopy = async () => {
    if (!evaluation.output) return;
    const ok = await copyToClipboard(evaluation.output);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const handleReset = () => {
    setMode('to-roman');
    setInput('2026');
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex rounded-xl border border-slate-200 dark:border-slate-700 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('to-roman');
                setInput('2026');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                mode === 'to-roman'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Number → Roman
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('to-number');
                setInput('MMXXVI');
              }}
              className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold ${
                mode === 'to-number'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              Roman → Number
            </button>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleSwap}
              disabled={!evaluation.output}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 disabled:opacity-40"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
              Swap
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label htmlFor="roman-input" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              {mode === 'to-roman' ? 'Arabic Integer (1 – 3,999)' : 'Roman Numeral (I – MMMCMXCIX)'}
            </label>
            <input
              id="roman-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={mode === 'to-roman' ? 'e.g., 2026' : 'e.g., MMXXVI'}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-4 py-3 font-mono text-lg font-bold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              {mode === 'to-roman' ? 'Roman Numeral Result' : 'Arabic Number Result'}
            </span>
            <div className="mt-1.5 flex items-center justify-between gap-3 rounded-xl border border-blue-500/30 bg-blue-50/60 dark:bg-blue-500/10 px-4 py-3">
              <span className="font-mono text-lg font-bold text-blue-700 dark:text-blue-300">
                {evaluation.output || '—'}
              </span>
              <button
                type="button"
                disabled={!evaluation.output}
                onClick={handleCopy}
                className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-40"
              >
                {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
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

        {evaluation.steps.length > 0 && (
          <div className="border-t border-slate-100 dark:border-slate-800 pt-4">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-2">
              Symbol Breakdown
            </p>
            <div className="flex flex-wrap gap-2">
              {evaluation.steps.map((step, idx) => (
                <span
                  key={`${step.symbol}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1 font-mono text-xs"
                >
                  <strong className="text-blue-600 dark:text-blue-400">{step.symbol}</strong>
                  <span className="text-slate-500 dark:text-slate-400">= {step.value}</span>
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
          Quick Reference Chart
        </h3>
        <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
          {[
            ['I', '1'],
            ['V', '5'],
            ['X', '10'],
            ['L', '50'],
            ['C', '100'],
            ['D', '500'],
            ['M', '1,000'],
          ].map(([sym, val]) => (
            <div
              key={sym}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-navy-950 p-2.5 text-center"
            >
              <p className="font-mono text-base font-bold text-blue-600 dark:text-blue-400">{sym}</p>
              <p className="font-mono text-xs text-slate-600 dark:text-slate-300">{val}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
