import React, { useMemo, useState } from 'react';
import { Check, Copy, RotateCcw, Trash2 } from 'lucide-react';
import { copyToClipboard } from '../utils/clipboard';

const DIGITS = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function parseBigIntBase(raw: string, base: number): { value: bigint | null; error: string | null } {
  const cleaned = raw.trim().replace(/[\s_]/g, '').toUpperCase();
  if (!cleaned) return { value: null, error: null };

  const negative = cleaned.startsWith('-');
  let body = negative || cleaned.startsWith('+') ? cleaned.slice(1) : cleaned;
  if (base === 16 && body.startsWith('0X')) body = body.slice(2);
  if (base === 2 && body.startsWith('0B')) body = body.slice(2);
  if (base === 8 && body.startsWith('0O')) body = body.slice(2);

  if (!body) return { value: null, error: 'Enter at least one digit.' };

  const allowed = DIGITS.slice(0, base);
  let acc = 0n;
  const bigBase = BigInt(base);

  for (const ch of body) {
    const idx = allowed.indexOf(ch);
    if (idx === -1) {
      return {
        value: null,
        error: `Character "${ch}" is not valid in Base ${base} (allowed: ${allowed[0]}–${allowed[allowed.length - 1]}).`,
      };
    }
    acc = acc * bigBase + BigInt(idx);
  }

  return { value: negative ? -acc : acc, error: null };
}

function formatBigIntBase(value: bigint, base: number, group = false): string {
  const neg = value < 0n;
  const abs = neg ? -value : value;
  const str = abs.toString(base).toUpperCase();
  if (!group) return neg ? `-${str}` : str;

  const size = base === 2 || base === 16 ? 4 : 3;
  const parts: string[] = [];
  for (let i = str.length; i > 0; i -= size) {
    parts.unshift(str.slice(Math.max(0, i - size), i));
  }
  return `${neg ? '-' : ''}${parts.join(' ')}`;
}

export const NumberBaseConverterTool: React.FC = () => {
  const [input, setInput] = useState<string>('255');
  const [fromBase, setFromBase] = useState<number>(10);
  const [customBase, setCustomBase] = useState<number>(36);
  const [groupDigits, setGroupDigits] = useState<boolean>(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const parsed = useMemo(() => parseBigIntBase(input, fromBase), [input, fromBase]);

  const outputs = useMemo(() => {
    if (parsed.value === null) return [];
    const safeCustom = Math.min(36, Math.max(2, Math.floor(customBase) || 36));
    return [
      { id: 'bin', label: 'Binary (Base 2)', prefix: '0b', value: formatBigIntBase(parsed.value, 2, groupDigits) },
      { id: 'oct', label: 'Octal (Base 8)', prefix: '0o', value: formatBigIntBase(parsed.value, 8, groupDigits) },
      { id: 'dec', label: 'Decimal (Base 10)', prefix: '', value: formatBigIntBase(parsed.value, 10, groupDigits) },
      { id: 'hex', label: 'Hexadecimal (Base 16)', prefix: '0x', value: formatBigIntBase(parsed.value, 16, groupDigits) },
      {
        id: 'custom',
        label: `Custom (Base ${safeCustom})`,
        prefix: '',
        value: formatBigIntBase(parsed.value, safeCustom, false),
      },
    ];
  }, [parsed.value, customBase, groupDigits]);

  const handleCopy = async (id: string, value: string) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedId(id);
      window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1600);
    }
  };

  const handleReset = () => {
    setInput('255');
    setFromBase(10);
    setCustomBase(36);
    setGroupDigits(false);
  };

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-5 space-y-4">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-[1fr_200px_140px]">
          <div>
            <label htmlFor="base-input" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Input Integer (Arbitrary Precision)
            </label>
            <input
              id="base-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., 255, FF, 11111111"
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="from-base" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Input Base
            </label>
            <select
              id="from-base"
              value={fromBase}
              onChange={(e) => setFromBase(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2.5 text-sm text-slate-900 dark:text-white"
            >
              <option value={2}>Binary (Base 2)</option>
              <option value={8}>Octal (Base 8)</option>
              <option value={10}>Decimal (Base 10)</option>
              <option value={16}>Hexadecimal (Base 16)</option>
              <option value={32}>Base 32</option>
              <option value={36}>Base 36</option>
            </select>
          </div>

          <div>
            <label htmlFor="custom-base" className="block text-xs font-medium text-slate-600 dark:text-slate-300">
              Custom Target (2–36)
            </label>
            <input
              id="custom-base"
              type="number"
              min={2}
              max={36}
              value={customBase}
              onChange={(e) => setCustomBase(Number(e.target.value))}
              className="mt-1.5 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-3 py-2.5 font-mono text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>

        {parsed.error && (
          <p
            role="alert"
            className="rounded-xl border border-red-200 dark:border-red-900/60 bg-red-50 dark:bg-red-950/30 px-3.5 py-2 text-xs font-medium text-red-700 dark:text-red-300"
          >
            {parsed.error}
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 dark:border-slate-800 pt-3">
          <label className="inline-flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={groupDigits}
              onChange={(e) => setGroupDigits(e.target.checked)}
              className="rounded border-slate-300 text-blue-600"
            />
            Group digits with spaces (nibbles / thousands)
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset
            </button>
          </div>
        </div>
      </div>

      {outputs.length > 0 && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {outputs.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-navy-900 p-4 flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{item.label}</p>
                <p className="mt-1 font-mono text-base font-bold text-slate-900 dark:text-white break-all">
                  {item.value}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleCopy(item.id, item.value)}
                className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-navy-950 px-2.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500/40"
              >
                {copiedId === item.id ? (
                  <Check className="h-3.5 w-3.5 text-emerald-500" />
                ) : (
                  <Copy className="h-3.5 w-3.5" />
                )}
                {copiedId === item.id ? 'Copied' : 'Copy'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
