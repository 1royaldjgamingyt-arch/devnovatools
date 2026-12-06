import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const CHAR_SETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{}|;:,.<>?',
};

const MIN_LENGTH = 6;
const MAX_LENGTH = 64;
const DEFAULT_LENGTH = 18;
const AMBIGUOUS_PATTERN = /[Il1O0]/g;

/**
 * Unbiased cryptographically secure random integer in [0, max) using Web Crypto
 * rejection sampling over the full 32-bit unsigned integer space (2^32).
 * Strictly requires crypto.getRandomValues with no insecure PRNG fallback.
 */
function cryptoRandomInt(max: number): number {
  if (max <= 1) return 0;
  if (typeof window === 'undefined' || !window.crypto?.getRandomValues) {
    throw new Error('Secure Web Crypto API (crypto.getRandomValues) is not available in this browser.');
  }
  const uint32Space = 0x100000000; // 2^32
  const limit = uint32Space - (uint32Space % max);
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % max;
}

function buildSecurePassword(
  length: number,
  options: {
    uppercase: boolean;
    lowercase: boolean;
    numbers: boolean;
    symbols: boolean;
    excludeAmbiguous: boolean;
  }
): { password: string; poolSize: number } {
  const activeSets: string[] = [];
  if (options.uppercase) activeSets.push(CHAR_SETS.uppercase);
  if (options.lowercase) activeSets.push(CHAR_SETS.lowercase);
  if (options.numbers) activeSets.push(CHAR_SETS.numbers);
  if (options.symbols) activeSets.push(CHAR_SETS.symbols);

  const filteredSets = activeSets
    .map((s) => (options.excludeAmbiguous ? s.replace(AMBIGUOUS_PATTERN, '') : s))
    .filter((s) => s.length > 0);

  if (filteredSets.length === 0) {
    return { password: '', poolSize: 0 };
  }

  const fullPool = filteredSets.join('');
  const chars: string[] = [];

  // Guarantee at least one character from each enabled character set
  for (const set of filteredSets) {
    if (chars.length < length) {
      chars.push(set[cryptoRandomInt(set.length)]);
    }
  }

  while (chars.length < length) {
    chars.push(fullPool[cryptoRandomInt(fullPool.length)]);
  }

  // Cryptographically secure Fisher-Yates shuffle
  for (let i = chars.length - 1; i > 0; i--) {
    const j = cryptoRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return { password: chars.join(''), poolSize: fullPool.length };
}

export const PasswordGeneratorTool: React.FC = () => {
  const [length, setLength] = useState<number>(DEFAULT_LENGTH);
  const [lengthInput, setLengthInput] = useState<string>(String(DEFAULT_LENGTH));
  const [uppercase, setUppercase] = useState<boolean>(true);
  const [lowercase, setLowercase] = useState<boolean>(true);
  const [numbers, setNumbers] = useState<boolean>(true);
  const [symbols, setSymbols] = useState<boolean>(true);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(false);
  const [password, setPassword] = useState<string>('');
  const [poolSize, setPoolSize] = useState<number>(0);
  const [copied, setCopied] = useState<boolean>(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  const generate = useCallback(() => {
    if (!uppercase && !lowercase && !numbers && !symbols) {
      setValidationError('Enable at least one character type to generate a password.');
      setPassword('');
      setPoolSize(0);
      return;
    }
    if (length < MIN_LENGTH || length > MAX_LENGTH) {
      setValidationError(`Password length must be between ${MIN_LENGTH} and ${MAX_LENGTH} characters.`);
      setPassword('');
      setPoolSize(0);
      return;
    }

    try {
      setValidationError(null);
      const result = buildSecurePassword(length, {
        uppercase,
        lowercase,
        numbers,
        symbols,
        excludeAmbiguous,
      });
      setPassword(result.password);
      setPoolSize(result.poolSize);
      setCopied(false);
    } catch (err) {
      setValidationError(
        err instanceof Error ? err.message : 'Unable to access secure browser randomness.'
      );
      setPassword('');
      setPoolSize(0);
    }
  }, [length, uppercase, lowercase, numbers, symbols, excludeAmbiguous]);

  useEffect(() => {
    generate();
  }, [generate]);

  const handleLengthNumberChange = (raw: string) => {
    setLengthInput(raw);
    if (!raw.trim()) return;
    const parsed = Number(raw);
    if (Number.isInteger(parsed) && parsed >= MIN_LENGTH && parsed <= MAX_LENGTH) {
      setLength(parsed);
      setValidationError(null);
    } else {
      setValidationError(`Enter a whole number between ${MIN_LENGTH} and ${MAX_LENGTH}.`);
    }
  };

  const handleLengthBlur = () => {
    const parsed = Number(lengthInput);
    const clamped = Number.isFinite(parsed)
      ? Math.max(MIN_LENGTH, Math.min(MAX_LENGTH, Math.round(parsed)))
      : DEFAULT_LENGTH;
    setLength(clamped);
    setLengthInput(String(clamped));
  };

  const handleSliderChange = (nextVal: number) => {
    setLength(nextVal);
    setLengthInput(String(nextVal));
  };

  const handleResetDefaults = () => {
    setLength(DEFAULT_LENGTH);
    setLengthInput(String(DEFAULT_LENGTH));
    setUppercase(true);
    setLowercase(true);
    setNumbers(true);
    setSymbols(true);
    setExcludeAmbiguous(false);
    setValidationError(null);
  };

  const entropyBits = poolSize > 0 ? Math.round(length * Math.log2(poolSize)) : 0;
  const strength =
    entropyBits >= 90
      ? { label: 'Very Strong', colorClass: 'text-emerald-600 dark:text-emerald-400', Icon: ShieldCheck }
      : entropyBits >= 65
      ? { label: 'Strong', colorClass: 'text-blue-600 dark:text-blue-400', Icon: ShieldCheck }
      : entropyBits >= 45
      ? { label: 'Moderate', colorClass: 'text-amber-600 dark:text-amber-400', Icon: AlertTriangle }
      : { label: 'Weak', colorClass: 'text-red-600 dark:text-red-400', Icon: ShieldAlert };

  const handleCopy = async () => {
    if (!password) return;
    const ok = await copyToClipboard(password);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-5">
      {/* Generated Password Display */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0 flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-4 py-3.5">
            <p
              aria-live="polite"
              className="break-all font-mono text-lg font-semibold tracking-wide text-slate-950 dark:text-white sm:text-xl"
            >
              {password || '—'}
            </p>
          </div>

          <div className="flex flex-wrap shrink-0 items-center gap-2">
            <button
              type="button"
              onClick={generate}
              aria-label="Generate new password"
              className="inline-flex h-12 items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-4 text-sm font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 whitespace-nowrap"
            >
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              Regenerate
            </button>
            <button
              type="button"
              onClick={handleCopy}
              disabled={!password}
              className="inline-flex h-12 items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-5 text-sm font-semibold text-white hover:opacity-95 disabled:opacity-40 whitespace-nowrap"
            >
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>

        {/* Strength & Entropy Indicator */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs">
          {validationError ? (
            <span role="alert" className="inline-flex items-center gap-1.5 font-medium text-red-600 dark:text-red-400">
              <ShieldAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
              {validationError}
            </span>
          ) : (
            <span className={`inline-flex items-center gap-1.5 font-semibold ${strength.colorClass}`}>
              <strength.Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
              Strength: {strength.label}
            </span>
          )}

          <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {entropyBits} bits entropy · crypto.getRandomValues (local only)
          </span>
        </div>
      </div>

      {/* Configuration Panel */}
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 sm:p-6 space-y-6">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="password-length" className="text-sm font-semibold text-slate-900 dark:text-white">
              Password Length
            </label>
            <div className="flex items-center gap-2">
              <input
                aria-label="Password length number"
                type="number"
                min={MIN_LENGTH}
                max={MAX_LENGTH}
                step={1}
                value={lengthInput}
                onChange={(e) => handleLengthNumberChange(e.target.value)}
                onBlur={handleLengthBlur}
                className="w-20 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1.5 text-center font-mono text-sm font-semibold tabular-nums text-slate-900 dark:text-white"
              />
              <span className="text-xs text-slate-500 dark:text-slate-400">characters</span>
            </div>
          </div>
          <input
            id="password-length"
            type="range"
            min={MIN_LENGTH}
            max={MAX_LENGTH}
            value={length}
            onChange={(e) => handleSliderChange(Number(e.target.value))}
            className="mt-3 w-full accent-blue-600"
          />
          <div className="mt-1 flex justify-between font-mono text-[11px] tabular-nums text-slate-400">
            <span>{MIN_LENGTH}</span>
            <span>16 (Recommended)</span>
            <span>32</span>
            <span>{MAX_LENGTH}</span>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 border-t border-slate-200 dark:border-slate-800 pt-5 sm:grid-cols-2">
          {[
            {
              id: 'pw-upper',
              label: 'Uppercase Letters',
              sample: 'A–Z',
              checked: uppercase,
              onChange: setUppercase,
            },
            {
              id: 'pw-lower',
              label: 'Lowercase Letters',
              sample: 'a–z',
              checked: lowercase,
              onChange: setLowercase,
            },
            {
              id: 'pw-numbers',
              label: 'Numbers',
              sample: '0–9',
              checked: numbers,
              onChange: setNumbers,
            },
            {
              id: 'pw-symbols',
              label: 'Symbols',
              sample: '!@#$%^&*',
              checked: symbols,
              onChange: setSymbols,
            },
          ].map((opt) => (
            <label
              key={opt.id}
              htmlFor={opt.id}
              className="flex items-center justify-between rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-navy-950/60 px-4 py-3 cursor-pointer hover:border-blue-500/40"
            >
              <span className="flex items-center gap-3">
                <input
                  id={opt.id}
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => opt.onChange(e.target.checked)}
                  className="h-4 w-4 rounded accent-blue-600"
                />
                <span className="text-sm font-medium text-slate-900 dark:text-slate-100">
                  {opt.label}
                </span>
              </span>
              <span className="font-mono text-xs text-slate-500 dark:text-slate-400">
                {opt.sample}
              </span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 dark:border-slate-800 pt-4">
          <label className="inline-flex items-center gap-2.5 text-xs font-medium text-slate-600 dark:text-slate-300 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={excludeAmbiguous}
              onChange={(e) => setExcludeAmbiguous(e.target.checked)}
              className="h-4 w-4 rounded accent-blue-600"
            />
            Exclude ambiguous characters (I, l, 1, O, 0) for easier manual reading
          </label>

          <button
            type="button"
            onClick={handleResetDefaults}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-navy-800 whitespace-nowrap"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            Reset Defaults
          </button>
        </div>
      </div>
    </div>
  );
};
