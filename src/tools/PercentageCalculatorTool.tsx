import React, { useState } from 'react';
import { AlertCircle, Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const DEFAULTS = {
  pctOf: '20',
  baseNum: '450',
  incBase: '250',
  incPct: '15',
  decBase: '250',
  decPct: '20',
  valA: '120',
  valB: '150',
};

function parseStrictNumber(raw: string): number {
  const trimmed = raw.trim();
  if (!trimmed) return NaN;
  const n = Number(trimmed);
  return Number.isFinite(n) ? n : NaN;
}

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  // Round to 6 decimal places first to prevent binary floating-point artifacts like 0.30000000000000004
  const rounded = Math.round((n + Number.EPSILON) * 1e6) / 1e6;
  const cleanZero = Object.is(rounded, -0) ? 0 : rounded;
  return cleanZero.toLocaleString('en-US', { maximumFractionDigits: 6 });
}

export const PercentageCalculatorTool: React.FC = () => {
  // 1. Percentage of a number
  const [pctOf, setPctOf] = useState<string>(DEFAULTS.pctOf);
  const [baseNum, setBaseNum] = useState<string>(DEFAULTS.baseNum);

  // 2. Percentage increase
  const [incBase, setIncBase] = useState<string>(DEFAULTS.incBase);
  const [incPct, setIncPct] = useState<string>(DEFAULTS.incPct);

  // 3. Percentage decrease
  const [decBase, setDecBase] = useState<string>(DEFAULTS.decBase);
  const [decPct, setDecPct] = useState<string>(DEFAULTS.decPct);

  // 4. Percentage difference & change
  const [valA, setValA] = useState<string>(DEFAULTS.valA);
  const [valB, setValB] = useState<string>(DEFAULTS.valB);

  const [copiedCard, setCopiedCard] = useState<string | null>(null);

  const nPctOf = parseStrictNumber(pctOf);
  const nBaseNum = parseStrictNumber(baseNum);
  const pctOfError =
    (pctOf.trim() !== '' && !Number.isFinite(nPctOf)) ||
    (baseNum.trim() !== '' && !Number.isFinite(nBaseNum))
      ? 'Enter valid numerical or decimal values.'
      : null;
  const pctOfResult =
    !pctOfError && Number.isFinite(nPctOf) && Number.isFinite(nBaseNum)
      ? (nPctOf / 100) * nBaseNum
      : NaN;

  const nIncBase = parseStrictNumber(incBase);
  const nIncPct = parseStrictNumber(incPct);
  const incError =
    (incBase.trim() !== '' && !Number.isFinite(nIncBase)) ||
    (incPct.trim() !== '' && !Number.isFinite(nIncPct))
      ? 'Enter valid numerical or decimal values.'
      : null;
  const incDelta =
    !incError && Number.isFinite(nIncBase) && Number.isFinite(nIncPct)
      ? (nIncBase * nIncPct) / 100
      : NaN;
  const incResult = Number.isFinite(incDelta) ? nIncBase + incDelta : NaN;

  const nDecBase = parseStrictNumber(decBase);
  const nDecPct = parseStrictNumber(decPct);
  const decError =
    (decBase.trim() !== '' && !Number.isFinite(nDecBase)) ||
    (decPct.trim() !== '' && !Number.isFinite(nDecPct))
      ? 'Enter valid numerical or decimal values.'
      : null;
  const decDelta =
    !decError && Number.isFinite(nDecBase) && Number.isFinite(nDecPct)
      ? (nDecBase * nDecPct) / 100
      : NaN;
  const decResult = Number.isFinite(decDelta) ? nDecBase - decDelta : NaN;

  const nA = parseStrictNumber(valA);
  const nB = parseStrictNumber(valB);
  const avgAbs =
    Number.isFinite(nA) && Number.isFinite(nB) ? (Math.abs(nA) + Math.abs(nB)) / 2 : NaN;
  const pctDiffError =
    (valA.trim() !== '' && !Number.isFinite(nA)) || (valB.trim() !== '' && !Number.isFinite(nB))
      ? 'Enter valid numerical or decimal values.'
      : Number.isFinite(nA) && Number.isFinite(nB) && avgAbs === 0
      ? 'Percentage difference is undefined when both values are 0.'
      : null;
  const pctDiff =
    !pctDiffError && Number.isFinite(avgAbs) && avgAbs > 0
      ? (Math.abs(nA - nB) / avgAbs) * 100
      : NaN;
  const pctChange =
    !pctDiffError && Number.isFinite(nA) && Number.isFinite(nB) && nA !== 0
      ? ((nB - nA) / Math.abs(nA)) * 100
      : NaN;

  const handleCopyValue = async (cardKey: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedCard(cardKey);
      window.setTimeout(() => setCopiedCard(null), 1600);
    }
  };

  const handleResetAll = () => {
    setPctOf(DEFAULTS.pctOf);
    setBaseNum(DEFAULTS.baseNum);
    setIncBase(DEFAULTS.incBase);
    setIncPct(DEFAULTS.incPct);
    setDecBase(DEFAULTS.decBase);
    setDecPct(DEFAULTS.decPct);
    setValA(DEFAULTS.valA);
    setValB(DEFAULTS.valB);
  };

  const handleClearAll = () => {
    setPctOf('');
    setBaseNum('');
    setIncBase('');
    setIncPct('');
    setDecBase('');
    setDecPct('');
    setValA('');
    setValB('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 px-4 py-3">
        <span className="text-xs text-slate-600 dark:text-slate-400">
          Supports whole numbers, negative numbers, and decimals (e.g. 7.25%).
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleResetAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Examples
          </button>
          <button
            type="button"
            onClick={handleClearAll}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {/* 1. Percentage of a Number */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              1. Percentage of a Number
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Find what X% of any base number equals.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="pct-of-x" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Percentage (%)
                </label>
                <input
                  id="pct-of-x"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={pctOf}
                  onChange={(e) => setPctOf(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="pct-of-y" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Base Value
                </label>
                <input
                  id="pct-of-y"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={baseNum}
                  onChange={(e) => setBaseNum(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {pctOfError ? (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3.5 py-3 text-xs font-medium text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pctOfError}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300">Result</span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                  {fmt(pctOfResult)}
                </span>
                {Number.isFinite(pctOfResult) && (
                  <button
                    type="button"
                    aria-label="Copy percentage of number result"
                    onClick={() => handleCopyValue('pctOf', fmt(pctOfResult))}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                  >
                    {copiedCard === 'pctOf' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 2. Percentage Increase */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              2. Percentage Increase
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Add a percentage markup, tax, or raise to a starting value.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="inc-base" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Starting Value
                </label>
                <input
                  id="inc-base"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={incBase}
                  onChange={(e) => setIncBase(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="inc-pct" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Increase By (%)
                </label>
                <input
                  id="inc-pct"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={incPct}
                  onChange={(e) => setIncPct(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {incError ? (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3.5 py-3 text-xs font-medium text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {incError}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-emerald-500/20 bg-emerald-500/5 px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {Number.isFinite(incDelta) ? `+${fmt(incDelta)} added` : 'Enter values'}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {fmt(incResult)}
                </span>
                {Number.isFinite(incResult) && (
                  <button
                    type="button"
                    aria-label="Copy percentage increase result"
                    onClick={() => handleCopyValue('inc', fmt(incResult))}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                  >
                    {copiedCard === 'inc' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 3. Percentage Decrease */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              3. Percentage Decrease
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Subtract a percentage discount or reduction from a value.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="dec-base" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Starting Value
                </label>
                <input
                  id="dec-base"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={decBase}
                  onChange={(e) => setDecBase(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="dec-pct" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Decrease By (%)
                </label>
                <input
                  id="dec-pct"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={decPct}
                  onChange={(e) => setDecPct(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {decError ? (
            <div role="alert" className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3.5 py-3 text-xs font-medium text-red-700 dark:text-red-300">
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {decError}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-amber-500/20 bg-amber-500/5 px-4 py-3 flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-300 font-mono tabular-nums">
                {Number.isFinite(decDelta) ? `-${fmt(decDelta)} reduced` : 'Enter values'}
              </span>
              <div className="flex items-center gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-amber-600 dark:text-amber-400">
                  {fmt(decResult)}
                </span>
                {Number.isFinite(decResult) && (
                  <button
                    type="button"
                    aria-label="Copy percentage decrease result"
                    onClick={() => handleCopyValue('dec', fmt(decResult))}
                    className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                  >
                    {copiedCard === 'dec' ? (
                      <Check className="h-3.5 w-3.5 text-emerald-500" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>
            </div>
          )}
        </section>

        {/* 4. Percentage Difference */}
        <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-sm font-bold text-slate-950 dark:text-white">
              4. Percentage Difference &amp; Change
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Compare the symmetric % difference and directional % change between two numbers.
            </p>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="diff-a" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Value A
                </label>
                <input
                  id="diff-a"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={valA}
                  onChange={(e) => setValA(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label htmlFor="diff-b" className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                  Value B
                </label>
                <input
                  id="diff-b"
                  type="number"
                  step="any"
                  inputMode="decimal"
                  value={valB}
                  onChange={(e) => setValB(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2 font-mono text-sm tabular-nums text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {pctDiffError ? (
            <div
              role="alert"
              className="mt-5 flex items-center gap-2 rounded-xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 px-3.5 py-3 text-xs font-medium text-red-700 dark:text-red-300"
            >
              <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              {pctDiffError}
            </div>
          ) : (
            <div className="mt-5 rounded-xl border border-blue-500/20 bg-blue-500/5 px-4 py-3 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-600 dark:text-slate-300">
                  % Difference
                </span>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-2xl font-bold tabular-nums text-blue-600 dark:text-blue-400">
                    {Number.isFinite(pctDiff) ? `${fmt(pctDiff)}%` : '—'}
                  </span>
                  {Number.isFinite(pctDiff) && (
                    <button
                      type="button"
                      aria-label="Copy percentage difference result"
                      onClick={() => handleCopyValue('diff', `${fmt(pctDiff)}%`)}
                      className="rounded-md border border-slate-200 dark:border-slate-700 bg-white dark:bg-navy-900 p-1.5 text-slate-600 dark:text-slate-300 hover:border-blue-500"
                    >
                      {copiedCard === 'diff' ? (
                        <Check className="h-3.5 w-3.5 text-emerald-500" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                <span>Directional change (A → B)</span>
                <span>
                  {Number.isFinite(pctChange)
                    ? `${pctChange > 0 ? '+' : ''}${fmt(pctChange)}%`
                    : valA.trim() === '' || valB.trim() === ''
                    ? '—'
                    : 'Undefined (A = 0)'}
                </span>
              </div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
